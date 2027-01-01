// Auto-DJ learns from skips: a DJ pick skipped early counts against the song, its artist and its genre
// (each can be switched off), weighed against DJ picks of the same artist / genre that were listened to.
// Recent skips weigh most.
// The result is a 0..1 penalty per song that both scorers subtract (webapp/app.js _djScoreSong and
// scoring.js scoreSong). Documented in docs/autodj-scoring.md.

import * as db from '../db/manager.js';
import { artistKeys } from './scoring.js';

const DAY = 24 * 60 * 60 * 1000;
const LOOKBACK_MS = 90 * DAY;
const HALF_LIFE_DAYS = 14;
const PRIOR = 2;
const GENRE_FACTOR = 0.7;
const SONG_FACTOR = 0.6;
const EXCLUDE_SKIPS = 2;
const EXCLUDE_WINDOW_MS = 30 * DAY;
const CACHE_TTL_MS = 10 * 60 * 1000;
const MIN_LIST_SKIPS = 0.5;

const cache = new Map();

export function isQuickSkip(e) {
  return !!e.skipped && e.played_ms != null && e.played_ms < Math.max(30_000, 0.3 * (e.duration_ms || 0));
}

function isListened(e) {
  return !!e.completed || (e.played_ms != null && e.duration_ms > 0 && e.played_ms >= 0.5 * e.duration_ms);
}

function genreKey(genre) {
  return String(genre || '').trim().toLowerCase();
}

const SKIP_KINDS = ['songs', 'artists', 'genres'];

export function learningEnabled(prefs) {
  return prefs?.dj_learn_skips !== '0';
}

// Which of songs / artists / genres a skip counts against: each on unless its synced pref is '0'
export function learnedKinds(prefs) {
  return SKIP_KINDS.filter(k => prefs?.[`dj_learn_skip_${k}`] !== '0');
}

// A caller's own switches (a browser request, a room's player) win over the user's synced prefs
export function skipKinds(own, prefs) {
  const on = typeof own?.learnSkips === 'boolean' ? own.learnSkips : learningEnabled(prefs);
  if (!on) return [];
  return Array.isArray(own?.learnSkipKinds) ? SKIP_KINDS.filter(k => own.learnSkipKinds.includes(k)) : learnedKinds(prefs);
}

// The profile with the kinds that are switched off left empty; null when nothing is learned from
export function onlyKinds(profile, kinds) {
  if (!profile || !kinds.length) return null;
  return Object.fromEntries(SKIP_KINDS.map(k => [k, kinds.includes(k) ? profile[k] : new Map()]));
}

export function invalidateSkipProfile(userId) {
  cache.delete(userId);
}

// label: the credit as tagged, or null for a collaboration credit, which then shows the bare key
function bump(map, key, label, field, w) {
  if (!key) return;
  let e = map.get(key);
  if (!e) { e = { label: label ?? key, named: !!label, skips: 0, listens: 0, count: 0 }; map.set(key, e); }
  else if (label && !e.named) { e.label = label; e.named = true; }
  e[field] += w;
  if (field === 'skips') e.count++;
}

function addSongSkip(songs, e, artist, w, now) {
  let s = songs.get(e.hash);
  if (!s) { s = { label: [artist, e.title].filter(Boolean).join(' — '), weight: 0, recent: 0, count: 0 }; songs.set(e.hash, s); }
  s.weight += w;
  s.count++;
  if (now - e.started_at <= EXCLUDE_WINDOW_MS) s.recent++;
}

function addEvent(p, e, after, now) {
  const skip = isQuickSkip(e);
  if (!skip && !isListened(e)) return;
  const w = 0.5 ** ((now - e.started_at) / DAY / HALF_LIFE_DAYS);
  const field = skip ? 'skips' : 'listens';
  const artist = e.artist || e.album_artist || '';
  const keys = artistKeys(artist);
  for (const k of keys) {
    if (after('artist', k, e.started_at)) bump(p.artists, k, keys.size === 1 ? artist : null, field, w);
  }
  const g = genreKey(e.genre);
  if (g && after('genre', g, e.started_at)) bump(p.genres, g, e.genre.trim(), field, w);
  if (skip && e.hash && after('song', e.hash, e.started_at)) addSongSkip(p.songs, e, artist, w, now);
}

export function buildSkipProfile(events, forgets = [], now = Date.now()) {
  const forgot = new Map(forgets.map(f => [`${f.kind}:${f.key}`, f.forgot_at]));
  const resetAt = forgot.get('all:') ?? 0;
  const after = (kind, key, t) => t > resetAt && t > (forgot.get(`${kind}:${key}`) ?? 0);
  const profile = { songs: new Map(), artists: new Map(), genres: new Map() };
  for (const e of events) addEvent(profile, e, after, now);
  return profile;
}

const ratio = e => (e ? e.skips / (e.skips + e.listens + PRIOR) : 0);

export function skipPenalty(song, profile) {
  if (!profile) return 0;
  const s = song.hash ? profile.songs.get(song.hash) : null;
  let p = s ? Math.min(1, s.weight * SONG_FACTOR) : 0;
  for (const k of artistKeys(song.artist)) p = Math.max(p, ratio(profile.artists.get(k)));
  p = Math.max(p, GENRE_FACTOR * ratio(profile.genres.get(genreKey(song.genre))));
  return Math.round(Math.min(1, p) * 1000) / 1000;
}

export function isExcluded(song, profile) {
  return !!(profile && song.hash && (profile.songs.get(song.hash)?.recent ?? 0) >= EXCLUDE_SKIPS);
}

function fullProfileFor(userId) {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.profile;
  const now = Date.now();
  const profile = buildSkipProfile(db.getAutoDjPickEvents(userId, now - LOOKBACK_MS), db.getAutoDjForgets(userId), now);
  cache.set(userId, { at: now, profile });
  return profile;
}

export function skipProfileFor(userId, kinds = SKIP_KINDS) {
  return kinds.length ? onlyKinds(fullProfileFor(userId), kinds) : null;
}

// Drops songs skipped twice lately, unless that leaves nothing.
export function applySkipLearning(items, profile, songOf = x => x) {
  if (!profile) return items;
  const kept = items.filter(x => !isExcluded(songOf(x), profile));
  return kept.length ? kept : items;
}

function listOf(map, keyName) {
  return [...map.entries()]
    .filter(([, e]) => e.skips >= MIN_LIST_SKIPS)
    .map(([key, e]) => ({ [keyName]: key, label: e.label, skips: e.count, penalty: Math.round(ratio(e) * 100) / 100 }))
    .sort((a, b) => b.penalty - a.penalty)
    .slice(0, 50);
}

export function learnedSummary(profile) {
  return {
    artists: listOf(profile.artists, 'key'),
    genres: listOf(profile.genres, 'key'),
    songs: [...profile.songs.entries()]
      .map(([key, s]) => ({ key, label: s.label, skips: s.count, excluded: s.recent >= EXCLUDE_SKIPS }))
      .sort((a, b) => b.skips - a.skips)
      .slice(0, 50),
  };
}
