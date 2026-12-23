import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { startServer } from './helpers/server.mjs';

const ADMIN = { username: 'admin', password: 'admin123' };
const SONG = 'testlib/Artist A/Album X/01 - Track One.mp3';

async function login(baseUrl) {
  const r = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ADMIN),
  });
  return (await r.json()).token;
}

function call(baseUrl, method, route, token, body) {
  return fetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-access-token': token },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// The rename restarts the HTTP server: retry while the port is briefly closed
async function untilUp(fn) {
  const deadline = Date.now() + 30_000;
  for (;;) {
    try { return await fn(); } catch (e) { if (Date.now() > deadline) throw e; }
    await new Promise(r => setTimeout(r, 250));
  }
}

describe('scan errors export', () => {
  let srv, token, dbFile;
  before(async () => {
    srv = await startServer({ users: [ADMIN] });
    token = await login(srv.baseUrl);
    dbFile = path.join(srv.tmpDir, 'db', 'velvet.sqlite');
    const db = new DatabaseSync(dbFile);
    const ins = db.prepare('INSERT INTO scan_errors (guid, filepath, vpath, error_type, error_msg, stack, first_seen, last_seen, count) VALUES (?,?,?,?,?,?,?,?,1)');
    ins.run('g1', '=HYPERLINK("x")/a.mp3', 'testlib', 'parse', 'bad, "quoted" header', '', 1700000000, 1700000000);
    ins.run('g2', 'b.flac', 'testlib', 'art', 'broken picture', '', 1700000000, 1700000100);
    ins.run('g3', 'c.flac', 'testlib', 'art', 'broken picture', '', 1700000000, 1700000200);
    db.close();
  });
  after(async () => { await srv?.stop(); });

  it('lists the total per category', async () => {
    const j = await (await call(srv.baseUrl, 'GET', '/api/v1/admin/db/scan-errors', token)).json();
    assert.deepEqual(j.typeTotals, { parse: 1, art: 2 });
  });

  it('downloads every error as CSV with the session cookie', async () => {
    const r = await fetch(`${srv.baseUrl}/api/v1/admin/db/scan-errors/export`, { headers: { cookie: `x-access-token=${token}` } });
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type'), /text\/csv/);
    assert.match(r.headers.get('content-disposition'), /^attachment; filename="velvet-scan-errors-\d{4}-\d{2}-\d{2}\.csv"$/);
    const lines = (await r.text()).replace(/^\ufeff/, '').trim().split('\r\n');
    assert.equal(lines[0], 'vpath,filepath,error_type,error_msg,count,first_seen,last_seen,fixed_at,fix_action,confirmed_at,file_in_db');
    assert.equal(lines.length, 4);
    const parse = lines.find(l => l.includes(',parse,'));
    assert.ok(parse.startsWith(`testlib,"'=HYPERLINK(""x"")/a.mp3",parse,"bad, ""quoted"" header",1,2023-11-14T22:13:20.000Z`), parse);
  });

  it('filters by category and offers JSON', async () => {
    const csv = await (await call(srv.baseUrl, 'GET', '/api/v1/admin/db/scan-errors/export?type=art', token)).text();
    assert.equal(csv.trim().split('\r\n').length, 3);
    const r = await call(srv.baseUrl, 'GET', '/api/v1/admin/db/scan-errors/export?type=parse&format=json', token);
    assert.match(r.headers.get('content-disposition'), /velvet-scan-errors-parse-.*\.json"/);
    const rows = await r.json();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].guid, 'g1');
  });

  it('rejects an unknown format', async () => {
    const r = await call(srv.baseUrl, 'GET', '/api/v1/admin/db/scan-errors/export?format=xml', token);
    assert.equal(r.status, 400);
  });
});

describe('folder rename', () => {
  let srv, token, dbFile;
  before(async () => {
    srv = await startServer({ users: [ADMIN] });
    token = await login(srv.baseUrl);
    dbFile = path.join(srv.tmpDir, 'db', 'velvet.sqlite');
    let r = await call(srv.baseUrl, 'POST', '/api/v1/playlist/save', token, { title: 'Keep', songs: [SONG] });
    assert.equal(r.status, 200);
    r = await call(srv.baseUrl, 'POST', '/api/v1/user/settings', token, {
      prefs: { dj_vpaths: JSON.stringify(['testlib']), dj_ignore: JSON.stringify(['testlib']) },
      queue: { list: [{ filepath: SONG }] },
    });
    assert.equal(r.status, 200);
  });
  after(async () => { await srv?.stop(); });

  it('refuses a slash in the name and an unknown folder', async () => {
    let r = await call(srv.baseUrl, 'PATCH', '/api/v1/admin/directory/name', token, { vpath: 'testlib', name: 'a/b' });
    assert.equal(r.status, 400);
    r = await call(srv.baseUrl, 'PATCH', '/api/v1/admin/directory/name', token, { vpath: 'nope', name: 'Other' });
    assert.equal(r.status, 404);
  });

  it('moves the library, playlists, settings and access to the new name', async () => {
    const r = await call(srv.baseUrl, 'PATCH', '/api/v1/admin/directory/name', token, { vpath: 'testlib', name: 'Test Library' });
    assert.equal(r.status, 200);
    const ping = await untilUp(() => call(srv.baseUrl, 'GET', '/api/v1/ping', token).then(x => x.json()));
    assert.deepEqual(ping.vpaths, ['Test Library']);

    const db = new DatabaseSync(dbFile, { readOnly: true });
    try {
      assert.equal(db.prepare("SELECT COUNT(*) n FROM files WHERE vpath = 'testlib'").get().n, 0);
      assert.ok(db.prepare("SELECT COUNT(*) n FROM files WHERE vpath = 'Test Library'").get().n > 0);
      assert.deepEqual(db.prepare('SELECT filepath FROM playlists WHERE filepath IS NOT NULL').all().map(x => x.filepath),
        ['Test Library/Artist A/Album X/01 - Track One.mp3']);
      const s = db.prepare('SELECT prefs, queue FROM user_settings').get();
      const prefs = JSON.parse(s.prefs);
      assert.deepEqual(JSON.parse(prefs.dj_vpaths), ['Test Library']);
      assert.deepEqual(JSON.parse(prefs.dj_ignore), ['testlib'], 'a plain value that only matches the name is left alone');
      assert.equal(JSON.parse(s.queue).list[0].filepath, 'Test Library/Artist A/Album X/01 - Track One.mp3');
    } finally { db.close(); }

    const users = await untilUp(() => call(srv.baseUrl, 'GET', '/api/v1/admin/users', token).then(x => x.json()));
    assert.deepEqual(users.admin.vpaths, ['Test Library']);
    const media = await untilUp(() => fetch(`${srv.baseUrl}/media/${encodeURIComponent('Test Library')}/Artist%20A/Album%20X/01%20-%20Track%20One.mp3?token=${token}`));
    assert.equal(media.status, 200);
  });
});
