// One wall laid brick by brick. Plan 2026-12-09-gene-to-object, task 6.
// No BIM model holds individual bricks — a wall there is a layered solid. So the bricks are produced
// from the wall by the rules, and this is the part that shows the mechanism rather than measuring
// the real house: the measurement lives at element level, in task 5.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLedger } from '../morphogenesis/ledger.js';
import { layBricks, brickArea } from '../morphogenesis/masonry.js';

const gene = {
  brickLength: 210, brickHeight: 50, brickWidth: 100,   // waalformaat
  joint: 10, bondOffset: 0.5, levelTolerance: 5, minimumCut: 50
};

const wall = {
  id: 'w1', kind: 'wall', placement: { x: 0, y: 0, z: 0, angle: 0 },
  size: { length: 5400, width: 100, height: 2700 }, layers: [{ material: 'brick', thickness: 100 }],
  openings: []
};

const byCourse = bricks => {
  const courses = new Map();
  for (const brick of bricks) {
    if (!courses.has(brick.course)) courses.set(brick.course, []);
    courses.get(brick.course).push(brick);
  }
  return [...courses.values()];
};
const spread = numbers => Math.max(...numbers) - Math.min(...numbers);

test('the courses stay level within the tolerance across the whole wall', () => {
  const { bricks } = layBricks(wall, gene, createLedger(), { noise: 4, seed: 11 });
  for (const course of byCourse(bricks)) {
    assert.ok(spread(course.map(b => b.z)) <= gene.levelTolerance,
      'course ' + course[0].course + ' drifted by ' + spread(course.map(b => b.z)).toFixed(1) + ' mm');
  }
});

test('the brick count follows from the wall area, not from a stored list', () => {
  const { bricks } = layBricks(wall, gene, createLedger());
  const expected = (wall.size.length * wall.size.height) / brickArea(gene);
  assert.ok(Math.abs(bricks.length - expected) / expected < 0.05,
    'laid ' + bricks.length + ', area says about ' + Math.round(expected));
});

// The module decides the count, and the module is arithmetic, not a trade figure: a 210 mm brick on a
// 10 mm joint repeats every 220 mm along and every 60 mm up, so a square metre holds
// 1000/220 * 1000/60 = 75.8 of them, plus the short piece that opens every other course.
// (An earlier guess of "64 per square metre" was never checked and is wrong for this format.)
test('the count per square metre follows the module, half-brick openers included', () => {
  const { bricks } = layBricks(wall, gene, createLedger());
  const perSquareMetre = bricks.length / (5.4 * 2.7);
  const fromModule = 1e6 / brickArea(gene);
  assert.ok(Math.abs(fromModule - 75.8) < 0.5, 'the module says ' + fromModule.toFixed(1));
  assert.ok(perSquareMetre >= fromModule && perSquareMetre < fromModule * 1.08,
    'got ' + perSquareMetre.toFixed(1) + ' per m2 against a module of ' + fromModule.toFixed(1));
});

test('every other course is offset by half a brick: that is the bond', () => {
  const { bricks } = layBricks(wall, gene, createLedger());
  // an odd course opens with a short piece, so compare the first WHOLE brick of each course
  const firstWhole = course => bricks.find(b => b.course === course && !b.cut);
  assert.ok(Math.abs((firstWhole(1).x - firstWhole(0).x) - gene.brickLength * gene.bondOffset) < 1);
});

test('the last brick of a course is cut to the gap it finds, and the cut is morphogenesis', () => {
  const ledger = createLedger();
  const { bricks } = layBricks(wall, gene, ledger);
  const cut = bricks.filter(b => b.cut);
  assert.ok(cut.length > 0, 'no brick was cut on a wall that is not a whole number of bricks wide');
  assert.ok(cut.every(b => b.length < gene.brickLength && b.length >= gene.minimumCut));
  assert.ok(ledger.summary().reasons.morphogenesis['cut to the gap at the end of the course'] > 0);
});

test('a course never ends with a sliver: a cut below the minimum is taken from the brick before it', () => {
  const narrow = { ...wall, size: { ...wall.size, length: 210 * 10 + 10 * 9 + 20 } };
  const { bricks } = layBricks(narrow, gene, createLedger());
  for (const course of byCourse(bricks)) {
    const last = course[course.length - 1];
    assert.ok(last.length >= gene.minimumCut, 'a sliver of ' + last.length + ' mm was left');
  }
});

test('every number produced went through the ledger', () => {
  const ledger = createLedger();
  const { bricks, numbers } = layBricks(wall, gene, ledger);
  assert.equal(ledger.count, numbers);
  assert.ok(bricks.length > 1000);
});

test('an opening is left out: the field says material is not wanted there', () => {
  const withHole = { ...wall, openings: [{ x: 1200, z: 900, length: 1200, height: 1400 }] };
  const solid = layBricks(wall, gene, createLedger()).bricks.length;
  const holed = layBricks(withHole, gene, createLedger()).bricks.length;
  assert.ok(holed < solid, 'the opening did not remove any brick');
  const hole = (1200 * 1400) / brickArea(gene);
  assert.ok(Math.abs((solid - holed) - hole) / hole < 0.15);
});
