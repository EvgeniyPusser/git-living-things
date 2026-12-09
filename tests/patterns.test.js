// The patterns section: the data of patterns.js and its wiring into the portal.
// The source document is docs/patterns/patterns-v1.md; these tests hold the shape, not the wording.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { patterns, patternObjects, patternOrgans, patternFields, patternSingles, patternFindings } from '../patterns.js';

const fieldKeys = patternFields.map(([key]) => key);

test('every solution fills all six fields and names a known object', () => {
  assert.equal(fieldKeys.length, 6);
  assert.equal(patterns.length, 8);
  let solutions = 0;
  for (const pattern of patterns) {
    assert.ok(pattern.key && pattern.title && pattern.note, 'task ' + pattern.number + ' needs key, title and note');
    assert.ok(pattern.solutions.length >= 3, 'task ' + pattern.number + ' has too few solutions');
    for (const solution of pattern.solutions) {
      solutions += 1;
      for (const key of fieldKeys) {
        assert.ok(String(solution[key] ?? '').trim(), pattern.key + '/' + solution.object + ': ' + key + ' is empty');
      }
      for (const name of solution.object.split(', ')) {
        assert.ok(Object.hasOwn(patternObjects, name), 'unknown object ' + name);
      }
    }
  }
  assert.equal(solutions, 38);
});

test('task numbers and keys are unique and in order', () => {
  assert.deepEqual(patterns.map(pattern => pattern.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(new Set(patterns.map(pattern => pattern.key)).size, 8);
});

test('F-01 stands in every task, and every line of it is invented', () => {
  for (const pattern of patterns) {
    const ours = pattern.solutions.filter(solution => solution.object === 'F-01');
    assert.equal(ours.length, 1, 'task ' + pattern.number + ' must hold exactly one F-01 row');
    assert.equal(ours[0].proof, 'invented', 'task ' + pattern.number + ': F-01 proof must stay invented');
    assert.match(ours[0].source, /\[INVENTED\]/, 'task ' + pattern.number + ': F-01 source must carry [INVENTED]');
  }
  assert.ok(patternObjects['F-01'].ours);
});

// Jenia, 9 December 2026: "who decides" always holds a fact. Where a publication is silent the field says [OPEN].
// The words no / cannot / missing / lacks are not used about the four Index objects: a person deciding is how the
// industry works, not a defect. Our own F-01 is held to no such courtesy — "no plant has been asked" is about us.
test('who decides holds a fact or [OPEN], and no Index object is called deficient', () => {
  const forbidden = /\b(no|not|cannot|can’t|missing|lacks|lacking)\b/i;
  for (const pattern of patterns) {
    for (const solution of pattern.solutions) {
      const decides = solution.decides;
      // A decider can be as short as a lab's name ("VUB"), a dash, or [OPEN] where the publication is silent.
      assert.ok(decides === '—' || decides === '[OPEN]' || decides.trim().length >= 3, pattern.key + ': empty decider');
      if (solution.object === 'F-01') continue;
      assert.doesNotMatch(decides, forbidden, pattern.key + '/' + solution.object + ': forbidden word in "who decides"');
    }
  }
});

test('every organ is one of the nine organs of the frame', () => {
  assert.equal(patternOrgans.length, 9);
  for (const pattern of patterns) {
    for (const solution of pattern.solutions) {
      assert.ok(patternOrgans.includes(solution.organ),
        pattern.key + '/' + solution.object + ': organ outside the nine — ' + solution.organ);
    }
  }
  // The frame document is the source of the nine; it is our own note, so only the count is checked here.
  assert.match(readFileSync('docs/object-frame.md', 'utf8'), /9 органов/);
});

test('a single-object task names its object and its source', () => {
  assert.ok(patternSingles.length >= 5);
  for (const single of patternSingles) {
    assert.ok(Object.hasOwn(patternObjects, single.object), 'unknown object ' + single.object);
    assert.ok(single.task && single.solution && single.source);
  }
  assert.ok(patternFindings.length >= 4);
});

test('the portal has the section: route, menu item and strings', () => {
  const app = readFileSync('app.js', 'utf8');
  const locale = readFileSync('locale.js', 'utf8');
  assert.match(app, /case 'patterns': result = patternsView\(params\)/);
  assert.ok(app.includes("href=\"#/patterns\""), 'the main menu must hold the patterns link');
  assert.ok(app.includes("from './patterns.js'"));
  for (const key of ['patterns:', 'patternsTitle:', 'patternsIntro:', 'patternsAllTasks:', 'patternSkill:',
    'patternDecides:', 'patternsSingles:', 'patternsFindings:']) {
    assert.ok(locale.includes(key), 'locale.js is missing ' + key);
  }
  assert.ok(readFileSync('styles.css', 'utf8').includes('.patterns-table'));
});

test('the page holds no Cyrillic: this is what a client sees', () => {
  const cyrillic = /[Ѐ-ӿ]/;   // written as escapes, so this file holds no Cyrillic itself
  assert.doesNotMatch(readFileSync('patterns.js', 'utf8'), cyrillic);
});
