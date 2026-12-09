import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { strings } from '../locale.js';
import { files } from '../scripts/stamp-version.mjs';

const app = readFileSync('app.js', 'utf8');
const body = name => {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = app.slice(start + 1).search(/\n(async )?function /);
  return app.slice(start, end < 0 ? undefined : start + 1 + end);
};

test('genome block: strings are English', () => {
  for (const key of ['genomeTitle', 'genomeStepPassport', 'genomeStepGenome', 'genomeStepTrap', 'genomeStepPersona',
    'genomeNone', 'genomeAhead', 'genomeGerm', 'genomeState_preparing', 'genomeState_discussion', 'genomeState_accepted',
    'genomeStatus_passport', 'genomeStatus_norm', 'genomeStatus_invented', 'genomeStatus_unknown', 'genomeEmpty',
    'genomeNotes', 'genomeNoteFor', 'genomeNoteGeneral', 'genomeSendNote', 'genomeAccept', 'genomeAcceptCheck',
    'genomeShow', 'genomeHide', 'genomePrivate', 'genomeCalculations', 'genomeAddress', 'genomeGene', 'genomeValue', 'genomeStatus'])
    assert.ok(typeof strings[key] === 'string' && strings[key], key);
});
test('genome block: the genome itself inside the passport, not a link to another site', () => {
  assert.ok(!existsSync('genomes.js'), 'genomes.js is gone');
  assert.ok(!files.includes('genomes.js'));
  assert.ok(files.includes('genome.js'));
  assert.doesNotMatch(app, /genomeFor/);
  assert.match(body('passportView'), /tab === 'genome' \? genomePanel\(passport, genome\)/);
  assert.match(body('genomePanel'), /layoutGenome\(/);
  assert.match(body('genomePanel'), /platformNote\('genomeGerm', 's4'\)/);
});
test('genome block: notes, acceptance and publishing go through the passport genome API', () => {
  assert.match(app, /'\/genome\/notes', 'POST'/);
  assert.match(app, /'\/genome\/accept', 'POST'/);
  assert.match(app, /'\/genome\/publish', 'POST'/);
  assert.match(body('passportView'), /'\/genome'/);
});
test('genome block: an empty section says which passport step feeds it', () => {
  assert.match(body('genomePanel'), /genomeEmpty/);
  assert.match(body('feedingStep'), /tutorialSteps\.find\(/);
});
