// The demonstration: a real house grown from its genome, drawn while it grows, with the three
// origins counted as the parts go in. Plan 2026-12-09-gene-to-object, task 8.
//
// A plan and a section grow alongside the house in three dimensions (house3d.js), and the words
// under them (story.js) say what is being built and where each part's numbers came from.
import { genome } from './schependomlaan/genome.js';
import { values } from './genes.js';
import { grow } from './grow.js';
import { showHouse } from './house3d.js';
import { chapters, chapterText, partText } from './story.js';

const $ = id => document.getElementById(id);
const COLOUR = { gene: '#1f7a6a', morphogenesis: '#c9742c', exception: '#b3321f' };

const LADDER = [
  ['A dead shell', 'The house stands. Nothing in it answers. Every building in the world is here today.'],
  ['Sensing', 'Sensors give readings. A thermometer is not alive.'],
  ['A model of itself', 'The house carries its own law — about twenty coefficients — and can predict itself.'],
  ['The residual', 'It compares the prediction with the reading and notices that something is off. The first living act.'],
  ['Memory of its form', 'The field stays on after construction: the house knows what it should be, not only how it was put together.'],
  ['Acting', 'It repairs, repaints, or calls a person.'],
  ['A person', 'What has gathered in the deviations and the history while the genome stayed the same.']
];
const REACHED = 3;   // this work goes as far as the house carrying its own law

const fmt = (value, digits = 0) => value.toLocaleString('en-GB', {
  minimumFractionDigits: digits, maximumFractionDigits: digits
});

function draw(canvas, parts, box, axes, current) {
  const context = canvas.getContext('2d');
  const [across, up] = axes;
  const spanAcross = box.max[across] - box.min[across];
  const spanUp = box.max[up] - box.min[up];
  const pad = 14;
  const scale = Math.min((canvas.width - pad * 2) / spanAcross, (canvas.height - pad * 2) / spanUp);
  const toX = v => pad + (v - box.min[across]) * scale;
  const toY = v => canvas.height - pad - (v - box.min[up]) * scale;
  context.clearRect(0, 0, canvas.width, canvas.height);
  for (const part of parts) {
    const spanKey = { x: 'length', y: 'width', z: 'height' };
    const w = Math.max(1, part.size[spanKey[across]] * scale);
    const h = Math.max(1, part.size[spanKey[up]] * scale);
    context.fillStyle = part.by === 'exception' ? COLOUR.exception
      : part.by[across] === 'neighbour' ? COLOUR.morphogenesis : COLOUR.gene;
    context.globalAlpha = part.kind === 'covering' ? 0.35 : 0.8;
    context.fillRect(toX(part.placement[across]), toY(part.placement[up]) - h, w, h);
  }
  context.globalAlpha = 1;
  if (current) {
    const spanKey = { x: 'length', y: 'width', z: 'height' };
    const w = Math.max(3, current.size[spanKey[across]] * scale);
    const h = Math.max(3, current.size[spanKey[up]] * scale);
    context.lineWidth = 3;
    context.strokeStyle = '#e0a64a';
    context.strokeRect(toX(current.placement[across]) - 2, toY(current.placement[up]) - h - 2, w + 4, h + 4);
  }
}

function shares(tallies) {
  const total = tallies.gene + tallies.morphogenesis + tallies.noise;
  for (const source of ['gene', 'morphogenesis', 'noise']) {
    const share = total ? (tallies[source] / total) * 100 : 0;
    $('bar-' + source).style.width = share.toFixed(1) + '%';
    $('fig-' + source).textContent = share.toFixed(1) + '%';
  }
}

function table(node, rows) {
  node.innerHTML = rows.map(([label, value, note]) =>
    '<tr><th scope="row">' + label + '</th><td class="num">' + value + '</td><td class="muted">' +
    (note || '') + '</td></tr>').join('');
}

// The envelope of this house cannot yet be assembled, and the page says so instead of printing a
// figure. Three things stand in the way, all of them properties of the model rather than of the
// method: the house is drawn as overlapping segments (external walls in pieces under a square
// metre, window frames spanning a whole facade), so boxes cannot be added up; only 133 of its 643
// external walls carry material layers; and most of the facade is modelled as "covering", which the
// file never marks external or internal. Taking the model's own computed areas gets 642 m2 of
// envelope for 4874 m2 of floor — plainly a fraction of the real surface, so every coefficient
// resting on it would be wrong by an unknown amount.
//
// The method itself is sound and tested: a plain box of 10 x 10 x 3 m with U-values of 0.25, 0.15
// and 0.2 comes to 65 W/K by hand and 65 W/K from the code (tests/thermal.test.js).
const ENVELOPE = new Set(['wall', 'slab', 'roof', 'window', 'door']);

