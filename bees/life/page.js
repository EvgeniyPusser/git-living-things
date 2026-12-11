// The page of the drone-bee generations experiment: reads results.json (written by
// scripts/drone-generations.mjs) and draws it; runs one small experiment live.
import { runPaired } from './experiment.js';
import { lineChart, color } from './charts.js';

const $ = id => document.getElementById(id);
const ALL_ARMS = [
  { key: 'base', name: 'DNA base, no mating' },
  { key: 'parent', name: 'Parent to child' },
  { key: 'none', name: 'No inheritance' },
  { key: 'firmware', name: 'Firmware updates (today)' },
  { key: 'factory', name: 'Factory program', dash: true },
  { key: 'egregor', name: 'Egregor (Cloud DNA)' }
];
let ARMS = ALL_ARMS;
const pct = x => (x * 100).toFixed(1);

let results = null;
let schedule = 'fast';

function findings(d) {
  const avg = (arr, a, b) => arr.slice(a, b).reduce((s, x) => s + x.mean, 0) / (b - a);
  const gN = d.gap.baseVsNone, gP = d.gap.baseVsParent;
  const n = gN.length;
  const lines = [];
  lines.push('The DNA base found ' + pct(avg(gN, 0, 5)) + ' points more than no inheritance in the first five generations, and '
    + pct(avg(gN, n - 5, n)) + ' points more in the last five; it was ahead at the end in ' + gN.at(-1).positive + ' of 10 runs.');
  lines.push('Against parent-to-child inheritance the base was ' + pct(avg(gP, 0, 5)) + ' points ahead at the start and '
    + pct(avg(gP, n - 5, n)) + ' points at the end; ahead at the end in ' + gP.at(-1).positive + ' of 10 runs.');
  const change = d.bodyGen.map((b, i) => i > 0 && b !== d.bodyGen[i - 1] ? i : null).filter(i => i !== null);
  lines.push('When the body changed (generations ' + change.join(' and ') + '), the gap went from '
    + change.map(i => pct(gN[i - 1].mean) + ' to ' + pct(gN[i].mean)).join(' and from ') + ' points: what the base kept did not lose its use with the new body.');
  const u = k => d.universality[k];
  lines.push('Universality of the newborns went from ' + u('base')[0].mean.toFixed(2) + ' to ' + u('base').at(-1).mean.toFixed(2)
    + ' with the DNA base, and to ' + u('parent').at(-1).mean.toFixed(2) + ' from parent to child.');
  if (d.foundShare.firmware) {
    const f = (k, a, b) => pct(avg(d.foundShare[k], a, b));
    lines.unshift('<b>Against how fleets learn today:</b> in the last five generations the DNA base found ' + f('base', n - 5, n)
      + '% of the faults, firmware updates by engineers ' + f('firmware', n - 5, n) + '%, the unchanging factory program ' + f('factory', n - 5, n) + '%'
      + (d.foundShare.egregor ? ', <b>the egregor of Cloud DNA ' + f('egregor', n - 5, n) + '%</b>' : '') + '.');
  }
  const r = d.recovery;
  if (r.base.shocks) lines.push('After a big change of conditions, the found share came back in ' + r.base.meanGenerations
    + ' generations on average with the base, ' + r.parent.meanGenerations + ' from parent to child, ' + r.none.meanGenerations
    + ' with none (' + r.base.recovered + ', ' + r.parent.recovered + ' and ' + r.none.recovered + ' of ' + r.base.shocks + ' changes recovered within the run).');
  $('findings').innerHTML = lines.map(l => '<li>' + l + '</li>').join('');
}

function recoveryTable(d) {
  const rows = ARMS.map(a => {
    const r = d.recovery[a.key];
    return '<tr><th scope="row">' + a.name + '</th><td class="num">' + r.shocks + '</td><td class="num">' + r.recovered
      + '</td><td class="num">' + (r.meanGenerations === null ? '—' : r.meanGenerations) + '</td></tr>';
  }).join('');
  $('recovery').innerHTML = '<thead><tr><th>Inheritance</th><th class="num">Big changes</th><th class="num">Came back</th>'
    + '<th class="num">Generations to come back</th></tr></thead><tbody>' + rows + '</tbody>'
    + (d.recovery.base.shocks ? '' : '<caption class="muted" style="caption-side:bottom;text-align:left;padding-top:8px">No big change of conditions in this schedule.</caption>');
}

