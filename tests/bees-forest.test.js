// The radioactive forest: sites with fragments, a background, and conditions that change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from '../bees/random.js';
import { FOREST_SENSORS, DOSE_LIMIT_GY, forestConditionsAt, makeSite, seeRange, doseRateAt } from '../bees/life/forest.js';

const calm = { density: 0.5, wind: 0.2, roughness: 0.3, season: 0, background_uSv_h: 1 };

test('the same seed makes the same site; every fragment lies inside it', () => {
  const a = makeSite(random(3), calm);
  assert.deepEqual(a, makeSite(random(3), calm));
  const span = a.cells.w * a.cells.size_m;
  assert.ok(a.fragments.length > 0);
  for (const f of a.fragments) {
    assert.ok(f.x >= 0 && f.x <= span && f.y >= 0 && f.y <= a.cells.h * a.cells.size_m);
    assert.ok(f.dose_uSv_h_at_1m > 0);
  }
});

test('a denser forest hides fragments from the camera, never from the gamma detector', () => {
  assert.ok(seeRange('camera', { ...calm, density: 0.9 }) < seeRange('camera', { ...calm, density: 0.1 }));
  assert.equal(seeRange('gamma', { ...calm, density: 0.9 }), seeRange('gamma', { ...calm, density: 0.1 }));
});

test('dose rate falls with the square of the distance from a fragment', () => {
  const site = { background_uSv_h: 0, fragments: [{ x: 0, y: 0, dose_uSv_h_at_1m: 100 }] };
  const near = doseRateAt(site, 0, 0, 1), far = doseRateAt(site, 0, 0, 2);
  assert.ok(Math.abs(near / far - 4) < 1e-9);
});

test('conditions: stable stays, shocks jump; the season turns each generation, a cycle of four; all deterministic', () => {
  const at = (kind, g) => forestConditionsAt({ kind, seed: 5 }, g);
  const a = at('stable', 0), b = at('stable', 4);
  assert.equal(a.background_uSv_h, b.background_uSv_h);
  assert.equal(at('stable', 1).season, (a.season + 1) % 4);
  assert.deepEqual(at('shocks', 9), forestConditionsAt({ kind: 'shocks', seed: 5 }, 9));
  const jumps = Array.from({ length: 29 }, (_, g) => Math.abs(at('shocks', g + 1).background_uSv_h - at('shocks', g).background_uSv_h));
  assert.ok(jumps.some(j => j > 1));
});

test('the real anchors are in place', () => {
  assert.ok(DOSE_LIMIT_GY[0] === 30 && DOSE_LIMIT_GY[1] === 100, 'microcontrollers 3-10 krad');
  assert.equal(FOREST_SENSORS.gamma.mass_g, 2.2);
  assert.equal(FOREST_SENSORS.gamma.cpm_per_uSv_h, 5);
});
