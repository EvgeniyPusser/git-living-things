// How the house works, drawn and as grown. Plan 2026-12-09-gene-to-object, task 7.
import test from 'node:test';
import assert from 'node:assert/strict';
import { coefficients, year, assemblyDeviation, AIR } from '../morphogenesis/thermal.js';

// A plain box, 10 x 10 x 3 m, no windows. Walls 40 x 3 = 120 m2, roof 100, floor 100.
// 120 * 0.25 + 100 * 0.15 + 100 * 0.2 = 30 + 15 + 20 = 65 W/K through the fabric.
const face = (id, kind, area, u) => ({ id, kind, area, u, jointLength: 0, deviation: 0 });
const box = [
  face('walls', 'wall', 120, 0.25),
  face('roof', 'roof', 100, 0.15),
  face('floor', 'slab', 100, 0.2)
];
const gene = { airChanges: 0, volume: 300, capacityPerArea: 60000, floorArea: 100,
  boilerEfficiency: 1, residents: 0, baseLoad: 0, waterPerPerson: 0 };

test('a plain box: the heat loss coefficient matches the hand calculation', () => {
  assert.ok(Math.abs(coefficients(box, gene).htc - 65) < 1e-9);
});

test('ventilation is added at 0.33 watts per kelvin for every cubic metre an hour', () => {
  const withAir = coefficients(box, { ...gene, airChanges: 0.5 });
  // 0.5 air changes of 300 m3 = 150 m3/h; 150 * 0.33 = 49.5 W/K on top of 65
  assert.ok(Math.abs(AIR - 0.33) < 1e-9);
  assert.ok(Math.abs(withAir.htc - (65 + 49.5)) < 1e-9);
});

test('the time constant follows from capacity over loss', () => {
  const c = coefficients(box, gene);
  // 60 000 J/K per m2 of floor over 100 m2 = 6 MJ/K; 6e6 / 65 = 92 308 s = 25.6 h
  assert.ok(Math.abs(c.capacity - 6e6) < 1);
  assert.ok(Math.abs(c.tau - 6e6 / 65 / 3600) < 1e-9);
});

test('a gap along a joint leaks air, so the grown house never loses less than the drawn one', () => {
  const grown = box.map(part => ({ ...part, jointLength: 40, deviation: 5 }));
  const designed = coefficients(box, gene);
  const built = coefficients(grown, gene);
  assert.ok(built.htc >= designed.htc, 'the built house came out tighter than the drawing');
  assert.ok(built.htc > designed.htc, 'gaps were given but changed nothing');
});

test('the deviation is reported in watts per kelvin and as a share', () => {
  const grown = box.map(part => ({ ...part, jointLength: 40, deviation: 5 }));
  const gap = assemblyDeviation(coefficients(box, gene), coefficients(grown, gene));
  assert.ok(gap.watts > 0);
  assert.ok(Math.abs(gap.share - (gap.watts / 65) * 100) < 1e-9);
  assert.equal(gap.name, 'assembly deviation');
});

test('no deviation when nothing moved', () => {
  const gap = assemblyDeviation(coefficients(box, gene), coefficients(box, gene));
  assert.equal(gap.watts, 0);
  assert.equal(gap.share, 0);
});

test('a year by degree days: 65 W/K over 2800 degree days comes to 15.7 GJ', () => {
  // 65 W/K * 2800 K.day * 24 h * 3600 s = 15.7e9 J
  const result = year(coefficients(box, gene), { degreeDays: 2800, source: 'test' });
  assert.ok(Math.abs(result.heating - 65 * 2800 * 24 * 3600) < 1e3);
  assert.ok(Math.abs(result.heatingGJ - 15.7) < 0.1);
});

test('a boiler below one hundred per cent burns more than the house needs', () => {
  const tight = year(coefficients(box, gene), { degreeDays: 2800 });
  const real = year(coefficients(box, { ...gene, boilerEfficiency: 0.9 }), { degreeDays: 2800 });
  assert.ok(Math.abs(real.heating - tight.heating / 0.9) < 1e3);
});

test('electricity and water come from the residents, not from the fabric', () => {
  const empty = year(coefficients(box, gene), { degreeDays: 2800 });
  const lived = year(coefficients(box, { ...gene, residents: 2, baseLoad: 85, waterPerPerson: 129 }),
    { degreeDays: 2800 });
  assert.equal(empty.electricity, 0);
  assert.ok(Math.abs(lived.electricity - 85 * 8760 / 1000) < 1e-6);   // kWh in a year
  assert.ok(Math.abs(lived.water - 2 * 129 * 365) < 1e-6);            // litres in a year
  assert.equal(empty.heating, lived.heating, 'people must not change the fabric');
});

// The spec forbids calling this a performance gap: that one is calculation against MEASURED use, and
// this house does not exist. The result names itself, so the name travels with the number wherever it
// is shown. The page is checked for the forbidden phrase in task 8, once the page exists.
