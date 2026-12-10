// Growth at element level: parts placed one by one, each reading the field and its neighbours.
// Plan 2026-12-09-gene-to-object, task 4.
//
// What the reproduction test proves, and what it does not: with no assembly noise the rules plus the
// recorded local adjustments give the drawing back exactly, because morphogenesis carries whatever
// the rule did not determine — exactly as a mason's own decisions carry it on site. So the match is a
// sanity check (nothing lost, nothing mangled), and the real result is the three shares.
import test from 'node:test';
import assert from 'node:assert/strict';
import { grow } from '../morphogenesis/grow.js';

const gene = (key, value) => ({ address: 'body/body/1', task: 'manufacture', label: key, key, value,
  unit: 'mm', source: '[INVENTED]', kind: 'free' });

const smallGenome = [
  gene('centres', [{ key: 'c1', at: { x: 3000, y: 3000, z: 0 } }]),
  gene('reach', 20000),
  gene('wallAbove', 0.1),
  gene('openingBelow', 0.02),
  gene('grid', 1200),
  gene('storeyHeight', 2700),
  gene('fitTolerance', 60),
  gene('levelTolerance', 5),
  gene('step', 1),
  gene('partSizes', { wall: { width: 300, height: 2700 }, slab: { width: 6000, height: 200 } })
];

const part = (id, kind, x, y, z, size) => ({
  id, kind, storey: 0, placement: { x, y, z, angle: 0 },
  size: { length: 6000, width: 300, height: 2700, ...size },
  layers: [{ material: 'brick', thickness: 300 }], openings: []
});

const smallModel = {
  building: { name: 'test', storeys: 1, bbox: { x: 6000, y: 6000, z: 2700 } },
  elements: [
    part('w1', 'wall', 0, 0, 0),
    part('w2', 'wall', 6000, 0, 0),
    part('w3', 'wall', 0, 6000, 0),
    part('s1', 'slab', 0, 0, 2700, { height: 200 })
  ],
  unsupported: {}
};

const longWallModel = {
  building: { name: 'long', storeys: 1, bbox: { x: 240000, y: 300, z: 2700 } },
  elements: Array.from({ length: 200 }, (_, i) => part('w' + i, 'wall', i * 1200, 0, 0, { length: 1200 }))
};

test('the grown house matches the model within 5 mm and loses nothing', () => {
  const grown = grow(smallGenome, smallModel);
  assert.equal(grown.placed.length, smallModel.elements.length);
  for (const placedPart of grown.placed) {
    const original = smallModel.elements.find(e => e.id === placedPart.id);
    assert.ok(original, placedPart.id + ' is not in the model');
    for (const axis of ['x', 'y', 'z']) {
      const off = Math.abs(placedPart.placement[axis] - original.placement[axis]);
      assert.ok(off <= 5, placedPart.id + '.' + axis + ' is off by ' + off + ' mm');
    }
  }
});

test('every number produced went through the ledger', () => {
  const grown = grow(smallGenome, smallModel);
  const produced = grown.placed.reduce((sum, p) => sum + p.numbers, 0);
  assert.equal(grown.ledger.count, produced, 'a number was produced without a source');
  assert.ok(produced > 0);
});

test('the shares are reported and add up to a hundred', () => {
  const summary = grow(smallGenome, smallModel).ledger.summary();
  const sum = summary.shares.gene + summary.shares.morphogenesis + summary.shares.noise;
  assert.ok(Math.abs(sum - 100) < 1e-9, 'the shares came to ' + sum);
});

test('a part the rules do not reach is an exception in the genome, not morphogenesis', () => {
  const odd = {
    ...smallModel,
    elements: [...smallModel.elements, part('odd', 'wall', 2345, 1111, 0)]   // far off the 1200 grid
  };
  const grown = grow(smallGenome, odd);
  assert.ok(grown.exceptions.includes('odd'), 'the off-grid part was not called an exception');
  const oddPart = grown.placed.find(p => p.id === 'odd');
  assert.equal(oddPart.source, 'gene', 'an exception is carried by the genome, not by morphogenesis');
  assert.ok(Math.abs(oddPart.placement.x - 2345) <= 5, 'an exception must still land where it belongs');
});

