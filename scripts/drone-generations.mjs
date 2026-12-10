// The grid of the drone-bee experiment: every schedule of changing conditions, many seeds, three kinds of
// inheritance on identical worlds. Writes bees/life/results.json for the page.
// Usage: node scripts/drone-generations.mjs [seeds=10]
import { writeFileSync } from 'node:fs';
import { runPaired } from '../bees/life/experiment.js';

const SCHEDULES = ['stable', 'drift', 'fast', 'shocks'];
const ARMS = ['base', 'parent', 'none'];
const seeds = Number(process.argv[2] || 10);
const started = Date.now();

const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = xs => { const m = mean(xs); return Math.sqrt(mean(xs.map(x => (x - m) ** 2))); };
const r4 = x => +x.toFixed(4);

const out = { made: new Date().toISOString(), seeds, schedules: {} };
for (const kind of SCHEDULES) {
  const runs = [];
  for (let s = 1; s <= seeds; s += 1) runs.push(runPaired({ schedule: { kind, seed: s }, seed: s }));
  const gens = runs[0].arms.base.length;
  const series = metric => Object.fromEntries(ARMS.map(arm => [arm, Array.from({ length: gens }, (_, g) => {
    const xs = runs.map(r => r.arms[arm][g][metric]);
    return { mean: r4(mean(xs)), sd: r4(sd(xs)) };
  })]));
  const gap = which => Array.from({ length: gens }, (_, g) => {
    const xs = runs.map(r => r.gap[which][g]);
    return { mean: r4(mean(xs)), sd: r4(sd(xs)), positive: xs.filter(x => x > 0).length };
  });
  const recoveries = Object.fromEntries(ARMS.map(arm => {
    const all = runs.flatMap(r => r.recovery[arm]);
    const back = all.filter(x => x.generations !== null).map(x => x.generations);
    return [arm, { shocks: all.length, recovered: back.length, meanGenerations: back.length ? r4(mean(back)) : null }];
  }));
  // the base's winner in the run where the base did best at the end
  const bestRun = runs.reduce((b, r) => r.arms.base.at(-1).score > b.arms.base.at(-1).score ? r : b, runs[0]);
  out.schedules[kind] = {
    sizes: runs[0].sizes,
    bodyGen: runs[0].arms.base.map(g => g.bodyGen),
    foundShare: series('foundShare'), score: series('score'), universality: series('universality'),
    crashes: series('crashes'), lifeDays: series('lifeDays'), energyPerFound_J: series('energyPerFound_J'),
    gap: { baseVsNone: gap('baseVsNone'), baseVsParent: gap('baseVsParent') },
    recovery: recoveries,
    winner: { seed: bestRun.seed, id: bestRun.winner, traits: bestRun.winnerTraits, pedigree: bestRun.pedigree }
  };
  console.log(kind, 'done', Math.round((Date.now() - started) / 1000) + ' s');
}
out.seconds = Math.round((Date.now() - started) / 1000);
writeFileSync('bees/life/results.json', JSON.stringify(out));
console.log('written bees/life/results.json in', out.seconds, 's');
