import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionBase, addressGenes, layoutGenome, geneValue } from '../genome.js';
import { germ } from '../germ.js';

const families = { H1: ['Участок', 'Site'], H7: ['Нервная система', 'Nervous system'] };
const genes = [
  { id: '1.1', family: 'H1', ru: 'Участок', en: 'Site', value: null, unit: '', status: 'unknown' },
  { id: '7.1', family: 'H7', ru: 'Датчики', en: 'Sensors', value: 12, unit: '', status: 'passport' },
  { id: '7.2', family: 'H7', ru: 'Показание', en: 'Reading', value: { options: [['dry', 'сухо', 'dry'], ['wet', 'мокро', 'wet']] }, unit: '', status: 'invented' }
];
const place = { H1: ['emergence', 1], H7: ['functioning', 1] };

test('addresses: one thousand per germ section, in germ order', () => {
  assert.deepEqual(Object.keys(sectionBase), germ.map(g => g.key));
  assert.deepEqual(Object.values(sectionBase), [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]);
});
test('addresses: family block of 100 inside its section, genes numbered from block + 1', () => {
  const placed = addressGenes(genes, place);
  assert.deepEqual(placed.map(g => g.address), [1101, 2101, 2102]);
  assert.deepEqual(placed.map(g => g.alias), ['1.1', '7.1', '7.2']);
});
test('layout: all nine sections, empty ones included, families with labels', () => {
  const layout = layoutGenome({ families, place, genes: addressGenes(genes, place) });
  assert.equal(layout.length, 9);
  assert.equal(layout[0].families[0].base, 1100);
  assert.deepEqual(layout[0].families[0].label, ['Участок', 'Site']);
  assert.equal(layout[1].families[0].genes.length, 2);
  assert.equal(layout[2].families.length, 0);
});
test('gene value: number, text, options and range read in both languages', () => {
  assert.equal(geneValue({ value: 12, unit: 'шт' }, 0), '12 шт');
  assert.equal(geneValue({ value: null, unit: '' }, 1), '—');
  assert.equal(geneValue(genes[2], 0), 'сухо / мокро');
  assert.equal(geneValue({ value: { min: -25, max: 5, step: 5 }, unit: '°C' }, 1), '-25 … 5 °C');
});

import { buildGenome } from '../scripts/genome-import.mjs';
import { existsSync } from 'node:fs';
const hasSource = existsSync('../living-things-genome/houses/h-01/data.js');
test('import H-01: 237 genes, unique addresses, nervous system starts at 2101', { skip: !hasSource && 'living-things-genome is not next to the portal' }, () => {
  const genome = buildGenome('h-01');
  assert.equal(genome.genes.length, 237);
  assert.equal(new Set(genome.genes.map(g => g.address)).size, 237);
  assert.equal(genome.genes.find(g => g.alias === '7.1').address, 2101);
  assert.equal(genome.genes.find(g => g.alias === '9.1').address, 6101);
  const empty = layoutGenome(genome).filter(s => !s.families.length).map(s => s.section);
  assert.deepEqual(empty, ['emergency', 'regeneration', 'failure', 'alphabet', 'evidence']);
});

import { readFileSync as read } from 'node:fs';
test('A58 road genome: copied into the portal, hidden from search engines, not linked from the portal', () => {
  const page = read('genome/roads/a58/index.html', 'utf8');
  assert.match(page, /<meta name="robots" content="noindex, nofollow">/);
  assert.ok(existsSync('genome/roads/a58/data.js'));
  assert.doesNotMatch(read('app.js', 'utf8'), /roads\/a58/);
  assert.match(read('scripts/dev-server.mjs', 'utf8'), /'\/genome\/roads\/a58\/data\.js'/);
});
