import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCard } from '../scripts/check-cards.mjs';

const headings = [
  '## 1. Living analogue',
  '## 2. Human work replaced',
  '## 3. Property of the new object',
  '## 4. What exists today',
  '## 5. What we invent',
  '## 6. Challenge to inventors',
];

const valid = [
  '# Card',
  '> In brief: three lines.',
  headings[0], 'Skin renews in about 28 days (https://example.org/skin).',
  headings[1], 'Facades are repainted every 10 years [INVENTED: estimate from practice].',
  headings[2], 'Gene 1201 → cell → trait "keeps its colour".',
  headings[3], '1. First item without numbers', 'Product heals 0.4 mm cracks (https://example.org/p).',
  headings[4], 'Panel F-01 renews 1 layer per year [INVENTED].',
  headings[5], 'Target: under 2 EUR per m² per year [INVENTED: target].',
].join('\n');

test('valid card has no problems', () => {
  assert.deepEqual(checkCard(valid), []);
});

test('missing section is reported', () => {
  const md = valid.replace(headings[3] + '\n', '');
  assert.ok(checkCard(md).includes('missing section 4'));
});

test('sections out of order are reported', () => {
  const md = valid.replace(headings[0], 'TMP').replace(headings[1], headings[0]).replace('TMP', headings[1]);
  assert.ok(checkCard(md).includes('sections out of order'));
});

test('unsourced number is reported', () => {
  const line = 'The wall lasts 30 years.';
  const md = valid.replace(headings[1], headings[1] + '\n' + line);
  assert.ok(checkCard(md).includes('unsourced number: ' + line));
});

test('section 5 numbers must be marked too', () => {
  const line = 'Gene 1300 lasts 50 years.';
  const md = valid.replace(headings[4], headings[4] + '\n' + line);
  assert.ok(checkCard(md).includes('unsourced number: ' + line));
});

test('object codes like F-01 and H-01 are not numbers', () => {
  const md = valid.replace(headings[3], headings[3] + '\nLesson for F-01 and H-01: feed the wall.');
  assert.deepEqual(checkCard(md), []);
});

test('open questions marked [OPEN] are accepted', () => {
  const md = valid.replace(headings[5], headings[5] + '\nCan the wall lift 200 litres per day? [OPEN]');
  assert.deepEqual(checkCard(md), []);
});
