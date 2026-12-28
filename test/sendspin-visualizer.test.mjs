import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { GroupStream, serverNow } from '../src/sendspin/scheduler.js';
import { samplesToUs } from '../src/sendspin/audio.js';
import { RoomManager } from '../src/sendspin/rooms.js';
import { IMPLEMENTED_ROLES, negotiateRoles, parseClientHello } from '../src/sendspin/connection.js';
import {
  Analyser, FFT, RoomVisualizer, aWeightDb, aWeightGain, bandEdges, binWeights, dbScale, kWeightBiquads, streamConfig, RATE_MAX_CAP,
} from '../src/sendspin/visualizer.js';
import { FakeMember, FFMPEG, PCM48, until, sleep } from './helpers/sendspin-fake-member.mjs';

const execFileP = promisify(execFile);
let dir;
const F = {};

async function signal(name, expr, seconds) {
  const file = path.join(dir, `${name}.wav`);
  await execFileP(FFMPEG, [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `aevalsrc=${expr}|${expr}:s=48000:d=${seconds}`,
    '-c:a', 'pcm_s24le', file,
  ]);
  return file;
}

async function master(file) {
  const { stdout } = await execFileP(FFMPEG, [
    '-hide_banner', '-loglevel', 'error', '-i', file, '-f', 's32le', '-c:a', 'pcm_s32le', '-ar', '48000', '-ac', '2', 'pipe:1',
  ], { encoding: 'buffer', maxBuffer: 1 << 28 });
  return stdout;
}

// Feeds a whole file through the analyser the way GroupStream does (decode-sized items), then flushes.
async function analyse(file, { rate = 30, onsets = true, display = true, spectra = new Map(), bpm = null } = {}) {
  const pcm = await master(file);
  const an = new Analyser(48000);
  an.configure({
    frames: display, power: display, windows: new Set(display ? [an.loudnessWindow(rate)] : []), beats: onsets, peaks: onsets, rate, spectra,
  });
  const step = 8192 * 8;
  for (let off = 0, sample = 0; off < pcm.length; off += step) {
    const chunk = pcm.subarray(off, off + step);
    an.push({ pcm: chunk, sample, trackStart: sample === 0, track: { item: { meta: { bpm } } } });
    sample += chunk.length / 8;
    an.advance(sample - 48000);
  }
  an.end();
  an.advance(Infinity);
  return an;
}

const toDb = (v) => v / 65535 * 60 - 60;
const clicks = (periodS, startS = 0) => `if(lt(mod(t+${periodS - startS}\\,${periodS})\\,0.004)\\,0.8*sin(2*PI*2000*t)\\,0)`;
const beatsMs = (an) => an.events.filter((e) => e.kind === 0).map((e) => e.sample / 48);

before(async () => {
  dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'sendspin-vis-'));
  F.sine1k = await signal('sine1k', '0.1*sin(2*PI*1000*t)', 1);
  F.sine3k = await signal('sine3k', '0.5*sin(2*PI*3333*t)', 1);
  F.sine2k = await signal('sine2k', '0.5*sin(2*PI*2000*t)', 1);
  F.click120 = await signal('click120', clicks(0.5, 0.25), 8);
  F.click180 = await signal('click180', clicks(1 / 3, 0.1), 8);
  F.tone2s = await signal('tone2s', '0.3*sin(2*PI*500*t)', 2);
  F.late = await signal('late', `if(gte(t\\,1)\\,${clicks(0.5)}\\,0)`, 3);
});

after(() => fsp.rm(dir, { recursive: true, force: true }));

test('FFT matches a direct DFT; A-weighting is 0 dB at 1 kHz', () => {
  const n = 64;
  const x = Float64Array.from({ length: n }, (_, i) => Math.sin(i * 0.7) + 0.3 * Math.cos(i * 2.1));
  const fft = new FFT(n);
  const mag = fft.magnitudes(x);
  for (let k = 0; k <= n / 2; k++) {
    let re = 0;
    let im = 0;
    for (let t = 0; t < n; t++) {
      re += x[t] * fft.window[t] * Math.cos(2 * Math.PI * k * t / n);
      im -= x[t] * fft.window[t] * Math.sin(2 * Math.PI * k * t / n);
    }
    assert.ok(Math.abs(Math.hypot(re, im) - mag[k]) < 1e-9);
  }
  assert.ok(Math.abs(aWeightDb(1000)) < 0.1);
  assert.ok(aWeightDb(100) < -18 && aWeightDb(100) > -20);
  assert.equal(dbScale(1), 65535);
  assert.equal(dbScale(2), 65535);
  assert.equal(dbScale(1e-6), 0);
  assert.equal(dbScale(1e-9), 0);
  assert.equal(dbScale(0.01), 43690);
});

