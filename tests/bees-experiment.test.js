// The experiment: three kinds of inheritance on identical worlds, across life and body generations.
import test from 'node:test';
import assert from 'node:assert/strict';
import { runPaired } from '../bees/life/experiment.js';

const small = { houses: 4, dronesPerHouse: 3, lifeGens: 6, bodyGenAt: [0, 2, 4], days: 20 };

test('the three arms live in identical worlds, and a seed repeats exactly', () => {
  const a = runPaired({ schedule: { kind: 'shocks', seed: 2 }, seed: 5, ...small });
  const b = runPaired({ schedule: { kind: 'shocks', seed: 2 }, seed: 5, ...small });
  assert.deepEqual(a, b);
  assert.equal(a.worldHash.base, a.worldHash.none);
  assert.equal(a.worldHash.base, a.worldHash.parent);
});

test('every arm reports every life generation; gap arrays match', () => {
  const r = runPaired({ schedule: { kind: 'drift', seed: 1 }, seed: 1, ...small });
  for (const arm of ['base', 'parent', 'none']) {
    assert.equal(r.arms[arm].length, small.lifeGens);
    assert.deepEqual(r.arms[arm].map(g => g.bodyGen), [1, 1, 2, 2, 3, 3]);
    for (const g of r.arms[arm]) for (const v of [g.foundShare, g.score, g.universality]) assert.ok(Number.isFinite(v));
  }
  assert.equal(r.gap.baseVsNone.length, small.lifeGens);
  assert.equal(r.gap.baseVsParent.length, small.lifeGens);
});

test('with no mutation, none keeps no memory: it is the factory drone every generation', () => {
  const r = runPaired({ schedule: { kind: 'stable', seed: 1 }, seed: 3, ...small, mutationRate: 0 });
  assert.ok(r.arms.none.every(g => g.universality === r.arms.none[0].universality));
});

test('the winner of the base has a pedigree that names where it came from', () => {
  const r = runPaired({ schedule: { kind: 'stable', seed: 4 }, seed: 4, ...small });
  if (r.winner) {
    assert.ok(r.pedigree.origin.house !== undefined);
    assert.ok(Array.isArray(r.pedigree.tests));
  }
});
