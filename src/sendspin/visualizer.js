import { samplesToUs } from './audio.js';
import { encodeVisLoudness, encodeVisBeat, encodeVisFPeak, encodeVisSpectrum, encodeVisPeak } from './wire.js';

const VIS_TYPES = Object.freeze(['beat', 'loudness', 'f_peak', 'peak', 'spectrum']);
const PERIODIC = ['loudness', 'f_peak', 'spectrum'];
export const RATE_MAX_CAP = 60;
const MAX_DISP_BINS = 1024;
// Visualizer frames go out at most this far beyond the group's send-ahead, so they never run far ahead of the audio.
const LEAD_MS = 500;
const JOIN_MARGIN_MS = 50;
const TICK_MS = 20;
const KEEP_BEHIND_MS = 1000;
const REFERENCE_RATE = 48_000;
const REFERENCE_FFT = 2048;
const K_OFFSET = 10 ** (-0.691 / 10);
const PEAK_CHECKS_PER_S = 60;
const PEAK_BASELINE_S = 0.3;
const PEAK_GAP_S = 0.08;
const PEAK_RATIO = 1.6;
const PEAK_RATIO_MAX = 7.6;
const ODF_GAMMA = 100;
const ODF_MIN_HZ = 30;
const ACTIVITY = 0.004;
const BPM_MIN = 55;
const BPM_MAX = 215;
const BPM_DEFAULT = 120;
const PRIOR_SIGMA_FREE = 0.7;
const PRIOR_SIGMA_DB = 0.05;
const CONTINUITY_SIGMA = 0.08;
const ACQUIRE_S = 3;
const TEMPO_BACK_S = 8;
const TEMPO_AHEAD_S = 2;
const PLL_GAIN = 0.8;
const MAX_COAST = 4;
const LOOKAHEAD_S = ACQUIRE_S + 0.5;
const KIND = { beat: 0, peak: 1, frame: 2 };

function fftSize(rate) {
  const target = REFERENCE_FFT * rate / REFERENCE_RATE;
  let n = 256;
  while (n < target) n <<= 1;
  return n;
}

// Real-input radix-2 FFT: an n/2-point complex FFT on the packed even/odd samples, then the split step.
export class FFT {
  constructor(n) {
    if (n < 8 || (n & (n - 1))) throw new Error('FFT size must be a power of two');
    const h = n / 2;
    this.n = n;
    this.re = new Float64Array(h);
    this.im = new Float64Array(h);
    this.cos = new Float64Array(h + 1);
    this.sin = new Float64Array(h + 1);
    for (let k = 0; k <= h; k++) {
      this.cos[k] = Math.cos(2 * Math.PI * k / n);
      this.sin[k] = Math.sin(2 * Math.PI * k / n);
    }
    this.rev = new Uint32Array(h);
    const bits = Math.log2(h);
    for (let i = 0; i < h; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
      this.rev[i] = r;
    }
    this.window = new Float64Array(n);
    for (let i = 0; i < n; i++) this.window[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n);
  }

  // Hann-windowed power |X_k|^2, k = 0..n/2.
  power(input, out = new Float64Array(this.n / 2 + 1)) {
    const { n, re, im, rev, window, cos, sin } = this;
    const h = n / 2;
    for (let m = 0; m < h; m++) {
      const r = rev[m];
      re[r] = input[2 * m] * window[2 * m];
      im[r] = input[2 * m + 1] * window[2 * m + 1];
    }
    for (let a = 0; a < h; a += 2) {
      const r = re[a + 1];
      const i = im[a + 1];
      re[a + 1] = re[a] - r;
      im[a + 1] = im[a] - i;
      re[a] += r;
      im[a] += i;
    }
    for (let size = 4; size <= h; size <<= 1) {
      const half = size >> 1;
      const step = 2 * (h / size);
      for (let i = 0; i < h; i += size) {
        for (let j = 0, k = 0; j < half; j++, k += step) {
          const a = i + j;
          const b = a + half;
          const tr = cos[k] * re[b] + sin[k] * im[b];
          const ti = cos[k] * im[b] - sin[k] * re[b];
          re[b] = re[a] - tr;
          im[b] = im[a] - ti;
          re[a] += tr;
          im[a] += ti;
        }
      }
    }
    for (let k = 0; k <= h; k++) {
      const p = k % h;
      const q = (h - k) % h;
      const ar = re[p];
      const ai = im[p];
      const br = re[q];
      const bi = -im[q];
      const dr = ar - br;
      const di = ai - bi;
      const xr = (ar + br) / 2 + (cos[k] * di + sin[k] * -dr) / 2;
      const xi = (ai + bi) / 2 + (cos[k] * -dr - sin[k] * di) / 2;
      out[k] = xr * xr + xi * xi;
    }
    return out;
  }

  magnitudes(input, out = new Float64Array(this.n / 2 + 1)) {
    this.power(input, out);
    for (let k = 0; k < out.length; k++) out[k] = Math.sqrt(out[k]);
    return out;
  }
}

// IEC 61672-1 A-weighting as a power gain.
export function aWeightGain(f) {
  const f2 = f * f;
  const ra = (12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2));
  return ra * ra * 10 ** 0.2;
}

export const aWeightDb = (f) => 10 * Math.log10(aWeightGain(f));

// ITU-R BS.1770 K-weighting (high shelf, then high-pass) as biquads at any rate; at 48 kHz these are the standard's
// coefficients.
export function kWeightBiquads(rate) {
  const shelfK = Math.tan(Math.PI * 1681.974450955533 / rate);
  const shelfQ = 0.7071752369554196;
  const vh = 10 ** (3.999843853973347 / 20);
  const vb = vh ** 0.4996667741545416;
  const s0 = 1 + shelfK / shelfQ + shelfK ** 2;
  const hpK = Math.tan(Math.PI * 38.13547087602444 / rate);
  const hpQ = 0.5003270373238773;
  const h0 = 1 + hpK / hpQ + hpK ** 2;
  return [
    {
      b: [(vh + vb * shelfK / shelfQ + shelfK ** 2) / s0, 2 * (shelfK ** 2 - vh) / s0, (vh - vb * shelfK / shelfQ + shelfK ** 2) / s0],
      a: [2 * (shelfK ** 2 - 1) / s0, (1 - shelfK / shelfQ + shelfK ** 2) / s0],
    },
    { b: [1, -2, 1], a: [2 * (hpK ** 2 - 1) / h0, (1 - hpK / hpQ + hpK ** 2) / h0] },
  ];
}

