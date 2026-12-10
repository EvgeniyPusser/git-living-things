// The Drone bees section (spec 2026-12-10-drone-bees-design): one page, ten cards, open to all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const CARDS = ['body-and-wear.md', 'micro-brain.md', 'self-healing.md', 'adaptation.md', 'swarm.md',
  'feeding.md', 'birth.md', 'death-and-recycling.md', 'migrating-hive.md', 'dna-base.md'];
const BASE = 'https://github.com/EvgeniyPusser/git-living-things/blob/main/docs/atlas/drone-bee/';

test('the page is English, open, and says plainly what is real and what is invented', () => {
  assert.ok(existsSync('bees/index.html'), 'bees/index.html is missing');
  const page = readFileSync('bees/index.html', 'utf8');
  assert.match(page, /<html lang="en"/);
  assert.ok(!(new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']')).test(page), 'Cyrillic on the page');
  assert.ok(!/performance gap/i.test(page));
  assert.ok(!/noindex/.test(page), 'the section is open to search engines');
  assert.match(page, /<svg[^>]*role="img"/, 'the species diagram');
  assert.match(page, /Real today/);
  assert.match(page, /Invented/);
});

test('the page links all ten cards, and every linked card exists', () => {
  const page = readFileSync('bees/index.html', 'utf8');
  for (const name of CARDS) {
    assert.ok(page.includes(BASE + name), name + ' is not linked');
    assert.ok(existsSync('docs/atlas/drone-bee/' + name), name + ' does not exist');
  }
  const linked = [...page.matchAll(/docs\/atlas\/drone-bee\/([\w-]+\.md)/g)].map(m => m[1]);
  for (const name of linked) assert.ok(existsSync('docs/atlas/drone-bee/' + name), name + ' is linked but missing');
});

test('the section is served locally and reachable from the portal menu', () => {
  assert.ok(readFileSync('scripts/dev-server.mjs', 'utf8').includes("'/bees/'"));
  assert.ok(readFileSync('app.js', 'utf8').includes('./bees/'));
  assert.ok(readFileSync('locale.js', 'utf8').includes('droneBees:'));
});

test('the birth of a drone bee is on the page, served, stamped, in English', () => {
  const page = readFileSync('bees/index.html', 'utf8');
  assert.match(page, /id="birth"/);
  assert.match(page, /Born from new parts/);
  assert.match(page, /Born from what the hive has/);
  assert.match(page, /<script type="module" src="\.\/birth\.js">/);
  const server = readFileSync('scripts/dev-server.mjs', 'utf8');
  const stamp = readFileSync('scripts/stamp-version.mjs', 'utf8');
  for (const file of ['bees/birth.js', 'bees/assemble.js', 'bees/body.js', 'bees/db-01/genome.js']) {
    assert.ok(server.includes("'/" + file + "'"), file + ' is not served');
    assert.ok(stamp.includes("'" + file + "'"), file + ' is not stamped');
    const cyr = new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']');
    assert.ok(!cyr.test(readFileSync(file, 'utf8')), file + ' holds Cyrillic');
  }
  assert.ok(stamp.includes("'bees/index.html'"), 'the page is stamped so a new birth.js is not cached');
});
