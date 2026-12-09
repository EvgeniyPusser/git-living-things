import test from 'node:test';
import assert from 'node:assert/strict';
import { germ, germVersion } from '../germ.js';
import { houseProjectFields, architectureFields, passportFields } from '../taxonomy.js';

test('germ v1: 7 sections, alphabet, evidence, in order', () => {
  assert.equal(germVersion, 1);
  assert.deepEqual(germ.map(g => g.key), ['emergence', 'functioning', 'emergency', 'regeneration', 'growth', 'limit', 'failure', 'alphabet', 'evidence']);
  assert.equal(germ.filter(g => g.kind === 'section').length, 7);
  assert.deepEqual(germ.slice(7).map(g => g.kind), ['alphabet', 'evidence']);
});

test('germ: every entry has English label and text', () => {
  for (const g of germ) for (const value of [g.label, g.text]) {
    assert.equal(typeof value, 'string', g.key);
    assert.ok(value.trim(), g.key);
  }
});

test('germ: every field named exists in taxonomy.js', () => {
  const general = { ...architectureFields, ...passportFields };
  for (const g of germ) {
    for (const f of g.houseFields) assert.ok(Object.hasOwn(houseProjectFields, f), g.key + ' → ' + f);
    for (const f of g.passportFields) assert.ok(Object.hasOwn(general, f), g.key + ' → ' + f);
  }
});

test('germ: matches the platform table (spot check)', () => {
  assert.equal(germ[0].label, 'Emergence');
  assert.equal(germ[7].text, 'minimum sensor set — what is not digitised can never be inherited');
  assert.deepEqual(germ[8].passportFields, ['verificationPack', 'dataProcedure', 'sources']);
});
