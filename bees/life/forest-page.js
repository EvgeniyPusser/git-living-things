// The page of the radioactive-forest experiment: reads forest-results.json (written by
// scripts/drone-generations.mjs forest) and draws it; runs one small experiment live.
import { runPaired } from './experiment.js';
import { lineChart, color } from './charts.js';

const $ = id => document.getElementById(id);
const ALL_ARMS = [
  { key: 'base', name: 'DNA base, no mating' },
  { key: 'parent', name: 'Parent to child' },
  { key: 'none', name: 'No inheritance' },
  { key: 'fromHouses', name: 'DNA base from the houses', color: 'base', dash: true },
  { key: 'firmware', name: 'Firmware updates (today)' },
  { key: 'factory', name: 'Factory program', dash: true },
  { key: 'egregor', name: 'Egregor (Cloud DNA)' }
];
const EXPERIMENTS = {
  scored: { file: './forest-results.json', note: 'Each drone was scored by us: the share of the activity it marked truly, minus a small price for every false mark and a penalty for dying.' },
  natural: { file: './forest-natural-results.json', note: 'No score of ours. A drone that flies over a real fragment and does not mark it dies. A false mark costs only an excavator trip. Offspring come only from the fragments the excavators actually removed by a drone’s marks. If a generation leaves no offspring at all, the line dies out and starts again from the factory drone.' }
};
let experiment = 'natural';
const store = {};
let ARMS = ALL_ARMS;
const pct = x => (x * 100).toFixed(1);
let results = null;
const missing = {};
let schedule = 'fast';

function todayLine(d, avg, n) {
  if (!d.removedShare.firmware) return [];
  const f = k => pct(avg(d.removedShare[k], n - 5, n));
  return ['<b>Against how fleets learn today:</b> in the last five generations the DNA base removed ' + f('base') + '% of the activity, firmware updates by engineers '
    + f('firmware') + '%, the unchanging factory program ' + f('factory') + '%'
    + (d.removedShare.egregor ? ', <b>the egregor of Cloud DNA ' + f('egregor') + '%</b>' : '') + '.'];
}

function naturalFindings(d) {
  const avg = (arr, a, b) => arr.slice(a, b).reduce((s, x) => s + x.mean, 0) / (b - a);
  const n = d.removedShare.base.length;
  const lines = [...todayLine(d, avg, n),
    'In the last five generations the excavators guided by the DNA base removed ' + pct(avg(d.removedShare.base, n - 5, n)) + '% of the activity, from parent to child '
      + pct(avg(d.removedShare.parent, n - 5, n)) + '%, with no inheritance ' + pct(avg(d.removedShare.none, n - 5, n)) + '% (in the first five: '
      + pct(avg(d.removedShare.base, 0, 5)) + ', ' + pct(avg(d.removedShare.parent, 0, 5)) + ' and ' + pct(avg(d.removedShare.none, 0, 5)) + '%).',
    'Almost every drone dies of a miss sooner or later (' + Math.round(avg(d.missDeaths.base, 0, n) * 100) + '% with the base). What selection rewards is living longer before the first miss: the base’s drones lived '
      + avg(d.lifeDays.base, 0, 5).toFixed(1) + ' days in the first five generations and ' + avg(d.lifeDays.base, n - 5, n).toFixed(1) + ' in the last five; with no inheritance '
      + avg(d.lifeDays.none, 0, 5).toFixed(1) + ' and ' + avg(d.lifeDays.none, n - 5, n).toFixed(1) + '.',
    'Lines that died out (a whole generation without offspring): ' + ARMS.map(a => a.name + ' ' + d.extinct[a.key].reduce((s, x) => s + x.mean, 0).toFixed(1)).join(', ') + ' per run, on average.',
    d.winner.traits ? 'The winning rule ' + (d.winner.traits.sensors.includes('gamma') ? '<b>kept the gamma detector</b>' : 'dropped the gamma detector') + ': it flies at '
      + d.winner.traits.altitude_m + ' m, ' + d.winner.traits.secondsPerCell + ' s a cell, marks at ' + d.winner.traits.threshold + ' standard deviations.' : 'The base kept no rule.',
    'False marks per drone at the end: ' + avg(d.falseMarks.parent, n - 5, n).toFixed(0) + ' from parent to child, ' + avg(d.falseMarks.base, n - 5, n).toFixed(0)
      + ' with the base. Nobody punished them; a drone that marks more misses less, and lives.'
  ];
  if (avg(d.removedShare.base, n - 5, n) < avg(d.removedShare.parent, n - 5, n)) {
    lines.unshift('<b>Natural selection closed the trap of the first experiment — the detector stayed — but the DNA base as it is now lost to parent-to-child inheritance: '
      + pct(avg(d.removedShare.base, n - 5, n)) + '% against ' + pct(avg(d.removedShare.parent, n - 5, n)) + '%.</b> '
      + 'The base is still a shelf: it keeps any rule whose drone once left offspring and never tests it again, so a lucky rule rules for good. '
      + 'Parent-to-child inheritance is tested by life every generation. What the base lacks are the tools of a collective mind: re-evaluation, '
      + 'search for similar situations, mixing of parts, memory of deaths, judgement by the whole outcome.');
  }
  $('findings').innerHTML = lines.map(l => '<li>' + l + '</li>').join('');
}

