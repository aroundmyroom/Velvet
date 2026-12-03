import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { startServer } from './helpers/server.mjs';

const ADMIN = { username: 'admin', password: 'admin123' };
const FILE_PORT = 65001;

describe('PORT environment variable', () => {
  let srv, token;

  before(async () => {
    srv = await startServer({ users: [ADMIN], waitForScan: false, extraConfig: { port: FILE_PORT }, env: port => ({ PORT: String(port) }) });
    const r = await fetch(`${srv.baseUrl}/api/v1/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ADMIN) });
    token = (await r.json()).token;
  });
  after(() => srv?.stop());

  it('wins over the config file, is reported to the admin and is never saved', async () => {
    const headers = { 'x-access-token': token, 'Content-Type': 'application/json' };
    const cfg = await (await fetch(`${srv.baseUrl}/api/v1/admin/config`, { headers })).json();
    assert.equal(cfg.port, Number(new URL(srv.baseUrl).port));
    assert.equal(cfg.portFromEnv, true);

    const edit = await fetch(`${srv.baseUrl}/api/v1/admin/config/port`, { method: 'POST', headers, body: JSON.stringify({ port: 4000 }) });
    assert.equal(edit.status, 409);
    const saved = JSON.parse(await fs.readFile(path.join(srv.tmpDir, 'config.json'), 'utf8'));
    assert.equal(saved.port, FILE_PORT);
  });

  it('refuses a PORT that is not a port number', async () => {
    const file = path.join(srv.tmpDir, 'bare-config.json');
    await fs.writeFile(file, '{}');
    const { setup } = await import('../src/state/config.js');
    for (const bad of ['abc', '0', '70000', '0x10', '30 00']) {
      process.env.PORT = bad;
      try {
        await assert.rejects(setup(file), { message: `PORT must be a whole number from 1 to 65535, got "${bad.trim()}"` });
      } finally {
        delete process.env.PORT;
      }
    }
  });
});
