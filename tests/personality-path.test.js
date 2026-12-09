import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strings } from '../locale.js';
import { paths } from '../genome.js';

const app = readFileSync('app.js', 'utf8');
const body = name => {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = app.slice(start + 1).search(/\n(async )?function /);
  return app.slice(start, end < 0 ? undefined : start + 1 + end);
};

test('path of H-01: passport points → genes → morphogenesis points → traits of the personality', () => {
  assert.equal(paths['h-01'], 'genome/houses/h-01/path.json');
  const path = JSON.parse(readFileSync('genome/houses/h-01/path.json', 'utf8'));
  const genes = path.genome.flatMap(family => family.genes);
  assert.equal(genes.length, 237);
  const linked = genes.filter(gene => gene.passport);
  assert.equal(linked.length, 90, 'every gene taken from the passport names its passport point');
  const points = new Set(path.passport.map(point => point.key));
  for (const gene of linked) assert.ok(points.has(gene.passport), gene.address + ' → ' + gene.passport);
  const morph = new Set(path.morph.map(point => point.key));
  for (const family of path.genome) for (const key of family.morph) assert.ok(morph.has(key), family.key + ' → ' + key);
  for (const trait of path.traits) {
    assert.ok(typeof trait.label === 'string' && trait.label.trim(), trait.key);
    assert.ok(typeof trait.evidence === 'string' && trait.evidence.trim(), trait.key);
    for (const key of trait.morph) assert.ok(morph.has(key), trait.key + ' → ' + key);
  }
  assert.ok(path.traits.length >= 5);
});
test('personality tab: strings are English', () => {
  for (const key of ['pathTitleFull', 'pathIntro', 'pathPassport', 'pathGenomeSet', 'pathMorph', 'pathAppearance', 'pathCloud', 'pathCloudText',
    'pathRuleNote', 'pathClickHint', 'pathFromNorms'])
    assert.ok(typeof strings[key] === 'string' && strings[key], key);
});
test('personality tab: a link in the path tabs, drawn by personalityPanel with chain highlighting', () => {
  assert.match(body('objectTabs'), /\?tab=personality/);
  assert.match(body('passportView'), /tab === 'personality'/);
  assert.match(body('personalityPanel'), /<svg/);
  assert.match(app, /data-action="path-point"|'path-point'/);
  assert.match(readFileSync('scripts/dev-server.mjs', 'utf8'), /'\/genome\/houses\/h-01\/path\.json'/);
});
