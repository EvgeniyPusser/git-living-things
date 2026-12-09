import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { related } from '../genome/walls/f-01/links.js';
import { strings } from '../locale.js';

const g = JSON.parse(readFileSync('genome/walls/f-01/genome.json', 'utf8'));
const hasAll = (set, ids) => ids.forEach(id => assert.ok(set.has(id), 'missing ' + id + ' in ' + [...set]));

test('a protein lights its modules and their goals', () => {
  hasAll(related(g, 8201), [2103, 2503, 4102, 4302, 4303, 4101, 4301]);
  hasAll(related(g, 8401), [4102, 4101]);
});

test('a goal lights the modules serving it and their proteins', () => {
  hasAll(related(g, 4301), [4302, 4303, 8302, 8403, 8201]);
  hasAll(related(g, 2501), [2503, 8403]);
});

test('a module lights its proteins and goals', () => {
  hasAll(related(g, 4102), [8301, 8401, 8402, 8601, 4101]);
});

test('the page reads the genome and uses the link logic', () => {
  const page = readFileSync('genome/walls/f-01/index.html', 'utf8');
  assert.ok(page.includes('./links.js'));
  assert.ok(page.includes('genome.json'));
});

test('page links only http sources and lets Enter open links', () => {
  const page = readFileSync('genome/walls/f-01/index.html', 'utf8');
  assert.ok(page.includes('const httpLink = s => /^https?:\\/\\//i.test('), 'http guard');
  assert.ok(page.includes('httpLink(v.source) ?'), 'links rendered only through the guard');
  assert.ok(/addEventListener\('keydown'[^\n]*closest\('a'\)/.test(page), 'keydown skips links');
});

test('H-01 genome tab links to the F-01 genome', () => {
  const app = readFileSync('app.js', 'utf8');
  const link = app.indexOf('genome/walls/f-01/'), frame = app.indexOf('<iframe class="genome-visual"');
  assert.ok(link > 0 && link < frame, 'the F-01 link stands above the long H-01 visualisation');
  assert.ok(typeof strings.genomeWallF01 === 'string' && strings.genomeWallF01);
});
