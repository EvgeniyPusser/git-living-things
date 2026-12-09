import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { draftGenome, layoutGenome, sectionBase, draftPath } from '../genome.js';
import { strings } from '../locale.js';

// A car passport with a few answers: the draft genome must work for any type, not only houses.
const car = {
  id: 'c1', title: 'Self-healing car', domains: ['transport'],
  frame: 'Aluminium space frame. Crash boxes front and rear.',
  body: 'Composite panels, 8 of them replaceable.',
  sensors: 'Strain gauges on 12 nodes; battery temperature every 10 s.',
  selfRecovery: 'The coating closes scratches up to 0.5 mm at 40 °C.',
  wishes: '',
  details: { transport: { cycles: 'Urban driving, 15000 km per year.' } },
  claims: [{ property: 'recovery', evidence: 'experiment', mechanism: 'Microcapsules release resin.', effect: 'Scratch closes in 2 h.', proof: 'Lab test, 20 samples.' }]
};

test('draft genome: one gene per sentence of an answer, numbers become values', () => {
  const genome = draftGenome(car);
  const frame = genome.genes.filter(gene => gene.family === 'frame');
  assert.equal(frame.length, 2);
  assert.equal(frame[0].status, 'passport');
  const scratch = genome.genes.find(gene => gene.family === 'selfRecovery');
  assert.equal(scratch.value, 0.5);
  assert.equal(scratch.unit, 'mm');
  assert.ok(genome.genes.some(gene => gene.family === 'detail.transport.cycles' && gene.value === 15000));
});
test('draft genome: an empty cell becomes an unknown gene, so the gap is visible', () => {
  const genome = draftGenome(car);
  const wish = genome.genes.filter(gene => gene.family === 'wishes');
  assert.equal(wish.length, 1);
  assert.equal(wish[0].status, 'unknown');
  assert.ok(genome.genes.some(gene => gene.family === 'homeostasisMap' && gene.status === 'unknown'));
});
test('draft genome: the same formula — addresses inside their germ section, unique, all nine sections laid out', () => {
  const genome = draftGenome(car);
  const addresses = genome.genes.map(gene => gene.address);
  assert.equal(new Set(addresses).size, addresses.length);
  const layout = layoutGenome(genome);
  assert.equal(layout.length, 9);
  for (const section of layout) for (const family of section.families) for (const gene of family.genes)
    assert.ok(gene.address > sectionBase[section.section] && gene.address < sectionBase[section.section] + 1000, family.key + ' ' + gene.address);
  const regeneration = layout.find(section => section.section === 'regeneration');
  assert.ok(regeneration.families.some(family => family.key === 'selfRecovery'));
  assert.ok(layout.find(section => section.section === 'evidence').families.some(family => family.genes.some(gene => gene.ru.includes('Lab test'))));
});
test('draft path: passport points and genes for the personality map, no rule-based sets yet', () => {
  const path = draftPath(car);
  assert.ok(path.passport.length > 5);
  assert.equal(path.morph.length, 0);
  assert.equal(path.traits.length, 0);
  assert.ok(path.genome.flatMap(family => family.genes).every(gene => !gene.passport || path.passport.some(point => point.key === gene.passport)));
});
test('draft genome in the portal: strings and wiring', () => {
  for (const key of ['genomeState_draft', 'genomeDraftNote', 'pathDraftNote']) assert.ok(typeof strings[key] === 'string' && strings[key], key);
  const app = readFileSync('app.js', 'utf8');
  assert.match(app, /draftGenome\(passport\)/);
  assert.match(app, /draftPath\(passport\)/);
});
test('draft genome: a written range becomes a gene area (min … max)', () => {
  for (const [phrase, unit] of [['Battery kept between 15 and 35 °C', '°C'], ['Battery 15–35 °C', '°C'], ['Battery from 15 to 35 °C', '°C']]) {
    const genome = draftGenome({ id: 'x', domains: [], homeostasisMap: phrase, claims: [], details: {} });
    const gene = genome.genes.find(item => item.family === 'homeostasisMap');
    assert.deepEqual(gene.value, { min: 15, max: 35 }, phrase);
    assert.equal(gene.unit, unit, phrase);
  }
});
test('draft genome is shown to everyone for a public passport, to the owner otherwise', () => {
  const app = readFileSync('app.js', 'utf8');
  assert.match(app, /const openPassport = passport\.status === 'published' && passport\.visibility === 'public';/);
  assert.match(app, /passport\.editable \|\| openPassport/);
});
