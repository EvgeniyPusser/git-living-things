// The genome DB-01 of the drone bee (spec 2026-12-10-drone-bee-genome-assembly-design).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genome } from '../bees/db-01/genome.js';
import { values, ORGAN_KEYS } from '../morphogenesis/genes.js';

const cyrillic = new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']');

test('every gene is addressed organ / kind / number and says where its value comes from', () => {
  for (const gene of genome) {
    assert.match(gene.address, /^(body|senses|nerves|brain|blood|immunity|memory|growth|movement)\/[a-z]+\/\d+$/, gene.key);
    assert.equal(gene.organ, gene.address.split('/')[0], gene.key);
    assert.match(gene.source, /^https?:\/\/|\[INVENTED|\[OPEN/, gene.key + ' has no source');
    assert.ok(['project', 'free'].includes(gene.kind), gene.key);
  }
  for (const organ of ORGAN_KEYS) assert.ok(genome.some(g => g.organ === organ), organ + ' has no gene');
  assert.ok(genome.length >= 25, 'about thirty genes');
});

test('the real numbers are the Crazyflie 2.1 datasheet', () => {
  const v = values(genome);
  assert.equal(v.takeoffMass_g, 29);
  assert.equal(v.batteryCapacity_mAh, 250);
  assert.equal(v.batteryVoltage_V, 3.7);
  assert.equal(v.payloadMax_g, 15);
  assert.equal(v.flightTime_min, 7);
  assert.equal(v.brainPower_mW, 64);
});

test('the body plan adds up to the datasheet mass, and the order builds every slot once', () => {
  const v = values(genome);
  const bare = v.slots.filter(s => !['ai_deck', 'healing_reserve'].includes(s.slot))
    .reduce((sum, s) => sum + s.count * s.mass_g, 0);
  assert.ok(Math.abs(bare - 29) <= 0.5, 'bare Crazyflie ' + bare + ' g');
  assert.deepEqual([...v.assemblyOrder].sort(), v.slots.map(s => s.slot).sort());
  assert.ok(v.usedPartWearLimit > 0 && v.usedPartWearLimit < 1);
});

test('the genome file holds no Cyrillic', () => {
  assert.ok(!cyrillic.test(readFileSync('bees/db-01/genome.js', 'utf8')));
});