// Adds scale * (K-weighted x)^2 to acc, sample by sample, from a zero filter state.
function addKWeightedPower(x, [s, h], acc, scale) {
  let s1 = 0;
  let s2 = 0;
  let h1 = 0;
  let h2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    const y = s.b[0] * v + s1;
    s1 = s.b[1] * v - s.a[0] * y + s2;
    s2 = s.b[2] * v - s.a[1] * y;
    const z = y + h1;
    h1 = -2 * y - h.a[0] * z + h2;
    h2 = y - h.a[1] * z;
    acc[i] += scale * z * z;
  }
}

// Power relative to a full-scale square wave (mean square 1) -> uint16: -60 dB -> 0, 0 dB -> 65535, linear in dB.
export function dbScale(power) {
  if (Number.isNaN(power) || power <= 0) return 0;
  const t = (10 * Math.log10(power) + 60) / 60;
  return Math.round(Math.max(0, Math.min(1, t)) * 65535);
}

const hzToMel = (f) => 2595 * Math.log10(1 + f / 700);
const melToHz = (m) => 700 * (10 ** (m / 2595) - 1);

export function bandEdges(nBins, scale, fMin, fMax) {
  const e = new Float64Array(nBins + 1);
  for (let i = 0; i <= nBins; i++) {
    const t = i / nBins;
    if (scale === 'lin') e[i] = fMin + t * (fMax - fMin);
    else if (scale === 'log') {
      const lo = Math.log10(Math.max(fMin, 1));
      e[i] = 10 ** (lo + t * (Math.log10(fMax) - lo));
    } else e[i] = melToHz(hzToMel(fMin) + t * (hzToMel(fMax) - hzToMel(fMin)));
  }
  return e;
}

const spectrumKey = (sp) => `${sp.n_disp_bins}:${sp.scale}:${sp.f_min}:${sp.f_max}`;

// Display bin -> the FFT bins it overlaps, each with the share of that FFT bin's span (half the bin spacing either
// side of its frequency, kept within 0..Nyquist) that falls inside the display bin.
export function binWeights(sp, n, rate) {
  const edges = bandEdges(sp.n_disp_bins, sp.scale, sp.f_min, sp.f_max);
  const df = rate / n;
  const nyquist = rate / 2;
  const bands = [];
  for (let i = 0; i < sp.n_disp_bins; i++) {
    const lo = edges[i];
    const hi = Math.min(edges[i + 1], nyquist);
    const ks = [];
    const ws = [];
    for (let k = Math.max(0, Math.floor(lo / df + 0.5)); k <= n / 2 && (k - 0.5) * df < hi; k++) {
      const a = Math.max(0, (k - 0.5) * df);
      const b = Math.min(nyquist, (k + 0.5) * df);
      const overlap = Math.min(hi, b) - Math.max(lo, a);
      if (overlap > 0) {
        ks.push(k);
        ws.push(overlap / (b - a));
      }
    }
    bands.push({ ks: Uint32Array.from(ks), ws: Float64Array.from(ws) });
  }
  return bands;
}

function spectrumUsable(sp) {
  return Boolean(sp) && sp.n_disp_bins <= MAX_DISP_BINS && sp.f_max > sp.f_min;
}

// The stream/start visualizer object for a client/state request: a subset of the requested types, rate capped.
export function streamConfig(req) {
  const types = VIS_TYPES.filter((t) => req.types.includes(t) && (t !== 'spectrum' || spectrumUsable(req.spectrum)));
  const out = { types, rate_max: Math.min(req.rate_max, RATE_MAX_CAP) };
  if (types.includes('beat')) out.tracks_downbeats = false;
  if (types.includes('spectrum')) out.spectrum = { ...req.spectrum };
  return out;
}

function trackBpm(track) {
  const v = track?.bpm ?? track?.item?.bpm ?? track?.item?.meta?.bpm ?? track?.meta?.bpm;
  return Number.isFinite(v) && v >= 30 && v <= 300 ? v : null;
}

// Per-channel PCM on one sample axis.
class Timeline {
  start = 0;
  len = 0;

  constructor(channels) {
    this.ch = Array.from({ length: channels }, () => new Float32Array(1 << 16));
  }

  get end() {
    return this.start + this.len;
  }

  append(sample, data) {
    if (sample < this.end) this.truncate(sample);
    const gap = sample - this.end;
    const frames = data[0].length;
    this.#reserve(this.len + gap + frames);
    for (let c = 0; c < this.ch.length; c++) {
      if (gap > 0) this.ch[c].fill(0, this.len, this.len + gap);
      this.ch[c].set(data[c], this.len + gap);
    }
    this.len += gap + frames;
  }

  truncate(at) {
    if (at < this.end) this.len = Math.max(0, at - this.start);
  }

  dropBefore(sample) {
    const n = Math.min(this.len, sample - this.start);
    if (n < 1 << 16 && n < this.len) return;
    if (n <= 0) return;
    for (const b of this.ch) b.copyWithin(0, n, this.len);
    this.start += n;
    this.len -= n;
  }

  read(c, from, out) {
    const buf = this.ch[c];
    const off = from - this.start;
    for (let i = 0; i < out.length; i++) {
      const j = off + i;
      out[i] = j >= 0 && j < this.len ? buf[j] : 0;
    }
    return out;
  }

  #reserve(n) {
    const cur = this.ch[0].length;
    if (n <= cur) return;
    let cap = cur;
    while (cap < n) cap *= 2;
    this.ch = this.ch.map((b) => {
      const next = new Float32Array(cap);
      next.set(b.subarray(0, this.len));
      return next;
    });
  }
}

// One value per analysis step j, kept from `base` on.
class Series {
  base = 0;
  len = 0;

  constructor(Type) {
    this.buf = new Type(1024);
  }

  get end() {
    return this.base + this.len;
  }

  at(j) {
    const i = j - this.base;
    return i >= 0 && i < this.len ? this.buf[i] : 0;
  }

  reset(j) {
    this.base = j;
    this.len = 0;
  }

  push(v) {
    if (this.len === this.buf.length) {
      const next = new this.buf.constructor(this.buf.length * 2);
      next.set(this.buf);
      this.buf = next;
    }
    this.buf[this.len++] = v;
  }

