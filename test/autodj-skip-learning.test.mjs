import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isQuickSkip, buildSkipProfile, skipPenalty, isExcluded, applySkipLearning, learnedSummary, learningEnabled,
  learnedKinds, skipKinds, onlyKinds,
} from '../src/autodj/skip-learning.js';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 18);

const skip = (o = {}) => ({ hash: 'h1', artist: 'Artist A', genre: 'Disco', title: 'Song', started_at: NOW - DAY, played_ms: 8000, duration_ms: 240000, skipped: 1, completed: 0, ...o });
const listen = (o = {}) => ({ ...skip(o), played_ms: 240000, skipped: 0, completed: 1, ...o });

describe('Auto-DJ skip learning', () => {
  it('counts only early skips', () => {
    assert.equal(isQuickSkip(skip()), true);
    assert.equal(isQuickSkip(skip({ played_ms: 29000, duration_ms: 60000 })), true);
    assert.equal(isQuickSkip(skip({ played_ms: 100000 })), false, 'past 30 s and 30 %');
    assert.equal(isQuickSkip(listen()), false);
    assert.equal(isQuickSkip(skip({ played_ms: null })), false);
  });

  it('penalises a skipped artist, less when it is also listened to', () => {
    const skipped = buildSkipProfile([skip(), skip({ hash: 'h2' })], [], NOW);
    const mixed = buildSkipProfile([skip(), skip({ hash: 'h2' }), ...['h3', 'h4', 'h5', 'h6'].map(hash => listen({ hash }))], [], NOW);
    const other = { hash: 'x', artist: 'Artist A', genre: 'Rock' };
    assert.ok(skipPenalty(other, skipped) > skipPenalty(other, mixed));
    assert.ok(skipPenalty(other, mixed) > 0);
    assert.equal(skipPenalty({ hash: 'y', artist: 'Someone Else', genre: 'Rock' }, skipped), 0);
  });

  it('matches the artist inside a collaboration credit', () => {
    const p = buildSkipProfile([skip(), skip({ hash: 'h2' })], [], NOW);
    assert.ok(skipPenalty({ hash: 'z', artist: 'Artist A feat. Other', genre: 'Rock' }, p) > 0);
  });

  it('weighs old skips less', () => {
    const fresh = buildSkipProfile([skip()], [], NOW);
    const old = buildSkipProfile([skip({ started_at: NOW - 60 * DAY })], [], NOW);
    const song = { hash: 'h1', artist: 'Artist A', genre: 'Disco' };
    assert.ok(skipPenalty(song, fresh) > skipPenalty(song, old));
  });

  it('leaves out a song skipped twice within 30 days, unless nothing else is left', () => {
    const p = buildSkipProfile([skip(), skip({ started_at: NOW - 3 * DAY })], [], NOW);
    assert.equal(isExcluded({ hash: 'h1' }, p), true);
    const once = buildSkipProfile([skip(), skip({ started_at: NOW - 40 * DAY })], [], NOW);
    assert.equal(isExcluded({ hash: 'h1' }, once), false);
    assert.deepEqual(applySkipLearning([{ hash: 'h1' }, { hash: 'h9' }], p), [{ hash: 'h9' }]);
    assert.deepEqual(applySkipLearning([{ hash: 'h1' }], p), [{ hash: 'h1' }]);
    assert.deepEqual(applySkipLearning([{ hash: 'h1' }], null), [{ hash: 'h1' }]);
  });

  it('forgets per item and resets everything', () => {
    const events = [skip(), skip({ hash: 'h2' })];
    const song = { hash: 'h1', artist: 'Artist A', genre: 'Disco' };
    const forgotArtist = buildSkipProfile(events, [{ kind: 'artist', key: 'artist a', forgot_at: NOW }], NOW);
    assert.equal(forgotArtist.artists.size, 0);
    assert.ok(skipPenalty(song, forgotArtist) > 0, 'song and genre are still known');
    const reset = buildSkipProfile(events, [{ kind: 'all', key: '', forgot_at: NOW }], NOW);
    assert.equal(skipPenalty(song, reset), 0);
    const later = buildSkipProfile([...events, skip({ started_at: NOW + 1000 })], [{ kind: 'all', key: '', forgot_at: NOW }], NOW + 2000);
    assert.ok(skipPenalty(song, later) > 0, 'skips after a reset count again');
  });

  it('summarises what it learned', () => {
    const s = learnedSummary(buildSkipProfile([skip(), skip({ started_at: NOW - 2 * DAY })], [], NOW));
    assert.equal(s.artists[0].label, 'Artist A');
    assert.equal(s.artists[0].key, 'artist a');
    assert.equal(s.genres[0].key, 'disco');
    assert.equal(s.songs[0].key, 'h1');
    assert.equal(s.songs[0].skips, 2);
    assert.equal(s.songs[0].excluded, true);
  });

  it('is on unless the user turned it off', () => {
    assert.equal(learningEnabled({}), true);
    assert.equal(learningEnabled(null), true);
    assert.equal(learningEnabled({ dj_learn_skips: '0' }), false);
  });

  it('learns only from the kinds that are switched on', () => {
    const p = buildSkipProfile([skip(), skip({ started_at: NOW - 3 * DAY })], [], NOW);
    const same = { hash: 'h1', artist: 'Artist A', genre: 'Disco' };
    const artistOnly = { hash: 'x', artist: 'Artist A', genre: 'Rock' };
    const genreOnly = { hash: 'y', artist: 'Someone Else', genre: 'Disco' };
    const songs = onlyKinds(p, ['songs']);
    assert.ok(skipPenalty(same, songs) > 0);
    assert.equal(skipPenalty(artistOnly, songs), 0, 'a skip does not touch the artist');
    assert.equal(skipPenalty(genreOnly, songs), 0, 'nor the genre');
    assert.equal(isExcluded(same, songs), true);

    const artists = onlyKinds(p, ['artists']);
    assert.ok(skipPenalty(artistOnly, artists) > 0);
    assert.equal(skipPenalty(genreOnly, artists), 0);
    assert.equal(isExcluded(same, artists), false, 'without songs nothing is left out');
    assert.deepEqual(applySkipLearning([{ hash: 'h1' }, { hash: 'h9' }], artists), [{ hash: 'h1' }, { hash: 'h9' }]);

    const genres = onlyKinds(p, ['genres']);
    assert.ok(skipPenalty(genreOnly, genres) > 0);
    assert.equal(skipPenalty(artistOnly, genres), 0);

    assert.equal(skipPenalty(same, onlyKinds(p, ['songs', 'artists', 'genres'])), skipPenalty(same, p));
    assert.equal(onlyKinds(p, []), null);
    assert.equal(onlyKinds(null, ['songs']), null);
    assert.equal(p.artists.size, 1, 'the cached profile itself is left whole');
  });

  it('reads the kinds from the synced prefs, all on by default', () => {
    assert.deepEqual(learnedKinds({}), ['songs', 'artists', 'genres']);
    assert.deepEqual(learnedKinds(null), ['songs', 'artists', 'genres']);
    assert.deepEqual(learnedKinds({ dj_learn_skip_songs: '1', dj_learn_skip_artists: '0', dj_learn_skip_genres: '0' }), ['songs']);
    assert.deepEqual(skipKinds({}, { dj_learn_skip_genres: '0' }), ['songs', 'artists']);
    assert.deepEqual(skipKinds({}, { dj_learn_skips: '0' }), [], 'the main switch turns every kind off');
    assert.deepEqual(skipKinds(undefined, { dj_learn_skips: '0' }), []);
  });

  it("lets a caller's own switches win over the synced prefs", () => {
    const prefs = { dj_learn_skips: '0', dj_learn_skip_artists: '0' };
    assert.deepEqual(skipKinds({ learnSkips: true }, prefs), ['songs', 'genres'], 'own main switch, synced kinds');
    assert.deepEqual(skipKinds({ learnSkips: true, learnSkipKinds: ['genres', 'songs', 'bogus'] }, prefs), ['songs', 'genres']);
    assert.deepEqual(skipKinds({ learnSkips: false, learnSkipKinds: ['songs'] }, {}), []);
    assert.deepEqual(skipKinds({ learnSkipKinds: [] }, {}), []);
    assert.deepEqual(skipKinds({ learnSkipKinds: ['artists'] }, prefs), [], 'the synced main switch still counts without an own one');
  });
});