test('loudness: a 1 kHz sine of amplitude 0.1 reads -23 dB (0 dB = full-scale square wave)', async () => {
  const an = await analyse(F.sine1k, { onsets: false });
  const frames = an.events.filter((e) => e.kind === 2).slice(5, -5);
  for (const f of frames) assert.ok(Math.abs(toDb(f.loudness.get(2048)) + 23.01) < 0.1, `loudness ${toDb(f.loudness.get(2048))}`);
});

test('f_peak: the dominant frequency within one FFT bin, amplitude on the dB scale', async () => {
  for (const [file, hz, ampDb] of [[F.sine1k, 1000, -23.01 + aWeightDb(1000)], [F.sine3k, 3333, -9.03 + aWeightDb(3333)]]) {
    const an = await analyse(file, { onsets: false });
    for (const f of an.events.filter((e) => e.kind === 2).slice(5, -5)) {
      assert.ok(Math.abs(f.freq - hz) < 48000 / 2048, `f_peak ${f.freq} for ${hz}`);
      assert.ok(Math.abs(toDb(f.amp) - ampDb) < 0.05, `amp ${toDb(f.amp)} dB, want ${ampDb}`);
    }
  }
});

test('spectrum: a 2 kHz sine lands in the display bin that holds 2 kHz, for mel, log and lin', async () => {
  const configs = ['mel', 'log', 'lin'].map((scale) => ({ n_disp_bins: 32, scale, f_min: 20, f_max: 20000 }));
  const spectra = new Map(configs.map((c) => [`${c.n_disp_bins}:${c.scale}:${c.f_min}:${c.f_max}`, c]));
  const an = await analyse(F.sine2k, { onsets: false, spectra });
  const frame = an.events.filter((e) => e.kind === 2)[15];
  for (const [key, sp] of spectra) {
    const bins = frame.spectra.get(key);
    assert.equal(bins.length, 32);
    const edges = bandEdges(32, sp.scale, 20, 20000);
    const want = edges.findIndex((e, i) => e <= 2000 && edges[i + 1] > 2000);
    const got = bins.indexOf(Math.max(...bins));
    assert.equal(got, want, `${sp.scale}: max in bin ${got}, 2 kHz is bin ${want}`);
    assert.ok(bins[got] > 55000 && bins[0] < 10000, `${sp.scale}: ${bins[got]} / ${bins[0]}`);
  }
  const lin = bandEdges(4, 'lin', 0, 400);
  assert.deepEqual([...lin], [0, 100, 200, 300, 400]);
  const log = bandEdges(2, 'log', 10, 1000);
  assert.ok(Math.abs(log[1] - 100) < 1e-9);
  const mel = bandEdges(2, 'mel', 0, 8000);
  assert.ok(Math.abs(2595 * Math.log10(1 + mel[1] / 700) - 2595 * Math.log10(1 + 8000 / 700) / 2) < 1e-6);
});

const RATE = 48000;
const sine = (amp, hz) => (t) => amp * Math.sin(2 * Math.PI * hz * t);
const silent = () => 0;

// Stereo s32le PCM from per-channel functions of time, clamped to full scale.
function pcm(seconds, left, right = left) {
  const n = Math.round(seconds * RATE);
  const buf = Buffer.alloc(n * 8);
  const q = (v) => Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, Math.round(v * 2 ** 31)));
  for (let i = 0; i < n; i++) {
    buf.writeInt32LE(q(left(i / RATE)), i * 8);
    buf.writeInt32LE(q(right(i / RATE)), i * 8 + 4);
  }
  return buf;
}

const WHOLE = { n_disp_bins: 1, scale: 'lin', f_min: 0, f_max: 24000 };
const keyOf = (sp) => `${sp.n_disp_bins}:${sp.scale}:${sp.f_min}:${sp.f_max}`;