  truncate(j) {
    if (j <= this.base) this.reset(j);
    else this.len = Math.min(this.len, j - this.base);
  }

  dropBefore(j) {
    const n = Math.min(this.len, j - this.base);
    if (n <= 0) return;
    this.buf.copyWithin(0, n, this.len);
    this.base += n;
    this.len -= n;
  }
}

// Bin -> band for the onset curve: linear below 250 Hz, then six bands per octave up to 16 kHz.
function onsetBands(n, rate) {
  const map = new Int16Array(n / 2 + 1).fill(-1);
  let band = -1;
  let edge = 0;
  for (let k = 1; k <= n / 2; k++) {
    const f = k * rate / n;
    if (f < ODF_MIN_HZ || f > 16_000) continue;
    if (band < 0 || f >= edge) {
      band++;
      edge = Math.max(f + rate / n, f * 2 ** (1 / 6));
    }
    map[k] = band;
  }
  return map;
}

function deinterleave(pcm, channels) {
  const frames = Math.floor(pcm.length / (4 * channels));
  const out = Array.from({ length: channels }, () => new Float32Array(frames));
  const scale = 1 / 2 ** 31;
  for (let i = 0, p = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++, p += 4) out[c][i] = pcm.readInt32LE(p) * scale;
  }
  return out;
}

function insertSorted(events, e) {
  let i = events.length;
  while (i > 0 && events[i - 1].key > e.key) i--;
  events.splice(i, 0, e);
}

// Tempo (comb over the onset autocorrelation, log-Gaussian prior) and beat phase (comb, then a PLL) on the onset curve.
class BeatTracker {
  constructor(fps) {
    this.fps = fps;
    this.tauMin = 60 * fps / BPM_MAX;
    this.tauMax = 60 * fps / BPM_MIN;
    this.reset(0, null);
  }

  reset(from, bpm) {
    this.acqFrom = from;
    this.lastBeat = null;
    this.tau = null;
    this.tempoAt = -Infinity;
    this.coast = 0;
    this.bpm = bpm;
  }

  tempo(odf, from, to) {
    const a = Math.floor(from);
    const len = Math.floor(to) - a;
    if (len < 2 * this.tauMin) return this.tau ?? 60 * this.fps / (this.bpm ?? BPM_DEFAULT);
    let mean = 0;
    for (let i = a; i < a + len; i++) mean += odf(i);
    mean /= len;
    const x = new Float64Array(len);
    for (let i = 0; i < len; i++) x[i] = odf(a + i) - mean;
    const maxLag = Math.min(len - 1, Math.ceil(4 * this.tauMax));
    const acf = new Float64Array(maxLag + 2);
    for (let l = 1; l <= maxLag; l++) {
      let s = 0;
      for (let i = 0; i + l < len; i++) s += x[i] * x[i + l];
      acf[l] = s / (len - l);
    }
    const at = (lag) => {
      const i = Math.floor(lag);
      return i + 1 > maxLag ? 0 : acf[i] + (lag - i) * (acf[i + 1] - acf[i]);
    };
    const centre = 60 * this.fps / (this.bpm ?? BPM_DEFAULT);
    const sigma = this.bpm ? PRIOR_SIGMA_DB : PRIOR_SIGMA_FREE;
    let best = centre;
    let bestScore = -Infinity;
    for (let tau = this.tauMin; tau <= this.tauMax; tau += 0.1) {
      let s = 0;
      let k = 1;
      for (; k <= 4 && k * tau <= Math.min(maxLag, len * 0.6); k++) s += at(k * tau);
      if (k === 1) continue;
      s /= k - 1;
      let w = Math.exp(-0.5 * (Math.log2(tau / centre) / sigma) ** 2);
      if (this.tau) w *= 0.5 + Math.exp(-0.5 * (Math.log2(tau / this.tau) / CONTINUITY_SIGMA) ** 2);
      const score = s > 0 ? s * w : s / w;
      if (score > bestScore) {
        bestScore = score;
        best = tau;
      }
    }
    return best;
  }

  // Runs as far as the onset curve allows; returns { beats, final } where no beat can still appear before frame final.
  run(odf, avail, ended, segEnd) {
    const beats = [];
    for (;;) {
      const final = this.lastBeat === null ? this.#acquire(odf, avail, ended, segEnd, beats) : this.#follow(odf, avail, ended, segEnd, beats);
      if (final !== null) return { beats, final };
    }
  }

  #acquire(odf, avail, ended, segEnd, beats) {
    const need = Math.min(this.acqFrom + Math.ceil(ACQUIRE_S * this.fps), segEnd);
    if (avail < need && !ended) return this.acqFrom;
    const end = Math.min(need, avail);
    if (end - this.acqFrom < 2 * this.tauMin) {
      if (end >= segEnd) return segEnd;
      return ended ? Infinity : this.acqFrom;
    }
    if (!this.#active(odf, this.acqFrom, end)) {
      this.acqFrom = Math.max(this.acqFrom + 1, Math.floor(end - ACQUIRE_S * this.fps / 2));
      return end >= segEnd ? segEnd : null;
    }
    this.tau = this.tempo(odf, this.acqFrom, end);
    this.tempoAt = this.acqFrom;
    let first = this.#phase(odf, this.acqFrom, end);
    while (first + this.tau < end && this.#onsetNear(odf, first, 0.2 * this.tau, end) < 0) first += this.tau;
    beats.push({ frame: first, tau: this.tau });
    this.lastBeat = first;
    this.coast = 0;
    return null;
  }

