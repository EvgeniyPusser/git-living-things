// Three kinds of inheritance, and a pedigree for every rule the base keeps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from '../bees/random.js';
import { createInheritance, score } from '../bees/life/inherit.js';
import { defaultTraits } from '../bees/life/traits.js';

const calm = { humidity: 0.5, temperature: 20, dust: 0.2, wind: 0.2 };
const good = { found: 10, missed: 1, falseAlarms: 1, death: 'old age' };
const poor = { found: 2, missed: 9, falseAlarms: 4, death: 'crash' };
const ctx = (drone, house) => ({ drone, house, lifeGen: 0, bodyGen: 1, conditions: calm });

test('none never passes anything on: every newborn starts from the factory default', () => {
  const inh = createInheritance('none', random(1), { mutationRate: 0 });
  const a = inh.newborn(1, calm);
  inh.record(a.variantId, good, ctx('d1', 'h1'));
  inh.recordControl(poor, ctx('c1', 'h1'));
  inh.endGeneration(0);
  assert.deepEqual(inh.newborn(1, calm).traits, defaultTraits());
});

test('an empty base gives the factory default (plus mutation, the same as everywhere)', () => {
  const inh = createInheritance('base', random(2), { mutationRate: 0 });
  assert.deepEqual(inh.newborn(1, calm).traits, defaultTraits());
});

test('the base keeps only what beat the factory default in the same houses, and says why', () => {
  const inh = createInheritance('base', random(3), { mutationRate: 1 });
  const winner = inh.newborn(1, calm);
  const loser = inh.newborn(1, calm);
  inh.record(winner.variantId, good, ctx('d1', 'h1'));
  inh.record(loser.variantId, poor, ctx('d2', 'h1'));
  inh.recordControl({ found: 5, missed: 5, falseAlarms: 1, death: 'old age' }, ctx('c1', 'h1'));
  inh.endGeneration(0);
  const w = inh.pedigree(winner.variantId);
  const l = inh.pedigree(loser.variantId);
  assert.equal(w.tests.at(-1).accepted, true);
  assert.equal(l.tests.at(-1).accepted, false);
  assert.match(l.tests.at(-1).why, /factory|control/);
  assert.equal(w.origin.drone, 'd1');
  assert.equal(w.origin.house, 'h1');
  assert.equal(w.origin.lifeGen, 0);
  const child = inh.newborn(1, calm);
  assert.equal(inh.pedigree(child.variantId).origin.parent, winner.variantId, 'the newborn starts from the accepted rule');
});

test('parent passes on from one parent of the last generation', () => {
  const inh = createInheritance('parent', random(4), { mutationRate: 0 });
  const p = inh.newborn(1, calm);
  inh.record(p.variantId, good, ctx('d1', 'h1'));
  inh.endGeneration(0);
  const child = inh.newborn(1, calm);
  assert.equal(inh.pedigree(child.variantId).origin.parent, p.variantId);
});

test('the same seed gives the same pedigree; score punishes crashes and false alarms', () => {
  const run = () => {
    const inh = createInheritance('base', random(9), { mutationRate: 0.5 });
    const a = inh.newborn(1, calm); inh.record(a.variantId, good, ctx('d1', 'h1'));
    inh.recordControl(poor, ctx('c', 'h1')); inh.endGeneration(0);
    return inh.pedigree(inh.newborn(1, calm).variantId);
  };
  assert.deepEqual(run(), run());
  assert.ok(score(good) > score(poor));
  assert.ok(score({ ...good, death: 'crash' }) < score(good));
});

test('firmware sends the best setting of the last generation to all; factory never varies', () => {
  const fw = createInheritance('firmware', random(5), { mutationRate: 0 });
  const a = fw.newborn(1, calm), b = fw.newborn(1, calm);
  fw.record(a.variantId, poor, ctx('d1', 'h1'));
  fw.record(b.variantId, good, ctx('d2', 'h1'));
  fw.endGeneration(0);
  assert.equal(fw.pedigree(fw.newborn(1, calm).variantId).origin.parent, b.variantId);
  const fac = createInheritance('factory', random(6), { mutationRate: 1 });
  for (let i = 0; i < 5; i += 1) assert.deepEqual(fac.newborn(1, calm).traits, defaultTraits());
});
