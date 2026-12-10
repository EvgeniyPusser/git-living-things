// The page of the drone-bee generations experiment.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const cyr = new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']');
const LIFE = ['bees/life/page.js', 'bees/life/experiment.js', 'bees/life/world.js', 'bees/life/traits.js',
  'bees/life/live.js', 'bees/life/inherit.js'];

test('the page shows the experiment as it came out, in English', () => {
  assert.ok(existsSync('bees/life/index.html'));
  const page = readFileSync('bees/life/index.html', 'utf8');
  assert.match(page, /<html lang="en"/);
  assert.ok(!cyr.test(page));
  for (const id of ['chart-found', 'chart-gap', 'chart-universality', 'recovery', 'pedigree', 'run-live', 'findings']) {
    assert.match(page, new RegExp('id="' + id + '"'), id + ' is missing');
  }
  assert.match(page, /<script type="module" src="\.\/page\.js">/);
  assert.ok(readFileSync('bees/life/page.js', 'utf8').includes('results.json'));
  assert.ok(existsSync('bees/life/results.json'));
});

test('every module of the experiment is served, stamped and English; the bees page links it', () => {
  const server = readFileSync('scripts/dev-server.mjs', 'utf8');
  const stamp = readFileSync('scripts/stamp-version.mjs', 'utf8');
  for (const file of [...LIFE, 'bees/life/index.html']) {
    assert.ok(server.includes("'/" + file + "'"), file + ' is not served');
    assert.ok(stamp.includes("'" + file + "'"), file + ' is not stamped');
    assert.ok(!cyr.test(readFileSync(file, 'utf8')), file + ' holds Cyrillic');
  }
  assert.ok(server.includes("'/bees/life/results.json'"));
  assert.ok(server.includes("'/bees/life/'"));
  assert.match(readFileSync('bees/index.html', 'utf8'), /href="\.\/life\/"/);
});
