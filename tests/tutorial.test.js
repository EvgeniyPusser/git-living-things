import test from 'node:test';
import assert from 'node:assert/strict';
import { steps, specialFields } from '../tutorial.js';
import { passportFields } from '../taxonomy.js';

const pair = value => Array.isArray(value) && value.length === 2 && value[0] && value[1];

test('tutorial: nine steps in the order of the living cells', () => {
  assert.deepEqual(steps.map(step => step.key),
    ['about', 'body', 'life', 'situations', 'healing', 'growth', 'rules', 'evidence', 'save']);
});
test('tutorial: every step has RU/EN label and question; steps 2–8 have at least two examples', () => {
  for (const step of steps) {
    assert.ok(pair(step.label) && pair(step.question), step.key);
    if (!['about', 'save'].includes(step.key)) {
      assert.ok(step.examples.length >= 2, step.key);
      for (const example of step.examples) assert.ok(pair(example), step.key);
    }
  }
});
test('tutorial: every passport field is asked in exactly one step', () => {
  const all = steps.flatMap(step => step.fields);
  assert.equal(new Set(all).size, all.length, 'a field in two steps');
  for (const key of Object.keys(passportFields)) assert.ok(all.includes(key), key);
  for (const key of all) assert.ok(Object.hasOwn(passportFields, key) || specialFields.includes(key), key);
  for (const key of specialFields) assert.ok(all.includes(key), key);
});
test('tutorial: the new cells sit where the spec puts them', () => {
  const at = key => steps.find(step => step.key === key).fields;
  assert.ok(at('body').includes('materialsChange'));
  assert.ok(at('situations').includes('situations'));
  assert.ok(at('healing').includes('maintenance'));
  assert.ok(at('growth').includes('wishes'));
});

import { readFileSync } from 'node:fs';
const app = readFileSync('app.js', 'utf8');
const body = name => {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = app.slice(start + 1).search(/\n(async )?function /);
  return app.slice(start, end < 0 ? undefined : start + 1 + end);
};
test('editor: overview first, one fieldset per step, "show all", genome map from germ', () => {
  const editor = body('tutorialSections');
  assert.match(editor, /data-step="overview"/);
  assert.match(editor, /tutorialSteps\.map\(/);
  assert.match(editor, /data-step="' \+ attr\(step\.key\)/);
  assert.match(editor, /data-action="steps-all"/);
  assert.match(body('genomeMap'), /germ\.map\(/);
});
test('editor: a hidden invalid field opens its step; publish errors name the step', () => {
  assert.match(app, /addEventListener\('invalid'/);
  assert.match(app, /publicationFields: 'about', publicationClaims: 'evidence'/);
});

import { files } from '../scripts/stamp-version.mjs';
test('tutorial.js is served locally and stamped on Pages', () => {
  assert.ok(files.includes('tutorial.js'));
  assert.match(readFileSync('scripts/dev-server.mjs', 'utf8'), /'\/tutorial\.js': \['tutorial\.js', 'text\/javascript'\]/);
});
