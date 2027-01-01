// Wires the radio chain (./radio.js) to the library: DB pools, Last.fm similar
// artists, admin-approved genre families and the user's synced Auto-DJ prefs.

import * as config from '../state/config.js';
import * as db from '../db/manager.js';
import { similarArtistsFor } from '../api/scrobbler.js';
import { genreFamilyResolver } from '../util/genre-family-cache.js';
import { buildRadio, songFromRow, keywordBlocked } from './radio.js';
import { batchCandidatePool } from './pool.js';
import { ARTIST_COOLDOWN } from './scoring.js';
import { rootVpathOf } from '../util/vpath.js';
import { genreGroupsFrom } from '../util/genre-merge.js';
import { bpmSettings, genreFilter, durationScope } from './prefs.js';
import { skipProfileFor, applySkipLearning, skipPenalty, learningEnabled } from './skip-learning.js';

// The library-wide pool (no similar-artist list) is drawn from one random
// sample per request instead of loading the whole library for every pick.
const SCOPE_SAMPLE = 4000;
const SEED_LOOKUP_MS = 3000;
// Last.fm time allowed for the rest of the chain. Cached lookups are instant;
// once spent, an uncached artist counts as a miss and the chain keeps the last
// similar-artist list, exactly like the browser after a failed lookup.
const CHAIN_LOOKUP_BUDGET_MS = 600;

function ignoreKey(a) {
  return String(a || '').toLowerCase().replaceAll('.', '');
}

// The user's skip profile, or null when they turned learning off. A room passes its own player's switch.
function skipsFor(username, prefs, own) {
  const on = typeof own === 'boolean' ? own : learningEnabled(prefs);
  return on ? skipProfileFor(username) : null;
}

function learnedSong(song, skips) {
  return skips ? { ...song, skipPenalty: skipPenalty(song, skips) } : song;
}

const _genreGroupCaches = new Map();

// The player's genre picker offers whole groups ("GROUP:<name>") and expands them
// from GET /api/v1/db/genre-groups; the same grouping is used here.
function genreGroupsFor(vpaths) {
  const key = JSON.stringify(vpaths);
  const c = _genreGroupCaches.get(key);
  if (c && Date.now() - c.at < ROW_CACHE_TTL_MS) return c.groups;
  const { groups } = genreGroupsFrom(db.getGenres(vpaths), db.getGenreGroups());
  _genreGroupCaches.set(key, { at: Date.now(), groups });
  return groups;
}

function userPrefs(username) {
  try { return db.getUserSettings(username).prefs || {}; } catch { return {}; }
}

function filterWords(prefs) {
  if (prefs.dj_filter_on !== '1') return [];
  try {
    const w = JSON.parse(prefs.dj_filter_words || '[]');
    return Array.isArray(w) ? w.filter(x => typeof x === 'string' && x) : [];
  } catch { return []; }
}

// Audiobook folders never feed Auto-DJ (same as the browser's _audioBookExclusions);
// the radio also leaves out recordings (whole radio shows).
const NOT_RADIO = new Set(['audio-books', 'recordings']);
function nonMusicScope(vpaths) {
  const folders = config.program.folders || {};
  const ignoreVPaths = [];
  const excludeFilepathPrefixes = [];
  for (const [name, f] of Object.entries(folders)) {
    if (!NOT_RADIO.has(f.type || 'music') || !f.root) continue;
    const { vpath: root, prefix } = rootVpathOf(name, folders);
    if (root === name) ignoreVPaths.push(name);
    else if (vpaths.includes(root)) excludeFilepathPrefixes.push({ vpath: root, prefix });
  }
  return { ignoreVPaths, excludeFilepathPrefixes };
}

// Pool rows are shared between requests for a few minutes: Music Assistant
// asks for one radio batch after another, mostly around the same artists.
const ROW_CACHE_TTL_MS = 10 * 60 * 1000;
const ROW_CACHE_MAX_ARTISTS = 5000;
const _rowCaches = new Map();

function rowCacheFor(key) {
  let c = _rowCaches.get(key);
  if (!c || Date.now() - c.at > ROW_CACHE_TTL_MS) {
    c = { at: Date.now(), byArtist: new Map(), sample: null };
    _rowCaches.set(key, c);
    for (const [k, v] of _rowCaches) if (Date.now() - v.at > ROW_CACHE_TTL_MS) _rowCaches.delete(k);
  }
  if (c.byArtist.size > ROW_CACHE_MAX_ARTISTS) c.byArtist.clear();
  return c;
}

function createRowSource(vpaths, username, scope) {
  const cache = rowCacheFor(JSON.stringify([vpaths, username, scope]));
  const base = { ...scope, columns: 'autodj' };
  const withoutIgnored = (rows, ignoreArtists) => {
    if (!ignoreArtists?.length) return rows;
    const ignore = new Set(ignoreArtists.map(ignoreKey));
    return rows.filter(r => !ignore.has(ignoreKey(r.artist)));
  };
  return opts => {
    if (opts.artists?.length) {
      const missing = opts.artists.filter(a => !cache.byArtist.has(a));
      if (missing.length) {
        for (const a of missing) cache.byArtist.set(a, []);
        for (const row of db.getAllFilesWithMetadata(vpaths, username, { ...base, artists: missing })) {
          cache.byArtist.get(row.artist)?.push(row);
        }
      }
      return withoutIgnored(opts.artists.flatMap(a => cache.byArtist.get(a) || []), opts.ignoreArtists);
    }
    cache.sample ??= db.getAllFilesWithMetadata(vpaths, username, { ...base, sample: SCOPE_SAMPLE });
    return withoutIgnored(cache.sample, opts.ignoreArtists);
  };
}

