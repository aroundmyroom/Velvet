// BPM continuity, harmonic mixing, the genre filter and the track-length window follow the account
// (user settings sync) like the other Auto-DJ settings, in the web player and in the server-side Auto-DJ.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { appSrc, loadFns, topLevelSource } from './helpers/fix-player-app.mjs';
import { bpmSettings, genreFilter, durationScope } from '../src/autodj/prefs.js';
import { genreGroupsFrom } from '../src/util/genre-merge.js';

const memStorage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
};

const SYNCED = {
  dj_bpm_cont: '1', dj_bpm_tol: '5', dj_bpm_base: '124', dj_harmonic: '1',
  dj_genre_on: '1', dj_genre_mode: 'blacklist', dj_genre_list: '["Rock","GROUP:Jazz & Blues"]',
  dj_duration_on: '1', dj_min_duration: '120', dj_max_duration: '480', dj_duration_unknown: '1',
};

function player(init = {}, S = {}) {
  const calls = { bpmClear: 0, label: 0, view: 0 };
  const ctx = loadFns(['DJ_MIX_PREFS', '_djKey', '_collectPrefs', '_applyDjMixPrefs'], {
    S: { username: 'u', view: 'home', djGenres: [], ...S },
    localStorage: memStorage(init),
    _bpmHistoryClear: () => { calls.bpmClear++; },
    _syncQueueLabel: () => { calls.label++; },
    viewAutoDJ: () => { calls.view++; },
    $vars: { _camelotAnchor: '8A', _camelotAnchorNeighbours: [] },
  });
  return { ctx, calls };
}

describe('Auto-DJ mixing settings sync with the account', () => {
  it('collects the BPM, harmonic, genre and length settings', () => {
    const init = Object.fromEntries(Object.entries(SYNCED).map(([k, v]) => [`ms2_${k}_u`, v]));
    const p = player(init).ctx._collectPrefs();
    for (const [k, v] of Object.entries(SYNCED)) assert.equal(p[k], v, k);
  });

  it('applies pulled settings to storage and to the running player without a reload', () => {
    const { ctx, calls } = player({}, { view: 'autodj' });
    ctx._applyDjMixPrefs(SYNCED);
    const S = ctx.S;
    assert.equal(S.djBpmContinuity, true);
    assert.equal(S.djBpmTolerance, 5);
    assert.equal(S.djBpmBase, 124);
    assert.equal(S.djHarmonicMixing, true);
    assert.equal(S.djGenreEnabled, true);
    assert.equal(S.djGenreMode, 'blacklist');
    assert.deepEqual([...S.djGenres], ['Rock', 'GROUP:Jazz & Blues']);
    assert.equal(S.djDurationEnabled, true);
    assert.equal(S.djMinDuration, 120);
    assert.equal(S.djMaxDuration, 480);
    assert.equal(S.djAllowUnknownDuration, true);
    assert.equal(ctx.localStorage.getItem('ms2_dj_genre_list_u'), SYNCED.dj_genre_list);
    assert.equal(calls.label, 1);
    assert.equal(calls.view, 1, 'the open Auto-DJ settings are redrawn');
    assert.equal(ctx.$._camelotAnchor, '8A', 'harmonic mixing on keeps the key anchor');
  });

  it('turns settings off from an explicit "0", resets the anchors, and leaves the view alone when nothing changed', () => {
    const on = Object.fromEntries(Object.entries(SYNCED).map(([k, v]) => [`ms2_${k}_u`, v]));
    const { ctx, calls } = player(on, { view: 'autodj' });
    ctx._applyDjMixPrefs(SYNCED);
    assert.equal(calls.view, 0);
    assert.equal(calls.label, 0);
    ctx._applyDjMixPrefs({ dj_bpm_cont: '0', dj_harmonic: '0', dj_genre_on: '0', dj_duration_on: '0', dj_duration_unknown: '0', dj_bpm_base: '0' });
    const S = ctx.S;
    assert.equal(S.djBpmContinuity, false);
    assert.equal(S.djBpmBase, null, "'0' is the automatic base BPM");
    assert.equal(S.djHarmonicMixing, false);
    assert.equal(S.djGenreEnabled, false);
    assert.equal(S.djDurationEnabled, false);
    assert.equal(S.djAllowUnknownDuration, false);
    assert.equal(S.djBpmTolerance, 5, 'keys that were not sent keep their value');
    assert.equal(calls.bpmClear, 1);
    assert.equal(ctx.$._camelotAnchor, null);
    assert.equal(calls.view, 1);
  });

  it('ignores null (a key the other browser never set)', () => {
    const { ctx, calls } = player({ ms2_dj_harmonic_u: '1' });
    ctx._applyDjMixPrefs({ dj_harmonic: null, dj_bpm_tol: undefined });
    assert.equal(ctx.localStorage.getItem('ms2_dj_harmonic_u'), '1');
    assert.equal(calls.label, 0);
  });

  it('is wired into the pull, next to the other Auto-DJ settings', () => {
    const src = topLevelSource('_applyServerSettings');
    const at = src.indexOf('_applyDjMixPrefs(prefs);');
    assert.ok(at > src.indexOf('prefs.dj_filter_words') && at < src.indexOf('prefs.dj_ignore'));
  });

  it('stores switches as "1"/"0" and a cleared base BPM as "0", never by removing the key', () => {
    for (const k of ['genre_on', 'duration_on', 'duration_unknown', 'bpm_cont', 'bpm_base', 'harmonic']) {
      assert.doesNotMatch(appSrc, new RegExp(`removeItem\\((?:_djKey\\('${k}'\\)|'ms2_dj_${k}_')`), k);
    }
    for (const k of ['genre_on', 'duration_on', 'duration_unknown', 'bpm_cont', 'harmonic']) {
      assert.match(appSrc, new RegExp(`localStorage\\.setItem\\(_djKey\\('${k}'\\), S\\.\\w+ \\? '1' : '0'\\);`), k);
    }
  });
});

