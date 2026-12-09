import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { strings } from '../locale.js';
import { visuals, shortText } from '../genome.js';

const app = readFileSync('app.js', 'utf8');
const body = name => {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = app.slice(start + 1).search(/\n(async )?function /);
  return app.slice(start, end < 0 ? undefined : start + 1 + end);
};

test('passport sheet: strings are English', () => {
  for (const key of ['tabPassport', 'sheetTitle', 'sheetCell', 'sheetParameter', 'sheetValue', 'sheetMore', 'appendixA', 'genomeListForNotes'])
    assert.ok(typeof strings[key] === 'string' && strings[key], key);
});
test('passport sheet: a table by the cells of a living thing, short values, full text in appendix A', () => {
  const sheet = body('passportSheet');
  assert.match(sheet, /tutorialSteps/);
  assert.match(sheet, /livingValue\(/);
  assert.match(sheet, /shortText\(/);
  assert.match(sheet, /data-action="appendix"/);
  assert.match(body('passportView'), /appendixA/);
});
test('short text: first sentence, at most 160 characters, dash when empty', () => {
  assert.equal(shortText(''), '—');
  assert.equal(shortText('Glulam frame. Two storeys high.'), 'Glulam frame.');
  assert.ok(shortText('x'.repeat(400)).length <= 161);
});
test('tabs: passport and genome are two views of one object page', () => {
  assert.match(app, /case 'passport': result = await passportView\(id, action === 'version' \? version : undefined, params\.get\('tab'\)\)/);
  assert.match(body('objectTabs'), /\?tab=genome/);
});
test('genome tab: the H-01 visualisation inside the portal, remarks below', () => {
  assert.equal(visuals['h-01'], 'genome/houses/h-01/');
  const page = readFileSync('genome/houses/h-01/index.html', 'utf8');
  assert.ok(existsSync('genome/houses/h-01/data.js'));
  assert.doesNotMatch(page, /roads\/a58/);
  // The page no longer takes a language from the portal: it is English and nothing else
  // (Jenia, 2026-12-09). Nothing may put it back.
  assert.doesNotMatch(page, /get\("lang"\)|lt-lang|RU/);
  assert.match(body('genomePanel'), /<iframe class="genome-visual"/);
  assert.match(readFileSync('scripts/dev-server.mjs', 'utf8'), /'\/genome\/houses\/h-01\/data\.js'/);
});