  #follow(odf, avail, ended, segEnd, beats) {
    const fps = this.fps;
    const p = this.lastBeat + this.tau;
    const w = 0.2 * this.tau;
    if (p >= segEnd) return segEnd;
    if (avail < Math.min(p + w + 2, segEnd) && !ended) return p - w;
    if (p >= avail) return ended ? Infinity : p - w;
    if (p - this.tempoAt >= fps) {
      this.tau = this.tempo(odf, Math.max(0, p - TEMPO_BACK_S * fps), Math.min(avail, segEnd, p + TEMPO_AHEAD_S * fps));
      this.tempoAt = p;
    }
    const m = this.#onsetNear(odf, p, w, Math.min(avail, segEnd));
    let beat = p;
    if (m >= 0 && odf(m) > this.#localMean(odf, p, this.tau, avail) + ACTIVITY) {
      beat = p + PLL_GAIN * (refine(odf, m) - p);
      this.coast = 0;
    } else if (++this.coast > MAX_COAST) {
      this.reset(Math.ceil(p), this.bpm);
      return null;
    }
    beats.push({ frame: beat, tau: this.tau });
    this.lastBeat = beat;
    return null;
  }

  #onsetNear(odf, p, w, limit) {
    let m = -1;
    let best = 0;
    for (let i = Math.max(0, Math.ceil(p - w)); i <= Math.min(Math.floor(p + w), limit - 1); i++) {
      const v = odf(i) * Math.exp(-0.5 * ((i - p) / (0.5 * w)) ** 2);
      if (v > best && odf(i) > 4 * ACTIVITY) {
        best = v;
        m = i;
      }
    }
    return m;
  }

  #active(odf, a, b) {
    let s = 0;
    for (let i = a; i < b; i++) s = Math.max(s, odf(i));
    return s > 4 * ACTIVITY;
  }

  #localMean(odf, p, tau, avail) {
    const a = Math.max(0, Math.floor(p - tau));
    const b = Math.min(avail, Math.ceil(p + tau));
    let s = 0;
    for (let i = a; i < b; i++) s += odf(i);
    return b > a ? s / (b - a) : 0;
  }

  #phase(odf, a, b) {
    const tau = this.tau;
    let best = a;
    let bestScore = -Infinity;
    for (let phi = 0; phi < tau; phi += 0.5) {
      let s = 0;
      for (let t = a + phi; t < b; t += tau) {
        const i = Math.round(t);
        s += Math.max(odf(i - 1), odf(i), odf(i + 1));
      }
      if (s > bestScore) {
        bestScore = s;
        best = a + phi;
      }
    }
    let m = Math.round(best);
    for (let i = m - 1; i <= m + 1; i++) if (i >= a && odf(i) > odf(m)) m = i;
    return refine(odf, m);
  }
}

function refine(odf, m) {
  const a = odf(m - 1);
  const b = odf(m);
  const c = odf(m + 1);
  const d = a - 2 * b + c;
  return d < 0 ? m + Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / d)) : m;
}

// Sample-domain analysis of one timeline (one GroupStream epoch). Lazy: runs only as far as advance() is asked.
// Every value combines channels by averaging their power, and each window stands alone: nothing is smoothed across
// windows.
export class Analyser {
  constructor(rate, { channels = 2 } = {}) {
    this.rate = rate;
    this.channels = channels;
    this.n = fftSize(rate);
    this.fft = new FFT(this.n);
    this.pow = new Float64Array(this.n / 2 + 1);
    this.chPow = new Float64Array(this.n / 2 + 1);
    this.win = new Float32Array(this.n);
    const w = this.fft.window;
    const sumW2 = w.reduce((s, x) => s + x * x, 0);
    // |X_k|^2 * binScale over the one-sided spectrum adds up to the window-weighted mean square.
    this.binScale = 2 / (this.n * sumW2);
    this.energyWeights = w.map((x) => x * x / sumW2);
    this.aw = new Float64Array(this.n / 2 + 1);
    for (let k = 1; k <= this.n / 2; k++) this.aw[k] = aWeightGain(k * rate / this.n);
    this.kBiquads = kWeightBiquads(rate);
    this.kSettle = this.n;
    this.maxWindow = this.n;
    this.kx = new Float32Array(0);
    this.kAcc = new Float64Array(0);
    this.peakHop = Math.round(rate / PEAK_CHECKS_PER_S);
    this.peakBaseline = Math.round(PEAK_BASELINE_S * rate / this.peakHop);
    this.peakGap = PEAK_GAP_S * rate / this.peakHop;
    this.energy = new Series(Float64Array);
    this.peakNext = 0;
    this.lastPeak = -Infinity;
    this.peakFinal = 0;
    this.nOdf = this.n / 2;
    this.hop = this.nOdf / 4;
    this.fftOdf = new FFT(this.nOdf);
    this.magOdf = new Float64Array(this.nOdf / 2 + 1);
    this.powOdf = new Float64Array(this.nOdf / 2 + 1);
    this.winOdf = new Float32Array(this.nOdf);
    this.odfBands = onsetBands(this.nOdf, rate);
    this.odfBandCount = Math.max(...this.odfBands) + 1;
    this.bandSum = new Float64Array(this.odfBandCount);
    this.bandWidth = new Float64Array(this.odfBandCount);
    for (const b of this.odfBands) if (b >= 0) this.bandWidth[b]++;
    this.fps = rate / this.hop;
    // Calibrated on clicks (test/sendspin-visualizer.test.mjs): the log-flux peak leads the transient by about a quarter window.
    this.onsetOffset = Math.round(this.nOdf / 4);
    this.buf = new Timeline(channels);
    this.ended = false;
    this.segments = [];
    this.events = [];
    this.needs = { frames: false, power: false, windows: new Set(), beats: false, peaks: false, rate: 1, spectra: new Map() };
    this.nextCentre = 0;
    this.odf = new Series(Float32Array);
    this.yA = new Float64Array(this.odfBandCount);
    this.yB = new Float64Array(this.odfBandCount);
    this.prevY = null;
    this.tracker = new BeatTracker(this.fps);
    this.beatFinal = 0;
  }

  get decodedEnd() {
    return this.buf.end;
  }

  // Loudness covers about 40 ms, or the time between two frames at the client's rate_max when that is longer.
  loudnessWindow(rateMax) {
    return Math.max(this.n, Math.ceil(this.rate / rateMax));
  }

  push(item) {
    if (item.trackStart) this.segment(item.sample, trackBpm(item.track));
    this.buf.append(item.sample, deinterleave(item.pcm, this.channels));
  }

  segment(sample, bpm) {
    this.segments = this.segments.filter((s) => s.sample < sample);
    this.segments.push({ sample, bpm });
  }

  end() {
    this.ended = true;
  }