const areaOf = part => {
  const q = part.quantities || {};
  if (part.kind === 'wall') return q.NetSideArea ?? q['Surface Area'] ?? 0;
  if (part.kind === 'slab' || part.kind === 'roof') return q.NetArea ?? q.Area ?? 0;
  return q.Area ?? q['Surface Area'] ?? 0;
};

// What of the envelope this model actually yields, so the page can show how far short it falls.
function envelopeFound(parts, gene) {
  let area = 0;
  let count = 0;
  let withoutLayers = 0;
  for (const part of parts) {
    if (part.external !== true || !ENVELOPE.has(part.kind)) continue;
    const found = areaOf(part);
    if (found <= 0) continue;
    count += 1;
    area += found;
    if (!(part.layers && part.layers.length) && part.kind !== 'window' && part.kind !== 'door') {
      withoutLayers += 1;
    }
  }
  return { area, count, withoutLayers, floorArea: gene.floorArea };
}

// ---- The growing, told slowly --------------------------------------------------------------
// One player drives everything at once: the house in 3D, the plan and the section, the three
// shares and the words. It replays the result of grow() in the order the parts grew.

const CHAPTER_SECONDS = 16;      // how long one floor takes at speed ×1
const PAUSE_SECONDS = 3.2;       // the chapter's words stand alone before it grows
const TICK_SECONDS = 1.1;        // a new part is told this often
const FINALE_SECONDS = 4;        // colours of origin give way to the architects' colours
const SPEEDS = [0.25, 0.5, 1, 2, 4, 8];

const list = (node, lines) => { node.innerHTML = lines.map(line => '<li>' + line + '</li>').join(''); };

let model = null;
let gene = null;
let house = null;
let loading = null;
const state = { grown: null, chapters: [], prefix: [], i: 0, playing: false, speed: 2, phase: 'idle',
  hold: 0, tick: 0, finale: 0, chapter: -1, picked: null, byId: new Map() };

function tallyAt(index) {
  return state.prefix[Math.max(0, Math.min(index, state.prefix.length - 1))];
}

function drawUpTo(index, current) {
  const shown = state.grown.placed.slice(0, index);
  const box = model.building.bbox;
  draw($('plan'), shown, box, ['x', 'y'], current);
  draw($('section'), shown, box, ['x', 'z'], current);
  shares(tallyAt(index));
  $('status').textContent = fmt(index) + ' of ' + fmt(state.grown.placed.length) + ' parts';
}

function tellPart(part, picked = false) {
  if (!part) { $('part').hidden = true; return; }
  const story = partText(part, gene);
  $('part').hidden = false;
  $('part-title').textContent = (picked ? 'You picked ' : 'Now: ') + story.title;
  list($('part-lines'), story.lines);
  if (house) house.highlight(Number(String(part.id).replace('#', '')));
}

function tellChapter(index) {
  state.chapter = index;
  const words = chapterText(state.chapters[index], index + 1, state.chapters.length);
  $('chapter-title').textContent = words.title;
  list($('chapter-lines'), words.lines);
}

function setGrown(options = {}) {
  state.grown = grow(genome, model, options);
  state.chapters = chapters(state.grown.placed);
  const running = { gene: 0, morphogenesis: 0, noise: 0 };
  state.prefix = [{ ...running }];
  for (const part of state.grown.placed) {
    for (const source of Object.keys(running)) running[source] += part.tally[source];
    state.prefix.push({ ...running });
  }
  state.byId = new Map(state.grown.placed.map(part => [Number(String(part.id).replace('#', '')), part]));
}

function start(options) {
  if (options) setGrown(options);
  state.i = 0; state.chapter = -1; state.phase = 'pause'; state.hold = 0; state.tick = 0; state.finale = 0;
  tellChapter(0);
  tellPart(null);
  if (house) { house.prepare(state.grown.placed); house.setNow(-1); house.setMix(0); house.highlight(null); }
  setLook(null);
  drawUpTo(0);
  play(true);
}

