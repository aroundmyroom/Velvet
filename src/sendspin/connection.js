import { EventEmitter } from 'node:events';
import winston from 'winston';
import {
  NoiseInitiator, NoiseError, SUITES, encodeMsg1Payload, parseMsg2Payload, packHandshake, unpackHandshake,
} from './noise.js';
import { SENTINEL_PSK, SENTINEL_PSK_ID, PSK_CATEGORY, pskId, decodeKeyId, isKeyId } from './keys.js';
import { producible } from './scheduler.js';
import { MSG, WireError, Reassembler, fragment, frame, decodeJson, encodeAudioChunk, decodeSourceAudio, SEND_AHEAD_MAX, sameFormat } from './wire.js';

const PROTOCOL_VERSION = 1;
export const MAX_WS_PAYLOAD = 65535;
const MAX_CLIENT_HELLO_BYTES = 16384;
const MAX_HANDSHAKE_TEXT_BYTES = 16384;
const MAX_LANGUAGES = 8;
const MAX_LANGUAGE_BYTES = 35;
const MAX_CLIENT_HELLO_DEPTH = 10;
const MAX_INBOUND_MESSAGE = 1024 * 1024;
const MAX_NAME_BYTES = 64;
export const IMPLEMENTED_ROLES = Object.freeze(['player@v1', 'controller@v1', 'metadata@v1', 'artwork@v1', 'color@v1', 'visualizer@v1', 'source@v1']);
const GOODBYE_REASONS = Object.freeze([
  'another_server', 'shutdown', 'restart', 'user_request', 'unauthorized', 'pairing_required', 'concurrent_attempt', 'unpaired',
]);
const ACTIVITIES = Object.freeze(['playback', 'pairing']);
const PAIR_METHODS = Object.freeze(['dynamic_pairing_code', 'pairing_psk', 'static_pairing_code']);
const PAIR_FORMATS = Object.freeze(['digits', 'qr_code']);
const PLAYER_COMMANDS = Object.freeze(['volume', 'mute', 'set_output_delay']);
const CODECS = Object.freeze(['opus', 'flac', 'pcm']);
const MAX_CHANNELS = Object.freeze({ opus: 2, flac: 8, pcm: 8 });
const SOURCE_CODECS = Object.freeze(['flac', 'pcm']);

const DEFAULT_TIMEOUTS = Object.freeze({
  handshakeMs: 30_000, helloMs: 30_000, activateFallbackMs: 20_000, pingMs: 30_000, pongMs: 15_000, rotateMs: 3_600_000,
});
// What we would send while a re-handshake runs is held until the new server/activate; a peer that never answers
// Noise message 1 must not make us buffer without end (the handshake timeout closes it long before this).
const MAX_HELD_BYTES = 8 * 1024 * 1024;
const SUPPORT_REQUIRED = new Set(['player@v1', 'visualizer@v1']);
const FAMILY_ORDER = ['player', 'controller'];
const MAX_LOGGED = 80;
const MAX_ROLES = 64;
const MAX_FORMATS = 64;

export class SendspinError extends Error {}

export function nowUs() {
  return process.hrtime.bigint() / 1000n;
}

// Peer JSON can carry objects whose toString is not a function; never coerce them.
export function cleanText(value, max = MAX_LOGGED) {
  let text;
  if (typeof value === 'string') text = value;
  else if (typeof value === 'number' || typeof value === 'boolean' || value === null || value === undefined) text = `${value}`;
  else text = `[${Array.isArray(value) ? 'array' : typeof value}]`;
  // eslint-disable-next-line no-control-regex
  const s = text.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, '?');
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

// spec "plain text": a receiver removes control characters before showing it anywhere.
export function plainText(value) {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f-\u009f]/g, '');
}

function serverLanguages(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((l) => typeof l === 'string' && l.length > 0 && utf8Bytes(l) <= MAX_LANGUAGE_BYTES).slice(0, MAX_LANGUAGES);
}

function roleFamily(roleId) {
  const at = roleId.indexOf('@');
  return at < 0 ? roleId : roleId.slice(0, at);
}

function isVersionedRole(roleId) {
  const at = roleId.indexOf('@');
  return at > 0 && at < roleId.length - 1;
}

export function negotiateRoles(supportedRoles, hello = {}, implemented = IMPLEMENTED_ROLES) {
  const active = new Map();
  for (const roleId of supportedRoles) {
    const family = roleFamily(roleId);
    if (active.has(family) || !implemented.includes(roleId)) continue;
    if (SUPPORT_REQUIRED.has(roleId) && !isObject(hello[`${roleId}_support`])) continue;
    active.set(family, roleId);
  }
  const rank = (id) => {
    const i = FAMILY_ORDER.indexOf(roleFamily(id));
    return i < 0 ? FAMILY_ORDER.length : i;
  };
  return [...active.values()].sort((a, b) => rank(a) - rank(b));
}

export function unimplementedRoles(supportedRoles, implemented = IMPLEMENTED_ROLES) {
  return supportedRoles.filter((r) => !implemented.includes(r) && isVersionedRole(r)
    && !r.startsWith('_') && !r.slice(r.indexOf('@') + 1).startsWith('_'));
}

function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isInt(v, min = -Infinity, max = Infinity) {
  return Number.isSafeInteger(v) && v >= min && v <= max;
}

function utf8Bytes(s) {
  return Buffer.byteLength(s, 'utf8');
}

function truncateUtf8(s, maxBytes) {
  const buf = Buffer.from(s, 'utf8');
  if (buf.length <= maxBytes) return s;
  let end = maxBytes;
  while (end > 0 && (buf[end] & 0xc0) === 0x80) end--;
  return buf.subarray(0, end).toString('utf8');
}

function jsonDepth(root) {
  let max = 0;
  const stack = [[root, 1]];
  while (stack.length) {
    const [v, d] = stack.pop();
    if (d > max) max = d;
    if (d > MAX_CLIENT_HELLO_DEPTH) return d;
    for (const child of Object.values(v)) {
      if (child !== null && typeof child === 'object') stack.push([child, d + 1]);
    }
  }
  return max;
}

function plainString(v, maxBytes = MAX_NAME_BYTES) {
  return typeof v === 'string' && utf8Bytes(v) <= maxBytes;
}

class ProtocolError extends Error {}

// spec: an unrecognized codec is ignored (null); a recognized one with a missing or out-of-range field closes.
function parseFormat(f, where) {
  if (!isObject(f) || typeof f.codec !== 'string') throw new ProtocolError(`${where}: a format needs a codec string`);
  if (!CODECS.includes(f.codec)) return null;
  if (!isInt(f.channels, 1, MAX_CHANNELS[f.codec]) || !isInt(f.sample_rate, 1) || !isInt(f.bit_depth)) {
    throw new ProtocolError(`${where}: invalid ${f.codec} format`);
  }
  const out = { codec: f.codec, sample_rate: f.sample_rate, channels: f.channels };
  if (f.codec !== 'opus') out.bit_depth = f.bit_depth;
  return out;
}

function helloFail(m) {
  throw new ProtocolError(`client/hello: ${m}`);
}

function optional(payload, key, check, message) {
  const v = payload[key];
  if (v === undefined) return undefined;
  if (!check(v)) helloFail(message);
  return v;
}