  configure({ frames = false, power = false, windows = new Set(), beats = false, peaks = false, rate = 1, spectra = new Map() }) {
    if (beats && !this.needs.beats) {
      const j = Math.ceil(this.nextCentre / this.hop);
      this.odf.reset(j);
      this.prevY = j <= 0 ? this.yB.fill(0) : null;
      this.tracker.reset(j, this.#segmentAt(j * this.hop)?.bpm ?? null);
      this.beatFinal = j * this.hop;
    }
    // Starts from the oldest audio still held, so a client joining now gets the peaks still ahead of it.
    if (peaks && !this.needs.peaks) {
      this.peakNext = Math.max(0, Math.ceil(this.buf.start / this.peakHop));
      this.energy.reset(this.peakNext);
      this.lastPeak = -Infinity;
      this.peakFinal = this.peakNext * this.peakHop;
    }
    for (const [key, sp] of spectra) {
      if (!this.needs.spectra.has(key)) this.needs.spectra.set(key, { sp, bands: binWeights(sp, this.n, this.rate) });
    }
    for (const key of [...this.needs.spectra.keys()]) if (!spectra.has(key)) this.needs.spectra.delete(key);
    this.maxWindow = Math.max(this.n, ...windows);
    if (windows.size && this.kx.length !== this.kSettle + this.maxWindow) {
      this.kx = new Float32Array(this.kSettle + this.maxWindow);
      this.kAcc = new Float64Array(this.kSettle + this.maxWindow);
    }
    this.needs = { ...this.needs, frames, power, windows, beats, peaks, rate };
  }

  // A timeline cut: everything from `cut` on is replaced by new audio (GroupStream.replaceUpcoming).
  truncate(cut) {
    this.buf.truncate(cut);
    this.ended = false;
    this.segments = this.segments.filter((s) => s.sample < cut);
    this.events = this.events.filter((e) => e.sample < cut);
    if (this.nextCentre >= cut) this.nextCentre = Math.min(this.nextCentre, this.#gridAtOrAfter(cut));
    const jp = Math.ceil(cut / this.peakHop);
    if (this.peakNext > jp) {
      this.peakNext = jp;
      this.energy.truncate(jp);
    }
    const peaks = this.events.filter((e) => e.kind === KIND.peak);
    this.lastPeak = peaks.length ? peaks.at(-1).sample / this.peakHop : -Infinity;
    this.peakFinal = Math.min(this.peakFinal, cut);
    const j = Math.ceil(cut / this.hop);
    if (this.odf.end > j) {
      this.odf.truncate(j);
      this.prevY = null;
    }
    const beats = this.events.filter((e) => e.kind === KIND.beat);
    const lastBeat = beats.at(-1);
    const seg = this.#segmentAt(cut - 1);
    if (lastBeat && (!seg || lastBeat.sample >= seg.sample)) {
      this.tracker.lastBeat = lastBeat.frame;
      this.tracker.tau = lastBeat.tau;
      this.tracker.coast = 0;
    } else {
      this.tracker.reset(Math.max(this.odf.base, Math.ceil((seg?.sample ?? 0) / this.hop)), seg?.bpm ?? null);
    }
    this.beatFinal = Math.min(this.beatFinal, cut);
  }

  #gridAtOrAfter(sample) {
    let c = this.nextCentre;
    const step = this.rate / this.needs.rate;
    while (c - step >= sample) c -= step;
    return c;
  }

  // Events with a sample before the returned bound are final for clients that asked for `types`.
  finalFor(types) {
    let f = Infinity;
    if (types.some((t) => PERIODIC.includes(t))) f = Math.min(f, this.ended && this.nextCentre >= this.buf.end ? Infinity : Math.round(this.nextCentre));
    if (types.includes('peak')) f = Math.min(f, this.peakFinal);
    if (types.includes('beat')) f = Math.min(f, this.beatFinal);
    return f;
  }

  advance(target) {
    const end = this.buf.end;
    if (this.needs.frames) {
      const half = Math.max(this.n / 2, this.needs.windows.size ? Math.ceil(this.maxWindow / 2) : 0);
      const stop = Math.min(target, this.ended ? end : end - half);
      const step = this.rate / this.needs.rate;
      while (this.nextCentre < stop) {
        this.#frame(Math.round(this.nextCentre));
        this.nextCentre += step;
      }
      if (this.ended && this.nextCentre >= end) this.nextCentre = Math.max(this.nextCentre, end);
    } else {
      this.nextCentre = Math.max(this.nextCentre, Math.min(target, end));
    }
    if (this.needs.peaks) this.#peaks(target);
    else this.peakFinal = Infinity;
    if (this.needs.beats) this.#onsets(target);
    else this.beatFinal = Infinity;
  }

  idle(sample) {
    this.nextCentre = Math.max(this.nextCentre, sample);
    this.prune(sample);
  }

  prune(beforeSample) {
    this.buf.dropBefore(beforeSample - 2 * this.n - this.kSettle - this.maxWindow);
    let i = 0;
    while (i < this.events.length && this.events[i].sample < beforeSample) i++;
    if (i) this.events.splice(0, i);
    this.energy.dropBefore(Math.floor((beforeSample - 2 * this.n) / this.peakHop) - this.peakBaseline);
    this.odf.dropBefore(Math.floor((beforeSample - 2 * this.n) / this.hop) - Math.ceil((TEMPO_BACK_S + 1) * this.fps));
  }

  #segmentAt(sample) {
    let s = null;
    for (const x of this.segments) if (x.sample <= sample) s = x;
    return s;
  }

  #frame(centre) {
    let freq = null;
    let amp = 0;
    let spectra = new Map();
    if (this.needs.power) {
      this.#powerSpectrum(centre);
      ({ freq, amp } = this.#fPeak());
      spectra = this.#spectra();
    }
    insertSorted(this.events, {
      key: centre * 4 + KIND.frame, sample: centre, kind: KIND.frame, loudness: this.#loudness(centre), freq, amp, spectra,
    });
  }

