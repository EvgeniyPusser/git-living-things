import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkGenome } from '../scripts/check-genome.mjs';

const json = JSON.parse(readFileSync(new URL('../genome/walls/f-01/genome.json', import.meta.url), 'utf8'));
const entry = id => json.entries.find(e => e.id === id);

test('F-01 genome passes the checker', () => {
  assert.deepEqual(checkGenome(json), []);
});

test('F-01 is its own genome inside H-01', () => {
  assert.equal(json.object, 'F-01');
  assert.equal(json.partOf, 'H-01');
});

test('every module type except move is used', () => {
  const types = new Set(json.entries.filter(e => e.layer === 'module').map(e => e.type));
  assert.deepEqual([...types].sort(), ['attach', 'fuse', 'grow', 'rebuild', 'remove']);
});

test('form and palette are project goals', () => {
  assert.equal(entry(6101).tag, 'project');
  assert.equal(entry(2501).tag, 'project');
});

test('humidity range 40-60 is sourced, share of the year is invented', () => {
  const vals = entry(2601).values;
  assert.ok(vals.some(v => v.status === 'norm' && v.source.includes('3709462') && v.value.min === 40 && v.value.max === 60));
  assert.ok(vals.some(v => v.status === 'invented' && v.value === 90));
});

test('crack healing has sourced numbers', () => {
  assert.ok(entry(8401).values.some(v => v.status === 'norm' && v.source.includes('10.1016/J.CEMCONCOMP.2011.03.012')));
  assert.ok(entry(8402).values.some(v => v.status === 'norm' && v.source.includes('bristol.ac.uk')));
});