function parseDeviceInfo(di) {
  const out = {};
  for (const k of ['product_name', 'manufacturer', 'software_version', 'mac_address']) {
    const v = optional(di, k, plainString, `device_info.${k} must be a string of at most 64 bytes`);
    if (v !== undefined) out[k] = plainText(v);
  }
  return out;
}

function parsePlayerSupport(ps) {
  const formats = ps.supported_formats;
  if (!Array.isArray(formats) || formats.length === 0 || formats.length > MAX_FORMATS || !isInt(ps.buffer_capacity, 1)) {
    helloFail('player@v1_support needs supported_formats and buffer_capacity');
  }
  return { supportedFormats: formats.map((f) => parseFormat(f, 'player@v1_support')).filter(Boolean), bufferCapacity: ps.buffer_capacity };
}

function parseVisualizerSupport(vs) {
  if (!isInt(vs.buffer_capacity, 1)) helloFail('visualizer@v1_support needs buffer_capacity');
  return { bufferCapacity: vs.buffer_capacity };
}

// spec: at most 64 bytes of ASCII 0x21-0x7e other than '"' and '\'.
const ROLE_ID = /^[\x21\x23-\x5b\x5d-\x7e]{1,64}$/;

function isRoleList(v) {
  return Array.isArray(v) && v.length <= MAX_ROLES && v.every((r) => typeof r === 'string' && ROLE_ID.test(r));
}

export function parseClientHello(payload) {
  if (!plainString(payload.name)) helloFail('name missing or longer than 64 bytes');
  if (!isRoleList(payload.supported_roles)) helloFail('supported_roles must be an array of role ids');
  const supportedRoles = [...new Set(payload.supported_roles)];
  const deviceInfo = optional(payload, 'device_info', isObject, 'device_info must be an object');
  const playerSupport = supportedRoles.includes('player@v1')
    ? optional(payload, 'player@v1_support', isObject, 'player@v1_support must be an object')
    : undefined;
  const visualizerSupport = supportedRoles.includes('visualizer@v1')
    ? optional(payload, 'visualizer@v1_support', isObject, 'visualizer@v1_support must be an object')
    : undefined;
  if (!isObject(payload.unpaired_access) || typeof payload.unpaired_access.enabled !== 'boolean') helloFail('unpaired_access.enabled must be a boolean');
  if (!isObject(payload.supported_pair_methods)) helloFail('supported_pair_methods must be an object');
  return {
    name: plainText(payload.name),
    supportedRoles,
    deviceInfo: deviceInfo ? parseDeviceInfo(deviceInfo) : {},
    player: playerSupport ? parsePlayerSupport(playerSupport) : null,
    visualizer: visualizerSupport ? parseVisualizerSupport(visualizerSupport) : null,
    supportedPairMethods: payload.supported_pair_methods,
    unpairedAccess: payload.unpaired_access.enabled,
    raw: payload,
  };
}

function stateFail(m) {
  throw new ProtocolError(`client/state player: ${m}`);
}

function checkTiming(obj) {
  if (!isInt(obj.output_delay_ms, 0, 5000)) stateFail('output_delay_ms must be 0-5000');
  if (!isInt(obj.min_buffer_ms, 0, 5000)) stateFail('min_buffer_ms must be 0-5000');
  if (!isInt(obj.required_lead_time_ms, 0)) stateFail('required_lead_time_ms must be a non-negative integer');
  if (!isStringList(obj.supported_commands)) stateFail('supported_commands must be an array of strings');
}

function isStringList(v, max = 64) {
  return Array.isArray(v) && v.length <= max && v.every((x) => typeof x === 'string');
}

function lenientFormat(f) {
  try {
    return parseFormat(f, 'format');
  } catch {
    return null;
  }
}

export function parsePlayerState(obj, player) {
  if (!isObject(obj)) stateFail('must be an object');
  checkTiming(obj);
  const commands = PLAYER_COMMANDS.filter((c) => obj.supported_commands.includes(c));
  if (obj.volume !== undefined && !isInt(obj.volume, 0, 100)) stateFail('volume must be 0-100');
  if (obj.muted !== undefined && typeof obj.muted !== 'boolean') stateFail('muted must be a boolean');
  if (commands.includes('volume') && obj.volume === undefined) stateFail('volume is required with the volume command');
  if (commands.includes('mute') && obj.muted === undefined) stateFail('muted is required with the mute command');
  if (obj.format !== undefined && !isObject(obj.format)) stateFail('format must be an object');
  // spec: a format that is not one of supported_formats (or has an unknown codec) is treated as absent, unvalidated.
  const f = isObject(obj.format) && CODECS.includes(obj.format.codec) ? lenientFormat(obj.format) : null;
  return {
    outputDelayMs: obj.output_delay_ms,
    minBufferMs: obj.min_buffer_ms,
    requiredLeadTimeMs: obj.required_lead_time_ms,
    supportedCommands: commands,
    volume: obj.volume ?? null,
    muted: obj.muted ?? null,
    format: f && player?.supportedFormats.some((s) => sameFormat(s, f)) ? f : null,
  };
}

const ARTWORK_SOURCES = ['album', 'artist'];
const ARTWORK_FORMATS = ['jpeg', 'png'];
const MAX_ARTWORK_CHANNELS = 4;
const MAX_ARTWORK_SIDE = 4096;
const VISUALIZER_TYPES = ['beat', 'loudness', 'f_peak', 'peak', 'spectrum'];
const SPECTRUM_SCALES = ['mel', 'log', 'lin'];
const SOURCE_SIGNALS = ['present', 'absent'];
const MAX_SEEK_OFFSET_MS = 86_400_000;

function roleFail(role, m) {
  throw new ProtocolError(`client/state ${role}: ${m}`);
}

