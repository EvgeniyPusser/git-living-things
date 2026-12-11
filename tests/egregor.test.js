// The egregor of Cloud DNA, step 1: memory of everything, re-evaluation, similarity, mixing, diversity,
// memory of deaths, more variation in trouble. Spec 2026-12-11-cloud-dna-egregor-design.
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from '../bees/random.js';
import { createEgregor } from '../cloud-dna/egregor.js';
import { WORLDS } from '../bees/life/worlds.js';

const world = WORLDS.house;
const calm = { humidity: 0.5, temperature: 20, dust: 0.2, wind: 0.2 };
const ctx = (g, d) => ({ drone: 'd' + g + ':' + d, house: g + ':0', lifeGen: g, bodyGen: 1, conditions: calm });
const life = (found, death = 'old age') => ({ found, missed: 10 - found, falseAlarms: 0, death });

// One generation: n newborns, the outcome decided by a function of their traits.
function generation(eg, g, n, outcome) {
  const born = [];
  for (let d = 0; d < n; d += 1) {
    const b = eg.newborn(1, calm);
    eg.record(b.variantId, outcome(b.traits), ctx(g, d));
    born.push(b);
  }
  eg.endGeneration(g);
  return born;
}

test('memory keeps every life, gene by gene, and never shrinks', () => {
  const eg = createEgregor({ world, rng: random(1), mutationRate: 0.3 });
  generation(eg, 0, 6, () => life(5));
  const after1 = eg.memorySize();
  generation(eg, 1, 6, () => life(5));
  assert.equal(after1, 6);
  assert.equal(eg.memorySize(), 12);
});

test('the same seed gives the same newborns', () => {
  const run = () => {
    const eg = createEgregor({ world, rng: random(7), mutationRate: 0.3 });
    generation(eg, 0, 8, t => life(t.sensors.length * 2));
    return generation(eg, 1, 8, () => life(5)).map(b => b.traits);
  };
  assert.deepEqual(run(), run());
});

test('a value that keeps dying is avoided once there is evidence', () => {
  const eg = createEgregor({ world, rng: random(3), mutationRate: 0.6 });
  const deadly = t => t.returnReserve < 0.15;
  for (let g = 0; g < 6; g += 1) generation(eg, g, 12, t => deadly(t) ? life(0, 'crash') : life(6));
  const born = generation(eg, 6, 40, () => life(6));
  const share = born.filter(b => deadly(b.traits)).length / born.length;
  assert.ok(share < 0.2, 'deadly newborns: ' + share);
});

test('re-evaluation: what helped long ago but harms now loses to what helps now', () => {
  const eg = createEgregor({ world, rng: random(5), mutationRate: 0.5 });
  const nearest = t => t.order === 'nearest';
  for (let g = 0; g < 4; g += 1) generation(eg, g, 15, t => life(nearest(t) ? 9 : 3));
  for (let g = 4; g < 10; g += 1) generation(eg, g, 15, t => life(nearest(t) ? 1 : 8));
  const born = generation(eg, 10, 40, () => life(5));
  assert.ok(born.filter(b => nearest(b.traits)).length / born.length < 0.5);
});

test('diversity: newborns of one generation are not all the same', () => {
  const eg = createEgregor({ world, rng: random(9), mutationRate: 0.2 });
  for (let g = 0; g < 3; g += 1) generation(eg, g, 10, t => life(t.sensors.length));
  const born = generation(eg, 3, 20, () => life(5));
  assert.ok(new Set(born.map(b => JSON.stringify(b.traits))).size > 5);
});

test('in trouble the egregor varies more', () => {
  const eg = createEgregor({ world, rng: random(11), mutationRate: 0.2 });
  for (let g = 0; g < 4; g += 1) generation(eg, g, 10, () => life(8));
  const calmRate = eg.variation();
  generation(eg, 4, 10, () => life(1));
  assert.ok(eg.variation() > calmRate);
});

test('the pedigree names where each gene of a newborn came from', () => {
  const eg = createEgregor({ world, rng: random(13), mutationRate: 0.2 });
  generation(eg, 0, 5, () => life(5));
  const b = eg.newborn(1, calm);
  const p = eg.pedigree(b.variantId);
  assert.ok(p.origin.genes && Object.keys(p.origin.genes).length >= 5);
  for (const src of Object.values(p.origin.genes)) assert.ok(src === 'factory' || /^d\d+:\d+ gen \d+$/.test(src), src);
});
