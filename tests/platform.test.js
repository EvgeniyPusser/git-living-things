import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { files } from '../scripts/stamp-version.mjs';

const html = readFileSync('platform/index.html', 'utf8');

test('platform: published, no draft badge', () => {
  assert.ok(!html.includes('Draft for review'));
  assert.ok(!html.includes('class="draft"'));
});
test('platform: script is a module that imports ../germ.js', () => {
  assert.match(html, /<script type="module">/);
  assert.match(html, /from "\.\.\/germ\.js"/);
});
test('platform: §4 table body is drawn from germ, not hard-coded', () => {
  assert.ok(!html.includes('data-en="minimum sensor set'));
  assert.match(html, /id="germRows"/);
});
test('platform: ?lang wins over lt-lang; theme defaults to light', () => {
  assert.match(html, /get\("lang"\)\s*\|\|\s*localStorage\.getItem\("lt-lang"\)/);
  assert.match(html, /localStorage\.getItem\("lt-theme"\)\s*\|\|\s*"light"/);
});
test('platform: back link to the portal; files are stamped', () => {
  assert.match(html, /<a href="\/" [^>]*data-en="← Portal"/);
  assert.ok(files.includes('platform/index.html') && files.includes('germ.js'));
});

import { strings } from '../locale.js';
test('portal: platform strings in RU and EN', () => {
  for (const key of ['platformTitle', 'platformMore', 'platformCycle', 'platformWhyPassport', 'platformEvidence'])
    assert.equal(strings[key]?.length, 2, key);
});
test('portal: menu ends with the platform link; it uses platformURL', () => {
  const app = readFileSync('app.js', 'utf8');
  assert.match(app, /tr\('aboutTitle'\) \+ '<\/a><a href="' \+ attr\(platformURL\(\)\) \+ '">' \+ tr\('platformTitle'\) \+ '<\/a><\/nav>'/);
  assert.equal((app.match(/platformNote\('/g) || []).length, 6, 'home, guide, test registry, About, passport genome (with and without a genome)');
});
test('platform §3: the living structure is not eternal — finite repair reserve, destruction, personality kept, the count stops', () => {
  const page = readFileSync('platform/index.html', 'utf8');
  assert.match(page, /const RESERVE = \d+, CORE = \d+, MIN_LIVING = /);
  assert.match(page, /function simCheckDeath\(\)/);
  assert.match(page, /if \(!sim\.dead && sim\.still <= 30\) simStep\(\)/);
  assert.match(page, /id="simCloud" hidden/);
});