function run(buf, { rate = 30, rates = [rate], spectra = [WHOLE], peaks = false } = {}) {
  const an = new Analyser(RATE);
  an.configure({
    frames: true, power: true, windows: new Set(rates.map((r) => an.loudnessWindow(r))), peaks, rate,
    spectra: new Map(spectra.map((sp) => [keyOf(sp), sp])),
  });
  an.push({ pcm: buf, sample: 0 });
  an.end();
  an.advance(Infinity);
  return an;
}

const middle = (an) => an.events.filter((e) => e.kind === 2).slice(5, -5);
const loudDb = (f, w = 2048) => toDb(f.loudness.get(w));
const wholeDb = (f) => toDb(f.spectra.get(keyOf(WHOLE))[0]);
const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) <= tol, `${what}: ${got.toFixed(3)}, want ${want.toFixed(3)}`);

test('0 dB is a full-scale square wave; a full-scale 1 kHz sine reads about -3 dB', () => {
  const square = run(pcm(0.5, (t) => (Math.floor(t * 2000) % 2 ? -1 : 1)));
  for (const f of middle(square)) assert.equal(f.spectra.get(keyOf(WHOLE))[0], 65535);
  const full = run(pcm(0.5, sine(1, 1000)));
  for (const f of middle(full)) {
    near(loudDb(f), -3.01, 0.05, 'loudness');
    near(wholeDb(f), -3.01, 0.01, 'spectrum');
    near(toDb(f.amp), -3.01 + aWeightDb(1000), 0.02, 'f_peak amp');
  }
});

test('channels average their power, not their samples', () => {
  const both = middle(run(pcm(0.5, sine(0.5, 1000))));
  const one = middle(run(pcm(0.5, sine(0.5, 1000), silent)));
  const anti = middle(run(pcm(0.5, sine(0.5, 1000), (t) => -sine(0.5, 1000)(t))));
  assert.equal(one.length, both.length);
  for (let i = 0; i < both.length; i++) {
    near(loudDb(both[i]) - loudDb(one[i]), 3.01, 0.01, 'loudness, one channel silent');
    near(wholeDb(both[i]) - wholeDb(one[i]), 3.01, 0.01, 'spectrum, one channel silent');
    near(toDb(both[i].amp) - toDb(one[i].amp), 3.01, 0.01, 'f_peak, one channel silent');
    near(loudDb(anti[i]), loudDb(both[i]), 0.01, 'loudness, channels in antiphase');
  }
});

test('loudness: BS.1770 K-weighting with its -0.691 dB offset, over max(40 ms, 1 / rate_max)', () => {
  const ref = [
    [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585],
    [1, -2, 1, -1.99004745483398, 0.99007225036621],
  ];
  kWeightBiquads(48000).forEach((q, i) => [...q.b, ...q.a].forEach((c, j) => near(c, ref[i][j], 1e-9, 'coefficient')));
  const gainDb = (hz) => {
    const w = 2 * Math.PI * hz / RATE;
    let g = 1;
    for (const { b, a } of kWeightBiquads(RATE)) {
      const at = (c) => Math.hypot(c[0] + c[1] * Math.cos(w) + c[2] * Math.cos(2 * w), c[1] * Math.sin(w) + c[2] * Math.sin(2 * w));
      g *= (at(b) / at([1, ...a])) ** 2;
    }
    return 10 * Math.log10(g) - 0.691;
  };
  near(gainDb(1000), 0, 0.02, 'K-weighting at 1 kHz');
  for (const hz of [60, 1000, 10000]) {
    for (const f of middle(run(pcm(0.5, sine(0.5, hz))))) {
      near(loudDb(f), -9.03 + gainDb(hz), 0.1, `loudness at ${hz} Hz`);
      near(wholeDb(f), -9.03, 0.02, `spectrum at ${hz} Hz is unweighted`);
    }
  }
  const an = new Analyser(RATE);
  assert.equal(an.loudnessWindow(30), 2048);
  assert.equal(an.loudnessWindow(5), 9600);
  const burst = (t) => (t >= 0.5 && t < 0.55 ? 0.5 * Math.sin(2 * Math.PI * 1000 * t) : 0);
  const frames = run(pcm(1, burst), { rate: 5, rates: [5, 30] }).events.filter((e) => e.kind === 2);
  const at600 = frames.find((f) => f.sample === 28_800);
  near(loudDb(at600, 9600), -9.03 - 6.02, 0.1, '50 ms burst in a 200 ms window');
  assert.equal(at600.loudness.get(2048), 0);
});

