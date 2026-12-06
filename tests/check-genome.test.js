import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkGenome } from '../scripts/check-genome.mjs';

const v = (value, status = 'invented', source = '') => ({ name: ['x', 'x'], value, unit: '', status, source });

function valid() {
  return {
    object: 'T-01', partOf: 'H-01', schema: 1,
    families: {
      8200: ['Каналы', 'Channels'], 8300: ['Рецепторы', 'Receptors'], 8400: ['Ферменты', 'Enzymes'],
      4100: ['Заделка трещин', 'Crack sealing']
    },
    entries: [
      { id: 8201, layer: 'protein', kind: 'channel', ru: 'сосуды', en: 'vessels', ability: ['подают', 'feed'], values: [], from: '' },
      { id: 8301, layer: 'protein', kind: 'receptor', ru: 'чип', en: 'chip', ability: ['чувствует', 'senses'], values: [v(0.25)], from: '' },
      { id: 8401, layer: 'protein', kind: 'enzyme', ru: 'минерал', en: 'mineral', ability: ['заживляет', 'heals'],
        values: [v(0.46, 'norm', 'https://example.org/x')], from: '' },
      { id: 8402, layer: 'protein', kind: 'enzyme', ru: 'смола', en: 'resin', ability: ['заживляет', 'heals'],
        values: [v({ min: 1, max: 30, step: 1 })], from: '' },
      { id: 4101, layer: 'goal', tag: 'free', changedBy: 'object', ru: 'целостность', en: 'integrity', values: [], from: '' },
      { id: 4102, layer: 'module', type: 'fuse', ru: 'срастить трещину', en: 'fuse a crack',
        parts: [8301, 8201, { oneOf: [8401, 8402] }, 'OPEN'], signal: { receptor: 8301 }, serves: [4101], values: [], from: '' }
    ]
  };
}

const entry = (g, id) => g.entries.find(e => e.id === id);
function has(g, text) {
  const problems = checkGenome(g);
  assert.ok(problems.some(p => p.includes(text)), `expected "${text}" in ${JSON.stringify(problems)}`);
}

test('valid genome has no problems', () => {
  assert.deepEqual(checkGenome(valid()), []);
});

test('duplicate id', () => {
  const g = valid(); g.entries.push({ ...entry(g, 8301) }); has(g, 'duplicate id 8301');
});

test('protein outside 8000', () => {
  const g = valid(); g.entries.push({ id: 4150, layer: 'protein', kind: 'enzyme', ru: 'a', en: 'a', ability: ['a', 'a'], values: [] });
  has(g, 'protein 4150 outside section 8000');
});

test('kind does not match family', () => {
  const g = valid(); entry(g, 8401).kind = 'receptor'; has(g, '8401: kind receptor belongs in 8300');
});

test('goal or module in section 8000', () => {
  const g = valid(); g.entries.push({ id: 8105, layer: 'goal', tag: 'free', changedBy: 'object', ru: 'a', en: 'a', values: [] });
  has(g, '8105: goals and modules belong in 1000-7999');
});

test('entry on family base', () => {
  const g = valid(); entry(g, 4101).id = 4100; entry(g, 4102).serves = [4100]; has(g, '4100 sits on a family base');
});

test('unknown family', () => {
  const g = valid(); g.entries.push({ id: 5101, layer: 'goal', tag: 'free', changedBy: 'object', ru: 'a', en: 'a', values: [] });
  has(g, '5101: family 5100 not named');
});

test('module before goal in a family', () => {
  const g = valid(); g.entries.push({ id: 4103, layer: 'goal', tag: 'free', changedBy: 'object', ru: 'a', en: 'a', values: [] });
  has(g, '4100: goals must come before modules');
});

test('goal without tag', () => {
  const g = valid(); delete entry(g, 4101).tag; has(g, '4101: tag must be project or free');
});

test('unknown module type', () => {
  const g = valid(); entry(g, 4102).type = 'jump'; has(g, '4102: unknown module type');
});

test('missing protein in parts', () => {
  const g = valid(); entry(g, 4102).parts[1] = 8299; has(g, '4102: part 8299 is not a protein in this genome');
});

test('oneOf with one alternative', () => {
  const g = valid(); entry(g, 4102).parts[2] = { oneOf: [8401] }; has(g, '4102: oneOf needs at least 2 proteins');
});

test('signal not a receptor', () => {
  const g = valid(); entry(g, 4102).signal = { receptor: 8201 }; has(g, '4102: signal 8201 is not a receptor');
});

test('signal goal missing', () => {
  const g = valid(); entry(g, 4102).signal = { goal: 4199 }; has(g, '4102: signal goal 4199 not found');
});

test('serves empty', () => {
  const g = valid(); entry(g, 4102).serves = []; has(g, '4102: serves no goal');
});

test('serves a non-goal', () => {
  const g = valid(); entry(g, 4102).serves = [8301]; has(g, '4102: serves 8301 which is not a goal');
});

test('bad status', () => {
  const g = valid(); entry(g, 8301).values[0].status = 'guess'; has(g, 'bad status guess');
});

test('norm without source', () => {
  const g = valid(); entry(g, 8401).values[0].source = ''; has(g, 'norm value without source');
});

test('any non-empty source must be an http link', () => {
  const g = valid(); entry(g, 8301).values[0].source = 'javascript:alert(1)'; has(g, '8301: source must be an http link');
});

test('range min > max', () => {
  const g = valid(); entry(g, 8402).values[0].value = { min: 5, max: 1, step: 1 }; has(g, 'range min > max');
});

test('rule in module text', () => {
  const g = valid(); entry(g, 4102).ru = 'если трещина, то срастить'; has(g, '4102: behaviour rule in text');
  const h = valid(); entry(h, 4102).en = 'if crack then fuse'; has(h, '4102: behaviour rule in text');
});

test('badly shaped fields are reported, not thrown', () => {
  const a = valid(); entry(a, 4102).serves = 4101;
  assert.doesNotThrow(() => checkGenome(a)); has(a, '4102: serves must be an array');
  const b = valid(); entry(b, 4102).parts = { oneOf: [8401, 8402] };
  assert.doesNotThrow(() => checkGenome(b)); has(b, '4102: parts must be an array');
  const c = valid(); c.entries = {};
  assert.doesNotThrow(() => checkGenome(c)); has(c, 'entries must be a non-empty array');
  const d = valid(); entry(d, 8301).values = 5;
  assert.doesNotThrow(() => checkGenome(d)); has(d, '8301: values must be an array');
});

test('empty or unnamed genome is reported', () => {
  has({}, 'entries must be a non-empty array');
  assert.doesNotThrow(() => checkGenome(null)); has(null, 'entries must be a non-empty array');
  const g = valid(); delete g.object; has(g, 'object not set');
});

test('CLI on bad JSON', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'genome-')), 'bad.json');
  writeFileSync(file, '{');
  const r = spawnSync(process.execPath, ['scripts/check-genome.mjs', file], { encoding: 'utf8' });
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 1);
  assert.ok(out.includes('cannot read'));
  assert.ok(!out.includes('    at '));
});
