// The positional field: how a part learns where it is. Plan 2026-12-09-gene-to-object, task 2.
// A genome is an array of addressed genes; values() folds it into the flat lookup the field reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { values } from '../morphogenesis/genes.js';
import { createField } from '../morphogenesis/field.js';

const gene = (key, value) => ({ address: 'nerves/body/1', task: 'notice', label: key, key, value,
  unit: 'mm', source: '[INVENTED]', kind: 'free' });

const oneCentre = {
  centres: [{ key: 'c1', at: { x: 0, y: 0, z: 0 } }],
  reach: 10000, wallAbove: 0.3, openingBelow: 0.1
};

test('values folds a genome into a flat lookup by key', () => {
  const genome = [gene('reach', 10000), gene('wallAbove', 0.3)];
  assert.deepEqual(values(genome), { reach: 10000, wallAbove: 0.3 });
});

test('values refuses two genes with the same key', () => {
  assert.throws(() => values([gene('reach', 1), gene('reach', 2)]), /reach/);
});

test('a point near a centre reads "wall", a far one reads "nothing"', () => {
  const field = createField(oneCentre);
  assert.equal(field.read({ x: 1000, y: 0, z: 0 }).kind, 'wall');
  assert.equal(field.read({ x: 20000, y: 0, z: 0 }).kind, 'nothing');
});

test('between the two thresholds the field reads "opening"', () => {
  const field = createField(oneCentre);
  // value = 1 - d / reach; d = 8000 gives 0.2, between openingBelow 0.1 and wallAbove 0.3
  assert.equal(field.read({ x: 8000, y: 0, z: 0 }).kind, 'opening');
});

test('below the lower threshold, but still reached, the field reads "edge"', () => {
  const field = createField(oneCentre);
  // d = 9500 gives 0.05, under openingBelow but inside reach
  assert.equal(field.read({ x: 9500, y: 0, z: 0 }).kind, 'edge');
});

test('two centres add up, and the nearer one is named as the source', () => {
  const field = createField({
    centres: [{ key: 'c1', at: { x: 0, y: 0, z: 0 } }, { key: 'c2', at: { x: 10000, y: 0, z: 0 } }],
    reach: 8000, wallAbove: 0.3, openingBelow: 0.1
  });
  const middle = field.read({ x: 5000, y: 0, z: 0 });
  // one centre alone would give 1 - 5000/8000 = 0.375; both together 0.75
  assert.ok(Math.abs(middle.value - 0.75) < 1e-9, 'the two centres did not add up: ' + middle.value);
  assert.equal(field.read({ x: 2000, y: 0, z: 0 }).source, 'c1');
  assert.equal(field.read({ x: 8000, y: 0, z: 0 }).source, 'c2');
});

test('the field is capped at one, so more centres cannot make matter denser', () => {
  const field = createField({
    centres: [{ key: 'a', at: { x: 0, y: 0, z: 0 } }, { key: 'b', at: { x: 0, y: 0, z: 0 } },
      { key: 'c', at: { x: 0, y: 0, z: 0 } }],
    reach: 10000, wallAbove: 0.3, openingBelow: 0.1
  });
  assert.equal(field.read({ x: 0, y: 0, z: 0 }).value, 1);
});

test('a field with no centre reads "nothing" everywhere', () => {
  const field = createField({ centres: [], reach: 10000, wallAbove: 0.3, openingBelow: 0.1 });
  assert.equal(field.read({ x: 0, y: 0, z: 0 }).kind, 'nothing');
  assert.equal(field.read({ x: 0, y: 0, z: 0 }).source, null);
});