test('no smoothing across windows: a step reads its full level in the first window past it', () => {
  const step = (t) => (t >= 1 && t < 1.5 ? 0.5 * Math.sin(2 * Math.PI * 1000 * t) : 0);
  const frames = run(pcm(2, step)).events.filter((e) => e.kind === 2);
  const at = (s) => frames.find((f) => f.sample === Math.round(s * RATE));
  near(loudDb(at(1 + 1 / 30)), -9.03, 0.05, 'first frame past the step');
  near(wholeDb(at(1 + 1 / 30)), -9.03, 0.02, 'first spectrum past the step');
  assert.equal(at(1.5 + 1 / 30).loudness.get(2048), 0);
  assert.equal(at(1.5 + 1 / 30).spectra.get(keyOf(WHOLE))[0], 0);
});

test('spectrum: unweighted, each FFT bin split across the display bins it overlaps', () => {
  const df = RATE / 2048;
  const narrow = binWeights({ n_disp_bins: 8, scale: 'lin', f_min: 1000, f_max: 1016 }, 2048, RATE);
  for (const { ks, ws } of narrow) {
    assert.deepEqual([...ks], [43]);
    near(ws[0], 2 / df, 1e-12, 'share of FFT bin 43');
  }
  const share = new Float64Array(1025);
  for (const { ks, ws } of binWeights({ n_disp_bins: 37, scale: 'mel', f_min: 0, f_max: 24000 }, 2048, RATE)) {
    ks.forEach((k, m) => { share[k] += ws[m]; });
  }
  for (let k = 0; k <= 1024; k++) near(share[k], 1, 1e-9, `FFT bin ${k} shared out`);
  const high = binWeights({ n_disp_bins: 4, scale: 'lin', f_min: 20000, f_max: 30000 }, 2048, RATE);
  assert.deepEqual(high.map((b) => b.ks.length > 0), [true, true, false, false]);
  const split = { n_disp_bins: 8, scale: 'lin', f_min: 1000, f_max: 1016 };
  const one = { ...split, n_disp_bins: 1 };
  for (const f of middle(run(pcm(0.5, sine(0.5, 1003)), { spectra: [split, one, WHOLE] }))) {
    const bins = f.spectra.get(keyOf(split));
    assert.ok(new Set(bins).size === 1 && bins[0] > 0, `${bins}`);
    near(toDb(f.spectra.get(keyOf(one))[0]) - toDb(bins[0]), 10 * Math.log10(8), 0.01, 'eight equal shares');
  }
  for (const f of middle(run(pcm(0.5, sine(0.5, 100))))) near(wholeDb(f), -9.03, 0.02, '100 Hz, unweighted');
});

test('f_peak: the dominant bin after A-weighting, with its A-weighted level', () => {
  const mix = (t) => sine(0.5, 100)(t) + sine(0.2, 2000)(t);
  for (const f of middle(run(pcm(0.5, mix)))) {
    near(f.freq, 2000, 2, 'f_peak picks 2 kHz over the louder 100 Hz');
    near(toDb(f.amp), 10 * Math.log10(0.02 * aWeightGain(2000)), 0.05, 'f_peak amp');
  }
  for (const f of middle(run(pcm(0.5, silent)))) assert.deepEqual([f.freq, f.amp], [0, 0]);
});

