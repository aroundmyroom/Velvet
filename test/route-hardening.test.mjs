import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { WebSocket } from 'ws';
import { startServer } from './helpers/server.mjs';
import { ensureFixtures } from './helpers/fixtures.mjs';

const ADMIN = { username: 'admin', password: 'admin123' };

async function login(baseUrl, u) {
  const r = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: u.username, password: u.password }),
  });
  return (await r.json()).token;
}

function post(baseUrl, route, token, body = {}) {
  return fetch(`${baseUrl}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-access-token': token },
    body: JSON.stringify(body),
  });
}

function wsOpens(baseUrl, token) {
  return new Promise(resolve => {
    const ws = new WebSocket(`${baseUrl.replace('http', 'ws')}/?token=${encodeURIComponent(token)}`);
    ws.once('message', () => { ws.close(); resolve(true); });
    ws.once('error', () => resolve(false));
    ws.once('unexpected-response', () => resolve(false));
  });
}

// A complete request whose multipart body stops mid-file: no closing boundary
function truncatedUpload(baseUrl, token) {
  const { hostname, port } = new URL(baseUrl);
  const boundary = 'velvetboundary';
  const head = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="cut.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n`;
  const body = head + 'x'.repeat(2000);
  return new Promise(resolve => {
    const sock = net.connect(Number(port), hostname, () => {
      sock.write([
        'POST /api/v1/file-explorer/upload HTTP/1.1',
        `Host: ${hostname}:${port}`,
        `x-access-token: ${token}`,
        'data-location: testlib/uploads',
        `Content-Type: multipart/form-data; boundary=${boundary}`,
        `Content-Length: ${body.length}`,
        'Connection: close',
        '', '',
      ].join('\r\n') + body);
    });
    let out = '';
    sock.on('data', d => { out += d; });
    sock.on('close', () => resolve(out));
    sock.on('error', () => resolve(out));
  });
}

describe('route hardening', () => {
  let srv, token, ytDir, musicDir;
  before(async () => {
    musicDir = await ensureFixtures();
    ytDir = await fs.mkdtemp(path.join(os.tmpdir(), 'velvet-yt-'));
    await fs.writeFile(path.join(ytDir, 'Artist A - Existing.opus'), 'x');
    srv = await startServer({
      users: [{ ...ADMIN, vpaths: ['testlib', 'yt'] }],
      extraConfig: { folders: { testlib: { root: musicDir }, yt: { root: ytDir, type: 'youtube' } } },
    });
    token = await login(srv.baseUrl, ADMIN);
  });
  after(async () => {
    await srv.stop();
    await fs.rm(ytDir, { recursive: true, force: true });
    await fs.rm(path.join(musicDir, 'uploads'), { recursive: true, force: true });
  });

  it('survives an upload whose body stops mid-file', async () => {
    const reply = await truncatedUpload(srv.baseUrl, token);
    assert.match(reply, /^HTTP\/1\.1 400/);
    await new Promise(r => setTimeout(r, 300));
    await assert.rejects(fs.access(path.join(musicDir, 'uploads', 'cut.mp3')), 'the half-written file is removed');
    const ping = await fetch(`${srv.baseUrl}/api/v1/ping/public`);
    assert.equal(ping.status, 200);
  });

  it('a share link reads metadata of its own files only, and cannot open a jukebox session', async () => {
    const shared = 'testlib/Artist A/Album X/01 - Track One.mp3';
    const share = await (await post(srv.baseUrl, '/api/v1/share', token, { playlist: [shared] })).json();
    const meta = fp => post(srv.baseUrl, '/api/v1/db/metadata', share.token, { filepath: fp });
    assert.equal((await meta(shared)).status, 200);
    assert.equal((await meta('/' + shared)).status, 200);
    assert.equal((await meta('testlib/Artist B/Album Y/01 - Track Three.mp3')).status, 401);
    assert.equal(await wsOpens(srv.baseUrl, share.token), false);
    assert.equal(await wsOpens(srv.baseUrl, token), true);
  });

  it('guards the admin page under every spelling of its path', async () => {
    for (const p of ['/admin', '/admin/', '/%61dmin/', '//admin/', '/admin/index.html', '/x/../admin/']) {
      const r = await fetch(`${srv.baseUrl}${p}`, { redirect: 'manual' });
      assert.equal(r.status, 302, p);
    }
    const ok = await fetch(`${srv.baseUrl}/admin/`, { redirect: 'manual', headers: { cookie: `x-access-token=${token}` } });
    assert.equal(ok.status, 200);
  });

  it('lists download folders and refuses a duplicate before downloading', async () => {
    await post(srv.baseUrl, '/api/v1/admin/users/allow-youtube-download', token, { username: 'admin', allow: true });
    const folders = await (await fetch(`${srv.baseUrl}/api/v1/ytdl/folders`, { headers: { 'x-access-token': token } })).json();
    assert.deepEqual(folders.folders, [{ vpath: 'yt', type: 'youtube' }]);
    const body = { url: 'https://example.com/v', metadata: { title: 'Existing', artist: 'Artist A' } };
    const dup = await post(srv.baseUrl, '/api/v1/ytdl/', token, body);
    assert.equal(dup.status, 409);
    assert.equal((await dup.json()).code, 'exists');
    const wrongFolder = await post(srv.baseUrl, '/api/v1/ytdl/', token, { ...body, vpath: 'testlib' });
    assert.equal(wrongFolder.status, 400);
    const tooLong = await post(srv.baseUrl, '/api/v1/ytdl/', token, { ...body, maxHours: 13 });
    assert.equal(tooLong.status, 400);
  });

  it('learns from an early skip of an Auto-DJ pick, and forgets it again', async () => {
    const fp = 'testlib/Artist B/Album Y/01 - Track Three.mp3';
    const start = await (await post(srv.baseUrl, '/api/v1/wrapped/play-start', token, {
      filePath: fp, sessionId: 'hardening', source: 'autodj', dj: { cands: 3, score: 0.5 },
    })).json();
    assert.ok(start.eventId);
    assert.equal((await post(srv.baseUrl, '/api/v1/wrapped/play-skip', token, { eventId: start.eventId, playedMs: 4000 })).status, 200);
    const get = async () => (await fetch(`${srv.baseUrl}/api/v1/autodj/learned`, { headers: { 'x-access-token': token } })).json();
    const learned = await get();
    assert.equal(learned.artists[0]?.key, 'artist b');
    assert.equal(learned.songs.length, 1);

    const pool = await (await post(srv.baseUrl, '/api/v1/db/random-songs', token, { returnAll: true })).json();
    const skipped = pool.songs.find(s => s.filepath === fp);
    assert.ok(skipped?.metadata['skip-penalty'] > 0);
    const off = await (await post(srv.baseUrl, '/api/v1/db/random-songs', token, { returnAll: true, learnSkips: false })).json();
    assert.equal(off.songs.find(s => s.filepath === fp)?.metadata['skip-penalty'], undefined);
    const penaltyWith = async body => (await (await post(srv.baseUrl, '/api/v1/db/random-songs', token, { returnAll: true, ...body })).json())
      .songs.find(s => s.filepath === fp)?.metadata['skip-penalty'];
    assert.equal(await penaltyWith({ learnSkipKinds: [] }), undefined);
    const artistOnly = await penaltyWith({ learnSkipKinds: ['artists'] });
    assert.ok(artistOnly > 0 && artistOnly < skipped.metadata['skip-penalty'], 'only the artist share is left');
    const settings = prefs => post(srv.baseUrl, '/api/v1/user/settings', token, { prefs });
    await settings({ dj_learn_skip_songs: '0', dj_learn_skip_artists: '0', dj_learn_skip_genres: '0' });
    assert.equal(await penaltyWith({}), undefined, 'the synced prefs count when the request names no kinds');
    assert.ok(await penaltyWith({ learnSkipKinds: ['songs'] }) > 0, 'the request wins over the prefs');
    await settings({ dj_learn_skip_songs: '1', dj_learn_skip_artists: '1', dj_learn_skip_genres: '1' });

    await post(srv.baseUrl, '/api/v1/autodj/learned/forget', token, { kind: 'artist', key: 'artist b' });
    assert.equal((await get()).artists.length, 0);
    await post(srv.baseUrl, '/api/v1/autodj/learned/reset', token);
    const reset = await get();
    assert.equal(reset.songs.length + reset.genres.length + reset.artists.length, 0);
  });
});
