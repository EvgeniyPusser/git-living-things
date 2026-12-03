import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genomeFor } from '../genomes.js';
import { strings } from '../locale.js';
import { files } from '../scripts/stamp-version.mjs';

const H01 = '1b9cae28-9df7-45bd-b57a-645e5a733876';

test('genomes: H-01 passport has its genome', () => {
  const g = genomeFor(H01);
  assert.equal(g.url, 'https://genome.living-things.org/houses/h-01/');
  assert.equal(g.title.length, 2);
});
test('genomes: unknown passport has none', () => {
  assert.equal(genomeFor('no-such-id'), null);
  assert.equal(genomeFor('toString'), null);
});
test('genome block: strings in RU and EN', () => {
  for (const key of ['genomeTitle', 'genomeStepPassport', 'genomeStepGenome', 'genomeStepTrap', 'genomeStepPersona',
    'genomeHas', 'genomeNone', 'genomeAhead', 'genomeGerm'])
    assert.equal(strings[key]?.length, 2, key);
});
test('genome block: drawn right after identity, links the germ; genomes.js is stamped', () => {
  const app = readFileSync('app.js', 'utf8');
  assert.match(app, /panel\('identity', [^\n]*\) \+\r?\n\s*genomePanel\(passport\.id\) \+/);
  assert.match(app, /platformNote\('genomeGerm', 's4'\)/);
  assert.ok(files.includes('genomes.js'));
});
