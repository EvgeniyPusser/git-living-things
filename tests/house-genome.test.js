// The genome of a real house, and the measurement it produces.
// Plan 2026-12-09-gene-to-object, task 5. This is the test the whole work exists for:
// does a short genome grow this house, and what share of it does the genome actually determine?
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genome } from '../morphogenesis/schependomlaan/genome.js';
import { countNumbers, ORGAN_KEYS } from '../morphogenesis/genes.js';
import { grow } from '../morphogenesis/grow.js';

const model = JSON.parse(readFileSync('morphogenesis/schependomlaan/model.json', 'utf8'));
const numbers = genome.reduce((sum, entry) => sum + countNumbers(entry.value), 0);

test('the genome is short, addressed and sourced', () => {
  assert.ok(numbers <= 500, 'the genome holds ' + numbers + ' numbers');
  for (const entry of genome) {
    const organ = entry.address.split('/')[0];
    assert.ok(ORGAN_KEYS.includes(organ), entry.address + ': organ outside the nine');
    assert.ok(entry.source, entry.address + ' has no source');
    assert.ok(['project', 'free'].includes(entry.kind), entry.address + ': kind must be project or free');
    assert.ok(entry.unit, entry.address + ' has no unit');
  }
  assert.equal(new Set(genome.map(g => g.address)).size, genome.length, 'two genes share an address');
  assert.equal(new Set(genome.map(g => g.key)).size, genome.length, 'two genes share a key');
});

test('a number with no source is marked [INVENTED] or [OPEN], never left bare', () => {
  for (const entry of genome) {
    assert.match(entry.source, /\[INVENTED\]|\[OPEN|model|waalformaat|published|ordinary|bond|millimetre/,
      entry.address + ': "' + entry.source + '" is not a source');
  }
});

test('this genome grows this house', () => {
  const grown = grow(genome, model);
  assert.equal(grown.placed.length, model.elements.length, 'parts went missing while growing');
  const worst = grown.placed.reduce((most, part) => {
    const original = model.elements.find(e => e.id === part.id);
    return Math.max(most, Math.abs(part.placement.x - original.placement.x),
      Math.abs(part.placement.y - original.placement.y),
      Math.abs(part.placement.z - original.placement.z));
  }, 0);
  assert.ok(worst <= 5, 'the grown house is off by ' + worst.toFixed(1) + ' mm');
});

test('every number produced went through the ledger', () => {
  const grown = grow(genome, model);
  const produced = grown.placed.reduce((sum, p) => sum + p.numbers, 0);
  assert.equal(grown.ledger.count, produced, 'a number was produced without a source');
});

test('the shares are reported and add up', () => {
  const summary = grow(genome, model).ledger.summary();
  const sum = summary.shares.gene + summary.shares.morphogenesis + summary.shares.noise;
  assert.ok(Math.abs(sum - 100) < 1e-9, 'the shares came to ' + sum);
  assert.ok(summary.total > 10000, 'only ' + summary.total + ' numbers came out of a house of 3192 parts');
});

// The finding this work exists to produce. The numbers are printed, not asserted at a value: the
// test holds the shape of the result, and the value is what we learned.
test('the measurement, printed', () => {
  const withNeighbours = grow(genome, model);
  const gridOnly = grow(genome.map(g => g.key === 'neighbours' ? { ...g, value: false } : g), model);
  const show = (name, grown) => {
    const s = grown.ledger.summary();
    console.log('  ' + name.padEnd(16)
      + 'gene ' + s.shares.gene.toFixed(1) + '%  '
      + 'morphogenesis ' + s.shares.morphogenesis.toFixed(1) + '%  '
      + 'noise ' + s.shares.noise.toFixed(1) + '%  '
      + '| exceptions ' + grown.exceptions.length + ' of ' + grown.placed.length
      + ' | genome ' + grown.genomeNumbers + ' numbers'
      + ' | object ' + s.total + ' numbers'
      + ' | compression ' + Math.round(s.total / grown.genomeNumbers) + 'x');
  };
  console.log('\n  --- Schependomlaan, ' + model.elements.length + ' parts, genome of ' + numbers + ' numbers ---');
  show('neighbour rule', withNeighbours);
  show('grid only', gridOnly);
  assert.ok(withNeighbours.exceptions.length <= gridOnly.exceptions.length,
    'the neighbour rule explained less of the house than the grid alone');
});