// spec: a channel larger than we support gets the largest supported size with the declared aspect ratio.
function fitArtworkSize(width, height, max = MAX_ARTWORK_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function parseArtworkChannel(ch) {
  if (!isObject(ch) || ![...ARTWORK_SOURCES, 'none'].includes(ch.source)) roleFail('artwork', 'channel source must be album, artist or none');
  if (ch.source === 'none') return { source: 'none' };
  if (!ARTWORK_FORMATS.includes(ch.format) || !isInt(ch.width, 1) || !isInt(ch.height, 1)) {
    roleFail('artwork', 'channel needs format jpeg|png and width/height of at least 1');
  }
  return { source: ch.source, format: ch.format, ...fitArtworkSize(ch.width, ch.height) };
}

export function parseArtworkState(obj) {
  if (!isObject(obj) || !Array.isArray(obj.channels) || !obj.channels.length || obj.channels.length > MAX_ARTWORK_CHANNELS) {
    roleFail('artwork', 'channels must be an array of 1-4 entries');
  }
  return { channels: obj.channels.map(parseArtworkChannel) };
}

const MAX_SPECTRUM_BINS = 4096;
const MAX_SPECTRUM_HZ = 192_000;
const MAX_VIS_RATE = 1000;

export function parseVisualizerState(obj) {
  if (!isObject(obj) || !isStringList(obj.types) || !isInt(obj.rate_max, 1)) roleFail('visualizer', 'needs types (strings) and rate_max > 0');
  let types = VISUALIZER_TYPES.filter((t) => obj.types.includes(t));
  const out = { types, rate_max: Math.min(obj.rate_max, MAX_VIS_RATE) };
  if (types.includes('spectrum')) {
    const sp = obj.spectrum;
    if (!isObject(sp)) roleFail('visualizer', 'spectrum requested without a spectrum object');
    if (!isInt(sp.n_disp_bins, 1) || !SPECTRUM_SCALES.includes(sp.scale) || !isInt(sp.f_min, 0) || !isInt(sp.f_max)) {
      roleFail('visualizer', 'invalid spectrum object');
    }
    if (sp.f_min >= sp.f_max) roleFail('visualizer', 'spectrum f_min must be below f_max');
    // spec: types the server cannot stream are silently omitted; bins and frequencies beyond ours drop spectrum.
    if (sp.n_disp_bins <= MAX_SPECTRUM_BINS && sp.f_max <= MAX_SPECTRUM_HZ) {
      out.spectrum = { n_disp_bins: sp.n_disp_bins, scale: sp.scale, f_min: sp.f_min, f_max: sp.f_max };
    } else {
      types = types.filter((t) => t !== 'spectrum');
      out.types = types;
    }
  }
  return out;
}

export function parseSourceState(obj) {
  if (!isObject(obj) || !SOURCE_SIGNALS.includes(obj.signal)) roleFail('source', 'signal must be present or absent');
  if (obj.supported_commands !== undefined && !isStringList(obj.supported_commands)) roleFail('source', 'supported_commands must be an array of strings');
  if (obj.name !== undefined && !plainString(obj.name)) roleFail('source', 'name must be a string of at most 64 bytes');
  const out = { signal: obj.signal };
  if (obj.name !== undefined) out.name = plainText(obj.name);
  return out;
}

function checkClientObject(obj) {
  if (!isObject(obj) || !isStringList(obj.supported_commands) || !plainString(obj.name)) {
    throw new ProtocolError('client/state client: needs supported_commands (strings) and a name of at most 64 bytes');
  }
}

const ROLE_STATE_PARSERS = Object.freeze({ artwork: parseArtworkState, visualizer: parseVisualizerState, source: parseSourceState });

// spec: a FLAC codec_header decodes to exactly 42 bytes, fLaC + STREAMINFO matching the announced format.
function flacHeaderMatches(b64, f) {
  if (typeof b64 !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return false;
  const h = Buffer.from(b64, 'base64');
  if (h.length !== 42 || h.toString('latin1', 0, 4) !== 'fLaC' || (h[4] & 0x7f) !== 0 || h.readUIntBE(5, 3) !== 34) return false;
  const rate = (h[18] << 12) | (h[19] << 4) | (h[20] >> 4);
  const channels = ((h[20] >> 1) & 7) + 1;
  const bits = (((h[20] & 1) << 4) | (h[21] >> 4)) + 1;
  return rate === f.sample_rate && channels === f.channels && bits === f.bit_depth;
}

// Shape only (a malformed one closes); whether the server accepts the format is decided by the caller.
function endsSource(roles) {
  if (roles === undefined) return true;
  if (!isStringList(roles) || !roles.length) throw new ProtocolError('client-stream/end roles must be a non-empty array of strings');
  return roles.includes('source');
}

function parseSourceStreamStart(obj) {
  if (!isObject(obj)) throw new ProtocolError('client-stream/start source must be an object');
  if (obj.codec_header !== undefined && typeof obj.codec_header !== 'string') throw new ProtocolError('client-stream/start codec_header must be a string');
  const f = parseFormat(obj, 'client-stream/start source');
  if (!f) throw new ProtocolError('client-stream/start source: codec must be opus, flac or pcm');
  const out = { codec: f.codec, channels: f.channels, sample_rate: f.sample_rate, bit_depth: f.codec === 'opus' ? null : f.bit_depth };
  if (f.codec === 'flac') {
    if (!flacHeaderMatches(obj.codec_header, f)) throw new ProtocolError('client-stream/start: FLAC codec_header is not a matching 42-byte STREAMINFO');
    out.codec_header = obj.codec_header;
  }
  return out;
}

const CONTROLLER_COMMANDS = Object.freeze(['play', 'pause', 'stop', 'next', 'previous', 'volume', 'mute', 'repeat_off', 'repeat_one',
  'repeat_all', 'shuffle', 'unshuffle', 'switch', 'seek', 'seek_relative']);
const COMMAND_ARGS = Object.freeze({
  volume: ['volume', (v) => isInt(v, 0, 100)],
  mute: ['mute', (v) => typeof v === 'boolean'],
  seek: ['position_ms', Number.isInteger],
  seek_relative: ['offset_ms', Number.isInteger],
});

// spec: unknown commands are ignored (null); a known one with a missing or mistyped argument closes.
export function parseControllerCommand(c) {
  if (!isObject(c) || typeof c.command !== 'string') throw new ProtocolError('client/command controller: command must be a string');
  if (!CONTROLLER_COMMANDS.includes(c.command)) return null;
  const out = { command: c.command };
  const arg = COMMAND_ARGS[c.command];
  if (arg) {
    const [key, valid] = arg;
    if (!valid(c[key])) throw new ProtocolError(`client/command controller: ${c.command} needs a valid ${key}`);
    out[key] = key === 'offset_ms' ? Math.max(-MAX_SEEK_OFFSET_MS, Math.min(MAX_SEEK_OFFSET_MS, c[key])) : c[key];
  }
  return out;
}

const TRANSPORT_PHASES = new Set(['hello', 'activate', 'active']);

export class SendspinConnection extends EventEmitter {
  #ws;
  #identity;
  #log;
  #timeouts;
  #resolvePsk;
  #hasPairingRecord;
  #implemented;
  #phase = 'init';
  #clientInitRaw = null;
  #initiator = null;
  #tx = null;
  #rx = null;
  #reassembler = new Reassembler({ maxBytes: MAX_INBOUND_MESSAGE });
  #timer = null;
  #pingTimer = null;
  #pongTimer = null;
  #rehandshake = null;
  #held = [];
  #heldBytes = 0;
  #psk = null;
  #rotateTimer = null;
  #activated = false;
  #closing = false;
  #closed = false;
  #mismatchCheck = Promise.resolve();
  #streams = new Set();
  #playerStateReceived = false;
  // Input stream bookkeeping (roles/source/v1.md). wanted: the last command sent was start. pending: a start was
  // sent that no client-stream/start or decline has answered yet (kept across stop: in-flight answers are valid).
  // discard: audio of the open stream is dropped. retired: the open stream was superseded by a stop (or a role /
  // playback drop) sent while it was open (1), or it may answer a start that a stop superseded (2: the client
  // either opened it before the stop and will end it, or the stop cleared that start and it answers the newer
  // one); its client-stream/end then closes it quietly instead of ending the line-in a newer start asked for.
  // ambiguous: a stop was sent while a start was pending. gen: starts sent.
  // refused: the open stream was stopped with unsupported_format; its client-stream/end asks once more (spec),
  // a second refusal ends the line-in.
  #source = { stateReceived: false, open: false, discard: false, wanted: false, pending: false, retired: 0, ambiguous: false, gen: 0, refused: 0, retry: false };
  #acceptSourceFormat;

  constructor({ ws, identity, name, languages, direction = 'inbound', url = null, remoteAddress = null,
    resolvePsk = null, hasPairingRecord = null, implementedRoles = IMPLEMENTED_ROLES, sourceCodecs = SOURCE_CODECS, acceptSourceFormat = () => true,
    logger = winston, timeouts = {} }) {
    super();
    this.#ws = ws;
    this.#identity = identity;
    this.#log = logger;
    this.#timeouts = { ...DEFAULT_TIMEOUTS, ...timeouts };
    this.#resolvePsk = resolvePsk ?? (() => ({ psk: SENTINEL_PSK, category: PSK_CATEGORY.SENTINEL }));
    this.#hasPairingRecord = hasPairingRecord ?? (() => false);
    this.#implemented = implementedRoles;
    this.sourceCodecs = [...sourceCodecs];
    this.#acceptSourceFormat = acceptSourceFormat;
    this.serverName = truncateUtf8(String(name || 'Velvet'), MAX_NAME_BYTES);
    const langs = serverLanguages(languages);
    this.languages = langs.length ? langs : null;
    this.direction = direction;
    this.url = url;
    this.remoteAddress = remoteAddress;
    this.clientId = null;
    this.suite = null;
    this.pskCategory = null;
    this.offeredCategory = null;
    this.pskId = null;
    this.pairingIndex = 0;
    this.credentialMismatch = false;
    this.handshakeHash = null;
    this.info = null;
    this.negotiatedRoles = [];
    this.unimplementedRoles = [];
    this.activities = [];
    this.activeRoles = [];
    this.state = null;
    this.goodbyeReason = null;
    this.connectedAt = Date.now();
    this.closed = new Promise((resolve) => this.once('close', resolve));
    this.closed.catch(() => {});

    ws.on('message', (data, isBinary) => this.#onMessage(data, isBinary));
    ws.on('close', this.#guard('close', (code) => this.#onClose(code)));
    ws.on('error', this.#guard('error', (err) => this.#debug(`websocket error: ${cleanText(err?.message)}`)));
    ws.on('pong', this.#guard('pong', () => this.#onPong()));
    this.#arm(this.#timeouts.handshakeMs, 'client/init');
  }

  get phase() {
    return this.#phase;
  }

  get isActivated() {
    return this.#activated;
  }

  get isOpen() {
    return !this.#closed && this.#ws.readyState === 1;
  }

  get bufferedAmount() {
    return this.#ws.bufferedAmount;
  }

  get activeStreams() {
    return [...this.#streams];
  }

  get playerStateReceived() {
    return this.#playerStateReceived;
  }

  get sourceStreamOpen() {
    return this.#source.open && !this.#source.discard;
  }

  get sourceStateReceived() {
    return this.#source.stateReceived;
  }

  get isPaired() {
    return this.pskCategory === PSK_CATEGORY.LONG_TERM;
  }

  get playbackAllowed() {
    if (this.credentialMismatch) return false;
    if (this.pskCategory === PSK_CATEGORY.LONG_TERM) return true;
    return Boolean(this.info?.unpairedAccess);
  }

  // A key rotation is invisible to callers: what they start meanwhile waits for it.
  get rehandshaking() {
    return Boolean(this.#rehandshake && !this.#rehandshake.done && !this.#rehandshake.rotation);
  }

  #rotating() {
    return Boolean(this.#rehandshake?.rotation && !this.#rehandshake.done);
  }

  nextPairingIndex() {
    return ++this.pairingIndex;
  }

  hasRole(family) {
    return this.activeRoles.some((r) => roleFamily(r) === family);
  }

  // No error may escape a socket event or timer: an uncaught one takes the whole Velvet process down.
  #guard(what, fn) {
    return (...args) => {
      try {
        fn(...args);
      } catch (err) {
        this.#fail(err, what);
      }
    };
  }

  #fail(err, what) {
    if (err instanceof NoiseError || err instanceof WireError || err instanceof ProtocolError) {
      this.#debug(`closing: ${cleanText(err.message, 160)}`);
      this.#abort(1002);
      return;
    }
    try {
      this.#log.warn(`[sendspin] ${this.#tag()} ${what} failed; closing: ${cleanText(err?.message, 160)}`);
    } catch {
      // a broken logger must not turn this into an uncaught exception either
    }
    this.#abort(1011);
  }

  #debug(msg) {
    this.#log.debug(`[sendspin] ${this.#tag()} ${msg}`);
  }

  #tag() {
    return this.clientId ? this.clientId.slice(0, 8) : (this.remoteAddress || this.url || 'peer');
  }

  #arm(ms, what) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(this.#guard('timer', () => {
      this.#debug(`timed out waiting for ${what}`);
      this.#abort(1002);
    }), ms);
    this.#timer.unref?.();
  }

  #disarm() {
    clearTimeout(this.#timer);
    this.#timer = null;
  }

  #onMessage(data, isBinary) {
    if (this.#closed || this.#closing) return;
    try {
      const recvUs = nowUs();
      const buf = Array.isArray(data) ? Buffer.concat(data) : Buffer.from(data);
      if (this.#phase === 'init') this.#onClientInit(buf, isBinary);
      else if (this.#phase === 'msg2') this.#onMessage2(buf, isBinary);
      else if (!TRANSPORT_PHASES.has(this.#phase) || !this.#rx) throw new ProtocolError(`message while ${this.#phase}`);
      else if (isBinary) this.#onTransport(buf, recvUs);
      else throw new ProtocolError('cleartext message in transport mode');
    } catch (err) {
      this.#fail(err, 'message handling');
    }
  }

  #sendText(text) {
    this.#ws.send(text, { binary: false });
  }

  #initError(reason) {
    this.#debug(`client/init rejected: ${reason}`);
    if (this.#ws.readyState === 1) this.#sendText(JSON.stringify({ payload: { reason }, type: 'server/error' }));
    this.#abort(1002);
  }

  #onClientInit(raw, isBinary) {
    if (isBinary || raw.length > MAX_HANDSHAKE_TEXT_BYTES) return this.#initError('malformed');
    let obj;
    try {
      obj = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
    } catch {
      return this.#initError('malformed');
    }
    if (!isObject(obj) || obj.type !== 'client/init' || !isObject(obj.payload)) return this.#initError('malformed');
    const { version, suite, client_id: clientId } = obj.payload;
    if (typeof version !== 'number' || !Number.isInteger(version)) return this.#initError('malformed');
    if (version !== PROTOCOL_VERSION) return this.#initError('unsupported_version');
    if (typeof suite !== 'string') return this.#initError('malformed');
    if (!SUITES.includes(suite)) return this.#initError('unsupported_suite');
    if (!isKeyId(clientId)) return this.#initError('malformed');
    this.#clientInitRaw = raw;
    this.clientId = clientId;
    this.suite = suite;
    this.#phase = 'resolving';
    this.#disarm();
    Promise.resolve()
      .then(() => this.#resolvePsk(clientId))
      .then((resolved) => this.#startHandshake(resolved))
      .catch((err) => this.#fail(err, 'handshake setup'));
  }

  #startHandshake(resolved) {
    if (this.#closed || this.#closing) return;
    if (!resolved) {
      this.#debug('no PSK admits this client');
      this.#abort(1008);
      return;
    }
    const serverInit = Buffer.from(JSON.stringify({ payload: { server_id: this.#identity.serverId, version: PROTOCOL_VERSION }, type: 'server/init' }), 'utf8');
    this.#initiator = new NoiseInitiator({
      suite: this.suite,
      staticKeyPair: { publicKey: this.#identity.publicKey, privateKey: this.#identity.privateKey },
      remoteStaticPublicKey: decodeKeyId(this.clientId),
      prologue: Buffer.concat([this.#clientInitRaw, serverInit]),
      psk: resolved.psk,
    });
    this.pskCategory = resolved.category;
    this.offeredCategory = resolved.category;
    this.pskId = pskId(resolved.psk);
    this.#psk = resolved.psk;
    const msg1 = this.#initiator.writeMessage1(encodeMsg1Payload(pskId(resolved.psk), resolved.category));
    this.#phase = 'msg2';
    this.#ws.send(serverInit, { binary: false });
    this.#sendText(packHandshake(msg1));
    this.#arm(this.#timeouts.handshakeMs, 'Noise message 2');
  }

  #onMessage2(raw, isBinary) {
    if (isBinary) throw new ProtocolError('binary message during the handshake');
    const msg2 = unpackHandshake(raw.toString('utf8'));
    let payload;
    let mismatch = false;
    try {
      payload = this.#initiator.readMessage2(msg2);
    } catch (err) {
      if (!(err instanceof NoiseError) || this.pskCategory === PSK_CATEGORY.SENTINEL) throw err;
      payload = this.#initiator.readMessage2(msg2, SENTINEL_PSK);
      mismatch = true;
    }
    if (!parseMsg2Payload(payload).canonical) this.#debug('Noise message 2 payload is not the literal {}');
    const { send, recv } = this.#initiator.split();
    this.#tx = send;
    this.#rx = recv;
    this.handshakeHash = this.#initiator.handshakeHash;
    this.#initiator = null;
    this.#clientInitRaw = null;
    this.#phase = 'hello';
    this.pairingIndex = 0;
    if (mismatch) {
      this.pskCategory = PSK_CATEGORY.SENTINEL;
      this.pskId = SENTINEL_PSK_ID;
      this.#psk = SENTINEL_PSK;
      this.#mismatchCheck = Promise.resolve(this.#hasPairingRecord(this.clientId)).then((has) => {
        this.credentialMismatch = Boolean(has);
        if (has) this.#log.warn(`[sendspin] ${this.#tag()} could not use its pairing record (credential mismatch); re-pair it`);
      }).catch(() => { this.credentialMismatch = true; });
    }
    this.#debug(`handshake complete (${this.suite}, psk ${this.pskCategory}${mismatch ? ', sentinel fallback' : ''})`);
    const hello = this.languages ? { name: this.serverName, languages: this.languages } : { name: this.serverName };
    if (this.#implemented.includes('source@v1')) hello['source@v1_support'] = { supported_codecs: this.sourceCodecs };
    this.#sendJsonNow('server/hello', hello);
    this.#arm(this.#timeouts.helloMs, 'client/hello');
    this.#startPing();
  }

  #onTransport(raw, recvUs) {
    if (this.#rehandshake && !this.#rehandshake.done) {
      this.#onRehandshakeMessage(raw, recvUs);
      return;
    }
    const plaintext = this.#rx.decrypt(raw);
    const msg = this.#reassembler.push(plaintext);
    if (!msg) return;
    if (msg.type === MSG.SOURCE_AUDIO && this.#activated) return this.#onSourceAudio(msg.payload);
    if (msg.type !== MSG.JSON) return;
    if (this.#phase === 'hello' && msg.payload.length > MAX_CLIENT_HELLO_BYTES) throw new ProtocolError('client/hello exceeds 16384 bytes');
    this.#onJson(decodeJson(msg.payload), recvUs);
  }

  #onJson(msg, recvUs) {
    const { type, payload } = msg;
    if (type === 'client/goodbye') return this.#onGoodbye(payload);
    if (this.#phase === 'hello') {
      if (type !== 'client/hello') {
        this.#debug(`ignoring ${cleanText(type)} before client/hello`);
        return;
      }
      return this.#onClientHello(payload);
    }
    if (!this.#activated) {
      this.#debug(`ignoring ${cleanText(type)} before server/activate`);
      return;
    }
    switch (type) {
      case 'client/time': return this.#onTime(payload, recvUs);
      case 'client/state': return this.#onState(payload);
      case 'client/command': return this.#onCommand(payload);
      case 'client/leave': return this.emit('leave');
      case 'client-stream/start': return this.#onClientStreamStart(payload);
      case 'client-stream/end': return this.#onClientStreamEnd(payload);
      case 'client/hello': throw new ProtocolError('duplicate client/hello');
      default:
        this.emit('message', type, payload);
    }
  }

  #onClientHello(payload) {
    if (jsonDepth(payload) > MAX_CLIENT_HELLO_DEPTH - 1) throw new ProtocolError('client/hello nests deeper than 10 levels');
    this.info = parseClientHello(payload);
    this.negotiatedRoles = negotiateRoles(this.info.supportedRoles, payload, this.#implemented);
    // spec: a server that can produce none of the player's formats SHOULD NOT activate player@v1.
    if (this.info.player && !this.info.player.supportedFormats.some(producible)) {
      this.negotiatedRoles = this.negotiatedRoles.filter((r) => r !== 'player@v1');
      this.#log.info(`[sendspin] ${this.#tag()} offers no audio format we can produce; not using it as a player`);
    }
    this.unimplementedRoles = unimplementedRoles(this.info.supportedRoles, this.#implemented);
    this.#phase = 'activate';
    this.#disarm();
    if (this.unimplementedRoles.length) {
      this.#log.info(`[sendspin] ${this.#tag()} offers roles we do not implement: ${cleanText(this.unimplementedRoles.join(', '), 160)}`);
    }
    this.#debug(`client/hello from "${cleanText(this.info.name)}" roles=${cleanText(this.info.supportedRoles.join(','), 160)} unpaired_access=${this.info.unpairedAccess}`);
    this.#timer = setTimeout(this.#guard('activation fallback', () => {
      if (!this.#activated && !this.#closed && !this.#closing) {
        this.#log.warn(`[sendspin] ${this.#tag()} no activation decided in time; activating idle`);
        this.activate({ activities: [], roles: [] });
      }
    }), this.#timeouts.activateFallbackMs);
    this.#timer.unref?.();
    this.#mismatchCheck
      .then(() => {
        if (!this.#closed && !this.#closing) this.emit('hello', this.info);
      })
      .catch((err) => this.#fail(err, 'client/hello'));
  }

  #onGoodbye(payload) {
    const reason = typeof payload.reason === 'string' && GOODBYE_REASONS.includes(payload.reason) ? payload.reason : null;
    this.goodbyeReason = reason ?? 'unknown';
    this.#debug(`client/goodbye ${reason ?? cleanText(payload.reason)}`);
    this.emit('goodbye', this.goodbyeReason);
    this.close(1000, 'goodbye');
  }

  #onTime(payload, recvUs) {
    const ct = payload.client_transmitted;
    if (!Number.isSafeInteger(ct)) throw new ProtocolError('client/time client_transmitted must be an integer');
    const serverReceived = Number(recvUs);
    let serverTransmitted = 0;
    this.#sendJsonNow('server/time', () => {
      serverTransmitted = Number(nowUs());
      return { client_transmitted: ct, server_received: serverReceived, server_transmitted: serverTransmitted };
    });
    this.emit('time', { clientTransmitted: ct, serverReceived, serverTransmitted });
  }

  #onState(payload) {
    if (typeof payload.available !== 'boolean') throw new ProtocolError('client/state available must be a boolean');
    if (payload.client !== undefined) checkClientObject(payload.client);
    const prev = this.state;
    const next = { available: payload.available, player: prev?.player ?? null, roles: { ...prev?.roles } };
    if (this.hasRole('player') && payload.player !== undefined) {
      next.player = parsePlayerState(payload.player, this.info.player);
      this.#playerStateReceived = true;
    }
    for (const [family, parse] of Object.entries(ROLE_STATE_PARSERS)) {
      if (!this.hasRole(family) || payload[family] === undefined) continue;
      next.roles[family] = parse(payload[family]);
    }
    if (this.hasRole('source') && payload.source !== undefined) this.#source.stateReceived = true;
    this.state = next;
    // A source that turns unavailable has ended its input stream (spec: an implicit stop).
    if (!next.available) this.#endSourceStream('unavailable');
    this.emit('state', next, prev);
  }

  #sourceNegotiated() {
    return this.negotiatedRoles.some((r) => roleFamily(r) === 'source');
  }

  #onClientStreamStart(payload) {
    if (!isObject(payload) || payload.source === undefined) return;
    if (!this.#sourceNegotiated()) return;
    const src = this.#source;
    const format = parseSourceStreamStart(payload.source);
    if (!src.open) {
      if (!src.pending) throw new ProtocolError('client-stream/start without a server start');
      src.open = true;
      src.discard = !src.wanted;
      src.retired = src.ambiguous ? 2 : 0;
      // If this stream answers the superseded start, the newer one is still pending at the client.
      src.pending = src.ambiguous && src.wanted;
      src.ambiguous = false;
    }
    if (!src.discard && !(this.sourceCodecs.includes(format.codec) && this.#acceptSourceFormat(format))) {
      this.#refuseSourceFormat(format);
      return;
    }
    if (!src.discard) src.refused = 0;
    this.emit('source-start', src.discard ? null : format);
  }

  // spec: a format we do not accept gets stop + unsupported_format; we ask once more after the stream ends.
  #refuseSourceFormat(format) {
    const src = this.#source;
    this.#debug(`source format refused: ${format.codec} ${format.sample_rate}/${format.channels}/${format.bit_depth}`);
    src.refused++;
    src.retry = src.refused === 1;
    this.sendJson('server/command', { source: { command: 'stop', unsupported_format: true } });
    this.#retireSource();
    this.emit('source-start', null);
  }

  #onClientStreamEnd(payload) {
    if (!isObject(payload) || !this.#sourceNegotiated() || !endsSource(payload.roles)) return;
    const src = this.#source;
    if (!src.open) {
      if (!src.pending) return;
      src.pending = false;
      // A decline of the superseded start or of the newer one: ask again, a second decline is final.
      if (src.ambiguous && src.wanted) {
        src.ambiguous = false;
        this.#sendSourceStart();
        return;
      }
      src.ambiguous = false;
      src.wanted = false;
      this.emit('source-declined');
      return;
    }
    if (src.retired && (src.retry || src.wanted)) {
      // Refused once: ask again. Retired as ambiguous: if this was the newer stream ending, the client holds no start
      // any more; asking again is a no-op for a client that still holds it.
      const ask = src.retry || src.retired === 2;
      src.retry = false;
      src.open = false;
      src.discard = true;
      src.retired = 0;
      if (ask) this.#sendSourceStart();
      return;
    }
    this.#endSourceStream(src.refused >= 2 ? 'unsupported_format' : 'ended');
  }

  #endSourceStream(why) {
    const src = this.#source;
    if (why === 'unavailable') {
      src.pending = false;
      src.ambiguous = false;
      src.retry = false;
    }
    src.wanted = false;
    src.retired = 0;
    if (!src.open) return;
    src.open = false;
    src.discard = false;
    this.emit('source-end', why);
  }

  #sendSourceStart() {
    if (!this.sendJson('server/command', { source: { command: 'start' } })) return false;
    const src = this.#source;
    src.wanted = true;
    src.pending = true;
    src.gen++;
    return true;
  }

  // A stop, or the role / playback going away: the client ends what is open and clears a pending start.
  #retireSource() {
    const src = this.#source;
    src.wanted = false;
    src.discard = true;
    if (src.open) src.retired = 1;
    if (src.pending) src.ambiguous = true;
  }

  #onSourceAudio(payload) {
    if (!this.#sourceNegotiated()) return;
    if (!this.#source.open || this.state?.available === false) throw new ProtocolError('source audio without an open input stream');
    const { timestampUs, frame: data } = decodeSourceAudio(frame(MSG.SOURCE_AUDIO, payload));
    if (!this.#source.discard) this.emit('source-audio', timestampUs, data);
  }

  // spec: start only with the role active, playback declared, the role's state received and available: true.
  sourceCommand(command) {
    if (command !== 'start' && command !== 'stop') throw new SendspinError('source command must be start or stop');
    const src = this.#source;
    if (command === 'start') {
      if (!this.hasRole('source') || !this.activities.includes('playback')) throw new SendspinError('source start needs the source role and playback');
      if (!src.stateReceived || this.state?.available !== true) throw new SendspinError('source start before the source state');
      if (src.wanted) return true;
      src.refused = 0;
      return this.#sendSourceStart();
    }
    if (!this.sendJson('server/command', { source: { command } })) return false;
    src.retry = false;
    this.#retireSource();
    return true;
  }

  #onCommand(payload) {
    if (!this.hasRole('controller') || payload.controller === undefined) return;
    const controller = parseControllerCommand(payload.controller);
    if (controller) this.emit('command', { controller });
  }

  #canSendApp() {
    return this.isOpen && this.#tx !== null;
  }

  #sendPlaintext(plaintext) {
    if (this.#rehandshake && !this.#rehandshake.done) {
      this.#heldBytes += plaintext.length;
      if (this.#heldBytes > MAX_HELD_BYTES) {
        this.#debug('re-handshake not answered while held messages piled up; closing');
        this.#abort(1011);
        return;
      }
      this.#held.push(plaintext);
      return;
    }
    for (const part of fragment(plaintext)) this.#ws.send(this.#tx.encrypt(part), { binary: true });
  }

  #flushHeld() {
    const held = this.#held;
    this.#held = [];
    this.#heldBytes = 0;
    for (const plaintext of held) this.#sendPlaintext(plaintext);
  }

  #sendJsonNow(type, payload) {
    const body = typeof payload === 'function' ? payload() : payload;
    this.#sendPlaintext(frame(MSG.JSON, Buffer.from(JSON.stringify({ type, payload: body }), 'utf8')));
  }

  #requireActive(what) {
    if (!this.#activated) throw new SendspinError(`${what} before server/activate`);
    return this.#canSendApp();
  }

  sendJson(type, payload = {}) {
    if (!this.#requireActive(type)) return false;
    this.#sendJsonNow(type, payload);
    return true;
  }

  sendBinary(plaintext) {
    if (!this.#requireActive('binary message')) return false;
    this.#sendPlaintext(plaintext);
    return true;
  }

  #allowedSet(acts, withPlayback, category, mismatch) {
    const set = withPlayback ? new Set([...acts, 'playback']) : new Set(acts);
    if (category === PSK_CATEGORY.LONG_TERM) return !set.has('pairing');
    return !set.has('playback') || (!mismatch && Boolean(this.info?.unpairedAccess));
  }

  #checkPairing(acts, pairing, category) {
    if (!acts.includes('pairing')) {
      if (pairing) throw new SendspinError('pairing object without the pairing activity');
      return;
    }
    if (!isObject(pairing) || !PAIR_METHODS.includes(pairing.method)) throw new SendspinError('pairing activity needs a pairing method');
    if (!Object.hasOwn(this.info.supportedPairMethods, pairing.method)) throw new SendspinError('client does not offer this pairing method');
    if ((pairing.method === 'pairing_psk') !== (category === PSK_CATEGORY.PAIRING)) throw new SendspinError('pairing_psk iff the pairing PSK matched');
    if ((pairing.method === 'dynamic_pairing_code') !== PAIR_FORMATS.includes(pairing.format)) throw new SendspinError('format belongs to dynamic_pairing_code only');
  }

  #checkActivation(activities, nextRoles, pairing, category = this.pskCategory, mismatch = this.credentialMismatch) {
    if (!this.info) throw new SendspinError('server/activate before client/hello');
    if (!Array.isArray(activities) || !activities.every((a) => ACTIVITIES.includes(a))) throw new SendspinError('invalid activities');
    if (!nextRoles.every((r) => this.negotiatedRoles.includes(r))) throw new SendspinError('role was not negotiated with this client');
    if (!this.#allowedSet(activities, false, category, mismatch) || (nextRoles.length && !this.#allowedSet(activities, true, category, mismatch))) {
      throw new SendspinError(mismatch ? 'credential mismatch: re-pair before playback' : 'activity set not allowed for this session');
    }
    this.#checkPairing(activities, pairing, category);
    if (this.#rehandshake && !this.#rehandshake.done) throw new SendspinError('re-handshake in progress');
  }

  #streamsEndedBy(activities, nextRoles) {
    const kept = (s) => nextRoles.some((r) => roleFamily(r) === s);
    return [...this.#streams].filter((s) => !kept(s) || (s !== 'artwork' && !activities.includes('playback')));
  }

  activate({ activities = this.activities, roles, pairing } = {}) {
    if (this.#rotating()) {
      this.afterRehandshake(() => {
        if (this.isOpen) this.activate({ activities, roles, pairing });
      });
      return true;
    }
    const nextRoles = roles ?? (this.#activated ? this.activeRoles : []);
    this.#checkActivation(activities, nextRoles, pairing);
    if (!this.isOpen) return false;
    const acts = [...new Set(activities)];
    const ended = this.#streamsEndedBy(acts, nextRoles);
    if (ended.length) this.streamEnd(ended);
    const first = !this.#activated;
    const payload = { activities: acts };
    if (first || roles !== undefined) payload.active_roles = nextRoles;
    if (pairing) payload.pairing = pairing.format ? { method: pairing.method, format: pairing.format } : { method: pairing.method };
    this.#sendJsonNow('server/activate', payload);
    if (!nextRoles.some((r) => roleFamily(r) === 'player')) this.#playerStateReceived = false;
    this.#forgetAddedRoleState(nextRoles);
    const hadSource = this.hasRole('source');
    const keepsSource = nextRoles.some((r) => roleFamily(r) === 'source');
    if (!keepsSource || !hadSource) this.#source.stateReceived = false;
    if (!keepsSource || !acts.includes('playback')) this.#retireSource();
    this.activities = acts;
    this.activeRoles = [...nextRoles];
    if (first) {
      this.#activated = true;
      this.#phase = 'active';
      clearTimeout(this.#timer);
      this.#startRotation();
    }
    this.emit('activated', { activities: acts, roles: this.activeRoles, first });
    return true;
  }

  // spec: a role that becomes active waits for its own object in client/state before its stream starts.
  #forgetAddedRoleState(nextRoles) {
    if (!this.state) return;
    const added = (family) => !this.hasRole(family) && nextRoles.some((r) => roleFamily(r) === family);
    for (const family of Object.keys(ROLE_STATE_PARSERS)) {
      if (this.state.roles[family] && added(family)) delete this.state.roles[family];
    }
    if (this.state.player && added('player')) this.state.player = null;
  }

  groupUpdate({ playbackState, groupId, groupName }) {
    if (!['playing', 'stopped'].includes(playbackState)) throw new SendspinError('playback_state must be playing or stopped');
    if (!isKeyId(groupId)) throw new SendspinError('group_id must be 43 base64url characters');
    return this.sendJson('group/update', {
      playback_state: playbackState, group_id: groupId, group_name: truncateUtf8(String(groupName), MAX_NAME_BYTES),
    });
  }

  // spec: no server/state before the initial client/state, which the client sends once its clock is synced.
  serverState(state) {
    if (!this.state) return false;
    return this.sendJson('server/state', state);
  }

  serverCommand({ player, ...rest }) {
    if (player) {
      if (!this.hasRole('player') || !this.state?.player) throw new SendspinError('player command before the initial player state');
      if (!this.state.player.supportedCommands.includes(player.command)) throw new SendspinError(`player does not support ${player.command}`);
    }
    return this.sendJson('server/command', player ? { player, ...rest } : rest);
  }

  #checkStreamStart({ player, artwork, visualizer }) {
    if (!this.state?.available) throw new SendspinError('stream/start needs available: true');
    const playback = this.activities.includes('playback');
    if (player) {
      if (!playback || !this.hasRole('player')) throw new SendspinError('player stream needs playback and the player role');
      if (!this.#playerStateReceived) throw new SendspinError('player stream before the player state');
      if (!this.info.player.supportedFormats.some((f) => sameFormat(f, player))) throw new SendspinError('format not in supported_formats');
    }
    if (artwork && !this.hasRole('artwork')) throw new SendspinError('artwork stream without the artwork role');
    if (visualizer && (!playback || !this.hasRole('visualizer'))) throw new SendspinError('visualizer stream needs playback and the visualizer role');
  }

  streamStart(roles = {}) {
    this.#checkStreamStart(roles);
    if (!this.#requireActive('stream/start')) return false;
    const payload = Object.fromEntries(Object.entries(roles).filter(([, v]) => v));
    this.#sendJsonNow('stream/start', () => ({ server_transmitted: Number(nowUs()), ...payload }));
    for (const r of Object.keys(payload)) this.#streams.add(r);
    return true;
  }

  streamClear({ roles, fromTimestamp } = {}) {
    const targets = roles ?? [...this.#streams].filter((r) => r === 'player' || r === 'visualizer');
    if (!targets.length || !targets.every((r) => this.#streams.has(r))) throw new SendspinError('stream/clear targets an inactive stream');
    if (!this.#requireActive('stream/clear')) return false;
    this.#sendJsonNow('stream/clear', () => {
      const p = { server_transmitted: Number(nowUs()) };
      if (fromTimestamp !== undefined) p.from_timestamp = Number(fromTimestamp);
      if (roles) p.roles = roles;
      return p;
    });
    return true;
  }

  streamEnd(roles) {
    const targets = roles ?? [...this.#streams];
    if (!targets.length || !targets.every((r) => this.#streams.has(r))) throw new SendspinError('stream/end targets an inactive stream');
    if (!this.#requireActive('stream/end')) return false;
    this.#sendJsonNow('stream/end', roles ? { roles } : {});
    for (const r of targets) this.#streams.delete(r);
    return true;
  }

  sendAudioChunk(timestampUs, audioFrame) {
    if (!this.#streams.has('player') || !this.activities.includes('playback')) throw new SendspinError('audio outside an active player stream');
    if (!this.#canSendApp()) return 0;
    const ts = BigInt(timestampUs);
    const plaintext = encodeAudioChunk(ts, 0n, audioFrame);
    let ahead = ts - nowUs();
    if (ahead < 0n) ahead = 0n;
    else if (ahead > SEND_AHEAD_MAX) ahead = SEND_AHEAD_MAX;
    plaintext.writeUInt32BE(Number(ahead), 9);
    this.#sendPlaintext(plaintext);
    return plaintext.length;
  }

  rehandshake({ psk, category, activation = {}, beforeActivate = null, rotation = false }) {
    if (this.#rotating()) {
      return this.#rehandshake.promise.catch(() => {}).then(() => this.rehandshake({ psk, category, activation, beforeActivate }));
    }
    if (!this.#activated || this.#rehandshake) throw new SendspinError('re-handshake needs an activated, idle connection');
    const acts = activation.activities ?? this.activities;
    const nextRoles = activation.roles ?? this.activeRoles;
    this.#checkActivation(acts, nextRoles, activation.pairing, category, false);
    const ended = this.#streamsEndedBy(acts, nextRoles);
    if (ended.length) this.streamEnd(ended);
    const initiator = new NoiseInitiator({
      suite: this.suite,
      staticKeyPair: { publicKey: this.#identity.publicKey, privateKey: this.#identity.privateKey },
      remoteStaticPublicKey: decodeKeyId(this.clientId),
      prologue: this.handshakeHash,
      psk,
    });
    const msg1 = initiator.writeMessage1(encodeMsg1Payload(pskId(psk), category));
    const state = { done: false, initiator, category, activation, beforeActivate, psk, pskId: pskId(psk), rotation };
    state.promise = new Promise((resolve, reject) => { state.resolve = resolve; state.reject = reject; });
    state.promise.catch(() => {});
    this.#sendJsonNow('noise/handshake', { data: msg1.toString('base64url') });
    this.#rehandshake = state;
    this.#arm(this.#timeouts.handshakeMs, 're-handshake Noise message 2');
    return state.promise;
  }

  // spec: the server SHOULD re-handshake to rotate session keys on long-running connections. Same PSK, same
  // activation; never while pairing or on a transient pairing PSK, and never over a credential mismatch.
  rotateKeys() {
    if (!this.#activated || this.#rehandshake || !this.isOpen || this.credentialMismatch || this.activities.includes('pairing')
      || this.pskCategory === PSK_CATEGORY.PAIRING) return null;
    this.#debug('rotating session keys');
    return this.rehandshake({ psk: this.#psk, category: this.pskCategory, rotation: true });
  }

  #startRotation() {
    if (!this.#timeouts.rotateMs) return;
    this.#rotateTimer = setInterval(this.#guard('key rotation', () => {
      this.rotateKeys()?.catch((err) => this.#debug(`key rotation failed: ${cleanText(err?.message)}`));
    }), this.#timeouts.rotateMs);
    this.#rotateTimer.unref?.();
  }

  // Runs fn now, or once the running re-handshake has re-activated; dropped if the connection closes first.
  afterRehandshake(fn) {
    const rh = this.#rehandshake;
    if (!rh || rh.done) {
      fn();
      return;
    }
    rh.promise.then(() => fn(), () => {}).catch((err) => this.#fail(err, 'deferred activation'));
  }

  // spec: old-key messages that cross Noise message 1 are handled as if no re-handshake had started, except that
  // pairing messages are discarded (and client/time may be: a reply held until the new keys would carry stale
  // timestamps); whatever they make us send is held until the new server/activate.
  #onRehandshakeMessage(raw, recvUs) {
    const plaintext = this.#rx.decrypt(raw);
    const msg = this.#reassembler.push(plaintext);
    if (!msg) return;
    if (msg.type === MSG.SOURCE_AUDIO) {
      this.#onSourceAudio(msg.payload);
      return;
    }
    if (msg.type !== MSG.JSON) return;
    const obj = decodeJson(msg.payload);
    if (obj.type !== 'noise/handshake') {
      if (obj.type !== 'client/time' && !obj.type.startsWith('pair/')) this.#onJson(obj, recvUs);
      return;
    }
    const data = obj.payload.data;
    if (typeof data !== 'string' || !/^[A-Za-z0-9_-]+$/.test(data)) throw new ProtocolError('malformed noise/handshake');
    const state = this.#rehandshake;
    parseMsg2Payload(state.initiator.readMessage2(Buffer.from(data, 'base64url')));
    const { send, recv } = state.initiator.split();
    this.#tx = send;
    this.#rx = recv;
    this.#reassembler = new Reassembler({ maxBytes: MAX_INBOUND_MESSAGE });
    this.handshakeHash = state.initiator.handshakeHash;
    this.pskCategory = state.category;
    this.pskId = state.pskId;
    this.#psk = state.psk;
    this.pairingIndex = 0;
    this.credentialMismatch = false;
    state.done = true;
    this.#rehandshake = null;
    this.#disarm();
    state.beforeActivate?.();
    this.activate(state.activation);
    this.#flushHeld();
    state.resolve();
  }

  #startPing() {
    this.#pingTimer = setInterval(this.#guard('ping', () => {
      if (!this.isOpen) return;
      this.#ws.ping();
      if (this.#pongTimer) return;
      this.#pongTimer = setTimeout(this.#guard('pong timeout', () => {
        this.#debug('no pong; dropping connection');
        this.#ws.terminate();
      }), this.#timeouts.pongMs);
      this.#pongTimer.unref?.();
    }), this.#timeouts.pingMs);
    this.#pingTimer.unref?.();
  }

  #onPong() {
    clearTimeout(this.#pongTimer);
    this.#pongTimer = null;
  }

  #abort(code) {
    if (this.#closed || this.#closing) return;
    this.#closing = true;
    try {
      if (this.#ws.readyState === 1) this.#ws.close(code);
      else this.#ws.terminate();
    } catch {
      this.#ws.terminate();
    }
    const t = setTimeout(() => this.#ws.terminate(), 2000);
    t.unref?.();
  }

  terminate() {
    if (!this.#closed) this.#ws.terminate();
  }

  close(code = 1000, reason = '') {
    if (this.#closed) return;
    this.#closing = true;
    if (this.#ws.readyState === 1) this.#ws.close(code, typeof reason === 'string' ? reason.slice(0, 120) : '');
    else this.#ws.terminate();
    const t = setTimeout(() => this.#ws.terminate(), 2000);
    t.unref?.();
  }

  #onClose(code) {
    if (this.#closed) return;
    this.#closed = true;
    clearTimeout(this.#timer);
    clearInterval(this.#pingTimer);
    clearInterval(this.#rotateTimer);
    clearTimeout(this.#pongTimer);
    this.#rehandshake?.reject(new SendspinError('connection closed'));
    this.#streams.clear();
    this.emit('close', {
      code,
      goodbye: this.goodbyeReason,
      handshakeCompleted: this.#tx !== null,
      activated: this.#activated,
      activities: this.activities,
      durationMs: Date.now() - this.connectedAt,
    });
  }
}
