// The demonstration: a real house grown from its genome, drawn while it grows, with the three
// origins counted as the parts go in. Plan 2026-12-09-gene-to-object, task 8.
//
// Flat on purpose — a plan and a section. The point of this page is the measurement, not a picture,
// and growing a whole building in three dimensions in the browser is a different piece of work.
import { genome } from './schependomlaan/genome.js';
import { values } from './genes.js';
import { grow } from './grow.js';
import { showHouse } from './house3d.js';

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

function draw(canvas, parts, box, axes) {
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

// The house in three dimensions, loaded only when asked for.
let house = null;
let lastGrown = null;
const look = which => {
  $('look-natural').setAttribute('aria-pressed', String(which === 'natural'));
  $('look-origins').setAttribute('aria-pressed', String(which === 'origins'));
  if (which === 'natural') { house.natural(); $('look-note').textContent = ''; return; }
  if (!lastGrown) { $('look-note').textContent = 'the house is still growing below — a moment'; return; }
  house.origins(lastGrown.placed);
  $('look-note').textContent = 'each part from green (its numbers came from the gene) to orange (fitted to its neighbours) · red: carried in the genome · grey: not grown · glass hidden';
};
$('show3d').addEventListener('click', async () => {
  $('show3d').disabled = true;
  try {
    house = await showHouse($('stage'), text => { $('stage-status').textContent = text; });
    $('start').remove();
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = 'drag to turn · click, then scroll to come closer · pinch on a phone';
    $('stage').appendChild(hint);
    $('looks').hidden = false;
  } catch (error) {
    $('stage-status').textContent = 'Could not show the house: ' + error.message;
    $('show3d').disabled = false;
    console.error(error);
  }
});
$('look-natural').addEventListener('click', () => house && look('natural'));
$('look-origins').addEventListener('click', () => house && look('origins'));

async function main() {
  const model = await (await fetch('./schependomlaan/model.json')).json();
  const gene = values(genome);
  $('about').textContent = model.building.storeys + ' storeys, ' + fmt(model.elements.length)
    + ' parts read out of the building model, grown again from a genome of '
    + fmt(genome.length) + ' genes.';

  const ladder = LADDER.map(([name, text], index) =>
    '<li class="' + (index + 1 === REACHED ? 'here' : index + 1 > REACHED ? 'ahead' : '') + '"><strong>'
    + name + '</strong><br><span class="muted">' + text + '</span></li>').join('');
  $('ladder').innerHTML = ladder;

  function run(options = {}) {
    const grown = grow(genome, model, options);
    const box = model.building.bbox;
    const summary = grown.ledger.summary();
    const running = { gene: 0, morphogenesis: 0, noise: 0 };
    const shown = [];
    let i = 0;

    const step = () => {
      const batch = Math.max(8, Math.round(grown.placed.length / 110));
      for (let n = 0; n < batch && i < grown.placed.length; n += 1, i += 1) {
        const part = grown.placed[i];
        shown.push(part);
        for (const source of ['gene', 'morphogenesis', 'noise']) running[source] += part.tally[source];
      }
      draw($('plan'), shown, box, ['x', 'y']);
      draw($('section'), shown, box, ['x', 'z']);
      shares(running);
      $('status').textContent = fmt(i) + ' of ' + fmt(grown.placed.length) + ' parts';
      if (i < grown.placed.length) requestAnimationFrame(step);
      else finish(grown, summary);
    };
    requestAnimationFrame(step);
  }

  function finish(grown, summary) {
    lastGrown = grown;
    if (house && $('look-origins').getAttribute('aria-pressed') === 'true') house.origins(grown.placed);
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
    $('status').textContent = fmt(grown.placed.length) + ' parts · ' + grown.stopped;
  }

  $('again').addEventListener('click', () => run());
  $('rough').addEventListener('click', () => run({ noise: 5, seed: Date.now() % 1000 }));
  run();
}

main().catch(error => {
  document.getElementById('about').textContent = 'Could not load the house: ' + error.message;
  console.error(error);
});