test('an exception costs the genome: more exceptions, more genome', () => {
  const clean = grow(smallGenome, smallModel);
  const odd = grow(smallGenome, {
    ...smallModel,
    elements: [...smallModel.elements, part('odd', 'wall', 2345, 1111, 0)]
  });
  assert.ok(odd.genomeNumbers > clean.genomeNumbers,
    'the genome did not grow when the rules failed to reach a part');
});

test('deviation does not run away: 200 parts in a row stay inside the bound', () => {
  const grown = grow(smallGenome, longWallModel, { noise: 15, seed: 7 });
  const worst = Math.max(...grown.placed.map(p => Math.abs(p.deviation)));
  assert.ok(worst <= 15 * 2, 'deviation ran to ' + worst.toFixed(1) + ' mm over 200 parts');
});

test('the same seed gives the same house, a different seed a different one', () => {
  const a = grow(smallGenome, longWallModel, { noise: 10, seed: 1 });
  const b = grow(smallGenome, longWallModel, { noise: 10, seed: 1 });
  const c = grow(smallGenome, longWallModel, { noise: 10, seed: 2 });
  assert.deepEqual(a.placed.map(p => p.deviation), b.placed.map(p => p.deviation));
  assert.notDeepEqual(a.placed.map(p => p.deviation), c.placed.map(p => p.deviation));
});

test('with noise the house differs from the drawing: that is what makes it this house', () => {
  const quiet = grow(smallGenome, smallModel);
  const noisy = grow(smallGenome, smallModel, { noise: 10, seed: 3 });
  assert.ok(quiet.placed.every(p => p.deviation === 0));
  assert.ok(noisy.placed.some(p => p.deviation !== 0));
  assert.ok(noisy.ledger.summary().noise > 0, 'noise was added but never recorded');
});

test('growth on a field with no centre stops and says why', () => {
  const grown = grow(smallGenome.map(g => g.key === 'centres' ? gene('centres', []) : g), smallModel);
  assert.match(grown.stopped, /no place/i);
  assert.equal(grown.placed.length, 0);
});

test('growth that finishes says so', () => {
  assert.match(grow(smallGenome, smallModel).stopped, /field asks for nothing more/i);
});

test('a part carries its material layers through, so the work of the house can be computed', () => {
  const grown = grow(smallGenome, smallModel);
  assert.deepEqual(grown.placed[0].layers, smallModel.elements[0].layers);
});

// The real house turned out not to sit on a grid at all: 2.8% of its coordinates fall on 1200 mm.
// What does hold is that parts abut each other, so a part is predicted from the neighbour already
// standing. Both rules are kept, and which one reached is recorded on every part.
test('a part is placed against the neighbour already standing, not only on the grid', () => {
  const offGrid = {
    ...smallModel,
    elements: [part('a', 'wall', 0, 0, 0, { length: 3730 }), part('b', 'wall', 3730, 0, 0)]
  };
  const grown = grow(smallGenome, offGrid);
  const second = grown.placed.find(p => p.id === 'b');
  assert.equal(second.by.x, 'neighbour', 'the second wall was not placed against the first');
  assert.ok(!grown.exceptions.includes('b'), 'a wall abutting its neighbour is no exception');
});

test('with the neighbour rule switched off the same house needs more exceptions', () => {
  const offGrid = {
    ...smallModel,
    elements: [part('a', 'wall', 0, 0, 0, { length: 3730 }), part('b', 'wall', 3730, 0, 0)]
  };
  const withRule = grow(smallGenome, offGrid).exceptions.length;
  const without = grow([...smallGenome, gene('neighbours', false)], offGrid).exceptions.length;
  assert.ok(without > withRule, 'turning the rule off changed nothing: it is not doing any work');
});

test('each part carries its own tally, and the tallies add up to the ledger', () => {
  const grown = grow(smallGenome, smallModel, { noise: 5, seed: 4 });
  const total = { gene: 0, morphogenesis: 0, noise: 0 };
  for (const placedPart of grown.placed) {
    for (const source of ['gene', 'morphogenesis', 'noise']) total[source] += placedPart.tally[source];
  }
  const summary = grown.ledger.summary();
  assert.deepEqual(total, { gene: summary.gene, morphogenesis: summary.morphogenesis, noise: summary.noise });
});
