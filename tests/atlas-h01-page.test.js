import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const page = readFileSync('atlas/h-01/index.html', 'utf8');

test('atlas page links every H-01 card that exists in docs/atlas', () => {
  const links = [...page.matchAll(/\['([\w-]+\.md)'/g)].map(m => m[1]);
  assert.equal(links.length, 17);
  const dirs = { F: 'wall-f01', S: 'services-h01', R: 'roof-h01', B: 'foundation-h01', W: 'windows-h01', A: 'air-h01' };
  const found = links.filter(file => Object.values(dirs).some(dir => existsSync('docs/atlas/' + dir + '/' + file)));
  assert.equal(found.length, 17);
});

test('H-01 passport links the atlas page, and the local server serves it', () => {
  assert.ok(readFileSync('app.js', 'utf8').includes('./atlas/h-01/?lang='));
  assert.ok(readFileSync('locale.js', 'utf8').includes('atlasH01:'));
  assert.ok(readFileSync('scripts/dev-server.mjs', 'utf8').includes("'/atlas/h-01/'"));
});
