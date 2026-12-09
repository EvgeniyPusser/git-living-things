import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { livingFields, passportFields, houseProjectFields, domains } from '../taxonomy.js';
import { germ } from '../germ.js';

const moved = ['minimumSensors', 'nervousSystem', 'homeostasisMap', 'homeostasisControl', 'constitution', 'ownerInterface',
  'ownerConstitution', 'environmentInterface', 'damageScenarios', 'selfRecovery', 'morphogenesis', 'lifecyclePlan', 'verificationPack'];
const added = ['situations', 'materialsChange', 'maintenance', 'wishes'];

test('living fields: the house cells plus four new ones, English', () => {
  assert.deepEqual(Object.keys(livingFields).sort(), [...moved, ...added].sort());
  for (const [key, field] of Object.entries(livingFields)) {
    for (const value of [field.label, field.help]) assert.ok(typeof value === 'string' && value.trim(), key);
  }
});
test('living fields: general passport fields for every domain, no longer house-only', () => {
  for (const key of Object.keys(livingFields)) {
    assert.ok(Object.hasOwn(passportFields, key), key);
    assert.ok(!Object.hasOwn(houseProjectFields, key), key);
    assert.ok(!Object.hasOwn(domains.buildings.fields, key), key);
  }
  assert.deepEqual(Object.keys(houseProjectFields), ['projectBrief', 'spatialProject', 'structureProject', 'supplyProject']);
});
test('germ: the new cells feed the right sections', () => {
  const at = key => germ.find(g => g.key === key).passportFields;
  assert.ok(at('emergence').includes('materialsChange'));
  assert.ok(at('emergency').includes('situations'));
  assert.ok(at('regeneration').includes('maintenance'));
  assert.ok(at('growth').includes('wishes'));
});
test('search finds text written in living fields (local and cloud)', () => {
  for (const file of ['scripts/dev-server.mjs', 'supabase-backend.js'])
    assert.match(readFileSync(file, 'utf8'), /Object\.keys\(livingFields\)\.map\(key => item\[key\]\)/, file);
});
test('old house answers are read as a fallback', () => {
  const app = readFileSync('app.js', 'utf8');
  assert.match(app, /const livingValue = \(passport, key\) => passport\[key\] \|\| passport\.details\?\.buildings\?\.\[key\] \|\| ''/);
});
