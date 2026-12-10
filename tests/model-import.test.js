// Reading a real house out of IFC. Plan 2026-12-09-gene-to-object, task 1.
// The parser reads a narrow subset of IFC-SPF with no dependencies. What matters for the measurement
// that follows is that nothing is dropped quietly: a product the parser does not understand is
// counted by name, so the share coming "from the genome" can never be flattered by a missing element.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readModel, countProducts } from '../scripts/model-import.mjs';
import { readFileSync } from 'node:fs';

const model = readModel('tests/fixtures/sample.ifc');
const find = id => model.elements.find(e => e.name === id);

test('walls, slabs and windows come out with their place and size', () => {
  assert.ok(model.elements.length >= 4, 'got ' + model.elements.length + ' elements');
  const wall = find('Wall 1');
  assert.equal(wall.kind, 'wall');
  assert.ok(Math.abs(wall.placement.x - 1000) < 1, 'wall 1 should stand 1000 along x, got ' + wall.placement.x);
  assert.ok(Math.abs(wall.size.length - 4000) < 1, 'length ' + wall.size.length);
  assert.ok(Math.abs(wall.size.width - 300) < 1, 'width ' + wall.size.width);
  assert.ok(Math.abs(wall.size.height - 2700) < 1, 'height ' + wall.size.height);
});

test('a faceted brep is measured by the box around its points', () => {
  const wall = find('Wall 2');
  assert.equal(wall.kind, 'wall');
  assert.ok(Math.abs(wall.placement.y - 5000) < 1, 'wall 2 y ' + wall.placement.y);
  assert.ok(Math.abs(wall.size.length - 6000) < 1, 'length ' + wall.size.length);
  assert.ok(Math.abs(wall.size.width - 200) < 1, 'width ' + wall.size.width);
  assert.ok(Math.abs(wall.size.height - 2500) < 1, 'height ' + wall.size.height);
});

test('the slab is placed at the top of the storey, not at its own zero', () => {
  const slab = find('Floor');
  assert.equal(slab.kind, 'slab');
  assert.ok(Math.abs(slab.placement.z - 2700) < 1, 'slab z ' + slab.placement.z);
});

test('an element placed on another carries the whole chain of placements', () => {
  // the window hangs off wall 1, which itself stands 1000 along x
  const window = find('Window 1');
  assert.ok(Math.abs(window.placement.x - 3000) < 1, 'window x ' + window.placement.x);
  assert.ok(Math.abs(window.placement.z - 900) < 1, 'window z ' + window.placement.z);
});

test('material layers are read, in order, with their thickness', () => {
  assert.deepEqual(find('Wall 1').layers, [
    { material: 'Brick', thickness: 100 },
    { material: 'Insulation', thickness: 120 },
    { material: 'Concrete', thickness: 80 }
  ]);
});

test('an opening is attached to the element it voids', () => {
  assert.equal(find('Wall 1').openings.length, 1);
});

test('the storey an element sits on is read', () => {
  assert.equal(find('Wall 1').storey, '00 ground floor');
});

test('every product of the file is either read or counted as unsupported', () => {
  const inFile = countProducts(readFileSync('tests/fixtures/sample.ifc', 'utf8'));
  const bucket = where => Object.values(where).reduce((a, b) => a + b, 0);
  const counted = model.elements.length + bucket(model.unsupported)
    + bucket(model.noGeometry) + bucket(model.degenerate);
  assert.equal(counted, inFile, 'products of the file went missing without being counted');
  assert.equal(model.unsupported.IFCFURNISHINGELEMENT, 1, 'furniture is not building fabric and is counted, not read');
  assert.ok(model.elements.some(e => e.kind === 'railing'), 'a railing is fabric and is read');
});

test('the building box covers everything that was read', () => {
  assert.ok(model.building.bbox.max.x >= 6000);
  assert.ok(model.building.bbox.max.z >= 2900);
  assert.equal(model.building.units, 'mm');
});

// A real file holds products with no geometry at all — the Schependomlaan model has 48 such
// coverings. They are not a parse failure, so they are counted by type rather than dropped, and the
// reconciliation still has to add up. A shape that IS there but yields no point is a parse failure,
// and that one still throws with its number.
test('a product with no geometry is counted by type, never silently dropped', () => {
  const broken = readFileSync('tests/fixtures/sample.ifc', 'utf8')
    .replace("#30= IFCWALLSTANDARDCASE('0wall1000000000000000',$,'Wall 1',$,$,#22,#29,$);",
      "#30= IFCWALLSTANDARDCASE('0wall1000000000000000',$,'Wall 1',$,$,#22,$,$);");
  const partial = readModel({ text: broken });
  assert.equal(partial.noGeometry.IFCWALLSTANDARDCASE, 1);
  assert.equal(partial.elements.find(e => e.name === 'Wall 1'), undefined);
  const counted = partial.elements.length
    + Object.values(partial.unsupported).reduce((a, b) => a + b, 0)
    + Object.values(partial.noGeometry).reduce((a, b) => a + b, 0);
  assert.equal(counted, countProducts(broken));
});

test('a shape that yields no point is a parse failure naming its number', () => {
  const broken = readFileSync('tests/fixtures/sample.ifc', 'utf8')
    .replace('#28= IFCSHAPEREPRESENTATION($,\'Body\',\'SweptSolid\',(#27));',
      '#28= IFCSHAPEREPRESENTATION($,\'Body\',\'SweptSolid\',());');
  assert.throws(() => readModel({ text: broken }), /#30/);
});

// A box flat in any direction cannot be built from. The real model holds four such walls (roof
// upstands drawn with no body); letting them through as zeroes would quietly shrink every area the
// measurement rests on.
test('a flat element is counted as degenerate, not passed on as a zero', () => {
  const flat = readFileSync('tests/fixtures/sample.ifc', 'utf8')
    .replace('#47= IFCCARTESIANPOINT((0.,0.,2500.));', '#47= IFCCARTESIANPOINT((0.,0.,0.));')
    .replace('#48= IFCCARTESIANPOINT((6000.,0.,2500.));', '#48= IFCCARTESIANPOINT((6000.,0.,0.));')
    .replace('#49= IFCCARTESIANPOINT((6000.,200.,2500.));', '#49= IFCCARTESIANPOINT((6000.,200.,0.));')
    .replace('#50= IFCCARTESIANPOINT((0.,200.,2500.));', '#50= IFCCARTESIANPOINT((0.,200.,0.));');
  const partial = readModel({ text: flat });
  assert.equal(partial.degenerate.wall, 1);
  assert.equal(partial.elements.find(e => e.name === 'Wall 2'), undefined);
  assert.ok(partial.elements.every(e => e.size.length > 0 && e.size.width > 0 && e.size.height > 0));
});

// Which parts face the weather. Counting internal partitions as envelope put the house's heat loss
// at 6190 W/K, which is nonsense; the model records it and the parser must read it.
test('a part says whether it faces outside', () => {
  const fresh = readModel('tests/fixtures/sample.ifc');
  assert.equal(fresh.elements.find(e => e.name === 'Wall 1').external, true);
  assert.equal(fresh.elements.find(e => e.name === 'Wall 2').external, false);
  assert.equal(fresh.elements.find(e => e.name === 'Floor').external, null, 'unsaid stays unsaid');
});
