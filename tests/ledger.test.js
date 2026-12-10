// The ledger of origin: every number in the grown house names where it came from.
// Plan 2026-12-09-gene-to-object, task 3. The spec calls a number without an origin a failure,
// so the ledger refuses any source outside the three and counts what it was given.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLedger, SOURCES } from '../morphogenesis/ledger.js';

test('only three sources are allowed', () => {
  const ledger = createLedger();
  ledger.put(2400, 'gene', 'module width');
  assert.deepEqual(SOURCES, ['gene', 'morphogenesis', 'noise']);
  assert.throws(() => ledger.put(3, 'design', 'exception'), /source/);
  assert.throws(() => ledger.put(3, 'project', 'exception'), /source/);
});

test('a value that is not a finite number is refused', () => {
  const ledger = createLedger();
  assert.throws(() => ledger.put(NaN, 'gene', 'broken'), /number/);
  assert.throws(() => ledger.put(undefined, 'gene', 'missing'), /number/);
});

test('put returns the value, so a number cannot be used without passing through', () => {
  const ledger = createLedger();
  assert.equal(ledger.put(2400, 'gene', 'module width'), 2400);
});

test('count is every value the ledger was given', () => {
  const ledger = createLedger();
  ledger.put(1, 'gene', 'a');
  ledger.put(2, 'morphogenesis', 'b');
  ledger.put(3, 'noise', 'c');
  assert.equal(ledger.count, 3);
});

test('the shares add up to a hundred', () => {
  const ledger = createLedger();
  for (let i = 0; i < 60; i += 1) ledger.put(100, 'gene', 'rule');
  for (let i = 0; i < 30; i += 1) ledger.put(100, 'morphogenesis', 'cut to fit');
  for (let i = 0; i < 10; i += 1) ledger.put(100, 'noise', 'tolerance');
  const summary = ledger.summary();
  assert.equal(summary.total, 100);
  assert.deepEqual(summary.shares, { gene: 60, morphogenesis: 30, noise: 10 });
  assert.equal(summary.shares.gene + summary.shares.morphogenesis + summary.shares.noise, 100);
});

test('an empty ledger reports zero shares, not a division by zero', () => {
  const summary = createLedger().summary();
  assert.equal(summary.total, 0);
  assert.deepEqual(summary.shares, { gene: 0, morphogenesis: 0, noise: 0 });
});

test('bits are counted at the stated quantisation, and the quantisation is reported', () => {
  const ledger = createLedger({ step: 1, unit: 'mm' });
  ledger.put(2400, 'gene', 'module width');   // log2(2400) = 11.23 bits at 1 mm
  const summary = ledger.summary();
  assert.equal(summary.bits.step, 1);
  assert.equal(summary.bits.unit, 'mm');
  assert.ok(Math.abs(summary.bits.gene - Math.log2(2400)) < 1e-9);
  assert.ok(Math.abs(summary.bits.total - Math.log2(2400)) < 1e-9);
});

test('a coarser step costs fewer bits: the number depends on the quantisation and says so', () => {
  const fine = createLedger({ step: 1, unit: 'mm' });
  const coarse = createLedger({ step: 10, unit: 'mm' });
  fine.put(2400, 'gene', 'module width');
  coarse.put(2400, 'gene', 'module width');
  assert.ok(coarse.summary().bits.total < fine.summary().bits.total);
});

test('a value smaller than the step still costs nothing below zero bits', () => {
  const ledger = createLedger({ step: 10, unit: 'mm' });
  ledger.put(3, 'noise', 'deviation under the step');
  assert.equal(ledger.summary().bits.total, 0);
});