test('peak: energy rise over the preceding 300 ms, 2 dB threshold, 80 ms apart, strength from the ratio', () => {
  const step = (t) => (t >= 1 ? 0.5 * Math.sin(2 * Math.PI * 1000 * t) : 0);
  const an = run(pcm(2, step), { peaks: true });
  const peaks = an.events.filter((e) => e.kind === 1);
  assert.ok(peaks.length >= 1);
  assert.ok(peaks[0].sample > RATE - 1024 && peaks[0].sample <= RATE, `first peak at ${peaks[0].sample}`);
  assert.equal(peaks[0].strength, 255);
  for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i].sample - peaks[i - 1].sample >= 0.08 * RATE);
  assert.ok(peaks.every((p) => p.sample < 1.4 * RATE), 'none once the baseline has caught up');
  assert.equal(an.peakHop, 800);
  const level = (t) => {
    let db = 0;
    if (t >= 1) db += 1.5;
    if (t >= 2) db += 3;
    return 0.1 * 10 ** (db / 20) * Math.sin(2 * Math.PI * 1000 * t);
  };
  const steps = run(pcm(3, level), { peaks: true }).events.filter((e) => e.kind === 1 && e.sample > 0.5 * RATE);
  assert.equal(steps.length, 1, `peaks at ${steps.map((p) => p.sample)}`);
  assert.ok(steps[0].sample > 2 * RATE - 1024 && steps[0].sample <= 2 * RATE + 800, `peak at ${steps[0].sample}`);
  assert.ok(steps[0].strength >= 1 && steps[0].strength <= 20, `strength ${steps[0].strength} for a 3 dB rise`);
});

function assertGrid(beats, { firstMs, periodMs, tolMs = 12, untilMs }) {
  const want = [];
  for (let t = firstMs; t < untilMs; t += periodMs) want.push(t);
  for (const t of want) assert.ok(beats.some((b) => Math.abs(b - t) <= tolMs), `no beat near ${t} ms in ${beats.map(Math.round)}`);
  for (const b of beats) assert.ok(want.some((t) => Math.abs(b - t) <= tolMs), `stray beat at ${b.toFixed(1)} ms`);
}

test('beat: a 120 BPM click track gives a beat every 500 ms, with and without the DB bpm prior', async () => {
  for (const bpm of [null, 120]) {
    const an = await analyse(F.click120, { display: false, bpm });
    assertGrid(beatsMs(an), { firstMs: 250, periodMs: 500, untilMs: 8000 });
  }
  const peaks = (await analyse(F.click120, { display: false })).events.filter((e) => e.kind === 1);
  assert.equal(peaks.length, 16);
  // A peak is stamped mid-window of the first check whose 42.7 ms window reaches the click.
  for (const p of peaks) {
    const lead = (((250 - p.sample / 48) % 500) + 500) % 500;
    assert.ok(p.strength === 255 && lead < 21.4, `peak ${p.sample / 48} ms (${lead} ms before a click), strength ${p.strength}`);
  }
});

test('beat: the DB bpm prior settles the octave the free tracker cannot know', async () => {
  const free = beatsMs(await analyse(F.click180, { display: false }));
  const gaps = free.slice(1).map((b, i) => b - free[i]);
  assert.ok(gaps.every((g) => Math.abs(g - 666.7) < 15 || Math.abs(g - 333.3) < 15), `free gaps ${gaps}`);
  const prior = beatsMs(await analyse(F.click180, { display: false, bpm: 180 }));
  assertGrid(prior, { firstMs: 100, periodMs: 1000 / 3, untilMs: 8000 });
});

test('streamConfig: subset of the request, rate capped, tracks_downbeats only with beat, spectrum echoed', () => {
  const sp = { n_disp_bins: 16, scale: 'log', f_min: 30, f_max: 16000 };
  assert.deepEqual(streamConfig({ types: ['spectrum', 'beat'], rate_max: 240, spectrum: sp }), {
    types: ['beat', 'spectrum'], rate_max: RATE_MAX_CAP, tracks_downbeats: false, spectrum: sp,
  });
  assert.deepEqual(streamConfig({ types: ['loudness'], rate_max: 20 }), { types: ['loudness'], rate_max: 20 });
  const huge = { ...sp, n_disp_bins: 4096 };
  assert.deepEqual(streamConfig({ types: ['spectrum', 'peak'], rate_max: 30, spectrum: huge }).types, ['peak']);
  assert.deepEqual(streamConfig({ types: [], rate_max: 30 }), { types: [], rate_max: 30 });
});

