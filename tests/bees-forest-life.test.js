// A drone bee's life in the radioactive forest, and the excavators that collect what it marks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from '../bees/random.js';
import { makeSite } from '../bees/life/forest.js';
import { forestDefaultTraits, forestMutate, forestUniversality, forestLive, excavate } from '../bees/life/forest-life.js';

const calm = { density: 0.4, wind: 0.1, roughness: 0.2, season: 0, background_uSv_h: 1 };
const site = makeSite(random(21), calm);

test('a forest life repeats for a seed, with finite numbers', () => {
  const a = forestLive(forestDefaultTraits(), 1, site, random(2), { days: 20 });
  assert.deepEqual(a, forestLive(forestDefaultTraits(), 1, site, random(2), { days: 20 }));
  for (const v of [a.found, a.falseMarks, a.missed, a.dose_Gy, a.energy_J, a.flights, a.days]) assert.ok(Number.isFinite(v));
});

test('flying lower marks more precisely and takes more dose', () => {
  let low = { err: 0, n: 0, dose: 0 }, high = { err: 0, n: 0, dose: 0 };
  for (let s = 1; s <= 20; s += 1) {
    const sSite = makeSite(random(300 + s), { ...calm, background_uSv_h: 10 });
    const a = forestLive({ ...forestDefaultTraits(), altitude_m: 1.5 }, 1, sSite, random(s), { days: 10 });
    const b = forestLive({ ...forestDefaultTraits(), altitude_m: 8 }, 1, sSite, random(s), { days: 10 });
    for (const m of a.marks) { low.err += m.error_m; low.n += 1; }
    for (const m of b.marks) { high.err += m.error_m; high.n += 1; }
    low.dose += a.dose_Gy; high.dose += b.dose_Gy;
  }
  assert.ok(low.err / low.n < high.err / high.n, 'error');
  assert.ok(low.dose > high.dose, 'dose');
});

test('avoiding hot spots takes less dose and finds less', () => {
  let bold = { dose: 0, found: 0 }, shy = { dose: 0, found: 0 };
  for (let s = 1; s <= 20; s += 1) {
    const sSite = makeSite(random(700 + s), calm);
    const a = forestLive({ ...forestDefaultTraits(), avoidHot: 0 }, 1, sSite, random(s), { days: 15 });
    const b = forestLive({ ...forestDefaultTraits(), avoidHot: 1 }, 1, sSite, random(s), { days: 15 });
    bold.dose += a.dose_Gy; bold.found += a.found; shy.dose += b.dose_Gy; shy.found += b.found;
  }
  assert.ok(shy.dose < bold.dose);
  assert.ok(shy.found < bold.found);
});

test('a clean site: nothing found, nothing breaks', () => {
  const clean = { ...site, fragments: [] };
  const r = forestLive(forestDefaultTraits(), 1, clean, random(4), { days: 10 });
  assert.equal(r.found, 0);
  assert.equal(r.missed, 0);
  const e = excavate(clean, r.marks, { tripsPerDay: 4, days: 10 });
  assert.equal(e.removedShare, 0);
  assert.ok(Number.isFinite(e.wastedTrips));
});

test('excavators: limited trips, no fragment twice, a wasted trip per false mark', () => {
  const marks = [
    { fragment: 0, x: 0, y: 0, error_m: 1, estimate: 90 },
    { fragment: 0, x: 0, y: 0, error_m: 2, estimate: 80 },
    { fragment: null, x: 5, y: 5, error_m: 1, estimate: 70 },
    { fragment: 1, x: 9, y: 9, error_m: 1, estimate: 10 }
  ];
  const s = { fragments: [{ dose_uSv_h_at_1m: 100 }, { dose_uSv_h_at_1m: 50 }] };
  const few = excavate(s, marks, { tripsPerDay: 2, days: 1 });
  assert.equal(few.removed.length, 1);
  assert.equal(few.wastedTrips, 1);
  const many = excavate(s, marks, { tripsPerDay: 10, days: 1 });
  assert.deepEqual(many.removed.sort(), [0, 1]);
  assert.ok(Math.abs(many.removedShare - 1) < 1e-9);
});

test('mutation and universality behave', () => {
  const t = forestDefaultTraits();
  assert.deepEqual(forestMutate(t, random(1), 0), t);
  assert.notDeepEqual(forestMutate(t, random(1), 1), t);
  assert.ok(forestUniversality({ ...t, sensors: ['gamma'], altitude_m: 1, threshold: 6 }) < forestUniversality(t));
});

test('natural selection: flying over a real fragment without marking it kills; a clean site never does', async () => {
  const { forestLive: fl } = await import('../bees/life/forest-life.js');
  const blind = { ...forestDefaultTraits(), sensors: ['camera'] };
  let killed = 0;
  for (let s = 1; s <= 10; s += 1) if (fl(blind, 1, site, random(s), { days: 20, lethalMiss: true }).death === 'missed a fragment') killed += 1;
  assert.ok(killed >= 8, 'a drone without a detector dies of a miss: ' + killed + '/10');
  const clean = { ...site, fragments: [] };
  assert.notEqual(fl(blind, 1, clean, random(3), { days: 5, lethalMiss: true }).death, 'missed a fragment');
});
