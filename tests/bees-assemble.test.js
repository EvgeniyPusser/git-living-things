// The hive assembles a drone bee from its genome (spec 2026-12-10-drone-bee-genome-assembly-design).
import test from 'node:test';
import assert from 'node:assert/strict';
import { genome } from '../bees/db-01/genome.js';
import { values } from '../morphogenesis/genes.js';
import { assemble, newStock } from '../bees/assemble.js';
import { capabilities } from '../bees/body.js';

const v = values(genome);
const bareGenome = genome.map(g => g.key === 'slots'
  ? { ...g, value: g.value.filter(s => !['ai_deck', 'healing_reserve'].includes(s.slot)) }
  : g.key === 'assemblyOrder' ? { ...g, value: g.value.filter(s => !['ai_deck', 'healing_reserve'].includes(s)) } : g);

test('a body of new parts is the Crazyflie of the datasheet: 29 g, 7 minutes', () => {
  const { body, missing } = assemble(bareGenome, newStock(bareGenome));
  assert.deepEqual(missing, []);
  const c = capabilities(body, bareGenome);
  assert.ok(Math.abs(c.mass_g - 29) <= 0.5, 'mass ' + c.mass_g);
  assert.ok(Math.abs(c.flightTime_min - 7) <= 0.3, 'flight ' + c.flightTime_min);
  assert.ok(Math.abs(c.payloadLeft_g - 15) <= 0.5);
});

test('the drone bee carries its micro-brain and healing reserve, and flies a little less', () => {
  const { body } = assemble(genome, newStock(genome));
  const c = capabilities(body, genome);
  assert.ok(c.mass_g > 33 && c.mass_g < 35, 'mass ' + c.mass_g);
  assert.ok(c.flightTime_min < 7 && c.flightTime_min > 4, 'flight ' + c.flightTime_min);
  assert.ok(c.thrustToWeight > 1);
});

test('a used part is taken while its wear is within the limit, inclusive, and a new one after', () => {
  const limit = v.usedPartWearLimit;
  const at = assemble(genome, [{ id: 'old-motor', part: 'motor', mass_g: 2, wear: limit }, ...newStock(genome)]);
  assert.ok(at.body.motor.some(p => p.id === 'old-motor'), 'a motor at the limit is taken');
  const over = assemble(genome, [{ id: 'old-motor', part: 'motor', mass_g: 2, wear: limit + 0.01 }, ...newStock(genome)]);
  assert.ok(!over.body.motor.some(p => p.id === 'old-motor'), 'a motor over the limit is not taken');
  const step = at.steps.find(s => s.chosen && s.chosen.id === 'old-motor');
  assert.equal(step.source, 'morphogenesis');
});

test('a missing part is named, not invented', () => {
  const stock = newStock(genome).filter(p => p.part !== 'battery');
  const { missing, body } = assemble(genome, stock);
  assert.ok(missing.includes('battery'));
  assert.equal(body.battery.length, 0);
});

test('the same seed builds the same body; the ledger knows only three sources', () => {
  const a = assemble(genome, newStock(genome), { noise: 1, seed: 7 });
  const b = assemble(genome, newStock(genome), { noise: 1, seed: 7 });
  assert.deepEqual(a.body, b.body);
  const quiet = assemble(genome, newStock(genome)).ledger.summary();
  assert.equal(quiet.noise, 0);
  assert.deepEqual(Object.keys(quiet.shares).sort(), ['gene', 'morphogenesis', 'noise']);
  assert.ok(a.ledger.summary().noise > 0);
});

test('a worn battery shortens the flight, as the NASA end-of-life rule says', () => {
  const fresh = capabilities(assemble(genome, newStock(genome)).body, genome);
  const stock = [{ id: 'old-battery', part: 'battery', mass_g: 7.1, wear: 0.5 }, ...newStock(genome)];
  const worn = capabilities(assemble(genome, stock).body, genome);
  assert.ok(worn.flightTime_min < fresh.flightTime_min);
  // half-worn battery: 15% capacity lost (0.3 fade at end of life)
  assert.ok(Math.abs(worn.flightTime_min / fresh.flightTime_min - 0.85) < 0.01);
});
