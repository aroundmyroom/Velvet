// The web player's Auto-DJ settings as synced to the account (POST /api/v1/user/settings, raw
// localStorage strings), read the way webapp/app.js reads them, for the server-side Auto-DJ.

const GENRE_FILTER_MAX = 2000;

export function bpmSettings(prefs) {
  const base = Number.parseInt(prefs.dj_bpm_base || '0', 10);
  const tol = Number.parseInt(prefs.dj_bpm_tol || '8', 10);
  return {
    bpmContinuity: prefs.dj_bpm_cont === '1',
    bpmBase: base >= 20 && base <= 300 ? base : null,
    bpmTolerance: tol >= 1 && tol <= 20 ? tol : 8,
  };
}

// Like _expandDjGenres: "GROUP:<name>" entries become that group's genres. groupsFor() is only
// called when the list holds a group. Returns buildRadio's { mode, genres } or null.
export function genreFilter(prefs, groupsFor) {
  if (prefs.dj_genre_on !== '1') return null;
  let list;
  try { list = JSON.parse(prefs.dj_genre_list || '[]'); } catch { return null; }
  if (!Array.isArray(list)) return null;
  list = list.filter(g => typeof g === 'string' && g);
  const groups = list.some(g => g.startsWith('GROUP:')) ? groupsFor() : [];
  const genres = [...new Set(list.flatMap(g => {
    if (!g.startsWith('GROUP:')) return [g];
    return groups.find(grp => grp.name === g.slice(6))?.genres.map(x => x.genre) || [];
  }))].slice(0, GENRE_FILTER_MAX);
  return genres.length ? { mode: prefs.dj_genre_mode === 'blacklist' ? 'blacklist' : 'whitelist', genres } : null;
}

// The track-length window (seconds) as pool scope, like _djScopeBody. A backwards window is
// dropped, as enforcedScope() does for a room's stored one.
export function durationScope(prefs) {
  if (prefs.dj_duration_on !== '1') return {};
  const min = Number.parseInt(prefs.dj_min_duration || '0', 10) || 0;
  const max = Number.parseInt(prefs.dj_max_duration || '0', 10) || 0;
  if ((min <= 0 && max <= 0) || (min > 0 && max > 0 && min > max)) return {};
  const out = { allowUnknownDuration: prefs.dj_duration_unknown === '1' };
  if (min > 0) out.minDuration = min;
  if (max > 0) out.maxDuration = max;
  return out;
}
