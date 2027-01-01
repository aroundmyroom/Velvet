// The web player's "Learn from skips" kinds: stored as explicit '1'/'0', synced, and sent with every Auto-DJ request.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadFns, topLevelSource } from './helpers/fix-player-app.mjs';

const plain = v => JSON.parse(JSON.stringify(v));
const memStorage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
};

// _applyServerSettings touches many globals; every one the test does not provide is a no-op stub
function applyServerSettings(env) {
  const stub = new Proxy(function () {}, { get: (_t, k) => (k === 'then' ? undefined : stub), apply: () => stub, set: () => true });
  const scope = new Proxy(env, {
    has: (_t, k) => k !== 'out',
    get(t, k) {
      if (k === Symbol.unscopables) return undefined;
      if (k in t) return t[k];
      return k in globalThis ? globalThis[k] : stub;
    },
    set: (t, k, v) => { t[k] = v; return true; },
  });
  const ctx = vm.createContext({ scope, out: {} });
  // eslint-disable-next-line sonarjs/code-eval
  vm.runInContext(`with (scope) { ${topLevelSource('_applyServerSettings')}\nout.fn = _applyServerSettings; }`, ctx);
  return ctx.out.fn;
}

describe('Learn from skips: songs, artists, genres', () => {
  const S = over => ({ username: 'u', djLearnSkips: true, djLearnFrom: { songs: true, artists: false, genres: true }, djGenreEnabled: false, djGenres: [], djFilterEnabled: false, djFilterWords: [], ...over });

  it('sends the kinds that are on with the room settings', async () => {
    const ctx = loadFns(['_djLearnKinds', '_djRoomSettings'], { S: S(), _djScopeBody: () => ({}), _expandDjGenres: () => [] });
    const r = await ctx._djRoomSettings();
    assert.equal(r.learnSkips, true);
    assert.deepEqual(plain(r.learnSkipKinds), ['songs', 'genres']);
  });

  it('sends them with the batch request too', () => {
    assert.match(topLevelSource('_djFetchBatch'), /learnSkips:\s+S\.djLearnSkips,\n\s+learnSkipKinds: _djLearnKinds\(\),/);
  });

  it('collects the stored values, leaving an untouched kind absent (= on)', () => {
    const localStorage = memStorage({ ms2_dj_learn_skip_songs_u: '1', ms2_dj_learn_skip_artists_u: '0' });
    const p = loadFns(['_collectPrefs'], { S: { username: 'u' }, localStorage })._collectPrefs();
    assert.deepEqual([p.dj_learn_skip_songs, p.dj_learn_skip_artists, p.dj_learn_skip_genres], ['1', '0', null]);
  });

  it('applies a kind switched off or back on in another browser', () => {
    const env = { S: { ...S(), djLearnFrom: { songs: true, artists: true, genres: false }, vpaths: [], djVpaths: [] }, localStorage: memStorage(), document: { getElementById: () => null } };
    applyServerSettings(env)({ prefs: { dj_learn_skip_artists: '0', dj_learn_skip_genres: '1' } });
    assert.deepEqual(plain(env.S.djLearnFrom), { songs: true, artists: false, genres: true });
    assert.equal(env.localStorage.getItem('ms2_dj_learn_skip_artists_u'), '0');
    assert.equal(env.localStorage.getItem('ms2_dj_learn_skip_genres_u'), '1');
  });

  it("stores '1' or '0', never removes the key", () => {
    const view = topLevelSource('viewAutoDJ');
    assert.match(view, /localStorage\.setItem\(_uKey\(`dj_learn_skip_\$\{cb\.dataset\.kind\}`\), cb\.checked \? '1' : '0'\)/);
    assert.doesNotMatch(view, /removeItem\(_uKey\(`dj_learn_skip_/);
  });
});