function pedigree(d) {
  const w = d.winner;
  if (!w.id) { $('pedigree').textContent = 'The base accepted no rule in this schedule.'; return; }
  const t = w.traits, p = w.pedigree;
  const weights = Object.entries(t.weights).map(([k, v]) => k + ' ' + Math.round(v * 100) + '%').join(', ');
  const last = p.tests.at(-1);
  $('pedigree').innerHTML = '<p><b>' + w.id + '</b>, from run ' + w.seed + '. Taken by <b>' + p.adopters + '</b> newborns.</p>'
    + '<p>It carries <b>' + t.sensors.join(', ') + '</b>; searches rooms in <b>' + t.order + '</b> order, '
    + t.minutesPerRoom + ' min a room, again after ' + t.revisitDays + ' days; keeps ' + Math.round(t.returnReserve * 100)
    + '% for the way home; battery ×' + t.batteryScale + '; attention: ' + weights + '.</p>'
    + '<p class="muted">Born ' + (p.origin.kind === 'inherited' ? 'by mutation from <code>' + p.origin.parent + '</code>' : 'from the factory default')
    + ', in life generation ' + p.origin.lifeGen + ', body ' + p.origin.bodyGen + ', drone <code>' + p.origin.drone + '</code>, building <code>'
    + p.origin.house + '</code>. Tested ' + p.tests.length + ' time(s); last: ' + (last ? last.why : '—') + '.</p>'
    + '<p class="muted">Nobody designed this rule. Like a move of AlphaGo, it won without a reason it could give — but unlike AlphaGo’s, its origin, its tests and who took it are all written down.</p>';
}

function draw() {
  ARMS = ALL_ARMS.filter(a => (results.arms || ['base', 'parent', 'none']).includes(a.key));
  const d = results.schedules[schedule];
  const pick = (metric, key) => d[metric][key].map(x => x.mean);
  const sd = (metric, key) => d[metric][key].map(x => x.sd);
  $('legend').innerHTML = ARMS.map(a => '<span><i style="background:' + color(a.key) + '"></i>' + a.name + (a.dash ? ' (dashed)' : '') + '</span>').join('');
  lineChart($('chart-found'), ARMS.map(a => ({ key: a.key, name: a.name, dash: a.dash, values: pick('foundShare', a.key), sd: ['base', 'parent', 'none', 'egregor'].includes(a.key) ? sd('foundShare', a.key) : null })),
    { min: 0, max: 1, format: v => Math.round(v * 100) + '%', bodyGen: d.bodyGen });
  const gaps = [{ key: 'none', name: 'Base − none', values: d.gap.baseVsNone.map(g => g.mean) },
    { key: 'parent', name: 'Base − parent', values: d.gap.baseVsParent.map(g => g.mean) },
    ...(d.gap.baseVsFirmware ? [{ key: 'firmware', name: 'Base − firmware', values: d.gap.baseVsFirmware.map(g => g.mean) }] : []),
    ...(d.foundShare.egregor ? [{ key: 'egregor', name: 'Egregor − firmware', values: d.foundShare.egregor.map((g, i) => g.mean - d.foundShare.firmware[i].mean) }] : [])];
  const lo = Math.min(0, ...gaps.flatMap(g => g.values)), hi = Math.max(...gaps.flatMap(g => g.values));
  lineChart($('chart-gap'), gaps, { min: Math.floor(lo * 20) / 20, max: Math.ceil(hi * 20) / 20, format: v => (v * 100).toFixed(0) + ' pt', bodyGen: d.bodyGen, zero: true });
  lineChart($('chart-universality'), ARMS.map(a => ({ key: a.key, name: a.name, dash: a.dash, values: pick('universality', a.key) })),
    { min: 0.4, max: 1, format: v => v.toFixed(2), bodyGen: d.bodyGen });
  findings(d);
  recoveryTable(d);
  pedigree(d);
}

for (const b of document.querySelectorAll('[data-schedule]')) {
  b.addEventListener('click', () => {
    schedule = b.dataset.schedule;
    document.querySelectorAll('[data-schedule]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  });
}

$('run-live').addEventListener('click', () => {
  $('run-live').disabled = true;
  $('live-status').textContent = 'Running…';
  setTimeout(() => {
    const seed = 1 + Math.floor(Math.random() * 100000);
    const r = runPaired({ schedule: { kind: schedule, seed }, seed, houses: 6, dronesPerHouse: 3, lifeGens: 12, bodyGenAt: [0, 4, 8], days: 40 });
    lineChart($('chart-live'), ARMS.map(a => ({ key: a.key, name: a.name, values: r.arms[a.key].map(g => g.foundShare) })),
      { min: 0, max: 1, format: v => Math.round(v * 100) + '%', bodyGen: r.arms.base.map(g => g.bodyGen) });
    $('live-status').textContent = 'Seed ' + seed + ', conditions: ' + schedule + '. One small run is noisy — that is why the charts above average ten larger ones.';
    $('run-live').disabled = false;
  }, 30);
});

fetch('./results.json').then(r => r.json()).then(data => { results = data; draw(); })
  .catch(error => { $('findings').innerHTML = '<li>Could not load the results: ' + error.message + '</li>'; });