  // Power per FFT bin of the Hann window centred on `centre`, averaged over channels; the bins add up to the
  // window-weighted mean square, so a full-scale square wave sums to 1 (0 dB).
  #powerSpectrum(centre) {
    const { n, pow, chPow, channels } = this;
    pow.fill(0);
    for (let c = 0; c < channels; c++) {
      this.fft.power(this.buf.read(c, centre - n / 2, this.win), chPow);
      for (let k = 0; k <= n / 2; k++) pow[k] += chPow[k];
    }
    const scale = this.binScale / channels;
    for (let k = 0; k <= n / 2; k++) pow[k] *= scale;
    pow[0] /= 2;
    pow[n / 2] /= 2;
  }

  // The dominant FFT bin after A-weighting. Its level sums the A-weighted power within two bins of it, which holds
  // all but 0.002 dB of a sine's Hann main lobe wherever the sine falls between bins.
  #fPeak() {
    const { pow, aw, n } = this;
    const weighted = (k) => pow[k] * aw[k];
    let idx = 1;
    for (let k = 2; k <= n / 2; k++) if (weighted(k) > weighted(idx)) idx = k;
    let power = 0;
    for (let k = Math.max(0, idx - 2); k <= Math.min(n / 2, idx + 2); k++) power += weighted(k);
    let delta = 0;
    if (idx < n / 2 && weighted(idx) > 0) {
      const a = Math.log(weighted(idx - 1) + 1e-30);
      const b = Math.log(weighted(idx));
      const c = Math.log(weighted(idx + 1) + 1e-30);
      const d = a - 2 * b + c;
      if (d < 0) delta = Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / d));
    }
    const amp = dbScale(power);
    const freq = amp ? Math.min(65535, Math.round((idx + delta) * this.rate / n)) : 0;
    return { freq, amp: freq ? amp : 0 };
  }

  // Unweighted: each display bin sums the power of the FFT bins it overlaps, split by overlap in Hz.
  #spectra() {
    const { pow } = this;
    const spectra = new Map();
    for (const [key, { bands }] of this.needs.spectra) {
      const out = new Array(bands.length);
      for (let i = 0; i < bands.length; i++) {
        const { ks, ws } = bands[i];
        let p = 0;
        for (let m = 0; m < ks.length; m++) p += ws[m] * pow[ks[m]];
        out[i] = dbScale(p);
      }
      spectra.set(key, out);
    }
    return spectra;
  }

  // K-weighted mean square (ITU-R BS.1770 filter and -0.691 dB offset, channels averaged) over each requested window
  // centred on `centre`. The filter runs from rest over kSettle earlier samples so it has settled by the window.
  #loudness(centre) {
    const out = new Map();
    const { windows } = this.needs;
    if (!windows.size) return out;
    const { kx, kAcc, kSettle, maxWindow, channels } = this;
    const from = centre - Math.floor(maxWindow / 2) - kSettle;
    kAcc.fill(0);
    for (let c = 0; c < channels; c++) addKWeightedPower(this.buf.read(c, from, kx), this.kBiquads, kAcc, K_OFFSET / channels);
    for (const w of windows) {
      const a = kSettle + Math.floor(maxWindow / 2) - Math.floor(w / 2);
      let s = 0;
      for (let i = a; i < a + w; i++) s += kAcc[i];
      out.set(w, dbScale(s / w));
    }
    return out;
  }

  // Unweighted energy of the Hann window centred on `centre`, as a mean square averaged over channels.
  #energyAt(centre) {
    const { n, energyWeights: w } = this;
    let e = 0;
    for (let c = 0; c < this.channels; c++) {
      const x = this.buf.read(c, centre - n / 2, this.win);
      for (let i = 0; i < n; i++) e += w[i] * x[i] * x[i];
    }
    return e / this.channels;
  }

  // Every peakHop: a peak when the energy is more than PEAK_RATIO above its mean over the preceding ~300 ms, at
  // least PEAK_GAP_S after the previous one; strength grows linearly with that ratio from 1 at 1.6 to 255 at 7.6.
  #peaks(target) {
    const { peakHop: hop, energy } = this;
    const end = this.buf.end;
    const stop = Math.min(target, this.ended ? end : end - this.n / 2);
    for (; this.peakNext * hop < stop; this.peakNext++) {
      const j = this.peakNext;
      const e = this.#energyAt(j * hop);
      const from = Math.max(energy.base, j - this.peakBaseline);
      let sum = 0;
      for (let i = from; i < j; i++) sum += energy.at(i);
      energy.push(e);
      if (j <= from || j - this.lastPeak < this.peakGap) continue;
      const ratio = e / Math.max(sum / (j - from), 1e-12);
      if (ratio <= PEAK_RATIO) continue;
      this.lastPeak = j;
      const strength = Math.min(255, Math.max(1, Math.round(1 + 254 * (ratio - PEAK_RATIO) / (PEAK_RATIO_MAX - PEAK_RATIO))));
      const sample = j * hop;
      insertSorted(this.events, { key: sample * 4 + KIND.peak, sample, kind: KIND.peak, strength });
    }
    this.peakFinal = this.ended && this.peakNext * hop >= end ? Infinity : this.peakNext * hop;
  }

  #odfAt = (j) => this.odf.at(j);

  // Onset curve on per-band magnitudes, the power of the channels averaged.
  #odfMagnitudes(from) {
    const { magOdf, powOdf, channels } = this;
    magOdf.fill(0);
    for (let c = 0; c < channels; c++) {
      this.fftOdf.power(this.buf.read(c, from, this.winOdf), powOdf);
      for (let k = 0; k < magOdf.length; k++) magOdf[k] += powOdf[k];
    }
    for (let k = 0; k < magOdf.length; k++) magOdf[k] = Math.sqrt(magOdf[k] / channels);
    return magOdf;
  }

  #onsets(target) {
    const { nOdf, hop } = this;
    const end = this.buf.end;
    const limit = Math.min(target + LOOKAHEAD_S * this.rate, this.ended ? end + nOdf / 2 : end - nOdf / 2);
    const { odfBands, bandSum, bandWidth, odfBandCount: nb } = this;
    const g = ODF_GAMMA / (nOdf / 4);
    for (let j = this.odf.end; j * hop < limit; j = this.odf.end) {
      const mag = this.#odfMagnitudes(j * hop - nOdf / 2);
      bandSum.fill(0);
      for (let k = 1; k <= nOdf / 2; k++) if (odfBands[k] >= 0) bandSum[odfBands[k]] += mag[k];
      const prev = this.prevY;
      const y = prev === this.yA ? this.yB : this.yA;
      let flux = 0;
      for (let b = 0; b < nb; b++) {
        y[b] = Math.log1p(g * bandSum[b] / bandWidth[b]);
        if (prev && y[b] > prev[b]) flux += y[b] - prev[b];
      }
      this.prevY = y;
      this.odf.push(flux / nb);
    }
    const avail = this.odf.end;
    this.#beats(avail, this.ended && avail * hop >= end);
  }

  #beats(avail, done) {
    const odf = this.#odfAt;
    for (;;) {
      const pos = (this.tracker.lastBeat ?? this.tracker.acqFrom) * this.hop;
      const seg = this.#segmentAt(Math.max(0, pos));
      const next = this.segments.find((s) => s.sample > pos);
      if (seg && this.tracker.bpm !== seg.bpm && this.tracker.lastBeat === null) this.tracker.bpm = seg.bpm;
      const segEnd = next ? Math.ceil(next.sample / this.hop) : Infinity;
      const { beats, final } = this.tracker.run(odf, avail, done, segEnd);
      for (const { frame, tau } of beats) {
        const sample = Math.max(0, Math.round(frame * this.hop) + this.onsetOffset);
        if (done && sample >= this.buf.end) continue;
        insertSorted(this.events, { key: sample * 4 + KIND.beat, sample, kind: KIND.beat, frame, tau });
      }
      if (next && final >= segEnd && (avail >= segEnd || done)) {
        this.tracker.reset(segEnd, next.bpm);
        continue;
      }
      this.beatFinal = final === Infinity ? Infinity : Math.max(0, Math.floor((final - 1) * this.hop) + this.onsetOffset);
      return;
    }
  }
}