test('visualizer@v1 is offered; its hello support carries buffer_capacity', () => {
  assert.ok(IMPLEMENTED_ROLES.includes('visualizer@v1'));
  const hello = {
    name: 'Lights', supported_roles: ['visualizer@v1', 'player@v1'], 'visualizer@v1_support': { buffer_capacity: 4096 },
    unpaired_access: { enabled: true }, supported_pair_methods: { pairing_psk: {} },
  };
  assert.deepEqual(parseClientHello(hello).visualizer, { bufferCapacity: 4096 });
  assert.deepEqual(negotiateRoles(hello.supported_roles, hello), ['visualizer@v1']);
  assert.deepEqual(negotiateRoles(['visualizer@v1'], {}), []);
  assert.throws(() => parseClientHello({ ...hello, 'visualizer@v1_support': { buffer_capacity: 0 } }));
});

const req = (types, rate = 30, spectrum = undefined) => ({ types, rate_max: rate, ...(spectrum ? { spectrum } : {}) });

function setup({ leadMs = 30_000 } = {}) {
  const s = new GroupStream({ ffmpeg: FFMPEG });
  const v = new RoomVisualizer(s, { now: serverNow, leadMs, tickMs: 10 });
  return { s, v };
}

function member(opts) {
  const m = new FakeMember({ formats: [PCM48], ...opts });
  m.activate({ activities: ['playback'] });
  return m;
}

const visOf = (m, type) => m.vis.filter((c) => c.payload.type === type).map((c) => c.payload);

test('frames ride the audio timeline: beats land on the clicks as heard, frames on the sample grid, in order', async () => {
  const { s, v } = setup();
  const m = member({ roles: ['player', 'visualizer'], visualizer: req(['beat', 'loudness', 'peak'], 25) });
  s.addMember(m);
  v.addMember(m);
  const ended = new Promise((r) => s.once('ended', r));
  s.play([{ file: F.late, item: { meta: { bpm: 120 } } }]);
  await ended;
  const start = m.of('stream/start').map((c) => c.payload);
  assert.deepEqual(start.find((p) => p.visualizer).visualizer, { types: ['beat', 'loudness', 'peak'], rate_max: 25, tracks_downbeats: false });
  const t0 = m.chunks[0].ts;
  assert.equal(t0, s.t0);
  const beats = visOf(m, 'beat').map((b) => (b.ts - t0) / 1000);
  assertGrid(beats, { firstMs: 1000, periodMs: 500, untilMs: 3000 });
  assert.ok(visOf(m, 'beat').every((b) => b.downbeat === false));
  const loud = visOf(m, 'loudness');
  for (const f of loud) {
    const sample = Math.round((f.ts - t0) * 48 / 1000);
    assert.equal(f.ts - t0, samplesToUs(sample, 48000));
    assert.equal(sample % (48000 / 25), 0);
  }
  const quiet = loud.filter((f) => f.ts - t0 < 900_000);
  assert.ok(quiet.length > 15 && quiet.every((f) => f.value === 0));
  const all = m.vis.map((c) => c.payload.ts);
  assert.ok(all.every((ts, i) => i === 0 || ts >= all[i - 1]), 'non-decreasing timestamps');
  assert.ok(m.vis.every((c) => c.payload.ts > c.at), 'never stale on arrival');
  s.stop();
  assert.deepEqual(m.calls.filter((c) => c.type === 'stream/end').map((c) => c.payload.roles).flat().sort(), ['player', 'visualizer']);
  assert.equal(m.calls.findLast((c) => c.type === 'vis').at <= m.calls.findLast((c) => c.type === 'stream/end').at, true);
});

test('only the requested types, at most rate_max periodic frames per type; one analysis serves different configs', async () => {
  const { s, v } = setup();
  const sp = { n_disp_bins: 8, scale: 'mel', f_min: 40, f_max: 12000 };
  const a = member({ roles: ['player', 'visualizer'], visualizer: req(['loudness'], 30) });
  const b = member({ roles: ['visualizer'], visualizer: req(['spectrum', 'f_peak'], 10, sp) });
  s.addMember(a);
  v.addMember(a);
  v.addMember(b);
  const ended = new Promise((r) => s.once('ended', r));
  s.play([{ file: F.sine2k }]);
  await ended;
  await sleep(30);
  assert.deepEqual([...new Set(a.vis.map((c) => c.payload.type))], ['loudness']);
  assert.deepEqual([...new Set(b.vis.map((c) => c.payload.type))].sort(), ['f_peak', 'spectrum']);
  for (const [m, type, rate] of [[a, 'loudness', 30], [b, 'spectrum', 10], [b, 'f_peak', 10]]) {
    const ts = visOf(m, type).map((f) => f.ts);
    assert.ok(ts.length >= rate * 0.8, `${type}: ${ts.length} frames`);
    for (let i = 1; i < ts.length; i++) assert.ok(ts[i] - ts[i - 1] >= 1_000_000 / rate - 100, `${type} interval ${ts[i] - ts[i - 1]}`);
  }
  assert.ok(visOf(b, 'spectrum').every((f) => f.bins.length === 8));
  assert.ok(visOf(b, 'f_peak').slice(2).every((f) => Math.abs(f.freq - 2000) < 24));
  assert.deepEqual(b.of('stream/start')[0].payload, { visualizer: { types: ['f_peak', 'spectrum'], rate_max: 10, spectrum: sp } });
  s.stop();
});

