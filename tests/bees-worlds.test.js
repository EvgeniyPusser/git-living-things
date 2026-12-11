// One engine, two worlds: the house experiment is unchanged by the refactor; the forest runs four arms on identical sites.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runPaired } from '../bees/life/experiment.js';
import { translateHouseRule } from '../bees/life/worlds.js';
import { defaultTraits } from '../bees/life/traits.js';

const small = { houses: 4, dronesPerHouse: 3, lifeGens: 6, bodyGenAt: [0, 2, 4], days: 20 };

test('the house experiment gives exactly what it gave before one engine served two worlds', () => {
  const before = JSON.parse(readFileSync('tests/fixtures/house-small-before-refactor.json', 'utf8'));
  const now = runPaired({ schedule: { kind: 'shocks', seed: 2 }, seed: 5, ...small, arms: ['base', 'parent', 'none'] });
  assert.deepEqual(now.arms, before.arms);
  assert.deepEqual(now.gap, before.gap);
  assert.deepEqual(now.recovery, before.recovery);
  assert.deepEqual(now.pedigree, before.pedigree);
});

test('the forest: four arms on identical sites, a seed repeats', () => {
  const a = runPaired({ world: 'forest', schedule: { kind: 'drift', seed: 1 }, seed: 3, ...small, days: 10 });
  const b = runPaired({ world: 'forest', schedule: { kind: 'drift', seed: 1 }, seed: 3, ...small, days: 10 });
  assert.deepEqual(a, b);
  assert.deepEqual(Object.keys(a.arms).sort(), ['base', 'egregor', 'factory', 'firmware', 'fromHouses', 'none', 'parent']);
  for (const k of Object.keys(a.arms)) assert.equal(a.worldHash[k], a.worldHash.base);
  for (const g of a.arms.base) for (const v of [g.removedShare, g.falseMarks, g.dose_uGy]) assert.ok(Number.isFinite(v));
});

test('fromHouses with no rules carried in is the base itself', () => {
  const r = runPaired({ world: 'forest', schedule: { kind: 'stable', seed: 2 }, seed: 4, ...small, days: 10 });
  assert.deepEqual(r.arms.fromHouses.map(g => g.removedShare), r.arms.base.map(g => g.removedShare));
});

test('a house rule carried into the forest keeps what means the same in both', () => {
  const house = { ...defaultTraits(), returnReserve: 0.31, healingReserve_g: 0.9, batteryScale: 1.2, sensors: ['moisture', 'camera'] };
  const t = translateHouseRule(house);
  assert.equal(t.returnReserve, 0.31);
  assert.equal(t.healingReserve_g, 0.9);
  assert.equal(t.batteryScale, 1.2);
  assert.deepEqual(t.sensors, ['gamma', 'camera']);
});
