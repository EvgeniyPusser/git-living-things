// How much the result moves when the assembly tolerance moves. Plan 2026-12-09-gene-to-object, task 9.
// The tolerance is the one number in this work that is ours and unmeasured, so the share resting on
// it is reported together with its swing rather than on its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genome } from '../morphogenesis/schependomlaan/genome.js';
import { grow } from '../morphogenesis/grow.js';

const model = JSON.parse(readFileSync('morphogenesis/schependomlaan/model.json', 'utf8'));
const at = noise => grow(genome, model, { noise, seed: 1 }).ledger.summary().shares;

test('the swing is computed, not hidden', () => {
  const low = at(2.5);
  const middle = at(5);
  const high = at(10);
  console.log('\n  --- the shares at three assembly tolerances ---');
  for (const [name, s] of [['2.5 mm', low], ['5 mm', middle], ['10 mm', high]]) {
    console.log('  ' + name.padEnd(8) + 'gene ' + s.gene.toFixed(1) + '%  morphogenesis '
      + s.morphogenesis.toFixed(1) + '%  noise ' + s.noise.toFixed(1) + '%');
  }
  for (const s of [low, middle, high]) {
    assert.ok(Math.abs(s.gene + s.morphogenesis + s.noise - 100) < 1e-9);
    assert.ok(s.noise > 0, 'the tolerance was applied but never recorded');
  }
  // Doubling the tolerance must not change how many numbers come from the rule: the rule is the
  // same rule. If it did, the three shares would be measuring the tolerance and nothing else.
  assert.ok(Math.abs(low.gene - high.gene) < 0.5,
    'the gene share moved with the tolerance: ' + low.gene.toFixed(1) + ' against ' + high.gene.toFixed(1));
});

test('with no tolerance at all the house reproduces the drawing exactly', () => {
  const quiet = grow(genome, model);
  assert.ok(quiet.placed.every(part => part.deviation === 0));
  assert.equal(quiet.ledger.summary().shares.noise, 0);
});