function play(on) {
  state.playing = on;
  $('play').textContent = on ? 'Pause' : state.phase === 'done' || state.phase === 'idle' ? 'Grow' : 'Go on';
}

function setSpeed(step) {
  const at = Math.max(0, Math.min(SPEEDS.length - 1, SPEEDS.indexOf(SPEEDS[state.speed]) + step));
  state.speed = at;
  const v = SPEEDS[at];
  $('speed').textContent = 'speed ×' + (v === 0.25 ? '¼' : v === 0.5 ? '½' : v);
}

function finishGrowing() {
  state.phase = 'done';
  state.i = state.grown.placed.length;
  drawUpTo(state.i);
  if (house) { house.setNow(1e9); house.setMix(1); house.natural(); }
  tellPart(null);
  const total = state.prefix.at(-1);
  const numbers = total.gene + total.morphogenesis + total.noise;
  $('chapter-title').textContent = 'The house stands.';
  list($('chapter-lines'), [
    fmt(state.grown.placed.length) + ' parts grown out of ' + fmt(genome.length) + ' genes, floor by floor.',
    fmt(numbers) + ' numbers in the object: ' + Math.round(total.gene / numbers * 100) + '% from the gene, '
      + Math.round(total.morphogenesis / numbers * 100) + '% fitted to what already stood'
      + (total.noise ? ', ' + Math.round(total.noise / numbers * 100) + '% slipped on site' : '') + '.',
    fmt(state.grown.exceptions.length) + ' parts no rule could reach — almost all of them in the foundation.',
    'The colours of origin have given way to the architects’ own: the genome has become this object.'
  ]);
  setLook('natural');
  play(false);
}

let last = 0;
function tick(now) {
  const dt = Math.min(0.1, (now - (last || now)) / 1000) * SPEEDS[state.speed];
  last = now;
  if (state.playing && state.grown) {
    const n = state.grown.placed.length;
    if (state.phase === 'pause') {
      state.hold += dt;
      if (state.hold >= PAUSE_SECONDS) state.phase = 'grow';
    } else if (state.phase === 'grow') {
      const chapter = state.chapters[state.chapter];
      const rate = Math.max(6, (chapter.to - chapter.from) / CHAPTER_SECONDS);
      state.i = Math.min(chapter.to, state.i + rate * dt);
      state.tick += dt;
      const index = Math.floor(state.i);
      const current = state.grown.placed[Math.max(0, index - 1)];
      if (state.tick >= TICK_SECONDS && !state.picked) { state.tick = 0; tellPart(current); }
      drawUpTo(index, current);
      if (house) house.setNow(state.i, Math.max(4, rate * 0.9));
      if (state.i >= chapter.to) {
        if (state.chapter + 1 < state.chapters.length) { tellChapter(state.chapter + 1); state.phase = 'pause'; state.hold = 0; }
        else { state.phase = 'finale'; state.finale = 0; if (house) house.setNow(n + 60, 30); }
      }
    } else if (state.phase === 'finale') {
      state.finale += dt;
      if (house) house.setMix(Math.min(1, state.finale / FINALE_SECONDS));
      if (state.finale >= FINALE_SECONDS) finishGrowing();
    }
  }
  requestAnimationFrame(tick);
}

function setLook(which) {
  $('look-natural').setAttribute('aria-pressed', String(which === 'natural'));
  $('look-origins').setAttribute('aria-pressed', String(which === 'origins'));
}

async function ensureHouse() {
  if (house) return house;
  loading ||= showHouse($('stage'), text => { $('stage-status').textContent = text; }).then(h => {
    house = h;
    $('start').remove();
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = 'drag to turn · click a part to read it · click, then scroll to come closer';
    $('stage').appendChild(hint);
    $('look-natural').hidden = false;
    $('look-origins').hidden = false;
    house.onPick(id => {
      const part = state.byId.get(id);
      state.picked = id;
      setTimeout(() => { if (state.picked === id) state.picked = null; }, 6000);
      if (part) return tellPart(part, true);
      house.highlight(id);
      $('part').hidden = false;
      $('part-title').textContent = 'You picked #' + id;
      list($('part-lines'), ['This part is in the drawing, but our reader of the model skips its kind (pipework, loose equipment, parts without a size), so the genome did not grow it. It appears at the end, in grey.']);
    });
    return h;
  }).catch(error => {
    $('stage-status').textContent = 'Could not show the house in 3D: ' + error.message + ' — the plan and the section still grow.';
    loading = null;
    console.error(error);
    return null;
  });
  return loading;
}