export function canVisualize(member) {
  return Boolean(member && member.isOpen !== false && member.state?.available && member.hasRole?.('visualizer')
    && member.state.roles?.visualizer && member.info?.visualizer?.bufferCapacity > 0);
}

const hasVisStream = (member) => member.activeStreams.includes('visualizer');
const sameConfig = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// The visualizer role for one room: listens to its GroupStream's master PCM tap, analyses once for every member and
// sends each member the types it asked for on the audio's own timeline.
export class RoomVisualizer {
  #stream;
  #now;
  #log;
  #opts;
  #members = new Map();
  #an = null;
  #timer = null;
  #handlers;

  constructor(stream, { now, logger = null, leadMs = LEAD_MS, tickMs = TICK_MS, joinMarginMs = JOIN_MARGIN_MS } = {}) {
    this.#stream = stream;
    this.#now = now;
    this.#log = logger;
    this.#opts = { leadUs: leadMs * 1000, tickMs, joinMarginUs: joinMarginMs * 1000 };
    this.#handlers = {
      epoch: ({ rate }) => this.#onEpoch(rate),
      pcm: (item) => this.#onPcm(item),
      'pcm-end': () => this.#an?.end(),
      cut: (sample) => this.#onCut(sample),
      stop: () => this.#onStop(),
    };
    for (const [ev, fn] of Object.entries(this.#handlers)) stream.on(ev, this.#guard(ev, fn));
  }

  get memberIds() {
    return [...this.#members.keys()];
  }

  has(clientId) {
    return this.#members.has(clientId);
  }

  stats() {
    return [...this.#members.values()].map((v) => ({
      clientId: v.member.clientId, config: v.config, sent: v.sent, dropped: v.dropped, bufferedBytes: v.bytes, active: v.active,
    }));
  }

  // Idempotent: a member whose visualizer stream went away (activation change, park) is started again as a late joiner.
  addMember(member) {
    if (!canVisualize(member)) return false;
    let v = this.#members.get(member.clientId);
    if (!v) {
      v = { member, config: null, active: false, sent: 0, dropped: 0, inflight: [], bytes: 0, lastKey: -1, lastTs: -Infinity, lastPeriodicTs: -Infinity };
      this.#members.set(member.clientId, v);
    }
    v.config = streamConfig(member.state.roles.visualizer);
    if (this.#an && !(v.active && hasVisStream(member))) this.#start(v, true);
    this.#configure();
    return this.#members.has(member.clientId);
  }

  removeMember(clientId, { end = true } = {}) {
    const v = this.#members.get(clientId);
    if (!v) return;
    this.#members.delete(clientId);
    if (end && v.active && v.member.isOpen !== false && hasVisStream(v.member)) this.#call(v, () => v.member.streamEnd(['visualizer']));
    this.#configure();
  }

  // client/state: a changed request becomes an in-place stream/start; frames after it follow the new configuration.
  memberChanged(clientId) {
    const v = this.#members.get(clientId);
    if (!v) return;
    if (!canVisualize(v.member)) {
      this.removeMember(clientId);
      return;
    }
    const config = streamConfig(v.member.state.roles.visualizer);
    if (sameConfig(config, v.config)) return;
    v.config = config;
    if (v.active && hasVisStream(v.member)) this.#call(v, () => v.member.streamStart({ visualizer: config }));
    this.#configure();
  }

  close() {
    this.#onStop();
    for (const [ev, fn] of Object.entries(this.#handlers)) this.#stream.off(ev, fn);
    this.#members.clear();
  }

  #guard(ev, fn) {
    const wrapped = (...args) => {
      try {
        fn(...args);
      } catch (err) {
        this.#log?.warn?.(`[sendspin] visualizer ${ev} failed: ${err.message}`);
      }
    };
    this.#handlers[ev] = wrapped;
    return wrapped;
  }

  #call(v, fn) {
    try {
      return fn();
    } catch (err) {
      this.#log?.warn?.(`[sendspin] ${v.member.clientId.slice(0, 8)} dropped from the visualizer stream: ${err.message}`);
      this.#members.delete(v.member.clientId);
      this.#configure();
      return undefined;
    }
  }

  #reset(v) {
    v.inflight = [];
    v.bytes = 0;
    v.lastKey = -1;
    v.lastTs = -Infinity;
    v.lastPeriodicTs = -Infinity;
    v.lastSentKey = -1;
  }

