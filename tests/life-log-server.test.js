import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// The local server with its own empty database; admin is index@test.localhost.
let server, base, folder;
const freePort = () => new Promise(done => {
  const probe = createServer().listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => done(port)); });
});
before(async () => {
  folder = mkdtempSync(join(tmpdir(), 'lt-log-'));
  const port = await freePort();
  base = 'http://127.0.0.1:' + port;
  server = spawn(process.execPath, ['scripts/dev-server.mjs'], {
    env: { ...process.env, LIVING_THINGS_DB: join(folder, 'portal.sqlite'), PORT: String(port), LT_ADMIN_EMAIL: 'index@test.localhost' },
    stdio: 'ignore'
  });
  for (let i = 0; i < 100; i++) {
    try { await fetch(base + '/api/session'); return; } catch { await new Promise(done => setTimeout(done, 100)); }
  }
  throw new Error('server did not start');
});
after(() => {
  server?.kill();
  try { rmSync(folder, { recursive: true, force: true }); } catch {}
});

async function call(cookie, method, path, body) {
  const response = await fetch(base + path, { method, headers: { ...(cookie ? { cookie } : {}),
    ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data, cookie: response.headers.get('set-cookie')?.split(';')[0] };
}
const register = async (email, name) => (await call(null, 'POST', '/api/register', { email, name, password: 'long-enough-1' })).cookie;
const passport = {
  title: 'Soft hand', description: 'Heals cuts.', author: 'VUB (from publications)', domains: ['robotics'], details: {},
  type: 'hardware', level: 'whole', stage: 'experiment', status: 'published', visibility: 'public', relations: [], links: [],
  claims: [{ property: 'recovery', evidence: 'experiment', mechanism: 'm', effect: 'e', limits: 'l', feedback: 'f', proof: 'p' }]
};
const entry = { happened: '2017', kind: 'publication', what: 'Heat-healing gripper', source: 'https://example.org/paper' };

test('life log on the local server: owner writes, Index needs sources, transfer hands it over', async () => {
  const admin = await register('index@test.localhost', 'Living Things Index');
  const creator = await register('creator@test.localhost', 'Creator');
  const created = await call(admin, 'POST', '/api/passports', passport);
  assert.equal(created.status, 201, JSON.stringify(created.data));
  const id = created.data.id;
  const other = (await call(admin, 'POST', '/api/passports', { ...passport, title: 'Other' })).data.id;

  assert.equal((await call(creator, 'POST', '/api/passports/' + id + '/index', { on: true })).status, 403, 'only the admin marks');
  assert.equal((await call(admin, 'POST', '/api/passports/' + id + '/index', { on: true })).status, 200);
  assert.equal((await call(admin, 'POST', '/api/passports/' + id + '/log', { ...entry, source: '' })).data.error, 'sourceRequired');
  const first = await call(admin, 'POST', '/api/passports/' + id + '/log', entry);
  assert.equal(first.status, 201);
  const otherEntry = (await call(admin, 'POST', '/api/passports/' + other + '/log', entry)).data.id;

  assert.equal((await call(creator, 'POST', '/api/passports/' + id + '/log', entry)).status, 403, 'not the owner');
  assert.equal((await call(null, 'POST', '/api/passports/' + id + '/log', entry)).status, 401);
  const correction = { ...entry, kind: 'correction', what: 'fix', corrects: otherEntry };
  assert.equal((await call(admin, 'POST', '/api/passports/' + id + '/log', correction)).status, 422, 'correction of another passport');
  assert.equal((await call(admin, 'POST', '/api/passports/' + id + '/log', { ...correction, corrects: first.data.id })).status, 201);
  for (const method of ['PUT', 'DELETE'])
    assert.equal((await call(admin, method, '/api/passports/' + id + '/log/' + first.data.id, method === 'PUT' ? entry : undefined)).status, 404);

  const seen = (await call(null, 'GET', '/api/passports/' + id)).data;
  assert.equal(seen.log.length, 2);
  assert.equal(seen.log[0].author_name, 'Living Things Index');
  assert.equal(seen.passport.indexed, true);
  assert.equal(seen.passport.canAdmin, false);
  assert.equal((await call(admin, 'GET', '/api/passports/' + id)).data.passport.canAdmin, true);
  assert.equal((await call(null, 'GET', '/api/passports')).data.find(item => item.id === id).indexed, true);

  const unknown = await call(admin, 'POST', '/api/passports/' + id + '/transfer', { email: 'nobody@test.localhost' });
  assert.equal(unknown.status, 404);
  assert.equal(unknown.data.error, 'transferNoAccount');
  assert.equal((await call(creator, 'GET', '/api/passports/' + id)).data.passport.editable, false, 'owner unchanged');
  assert.equal((await call(creator, 'POST', '/api/passports/' + id + '/transfer', { email: 'creator@test.localhost' })).status, 403);
  assert.equal((await call(admin, 'POST', '/api/passports/' + id + '/transfer', { email: 'Creator@test.localhost' })).status, 200);
  const handed = (await call(creator, 'GET', '/api/passports/' + id)).data;
  assert.equal(handed.passport.editable, true);
  assert.equal(handed.passport.indexed, false);
  assert.equal(handed.log.length, 2);
  assert.equal((await call(creator, 'POST', '/api/passports/' + id + '/log', { ...entry, kind: 'damage', source: '' })).status, 201);
  assert.equal((await call(admin, 'POST', '/api/passports/' + id + '/log', entry)).status, 403, 'admin no longer owns it');

  assert.equal((await call(creator, 'DELETE', '/api/passports/' + id)).status, 200);
  assert.equal((await call(creator, 'GET', '/api/passports/' + id)).status, 404);
});