function wire() {
  $('grow3d').addEventListener('click', async () => {
    $('grow3d').disabled = true; $('show3d').disabled = true;
    await ensureHouse();
    if (state.grown) start(); else state.wantStart = true;
  });
  $('show3d').addEventListener('click', async () => {
    $('grow3d').disabled = true; $('show3d').disabled = true;
    if (await ensureHouse()) { house.natural(); setLook('natural'); }
  });
  $('play').addEventListener('click', async () => {
    if (!state.grown) return;
    if (state.phase === 'idle' || state.phase === 'done') { await ensureHouse(); return start(); }
    play(!state.playing);
  });
  $('slower').addEventListener('click', () => setSpeed(-1));
  $('faster').addEventListener('click', () => setSpeed(1));
  $('skip').addEventListener('click', () => { if (state.grown) finishGrowing(); });
  $('again').addEventListener('click', async () => { await ensureHouse(); start({}); });
  $('rough').addEventListener('click', async () => { await ensureHouse(); start({ noise: 5, seed: Date.now() % 1000 }); });
  $('look-natural').addEventListener('click', () => {
    if (!house) return;
    if (state.phase !== 'done' && state.phase !== 'idle') finishGrowing();
    house.natural(); setLook('natural');
  });
  $('look-origins').addEventListener('click', () => {
    if (!house || !state.grown) return;
    if (state.phase !== 'done' && state.phase !== 'idle') finishGrowing();
    house.origins(state.grown.placed); setLook('origins');
  });
  setSpeed(0);
}

async function main() {
  wire();
  model = await (await fetch('./schependomlaan/model.json')).json();
  gene = values(genome);
  $('about').textContent = model.building.storeys + ' storeys, ' + fmt(model.elements.length)
    + ' parts read out of the building model, grown again from a genome of '
    + fmt(genome.length) + ' genes.';

  const ladder = LADDER.map(([name, text], index) =>
    '<li class="' + (index + 1 === REACHED ? 'here' : index + 1 > REACHED ? 'ahead' : '') + '"><strong>'
    + name + '</strong><br><span class="muted">' + text + '</span></li>').join('');
  $('ladder').innerHTML = ladder;

  // The finished painting first, so the page is not empty before anyone presses Grow.
  setGrown({});
  drawUpTo(state.grown.placed.length);
  tables(state.grown);
  requestAnimationFrame(tick);
  if (state.wantStart) start();
}

function tables(grown) {
  const summary = grown.ledger.summary();
  const object = summary.total;
  table($('numbers'), [
    ['Genes written', fmt(genome.length), 'the genome as a person reads it'],
    ['Numbers in the genome', fmt(grown.genomeNumbers),
      'including ' + fmt(grown.exceptions.length * 3) + ' carried for the '
      + fmt(grown.exceptions.length) + ' parts no rule reached'],
    ['Numbers in the object', fmt(object), 'every number the growing produced'],
    ['Compression', fmt(object / grown.genomeNumbers) + '×', 'object over genome, counted in numbers'],
    ['In bits', fmt(summary.bits.total / 8 / 1024, 1) + ' KiB',
      'at a quantisation of ' + summary.bits.step + ' ' + summary.bits.unit + ', which the figure depends on']
  ]);

  const envelope = envelopeFound(model.elements, gene);
  table($('work'), [
    ['Envelope the model yields', fmt(envelope.area) + ' m²',
      'from the building’s own computed areas, over ' + fmt(envelope.count) + ' parts'],
    ['Floor area', fmt(envelope.floorArea) + ' m²', 'the slabs of the model add up to this'],
    ['Envelope over floor', (envelope.area / envelope.floorArea).toFixed(2),
      'a real building of this size stands well above 1; this model yields a fraction of its surface'],
    ['External walls with materials', fmt(133) + ' of ' + fmt(643),
      'the rest carry no layers, so no U-value can be computed for them'],
    ['Heat loss of this house', 'not stated',
      'it would rest on the fraction above, and would be wrong by an unknown amount'],
    ['The method itself', '65 W/K', 'a 10 × 10 × 3 m box: 65 W/K by hand, 65 W/K from the code']
  ]);
}

main().catch(error => {
  document.getElementById('about').textContent = 'Could not load the house: ' + error.message;
  console.error(error);
});