test('buffer_capacity: never more future-stamped visualizer bytes outstanding than the client allows', async () => {
  const { s, v } = setup();
  const cap = 300;
  const m = member({ roles: ['visualizer'], visCapacity: cap, visualizer: req(['loudness', 'f_peak'], 60) });
  v.addMember(m);
  s.play([{ file: F.sine1k }]);
  await until(() => m.vis.length > 60, { timeoutMs: 4000 });
  for (let i = 0; i < m.vis.length; i++) {
    const c = m.vis[i];
    let outstanding = 0;
    for (const p of m.vis.slice(0, i)) if (p.payload.ts > c.at) outstanding += p.payload.size;
    assert.ok(outstanding + c.payload.size <= cap, `message ${i}: ${outstanding} + ${c.payload.size} > ${cap}`);
  }
  s.stop();
});

test('seek = stream/clear, a new timeline from the start; pause = stream/end; resume = stream/start', async () => {
  const { s, v } = setup();
  const m = member({ roles: ['player', 'visualizer'], visualizer: req(['loudness'], 20) });
  s.addMember(m);
  v.addMember(m);
  s.play([{ file: F.click120 }]);
  await until(() => m.vis.length > 10);
  const firstT0 = s.t0;
  s.play([{ file: F.click120, startMs: 4000 }]);
  const clears = m.of('stream/clear').map((c) => c.payload.roles);
  assert.deepEqual(clears, [['player'], ['visualizer']]);
  const clearAt = m.calls.findIndex((c) => c.type === 'stream/clear' && c.payload.roles[0] === 'visualizer');
  await until(() => m.calls.slice(clearAt).some((c) => c.type === 'vis'));
  const after = m.calls.slice(clearAt).filter((c) => c.type === 'vis').map((c) => c.payload.ts);
  assert.ok(s.t0 > firstT0);
  assert.ok(after.every((ts) => ts >= s.t0));
  assert.equal(m.of('stream/end').length, 0);
  s.stop();
  assert.deepEqual(m.of('stream/end').map((c) => c.payload.roles).flat().sort(), ['player', 'visualizer']);
  const n = m.vis.length;
  await sleep(60);
  assert.equal(m.vis.length, n, 'nothing after stream/end');
  s.play([{ file: F.click120 }]);
  assert.equal(m.of('stream/start').at(-1).payload.visualizer.types[0], 'loudness');
  await until(() => m.vis.length > n);
  s.stop();
});

test('late joiner: stream/start, then only frames that are still in the future', async () => {
  const { s, v } = setup({ leadMs: 500 });
  const a = member({ roles: ['player'] });
  s.addMember(a);
  s.play([{ file: F.click120 }]);
  await until(() => a.chunks.length > 0);
  await sleep(300);
  const m = member({ roles: ['visualizer'], visualizer: req(['loudness', 'beat'], 30) });
  const joinedAt = serverNow();
  v.addMember(m);
  assert.equal(m.calls.at(-1).type, 'stream/start');
  await until(() => visOf(m, 'beat').length >= 2, { timeoutMs: 4000 });
  assert.ok(m.vis.every((c) => c.payload.ts >= joinedAt + 50_000));
  const beats = visOf(m, 'beat').map((b) => (b.ts - s.t0) / 1000);
  for (const b of beats) assert.ok(Math.abs(((b - 250) % 500 + 500) % 500) < 12 || Math.abs(((b - 250) % 500) - 500) < 12, `beat at ${b}`);
  v.removeMember(m.clientId);
  assert.deepEqual(m.calls.at(-1).payload, { roles: ['visualizer'] });
  s.stop();
});

