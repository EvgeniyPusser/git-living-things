// "Birth of a drone bee": the hive builds a drone bee from its genome DB-01, slowly, part by part,
// and says for every part what it is, where it came from and why. Spec 2026-12-10-drone-bee-genome-assembly.
import { genome } from './db-01/genome.js';
import { assemble, newStock } from './assemble.js';
import { capabilities } from './body.js';

const $ = id => document.getElementById(id);
const STEP_MS = 1300;

// Parts left in the hive by three drones that died [INVENTED: a demonstration stock]. The second motor of drone 2
// is too worn for the gene's limit, so the hive will not take it.
const HIVE_STOCK = [
  { id: 'dead-drone-1 frame', part: 'frame', mass_g: 12.7, wear: 0.3 },
  { id: 'dead-drone-1 motor', part: 'motor', mass_g: 2.0, wear: 0.2 },
  { id: 'dead-drone-2 motor', part: 'motor', mass_g: 2.0, wear: 0.7 },
  { id: 'dead-drone-2 propeller', part: 'propeller', mass_g: 0.3, wear: 0.1 },
  { id: 'dead-drone-3 propeller', part: 'propeller', mass_g: 0.3, wear: 0.15 },
  { id: 'dead-drone-3 battery', part: 'battery', mass_g: 7.1, wear: 0.35 }
];

const NAMES = { frame: 'Frame and mainboard', motor: 'Motor', propeller: 'Propeller', battery: 'Battery',
  ai_deck: 'Micro-brain (AI-deck)', healing_reserve: 'Healing reserve' };

let timer = null;

function reset() {
  clearTimeout(timer);
  for (const el of document.querySelectorAll('#birth [data-slot]')) {
    el.classList.remove('on', 'used', 'now');
  }
  $('birth-step').textContent = '';
  $('birth-why').textContent = '';
  $('birth-result').hidden = true;
}

function shapeFor(slot, index) {
  return document.querySelector('#birth [data-slot="' + slot + '"][data-n="' + index + '"]');
}

function born(kind) {
  reset();
  const stock = kind === 'hive' ? [...HIVE_STOCK, ...newStock(genome)] : newStock(genome);
  const { body, steps, ledger, missing } = assemble(genome, stock);
  const counters = {};
  let i = 0;
  $('birth-step').textContent = kind === 'hive'
    ? 'The hive has the parts of three dead drones, and new ones. It reads the genome DB-01 and begins.'
    : 'The hive has only new parts. It reads the genome DB-01 and begins.';
  const next = () => {
    if (i > 0) document.querySelectorAll('#birth .now').forEach(el => el.classList.remove('now'));
    if (i >= steps.length) return finish(body, ledger, missing);
    const step = steps[i];
    counters[step.slot] = (counters[step.slot] || 0) + 1;
    const n = counters[step.slot];
    const count = steps.filter(s => s.slot === step.slot).length;
    const shape = shapeFor(step.slot, n);
    if (shape && step.chosen) {
      shape.classList.add('on', 'now');
      if (step.source === 'morphogenesis') shape.classList.add('used');
    }
    $('birth-step').textContent = 'Part ' + (i + 1) + ' of ' + steps.length + ': ' + NAMES[step.slot]
      + (count > 1 ? ' ' + n + ' of ' + count : '') + (step.chosen ? ' — ' + step.chosen.mass_g + ' g' : '');
    $('birth-why').textContent = (step.source === 'morphogenesis' ? 'From the hive: ' : 'From the gene: ') + step.why + '.';
    i += 1;
    timer = setTimeout(next, STEP_MS);
  };
  timer = setTimeout(next, STEP_MS);
}

function finish(body, ledger, missing) {
  const c = capabilities(body, genome);
  const s = ledger.summary().shares;
  $('birth-step').textContent = missing.length
    ? 'The hive could not finish: no ' + missing.join(', ') + '.'
    : 'A drone bee is born.';
  $('birth-why').textContent = '';
  $('birth-mass').textContent = c.mass_g + ' g';
  $('birth-lift').textContent = c.thrustToWeight + ' ×';
  $('birth-flight').textContent = c.flightTime_min.toFixed(1) + ' min';
  $('birth-payload').textContent = c.payloadLeft_g + ' g';
  $('birth-shares').textContent = Math.round(s.gene) + '% of the numbers of its body came from the gene, '
    + Math.round(s.morphogenesis) + '% from what the hive had.';
  $('birth-result').hidden = false;
}

$('born-new').addEventListener('click', () => born('new'));
$('born-hive').addEventListener('click', () => born('hive'));