// The best-ranked similar artists are the likely next picks: look them up in
// parallel while the chain is being built so their lists are ready in time.
const PREFETCH_ARTISTS = 8;
const PREFETCH_PARALLEL = 4;
function prefetchSimilar(r, vpaths) {
  const ranked = Object.entries(r.variantRankMap || {}).sort((a, b) => a[1] - b[1]).map(([a]) => a);
  const queue = [...new Set(ranked)].slice(0, PREFETCH_ARTISTS);
  const worker = async () => {
    while (queue.length) {
      try { await similarArtistsFor(queue.shift(), vpaths); } catch { /* best effort */ }
    }
  };
  for (let i = 0; i < PREFETCH_PARALLEL; i++) worker();
}

function createSimilarSource(vpaths) {
  let spent = 0;
  let first = true;
  return async artist => {
    const isSeed = first;
    const limit = first ? SEED_LOOKUP_MS : Math.max(0, CHAIN_LOOKUP_BUDGET_MS - spent);
    first = false;
    const t0 = Date.now();
    let timer;
    try {
      const r = await Promise.race([
        similarArtistsFor(artist, vpaths),
        new Promise(resolve => { timer = setTimeout(() => resolve(null), limit); }),
      ]);
      if (isSeed && r?.artists?.length) prefetchSimilar(r, vpaths);
      return r;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      if (!isSeed) spent += Date.now() - t0;
    }
  };
}

// Music Assistant asks for the next radio batch seeded from a track near the
// end of the previous one. Looking those artists up in the background now
// makes that next request answer from cache.
const WARM_ARTISTS = 12;
function warmSimilar(songs, vpaths) {
  const artists = [...new Set(songs.map(s => s.artist).filter(Boolean))].slice(-WARM_ARTISTS);
  (async () => {
    for (const a of artists) {
      try { await similarArtistsFor(a, vpaths); } catch { /* best effort */ }
    }
  })();
}

/**
 * Radio chain for a Subsonic user. seedRow: a full files row; vpaths: the
 * root (DB) vpaths the user may read. Returns full file rows in play order.
 */
export async function radioForUser({ seedRow, count, username, vpaths }) {
  const t0 = Date.now();
  const families = genreFamilyResolver();
  const prefs = userPrefs(username);
  const minRating = Number.parseInt(prefs.dj_min_rating || '0', 10) || undefined;
  const scope = { ...nonMusicScope(vpaths), minRating, ...durationScope(prefs) };
  const skips = skipsFor(username, prefs);
  const toSong = row => learnedSong(songFromRow(row, families), skips);
  const seed = toSong(seedRow);
  const rowSource = createRowSource(vpaths, username, scope);
  const { songs, trace } = await buildRadio({
    seed,
    count,
    fetchRows: opts => applySkipLearning(rowSource(opts), skips),
    similarFor: createSimilarSource(vpaths),
    scope,
    // The radio keeps BPM continuity on unless the user switched it off.
    settings: {
      ...bpmSettings(prefs),
      bpmContinuity: prefs.dj_bpm_cont !== '0',
      genreFilter: genreFilter(prefs, () => genreGroupsFor(vpaths)),
      filterWords: filterWords(prefs),
    },
    toSong,
  });
  warmSimilar(songs, vpaths);
  const full = db.getSongsByRowids(songs.map(s => s.id), username);
  const rows = songs.map(s => full.get(s.id)).filter(Boolean);
  const sources = [...new Set(trace.map(t => t.similarSource).filter(Boolean))];
  console.log(`[autodj] radio user=${username} seed="${seed.artist || '?'} — ${seed.title || '?'}" → ${rows.length}/${count} tracks in ${Date.now() - t0}ms${sources.length ? ` (similar to ${sources.slice(0, 4).map(s => `"${s}"`).join(', ')})` : ' (no similar artists)'}`);
  return { rows, songs, trace };
}

/**
 * The next Auto-DJ song for a Velvet Room, picked exactly as the web player
 * picks it: the same candidate pool call as POST /api/v1/db/random-songs
 * (the browser's own scope: folders, minimum rating, length window), the same
 * scoring, the browser's settings (similar artists, BPM, genre filter,
 * keywords) and its DJ state (artist cooldown, BPM/year/genre history), which
 * the room carries on from pick to pick. historyRows: what the room played
 * before the seed, oldest first. Returns { row, state } or null.
 */
export function nextForRoom(args) {
  return pickNext({ ...args, label: 'room pick' });
}