test('a changed request mid-stream is an in-place stream/start, no clear', async () => {
  const { s, v } = setup({ leadMs: 500 });
  const m = member({ roles: ['player', 'visualizer'], visualizer: req(['loudness'], 20) });
  s.addMember(m);
  v.addMember(m);
  s.play([{ file: F.click120 }]);
  await until(() => m.vis.length > 5);
  m.setState({ roles: { visualizer: req(['loudness', 'peak'], 10) } });
  v.memberChanged(m.clientId);
  const restart = m.of('stream/start').at(-1).payload;
  assert.deepEqual(restart, { visualizer: { types: ['loudness', 'peak'], rate_max: 10 } });
  v.memberChanged(m.clientId);
  assert.equal(m.of('stream/start').filter((c) => c.payload.visualizer).length, 2, 'unchanged request: no stream/start');
  await until(() => visOf(m, 'peak').length > 1);
  assert.equal(m.of('stream/clear').length, 0);
  const ts = m.vis.map((c) => c.payload.ts);
  assert.ok(ts.every((t, i) => i === 0 || t >= ts[i - 1]));
  s.stop();
});

test('a queue edit that cuts the read-ahead withdraws the frames already sent past the cut (from_timestamp)', async () => {
  const { s, v } = setup();
  const m = member({ roles: ['player', 'visualizer'], visualizer: req(['loudness', 'f_peak'], 20) });
  s.addMember(m);
  v.addMember(m);
  s.play([{ file: F.tone2s, id: 'x' }, { file: F.sine2k, id: 'z' }]);
  await until(() => s.t0 !== null && m.vis.some((c) => c.payload.ts > s.t0 + 2_300_000));
  assert.ok(s.replaceUpcoming(() => [{ file: F.sine1k, id: 'y' }]));
  const cutUs = s.t0 + samplesToUs(2 * 48000, 48000);
  const clear = m.of('stream/clear').find((c) => c.payload.roles.includes('visualizer'));
  assert.deepEqual(clear.payload, { roles: ['visualizer'], fromTimestamp: cutUs });
  const idx = m.calls.indexOf(clear);
  await until(() => m.calls.slice(idx).some((c) => c.type === 'vis' && c.payload.ts > cutUs + 300_000));
  const later = m.calls.slice(idx).filter((c) => c.type === 'vis').map((c) => c.payload);
  assert.ok(later.every((f) => f.ts >= cutUs));
  const peaks = later.filter((f) => f.type === 'f_peak' && f.ts > cutUs + 100_000).map((f) => f.freq);
  assert.ok(peaks.length && peaks.every((hz) => Math.abs(hz - 1000) < 24), `after the cut: ${peaks}`);
  s.stop();
});

test('rooms: a visualizer-only speaker gets playback and its own stream; pause ends it, resume restarts it', async () => {
  const rmDir = path.join(dir, 'rooms');
  const rm = await RoomManager.open(rmDir, { ffmpeg: FFMPEG, idleGraceMs: 150 });
  const speaker = new FakeMember({ name: 'Speaker', formats: [PCM48] });
  const lights = new FakeMember({ name: 'Lights', roles: ['visualizer'], visualizer: req(['beat', 'loudness'], 30) });
  rm.attach(speaker);
  rm.attach(lights);
  const id = rm.createRoom('Party', [speaker.clientId, lights.clientId]);
  rm.play(id, { items: [{ filepath: 'Music/c.wav', file: F.click120, meta: { title: 'C', durationMs: 8000, bpm: 120 } }] });
  assert.ok(lights.activities.includes('playback'));
  await until(() => visOf(lights, 'beat').length >= 2, { timeoutMs: 5000 });
  assert.equal(lights.chunks.length, 0);
  assert.deepEqual(lights.of('stream/start')[0].payload.visualizer.types, ['beat', 'loudness']);
  rm.pause(id);
  assert.deepEqual(lights.of('stream/end').at(-1).payload.roles, ['visualizer']);
  rm.resume(id);
  assert.ok(lights.of('stream/start').length >= 2);
  rm.stop(id);
  await rm.close();
});