function findings(d) {
  if (experiment === 'natural') return naturalFindings(d);
  const avg = (arr, a, b) => arr.slice(a, b).reduce((s, x) => s + x.mean, 0) / (b - a);
  const n = d.removedShare.base.length;
  const gN = d.gap.baseVsNone, gP = d.gap.baseVsParent;
  const lines = [...todayLine(d, avg, n),
    'The excavators guided by the DNA base removed ' + pct(avg(d.removedShare.base, n - 5, n)) + '% of the activity in the last five generations, against '
      + pct(avg(d.removedShare.parent, n - 5, n)) + '% from parent to child and ' + pct(avg(d.removedShare.none, n - 5, n)) + '% with no inheritance.',
    'The base’s lead over no inheritance went from ' + pct(avg(gN, 0, 5)) + ' points in the first five generations to ' + pct(avg(gN, n - 5, n))
      + ' in the last five; ahead at the end in ' + gN.at(-1).positive + ' of ' + results.seeds + ' runs. Over parent to child: '
      + pct(avg(gP, 0, 5)) + ' then ' + pct(avg(gP, n - 5, n)) + ' points (' + gP.at(-1).positive + ' of ' + results.seeds + ').',
    'Arriving with what was learned in the houses: in the first five generations the base from the houses removed '
      + pct(avg(d.removedShare.fromHouses, 0, 5)) + '% against ' + pct(avg(d.removedShare.base, 0, 5)) + '% for a base starting empty; in the last five, '
      + pct(avg(d.removedShare.fromHouses, n - 5, n)) + '% against ' + pct(avg(d.removedShare.base, n - 5, n)) + '%.',
    'False marks per drone fell from ' + d.falseMarks.base[0].mean.toFixed(0) + ' to ' + d.falseMarks.base.at(-1).mean.toFixed(0)
      + ' with the base; with no inheritance they stayed near ' + avg(d.falseMarks.none, n - 5, n).toFixed(0) + '.',
    'A drone took about ' + avg(d.dose_uGy.base, 0, n).toFixed(0) + ' microgray in its life; deaths by radiation: '
      + (avg(d.radiationDeaths.base, 0, n) * 100).toFixed(1) + '%. Crashes and worn parts, not radiation, end their lives here.',
    'Universality of the newborns went from ' + d.universality.base[0].mean.toFixed(2) + ' to ' + d.universality.base.at(-1).mean.toFixed(2)
      + ' with the base and to ' + d.universality.parent.at(-1).mean.toFixed(2) + ' from parent to child.'
  ];
  const baseEnd = avg(d.removedShare.base, n - 5, n), noneEnd = avg(d.removedShare.none, n - 5, n);
  if (baseEnd < noneEnd) {
    const dropped = d.winner.traits && !d.winner.traits.sensors.includes('gamma');
    lines.unshift('<b>Here the DNA base did worse than no inheritance: ' + pct(baseEnd) + '% removed against ' + pct(noneEnd) + '%.</b> '
      + 'Each drone was selected on its own score, which charged for every false mark. '
      + (dropped ? 'The rules that won found the cheapest way to stop false marks — they dropped the gamma detector and kept only the camera. '
        : '')
      + 'The species did exactly what it was rewarded for, not what the forest needed. What a living thing is rewarded for decides what it becomes.');
  }
  const r = d.recovery;
  if (r.base.shocks) lines.push('After a big change of the forest, the removed share came back in ' + r.base.meanGenerations
    + ' generations with the base, ' + r.parent.meanGenerations + ' from parent to child and ' + r.none.meanGenerations + ' with none.');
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
    + (d.recovery.base.shocks ? '' : '<caption class="muted" style="caption-side:bottom;text-align:left;padding-top:8px">No big change of the forest in this schedule.</caption>');
}

