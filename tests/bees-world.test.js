// The world of the drone bees: houses with faults, and conditions that change between life generations.
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from '../bees/random.js';
import { FAULTS, SENSORS, makeHouse, conditionsAt, faultRates } from '../bees/life/world.js';

const base = { humidity: 0.5, temperature: 20, dust: 0.3, wind: 0.2 };

test('the same seed builds the same house; every fault lies in a room and harms after it appears', () => {
  const a = makeHouse(random(5), base);
  const b = makeHouse(random(5), base);
  assert.deepEqual(a, b);
  assert.ok(a.rooms.length >= 12 && a.rooms.length <= 64, 'three to eight flats of four to eight rooms');
  for (const f of a.faults) {
    assert.ok(FAULTS.includes(f.kind));
    assert.ok(f.room >= 0 && f.room < a.rooms.length);
    assert.ok(f.harmDay > f.day);
  }
});

test('mould grows with humidity, overheating with temperature, leaks with humidity', () => {
  const dry = faultRates({ ...base, humidity: 0.1 });
  const wet = faultRates({ ...base, humidity: 0.9 });
  assert.ok(wet.mould > dry.mould && wet.leak > dry.leak);
  const cool = faultRates({ ...base, temperature: 12 });
  const hot = faultRates({ ...base, temperature: 32 });
  assert.ok(hot.overheat > cool.overheat);
  for (const kind of FAULTS) assert.ok(dry[kind] > 0);
});

test('every sensor sees at least one fault, and every fault is seen by some sensor', () => {
  for (const s of Object.values(SENSORS)) assert.ok(Object.values(s.sees).some(p => p > 0));
  for (const kind of FAULTS) assert.ok(Object.values(SENSORS).some(s => (s.sees[kind] || 0) > 0), kind);
});

test('conditions: stable stays, drift creeps, fast jumps every time, shocks jump rarely and far', () => {
  const at = (kind, g) => conditionsAt({ kind, seed: 3 }, g);
  assert.deepEqual(at('stable', 0), at('stable', 20));
  const step = (kind, g) => Math.abs(at(kind, g + 1).humidity - at(kind, g).humidity)
    + Math.abs(at(kind, g + 1).temperature - at(kind, g).temperature) / 25;
  const drifts = Array.from({ length: 20 }, (_, g) => step('drift', g));
  assert.ok(drifts.every(d => d < 0.15) && drifts.some(d => d > 0));
  const shocks = Array.from({ length: 29 }, (_, g) => step('shocks', g));
  assert.ok(shocks.filter(d => d > 0.3).length >= 1 && shocks.filter(d => d === 0).length >= 20);
  const fast = Array.from({ length: 20 }, (_, g) => step('fast', g));
  assert.ok(fast.filter(d => d > 0.1).length >= 10);
  assert.deepEqual(at('shocks', 12), conditionsAt({ kind: 'shocks', seed: 3 }, 12), 'deterministic');
});
