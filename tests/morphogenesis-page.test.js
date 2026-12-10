// The demonstration page. Plan 2026-12-09-gene-to-object, task 8.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync('morphogenesis/index.html', 'utf8');
const script = readFileSync('morphogenesis/page.js', 'utf8');

test('the page is served locally, stamped on Pages and reachable from the portal', () => {
  const server = readFileSync('scripts/dev-server.mjs', 'utf8');
  assert.ok(server.includes("'/morphogenesis/'"), 'the local server does not serve the page');
  assert.ok(server.includes("'/morphogenesis/schependomlaan/model.json'"), 'the house itself is not served');
  const stamp = readFileSync('scripts/stamp-version.mjs', 'utf8');
  for (const module of ['morphogenesis/page.js', 'morphogenesis/grow.js', 'morphogenesis/thermal.js']) {
    assert.ok(stamp.includes(module), module + ' would load twice under two URLs on Pages');
  }
  assert.ok(readFileSync('app.js', 'utf8').includes('./morphogenesis/'), 'the portal does not link the page');
  assert.ok(readFileSync('locale.js', 'utf8').includes('geneToObject:'));
});

// The spec forbids the name: a performance gap is calculation against MEASURED consumption, and
// nothing about this house has been measured. Jenia, 9 December 2026.
test('the page says assembly deviation and never performance gap', () => {
  const both = page + script;
  assert.match(both, /assembly deviation/i);
  const uses = [...both.matchAll(/performance gap/gi)];
  // the phrase may appear only where the page says it is NOT one
  for (const use of uses) {
    const around = both.slice(Math.max(0, use.index - 90), use.index + 30);
    assert.match(around, /not a performance gap/i, 'the page calls the result a performance gap');
  }
});

test('the page shows the three origins and the seven steps', () => {
  for (const id of ['bar-gene', 'bar-morphogenesis', 'bar-noise', 'ladder', 'numbers', 'work']) {
    assert.ok(page.includes('id="' + id + '"'), 'the page is missing ' + id);
  }
  assert.equal([...script.matchAll(/\['[A-Z]/g)].length >= 7, true);
  assert.match(script, /REACHED = 3/, 'the ladder must say how far this work goes');
});

test('the page declares English and holds no Cyrillic', () => {
  const cyrillic = /[\u0400-\u04FF]/;   // written as escapes, so this file holds none itself
  assert.match(page, /<html lang="en"/);
  assert.doesNotMatch(page, cyrillic);
  assert.doesNotMatch(script, cyrillic);
});

test('the page credits the dataset and its licence, as the licence requires', () => {
  assert.match(page, /Schependomlaan/);
  assert.match(page, /Creative Commons Attribution 4\.0/);
  assert.match(page, /TU Eindhoven/);
});

test('the house in 3D: served, stamped, loaded only on request, and light', async () => {
  const { statSync } = await import('node:fs');
  const { gunzipSync } = await import('node:zlib');
  const server = readFileSync('scripts/dev-server.mjs', 'utf8');
  for (const file of ['house3d.js', 'schependomlaan/house.json', 'schependomlaan/house.bin.gz']) {
    assert.ok(server.includes("'/morphogenesis/" + file + "'"), file + ' is not served locally');
  }
  assert.ok(readFileSync('scripts/stamp-version.mjs', 'utf8').includes("'morphogenesis/house3d.js'"));
  assert.ok(page.includes('id="show3d"'), 'the button that loads the house is missing');
  assert.ok(!/fetch\([^)]*house\.(json|bin)/.test(script), 'page.js must not fetch the house before it is asked for');
  const transferred = statSync('morphogenesis/schependomlaan/house.bin.gz').size
    + statSync('morphogenesis/schependomlaan/house.json').size / 4;   // json is gzipped by the server, ~1/5
  assert.ok(transferred < 1e6, 'the house weighs ' + Math.round(transferred / 1e3) + ' kB, more than 1 MB');
  const meta = JSON.parse(readFileSync('morphogenesis/schependomlaan/house.json', 'utf8'));
  const bin = gunzipSync(readFileSync('morphogenesis/schependomlaan/house.bin.gz'));
  assert.equal(bin.length, meta.vertices * 6 + meta.indices * 2, 'house.bin.gz does not match house.json');
  assert.ok(page.includes('Creative Commons Attribution 4.0'), 'the derived geometry needs its attribution');
});

test('the house grows in the order of the contractor’s own schedule', async () => {
  const { grow } = await import('../morphogenesis/grow.js');
  const { values } = await import('../morphogenesis/genes.js');
  const { genome } = await import('../morphogenesis/schependomlaan/genome.js');
  const { plan, kindOf, workWords } = await import('../morphogenesis/schedule.js');
  const { partText } = await import('../morphogenesis/story.js');
  const model = JSON.parse(readFileSync('morphogenesis/schependomlaan/model.json', 'utf8'));
  const schedule = JSON.parse(readFileSync('morphogenesis/schependomlaan/schedule.json', 'utf8'));
  assert.equal(schedule.tasks.length, 101);
  for (const task of schedule.tasks) {
    assert.ok(!(new RegExp('[' + String.fromCharCode(0x400) + '-' + String.fromCharCode(0x4FF) + ']')).test(task.name), 'Cyrillic in ' + task.name);
    assert.notEqual(task.name, task.dutch, 'untranslated task ' + task.dutch);
  }
  const ids = model.elements.map(e => Number(e.id.slice(1)));
  const p = plan(schedule, ids);
  // a part is made once, and never before its place was made ready
  const made = p.tasks.flatMap(t => t.makes);
  assert.equal(new Set(made).size, made.length);
  for (const [id, ready] of p.ready) assert.ok(ready < p.birth.get(id) || !p.birth.has(id));
  // the lift pit walls: shuttered, then reinforced, then poured
  const pit = name => p.tasks.find(t => t.name === name);
  assert.equal(kindOf(pit('Formwork of the lift pit walls')), 'prepare');
  assert.equal(kindOf(pit('Reinforcement of the lift pit walls')), 'work');
  assert.equal(pit('Pouring the lift pit walls').makes.length, 17);
  assert.match(workWords('Reinforcement'), /does not draw the steel/);
  // the genome grows in that order, every part once
  const grown = grow(genome, model, { order: p.order });
  assert.equal(grown.placed.length, model.elements.length);
  const rank = new Map(p.order.map((id, i) => [id, i]));
  const scheduled = grown.placed.map(x => rank.get(Number(x.id.slice(1)))).filter(r => r !== undefined);
  assert.ok(scheduled.every((r, i) => i === 0 || r > scheduled[i - 1]), 'grown out of the schedule order');
  const exception = grown.placed.find(x => x.by === 'exception');
  assert.match(partText(exception, values(genome)).lines.join(' '), /written into the genome/);
  for (const file of ['schedule.js', 'schependomlaan/schedule.json', 'story.js']) {
    assert.ok(readFileSync('scripts/dev-server.mjs', 'utf8').includes("'/morphogenesis/" + file + "'"), file);
  }
  assert.ok(readFileSync('scripts/stamp-version.mjs', 'utf8').includes("'morphogenesis/schedule.js'"));
});