function pedigree(d) {
  const w = d.winner;
  if (!w.id) { $('pedigree').textContent = 'The base accepted no rule in this schedule.'; return; }
  const t = w.traits, p = w.pedigree, last = p.tests.at(-1);
  $('pedigree').innerHTML = '<p><b>' + w.id + '</b>, from run ' + w.seed + '. Taken by <b>' + p.adopters + '</b> newborns.</p>'
    + '<p>It carries <b>' + t.sensors.join(' and ') + '</b>; flies at <b>' + t.altitude_m + ' m</b>, ' + t.secondsPerCell
    + ' s over each 5-metre cell, in <b>' + t.order + '</b> order; marks a fragment at ' + t.threshold + ' standard deviations above the background; turns away from a hot spot '
    + Math.round(t.avoidHot * 100) + '% of the time; keeps ' + Math.round(t.returnReserve * 100) + '% for the way home.</p>'
    + '<p class="muted">Born ' + (p.origin.kind === 'inherited' ? 'by mutation from <code>' + p.origin.parent + '</code>' : p.origin.kind)
    + (p.origin.lifeGen !== null ? ', in life generation ' + p.origin.lifeGen + ', body ' + p.origin.bodyGen + ', drone <code>' + p.origin.drone + '</code>' : '')
    + '. Tested ' + p.tests.length + ' time(s); last: ' + (last ? last.why : '—') + '.</p>';
}

function draw() {
  results = store[experiment];
  $('experiment-note').textContent = EXPERIMENTS[experiment].note;
  if (!results) { $('findings').innerHTML = '<li>' + (missing[experiment] || 'Loading…') + '</li>'; return; }
  ARMS = ALL_ARMS.filter(a => results.arms.includes(a.key));
  const d = results.schedules[schedule];
  const s = (metric, a, sd) => ({ key: a.key, name: a.name, color: a.color, dash: a.dash, values: d[metric][a.key].map(x => x.mean),
    sd: sd && !a.dash && ['base', 'parent', 'none', 'egregor'].includes(a.key) ? d[metric][a.key].map(x => x.sd) : null });
  $('legend').innerHTML = ARMS.map(a => '<span><i style="background:' + color(a.color || a.key) + (a.dash ? ';opacity:.6' : '') + '"></i>' + a.name + (a.dash ? ' (dashed)' : '') + '</span>').join('');
  lineChart($('chart-removed'), ARMS.map(a => s('removedShare', a, true)), { min: 0, max: 1, format: v => Math.round(v * 100) + '%', bodyGen: d.bodyGen });
  const doses = ARMS.flatMap(a => d.dose_uGy[a.key].map(x => x.mean));
  lineChart($('chart-dose'), ARMS.map(a => s('dose_uGy', a)), { min: 0, max: Math.ceil(Math.max(...doses) / 10) * 10, format: v => v.toFixed(0) + ' µGy', bodyGen: d.bodyGen });
  lineChart($('chart-universality'), ARMS.map(a => s('universality', a)), { min: 0.3, max: 1, format: v => v.toFixed(2), bodyGen: d.bodyGen });
  findings(d);
  recoveryTable(d);
  pedigree(d);
}

for (const b of document.querySelectorAll('[data-experiment]')) {
  b.addEventListener('click', () => {
    experiment = b.dataset.experiment;
    document.querySelectorAll('[data-experiment]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  });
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
    const r = runPaired({ world: 'forest', arms: ['base', 'parent', 'none'], schedule: { kind: schedule, seed }, seed,
      houses: 4, dronesPerHouse: 3, lifeGens: 8, bodyGenAt: [0, 3, 6], days: 15 });
    lineChart($('chart-live'), ARMS.slice(0, 3).map(a => ({ key: a.key, name: a.name, values: r.arms[a.key].map(g => g.removedShare) })),
      { min: 0, max: 1, format: v => Math.round(v * 100) + '%', bodyGen: r.arms.base.map(g => g.bodyGen) });
    $('live-status').textContent = 'Seed ' + seed + ', conditions: ' + schedule + '. One small run is noisy — the charts above average larger ones.';
    $('run-live').disabled = false;
  }, 30);
});

for (const [key, e] of Object.entries(EXPERIMENTS)) {
  fetch(e.file).then(r => r.json()).then(data => { store[key] = data; if (key === experiment) draw(); })
    .catch(error => { missing[key] = 'Could not load the results: ' + error.message; if (key === experiment) draw(); });
}
