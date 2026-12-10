// Traits of adaptation and one life of a drone bee in a house.
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from '../bees/random.js';
import { makeHouse } from '../bees/life/world.js';
import { defaultTraits, mutate, universality, bodyGenome } from '../bees/life/traits.js';
import { live } from '../bees/life/live.js';
import { values } from '../morphogenesis/genes.js';

const calm = { humidity: 0.6, temperature: 22, dust: 0.2, wind: 0.1 };
const house = makeHouse(random(11), calm);

test('a life is repeatable for a seed and never yields NaN', () => {
  const a = live(defaultTraits(), 1, house, random(4));
  const b = live(defaultTraits(), 1, house, random(4));
  assert.deepEqual(a, b);
  for (const v of [a.found, a.missed, a.falseAlarms, a.energy_J, a.flights, a.days]) assert.ok(Number.isFinite(v));
});

test('more senses see more where flying time is not the limit, and pay for it with shorter flights', () => {
  // A small house where every room is reached on every flight: only the senses differ.
  const small = { rooms: [{ area_m2: 10 }, { area_m2: 10 }, { area_m2: 10 }, { area_m2: 10 }], conditions: calm,
    faults: ['leak', 'crack', 'mould', 'overheat'].flatMap((kind, i) =>
      Array.from({ length: 5 }, (_, d) => ({ room: i, kind, day: d * 10, harmDay: d * 10 + 7 }))) };
  let few = { found: 0, air: 0, flights: 0 }, many = { found: 0, air: 0, flights: 0 };
  for (let s = 1; s <= 30; s += 1) {
    const a = live({ ...defaultTraits(), sensors: ['camera'] }, 1, small, random(s), { days: 1 });
    const b = live({ ...defaultTraits(), sensors: ['camera', 'moisture', 'thermal', 'gas'] }, 1, small, random(s), { days: 1 });
    few.found += a.found; few.air += a.airMinutes; few.flights += a.flights;
    many.found += b.found; many.air += b.airMinutes; many.flights += b.flights;
  }
  assert.ok(many.found > few.found, many.found + ' vs ' + few.found);
  assert.ok(many.air / many.flights < few.air / few.flights, 'heavier and hungrier: fewer minutes per flight');
});

test('no reserve for the way home crashes more often', () => {
  let bold = 0, careful = 0;
  for (let s = 1; s <= 60; s += 1) {
    const h = makeHouse(random(500 + s), { ...calm, wind: 0.6 });
    if (live({ ...defaultTraits(), returnReserve: 0 }, 1, h, random(s)).death === 'crash') bold += 1;
    if (live({ ...defaultTraits(), returnReserve: 0.3 }, 1, h, random(s)).death === 'crash') careful += 1;
  }
  assert.ok(bold > careful, bold + ' vs ' + careful);
});

test('universality: a narrow specialist is low, a broad generalist is high', () => {
  const narrow = { ...defaultTraits(), sensors: ['thermal'], weights: { leak: 0, crack: 0, mould: 0, overheat: 1 } };
  const broad = { ...defaultTraits(), sensors: ['camera', 'moisture', 'thermal', 'gas'],
    weights: { leak: 0.25, crack: 0.25, mould: 0.25, overheat: 0.25 } };
  assert.ok(universality(narrow) < 0.3);
  assert.ok(universality(broad) > 0.8);
});

test('mutation at rate 0 changes nothing; at rate 1 it changes something and stays valid', () => {
  const t = defaultTraits();
  assert.deepEqual(mutate(t, random(1), 0), t);
  const m = mutate(t, random(1), 1);
  assert.notDeepEqual(m, t);
  assert.ok(m.sensors.length >= 1);
  const w = Object.values(m.weights).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(w - 1) < 1e-9);
});

test('three bodies: generation 2 carries a bigger battery, generation 3 stronger motors', () => {
  const v1 = values(bodyGenome(1, defaultTraits()));
  const v2 = values(bodyGenome(2, defaultTraits()));
  const v3 = values(bodyGenome(3, defaultTraits()));
  assert.ok(v2.batteryCapacity_mAh > v1.batteryCapacity_mAh);
  assert.ok(v3.payloadMax_g > v2.payloadMax_g);
});

test('a crash on the first day still gives a whole record', () => {
  const storm = makeHouse(random(9), { humidity: 0.5, temperature: 20, dust: 1, wind: 1 });
  let seen = false;
  for (let s = 1; s <= 400 && !seen; s += 1) {
    const r = live({ ...defaultTraits(), returnReserve: 0 }, 1, storm, random(s));
    if (r.death === 'crash' && r.days === 1) {
      seen = true;
      assert.ok(Number.isFinite(r.energy_J) && r.found >= 0);
    }
  }
  assert.ok(seen, 'no first-day crash found in 400 lives');
});
