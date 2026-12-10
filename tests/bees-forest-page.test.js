// The page of the radioactive-forest experiment.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const cyr = new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']');
const JS = ['bees/life/forest-page.js', 'bees/life/charts.js', 'bees/life/worlds.js', 'bees/life/forest.js', 'bees/life/forest-life.js'];

test('the forest page shows the experiment as it came out, in English', () => {
  assert.ok(existsSync('bees/life/forest.html'));
  const page = readFileSync('bees/life/forest.html', 'utf8');
  assert.match(page, /<html lang="en"/);
  assert.ok(!cyr.test(page));
  for (const id of ['chart-removed', 'chart-dose', 'chart-universality', 'recovery', 'pedigree', 'findings', 'run-live']) {
    assert.match(page, new RegExp('id="' + id + '"'), id);
  }
  assert.match(page, /<script type="module" src="\.\/forest-page\.js">/);
  assert.ok(readFileSync('bees/life/forest-page.js', 'utf8').includes('forest-results.json'));
  assert.ok(existsSync('bees/life/forest-results.json'));
});

test('every forest module is served, stamped and English; the life page links the forest', () => {
  const server = readFileSync('scripts/dev-server.mjs', 'utf8');
  const stamp = readFileSync('scripts/stamp-version.mjs', 'utf8');
  for (const file of [...JS, 'bees/life/forest.html']) {
    assert.ok(server.includes("'/" + file + "'"), file + ' is not served');
    assert.ok(stamp.includes("'" + file + "'"), file + ' is not stamped');
    assert.ok(!cyr.test(readFileSync(file, 'utf8')), file + ' holds Cyrillic');
  }
  assert.ok(server.includes("'/bees/life/forest-results.json'"));
  assert.ok(server.includes("'/bees/life/forest-natural-results.json'"));
  assert.ok(existsSync('bees/life/forest-natural-results.json'));
  assert.match(readFileSync('bees/life/forest.html', 'utf8'), /data-experiment="natural"/);
  assert.match(readFileSync('bees/life/index.html', 'utf8'), /href="\.\/forest\.html"/);
});