  #start(v, late) {
    this.#reset(v);
    if (this.#call(v, () => v.member.streamStart({ visualizer: v.config })) === undefined) return;
    v.active = true;
    const t0 = this.#stream.t0;
    if (late && t0 !== null) {
      const from = Math.max(0, this.#now() + this.#opts.joinMarginUs - t0);
      v.lastKey = Math.ceil(from * this.#an.rate / 1_000_000) * 4 - 1;
    }
    this.#kick();
  }

  #onEpoch(rate) {
    this.#an = new Analyser(rate);
    for (const v of [...this.#members.values()]) {
      if (!canVisualize(v.member)) {
        this.#members.delete(v.member.clientId);
        continue;
      }
      if (v.active && hasVisStream(v.member)) {
        this.#reset(v);
        this.#call(v, () => v.member.streamClear({ roles: ['visualizer'] }));
      } else {
        this.#start(v, false);
      }
    }
    this.#configure();
    this.#kick();
  }

  // The PCM is kept even with nobody watching, so a visualizer that joins mid-track can be served from the read-ahead.
  #onPcm(item) {
    const an = this.#an;
    if (!an) return;
    an.push(item);
    const t0 = this.#stream.t0;
    if (this.#members.size || t0 === null) return;
    const at = Math.floor(Math.max(0, this.#now() - t0) * an.rate / 1_000_000);
    an.idle(at);
  }

  #onStop() {
    clearTimeout(this.#timer);
    this.#timer = null;
    this.#an = null;
    for (const v of [...this.#members.values()]) {
      if (v.active && v.member.isOpen !== false && hasVisStream(v.member)) this.#call(v, () => v.member.streamEnd(['visualizer']));
      v.active = false;
      this.#reset(v);
    }
  }

  // Frames from `cut` on were analysed from audio that will not play: withdraw what was sent (stream/clear
  // from_timestamp), keep everything before it.
  #onCut(cut) {
    const an = this.#an;
    if (!an) return;
    an.truncate(cut);
    const t0 = this.#stream.t0;
    const cutKey = cut * 4;
    for (const v of [...this.#members.values()]) {
      if (v.lastKey < cutKey) continue;
      v.lastKey = cutKey - 1;
      if (t0 === null || !v.active || !hasVisStream(v.member)) continue;
      const from = t0 + samplesToUs(cut, an.rate);
      v.inflight = v.inflight.filter((f) => f.ts < from);
      v.bytes = v.inflight.reduce((s, f) => s + f.size, 0);
      v.lastTs = Math.min(v.lastTs, from);
      const periodic = v.inflight.filter((f) => f.periodic);
      if (v.lastPeriodicTs >= from) v.lastPeriodicTs = periodic.length ? periodic.at(-1).ts : -Infinity;
      if (v.lastSentKey >= cutKey) this.#call(v, () => v.member.streamClear({ roles: ['visualizer'], fromTimestamp: from }));
    }
    this.#kick();
  }

  #configure() {
    const an = this.#an;
    if (!an) return;
    const live = [...this.#members.values()].map((v) => v.config).filter(Boolean);
    const types = new Set(live.flatMap((c) => c.types));
    const spectra = new Map();
    for (const c of live) if (c.types.includes('spectrum')) spectra.set(spectrumKey(c.spectrum), c.spectrum);
    const periodic = live.filter((c) => c.types.some((t) => PERIODIC.includes(t)));
    an.configure({
      frames: PERIODIC.some((t) => types.has(t)),
      power: types.has('f_peak') || types.has('spectrum'),
      windows: new Set(live.filter((c) => c.types.includes('loudness')).map((c) => an.loudnessWindow(c.rate_max))),
      beats: types.has('beat'),
      peaks: types.has('peak'),
      rate: periodic.length ? Math.max(...periodic.map((c) => c.rate_max)) : 1,
      spectra,
    });
  }

  #kick() {
    if (this.#timer || !this.#an) return;
    this.#timer = setTimeout(() => this.#pace(), 0);
    this.#timer.unref?.();
  }

  #pace() {
    this.#timer = null;
    const an = this.#an;
    if (!an || !this.#members.size) return;
    const t0 = this.#stream.t0;
    if (t0 !== null) {
      const now = this.#now();
      const horizon = now + this.#stream.sendAheadUs + this.#opts.leadUs;
      const toSample = (us) => Math.floor(Math.max(0, us - t0) * an.rate / 1_000_000);
      an.advance(toSample(horizon) + 1);
      for (const v of [...this.#members.values()]) if (v.active) this.#send(v, an, t0, now, horizon);
      an.prune(toSample(now - KEEP_BEHIND_MS * 1000));
    }
    this.#timer = setTimeout(() => this.#pace(), this.#opts.tickMs);
    this.#timer.unref?.();
  }

  #messages(v, e, ts) {
    const types = v.config.types;
    if (e.kind === KIND.beat) return types.includes('beat') ? [encodeVisBeat(ts, false)] : [];
    if (e.kind === KIND.peak) return types.includes('peak') ? [encodeVisPeak(ts, e.strength)] : [];
    if (ts - v.lastPeriodicTs < 1_000_000 / v.config.rate_max - 100) return [];
    const out = [];
    // A frame analysed before this client's request arrived may lack its window or its power spectrum.
    const loudness = e.loudness.get(this.#an.loudnessWindow(v.config.rate_max)) ?? e.loudness.values().next().value;
    if (types.includes('loudness') && loudness !== undefined) out.push(encodeVisLoudness(ts, loudness));
    if (types.includes('f_peak') && e.freq !== null) out.push(encodeVisFPeak(ts, e.freq, e.amp));
    if (types.includes('spectrum')) {
      const bins = e.spectra.get(spectrumKey(v.config.spectrum));
      if (bins) out.push(encodeVisSpectrum(ts, bins));
    }
    return out;
  }

  #send(v, an, t0, now, horizon) {
    if (!hasVisStream(v.member)) {
      v.active = false;
      return;
    }
    const cap = v.member.info.visualizer.bufferCapacity;
    while (v.inflight.length && v.inflight[0].ts <= now) v.bytes -= v.inflight.shift().size;
    const final = an.finalFor(v.config.types);
    const events = an.events;
    let lo = 0;
    let hi = events.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (events[mid].key <= v.lastKey) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < events.length; i++) {
      const e = events[i];
      if (e.sample >= final) return;
      const ts = t0 + samplesToUs(e.sample, an.rate);
      if (ts > horizon) return;
      if (ts < now) {
        v.lastKey = e.key;
        v.dropped++;
        continue;
      }
      const msgs = this.#messages(v, e, ts);
      const size = msgs.reduce((s, m) => s + m.length, 0);
      if (size > cap) {
        v.lastKey = e.key;
        v.dropped++;
        continue;
      }
      if (v.bytes + size > cap) return;
      v.lastKey = e.key;
      if (!msgs.length) continue;
      for (const m of msgs) if (this.#call(v, () => v.member.sendBinary(m)) === undefined) return;
      const periodic = e.kind === KIND.frame;
      if (periodic) v.lastPeriodicTs = ts;
      v.inflight.push({ ts, size, periodic });
      v.bytes += size;
      v.lastTs = ts;
      v.lastSentKey = e.key;
      v.sent += msgs.length;
    }
  }
}