describe('server-side Auto-DJ reads the synced settings', () => {
  it('BPM: continuity, base and tolerance, with the player defaults', () => {
    assert.deepEqual(bpmSettings({}), { bpmContinuity: false, bpmBase: null, bpmTolerance: 8 });
    assert.deepEqual(bpmSettings(SYNCED), { bpmContinuity: true, bpmBase: 124, bpmTolerance: 5 });
    assert.deepEqual(bpmSettings({ dj_bpm_base: '0', dj_bpm_tol: '99' }), { bpmContinuity: false, bpmBase: null, bpmTolerance: 8 });
  });

  it('genre filter: off, plain genres, groups expanded and bad input', () => {
    const groups = [{ name: 'Jazz & Blues', genres: [{ genre: 'Jazz' }, { genre: 'Blues' }, { genre: 'Rock' }] }];
    let asked = 0;
    const groupsFor = () => { asked++; return groups; };
    assert.equal(genreFilter({ ...SYNCED, dj_genre_on: '0' }, groupsFor), null);
    assert.deepEqual(genreFilter(SYNCED, groupsFor), { mode: 'blacklist', genres: ['Rock', 'Jazz', 'Blues'] });
    assert.deepEqual(genreFilter({ dj_genre_on: '1', dj_genre_list: '["Disco"]' }, groupsFor), { mode: 'whitelist', genres: ['Disco'] });
    assert.equal(asked, 1, 'groups are only looked up for a list with a group');
    assert.equal(genreFilter({ dj_genre_on: '1', dj_genre_list: 'not json' }, groupsFor), null);
    assert.equal(genreFilter({ dj_genre_on: '1', dj_genre_list: '[]' }, groupsFor), null);
    assert.equal(genreFilter({ dj_genre_on: '1', dj_genre_list: '["GROUP:Gone"]' }, groupsFor), null);
  });

  it('length window: seconds as pool scope, dropped when off, empty or backwards', () => {
    assert.deepEqual(durationScope(SYNCED), { allowUnknownDuration: true, minDuration: 120, maxDuration: 480 });
    assert.deepEqual(durationScope({ dj_duration_on: '1', dj_max_duration: '300' }), { allowUnknownDuration: false, maxDuration: 300 });
    assert.deepEqual(durationScope({ ...SYNCED, dj_duration_on: '0' }), {});
    assert.deepEqual(durationScope({ dj_duration_on: '1', dj_min_duration: '0', dj_max_duration: '0' }), {});
    assert.deepEqual(durationScope({ dj_duration_on: '1', dj_min_duration: '500', dj_max_duration: '100' }), {});
  });

  it('genre groups are built the same way for the picker and the server Auto-DJ', () => {
    const rows = [{ genre: 'Jazz', cnt: 30 }, { genre: 'Blues', cnt: 20 }, { genre: 'Polka Metal', cnt: 10 }];
    const { groups } = genreGroupsFrom(rows, [{ name: 'Evening', genres: ['Jazz', 'Blues', 'Missing'] }]);
    assert.deepEqual(groups.map(g => [g.name, g.genres.map(x => x.genre)]), [['Evening', ['Jazz', 'Blues']], ['Other', ['Polka Metal']]]);
    const auto = genreGroupsFrom(rows, []).groups.map(g => g.name);
    assert.ok(auto.includes('Jazz & Blues'), auto.join());
  });
});
