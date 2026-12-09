import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { strings } from '../locale.js';
import { cells } from '../genome.js';

const app = readFileSync('app.js', 'utf8');
const body = name => {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = app.slice(start + 1).search(/\n(async )?function /);
  return app.slice(start, end < 0 ? undefined : start + 1 + end);
};

test('birth cell data for H-01: 12 variants with conditions, core, shell, chips, checks, adaptations, fates, plan', () => {
  assert.equal(cells['h-01'], 'genome/houses/h-01/cell.json');
  const cell = JSON.parse(readFileSync('genome/houses/h-01/cell.json', 'utf8'));
  assert.equal(cell.variants.length, 12);
  for (const v of cell.variants) {
    assert.ok(v.conditions.length >= 10);
    assert.ok(v.core.columns > 0 && v.core.sensors > 0 && v.core.centres.length >= 1 && v.core.networks.length > 0);
    assert.ok(v.shell.panels > 0);
    assert.equal(v.chips.assembly - v.chips.shed, v.chips.life);
    assert.equal(v.chips.shed, v.shell.panels);
    assert.equal(v.checks.length, 13);
    assert.ok(Array.isArray(v.adaptations));
    assert.deepEqual(Object.keys(v.fates), ['S0', 'S1', 'S2']);
    assert.ok(v.plan.floors.length === 2 && v.plan.floors[0].rooms.length > 0);
  }
  assert.equal(cell.variants.filter(v => !v.constitutionOk).length, 5, 'five variants break the Constitution');
});
test('birth cell strings are English', () => {
  for (const key of ['cellTitle', 'cellIntro', 'cellVariant', 'cellConditions', 'cellCore', 'cellShell', 'cellChips', 'cellChipsRule',
    'cellAdaptation', 'cellNoAdaptation', 'cellChecks', 'cellFate', 'cellPlan', 'cellVariability', 'cellHolds', 'cellNext', 'cellPrev'])
    assert.ok(typeof strings[key] === 'string' && strings[key], key);
});
test('birth cell tab: a link in the path tabs, drawn by birthCellPanel from cell.json', () => {
  assert.match(body('objectTabs'), /\?tab=cell/);
  assert.match(body('passportView'), /tab === 'cell'/);
  assert.match(body('birthCellPanel'), /cellPlan\(/);
  assert.match(body('birthCellPanel'), /variability|cellVariability/);
  assert.ok(existsSync('genome/houses/h-01/cell.json'));
  assert.match(readFileSync('scripts/dev-server.mjs', 'utf8'), /'\/genome\/houses\/h-01\/cell\.json'/);
});
