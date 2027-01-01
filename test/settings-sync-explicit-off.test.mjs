// Account-synced player settings must store an explicit "off" value. A removed
// key is pushed as null, which other browsers ignore and later push back as "on".
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { appSrc, topLevelSource, loadFns } from './helpers/fix-player-app.mjs';

const memStorage = () => {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
};

const noop = () => {};

function browser() {
  const localStorage = memStorage();
  const S = { username: 'u', djSimilar: true, djLearnSkips: true, djFilterEnabled: true, djFilterWords: ['live'] };
  localStorage.setItem('ms2_dj_similar_u', '1');
  localStorage.setItem('ms2_dj_filter_on_u', '1');
  localStorage.setItem('ms2_dj_filter_words_u', '["live"]');
  const ctx = loadFns(['_uKey', '_collectPrefs', '_applyServerSettings'], {
    S, localStorage, JSON,
    _syncCrossfadeButton: noop, _syncGaplessButton: noop, _syncGaplessWaveformNote: noop, _applyNavVisibility: noop,
    _queueKey: () => '', _applyDjMixPrefs: noop,
  });
  return { ctx, S, localStorage };
}

function server() {
  const prefs = {};
  return { push: p => Object.assign(prefs, p), pull: () => ({ prefs: { ...prefs } }) };
}

describe('settings sync keeps switched-off settings off', () => {
  it('a setting turned off in A stays off after B pushes an unrelated change', () => {
    const srv = server();
    const A = browser();
    const B = browser();
    srv.push(A.ctx._collectPrefs());

    A.S.djSimilar = false;
    A.localStorage.setItem('ms2_dj_similar_u', '0');
    A.S.djFilterEnabled = false;
    A.localStorage.setItem('ms2_dj_filter_on_u', '0');
    A.S.djFilterWords = [];
    A.localStorage.setItem('ms2_dj_filter_words_u', '[]');
    srv.push(A.ctx._collectPrefs());

    B.ctx._applyServerSettings(srv.pull());
    assert.equal(B.S.djSimilar, false);
    assert.equal(B.S.djFilterEnabled, false);
    assert.deepEqual([...B.S.djFilterWords], []);

    B.localStorage.setItem('ms2_rg_u', '1');
    srv.push(B.ctx._collectPrefs());

    A.ctx._applyServerSettings(srv.pull());
    assert.equal(A.S.djSimilar, false);
    assert.equal(A.S.djFilterEnabled, false);
    assert.deepEqual([...A.S.djFilterWords], []);
  });

  it('turning learn-from-skips back on reaches the other browser', () => {
    const srv = server();
    const A = browser();
    const B = browser();
    A.localStorage.setItem('ms2_dj_learn_skips_u', '0');
    srv.push(A.ctx._collectPrefs());
    B.ctx._applyServerSettings(srv.pull());
    assert.equal(B.S.djLearnSkips, false);

    A.localStorage.setItem('ms2_dj_learn_skips_u', '1');
    srv.push(A.ctx._collectPrefs());
    B.ctx._applyServerSettings(srv.pull());
    assert.equal(B.S.djLearnSkips, true);
  });

  it('keeps an explicit empty transcode choice instead of dropping it on pull', () => {
    const B = browser();
    B.localStorage.setItem('ms2_trans_codec_u', 'mp3');
    B.ctx._applyServerSettings({ prefs: { trans_codec: '' } });
    assert.equal(B.localStorage.getItem('ms2_trans_codec_u'), '');
    assert.equal(B.ctx._collectPrefs().trans_codec, '');
  });

  it('no synced key is removed from localStorage except the known non-toggle cases', () => {
    const keys = [...topLevelSource('_collectPrefs').matchAll(/localStorage\.getItem\('ms2_([a-z_]+)_'/g)].map(m => m[1]);
    assert.ok(keys.includes('dj_similar') && keys.includes('dj_learn_skips'));
    const allowed = {
      crossfade_restore: 1,
      mute: 2,
      dj_similar: 1,
      ytdl_format: 1,
      pinned_view: 1,
      dj_ignore: 1,
      dj_artist_history: 1,
    };
    const found = {};
    for (const k of keys) {
      const res = [`removeItem(_uKey('${k}'))`, `removeItem('ms2_${k}_'`];
      if (k.startsWith('dj_')) res.push(`removeItem(_djKey('${k.slice(3)}'))`);
      const n = res.reduce((sum, r) => sum + appSrc.split(r).length - 1, 0);
      if (n) found[k] = n;
    }
    assert.deepEqual(found, allowed);
  });
});