function pickScope(vpaths, own) {
  const base = nonMusicScope(vpaths);
  return {
    ...base,
    ...own,
    ignoreVPaths: [...new Set([...base.ignoreVPaths, ...(own.ignoreVPaths || [])])],
    excludeFilepathPrefixes: [...base.excludeFilepathPrefixes, ...(own.excludeFilepathPrefixes || [])],
  };
}

async function pickNext({ seedRow, seedIsDj, historyRows = [], username, vpaths, settings = {}, state = null, label }) {
  const t0 = Date.now();
  const families = genreFamilyResolver();
  const skips = skipsFor(username, userPrefs(username), settings.learnSkips);
  const toSong = row => learnedSong(songFromRow(row, families), skips);
  const scope = pickScope(vpaths, settings.scope || {});
  const fetchRows = opts => applySkipLearning(db.getAllFilesWithMetadata(vpaths, username, opts), skips);
  const { songs, trace, state: next } = await buildRadio({
    seed: toSong(seedRow),
    count: 1,
    fetchRows,
    similarFor: createSimilarSource(vpaths),
    scope,
    settings: {
      similar: settings.similar === true,
      bpmContinuity: settings.bpmContinuity === true,
      bpmBase: Number.isFinite(settings.bpmBase) ? settings.bpmBase : null,
      bpmTolerance: Number.isFinite(settings.bpmTolerance) ? settings.bpmTolerance : 8,
      genreFilter: settings.genreFilter?.genres?.length ? settings.genreFilter : null,
      filterWords: Array.isArray(settings.filterWords) ? settings.filterWords : [],
    },
    toSong,
    state,
    seedIsDj,
    history: historyRows.map(toSong),
  });
  if (!songs.length) return null;
  const row = db.getSongsByRowids([songs[0].id], username).get(songs[0].id);
  if (!row) return null;
  const t = trace[0] || {};
  console.log(`[autodj] ${label} user=${username} after "${seedRow.artist || '?'} — ${seedRow.title || '?'}" → "${row.artist || '?'} — ${row.title || '?'}" in ${Date.now() - t0}ms (${[].concat(t.note || []).join('; ')}${t.similarSource ? `, similar to "${t.similarSource}"` : ''})`);
  return { row, state: next };
}

function recentArtists(rows) {
  const out = [];
  const seen = new Set();
  for (let i = rows.length - 1; i >= 0; i--) {
    const a = (rows[i].artist || rows[i].album_artist || '').trim();
    if (!a || seen.has(ignoreKey(a))) continue;
    seen.add(ignoreKey(a));
    out.unshift(a);
  }
  return out;
}

function randomPick({ historyRows, username, vpaths, settings }) {
  const scope = pickScope(vpaths, settings.scope);
  const skips = skipsFor(username, userPrefs(username));
  const fetchRows = opts => applySkipLearning(db.getAllFilesWithMetadata(vpaths, username, opts), skips);
  const cooldown = recentArtists(historyRows).slice(-ARTIST_COOLDOWN);
  const pool = (cooldown.length && batchCandidatePool(fetchRows, { ...scope, ignoreArtists: cooldown })) || batchCandidatePool(fetchRows, scope);
  if (!pool) return null;
  const recent = new Set(historyRows.map(r => `${r.vpath}/${r.filepath}`));
  const allowed = pool.songs.filter(r => !keywordBlocked(songFromRow(r), settings.filterWords));
  const fresh = allowed.filter(r => !recent.has(`${r.vpath}/${r.filepath}`));
  const cands = fresh.length ? fresh : allowed;
  return cands.length ? cands[Math.floor(Math.random() * cands.length)] : null; // NOSONAR: non-security random music pick
}

/**
 * The next Auto-DJ song for a client that keeps no DJ state of its own (TV app,
 * Server Remote): the room engine with the user's synced Auto-DJ prefs
 * (similar artists, BPM, genre and keyword filters; minimum rating and length
 * window unless scope sets them).
 * historyRows: recently played rows, oldest first; they seed the artist
 * cooldown and are never repeated. Without a seed the pick is random within
 * the scope. Returns a full files row or null.
 */
export async function nextForUser({ seedRow = null, historyRows = [], username, vpaths, scope = {} }) {
  const prefs = userPrefs(username);
  const minRating = scope.minRating ?? (Number.parseInt(prefs.dj_min_rating || '0', 10) || undefined);
  const duration = scope.minDuration == null && scope.maxDuration == null ? durationScope(prefs) : {};
  const settings = {
    similar: prefs.dj_similar === '1',
    ...bpmSettings(prefs),
    genreFilter: genreFilter(prefs, () => genreGroupsFor(vpaths)),
    filterWords: filterWords(prefs),
    scope: { ...scope, minRating, ...duration },
  };
  if (!seedRow) {
    const row = randomPick({ historyRows, username, vpaths, settings });
    return row ? db.getSongsByRowids([row.id], username).get(row.id) ?? null : null;
  }
  const state = { artistHistory: recentArtists([...historyRows, seedRow]) };
  const picked = await pickNext({ seedRow, seedIsDj: false, historyRows, username, vpaths, settings, state, label: 'client pick' });
  return picked?.row ?? null;
}
