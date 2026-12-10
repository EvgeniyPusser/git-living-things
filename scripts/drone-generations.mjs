// The grid of the drone-bee experiment: every schedule of changing conditions, many seeds, kinds of inheritance on
// identical worlds. Writes bees/life/results.json (houses) or bees/life/forest-results.json (forest).
// Usage: node scripts/drone-generations.mjs [house|forest|forestNatural] [seeds=10]
import { readFileSync, writeFileSync } from 'node:fs';
import { runPaired } from '../bees/life/experiment.js';
import { WORLDS, translateHouseRule } from '../bees/life/worlds.js';

const worldName = ['forest', 'forestNatural'].includes(process.argv[2]) ? process.argv[2] : 'house';
const seeds = Number(process.argv[3] || 10);
const world = WORLDS[worldName];
const SCHEDULES = ['stable', 'drift', 'fast', 'shocks'];
const ARMS = world.arms;
const METRICS = worldName === 'house'
  ? ['foundShare', 'score', 'universality', 'crashes', 'lifeDays', 'energyPerFound_J']
  : ['removedShare', 'foundShare', 'score', 'universality', 'falseMarks', 'wastedTrips', 'dose_uGy', 'radiationDeaths', 'crashes', 'lifeDays',
    ...(worldName === 'forestNatural' ? ['missDeaths', 'extinct'] : [])];
const SIZES = worldName === 'house' ? {} : { houses: 10, dronesPerHouse: 4, days: 30 };
const started = Date.now();

// The forest's fromHouses arm starts with the rules the houses' base accepted and kept as winners.
const seedRules = worldName === 'forest' && ARMS.includes('fromHouses')
  ? Object.values(JSON.parse(readFileSync('bees/life/results.json', 'utf8')).schedules)
    .map(s => s.winner.traits).filter(Boolean).map(translateHouseRule)
  : [];

const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = xs => { const m = mean(xs); return Math.sqrt(mean(xs.map(x => (x - m) ** 2))); };
const r4 = x => +x.toFixed(4);

const out = { made: new Date().toISOString(), world: worldName, seeds, arms: ARMS, headline: world.headline,
  seedRules: seedRules.length, schedules: {} };
for (const kind of SCHEDULES) {
  const runs = [];
  for (let s = 1; s <= seeds; s += 1) runs.push(runPaired({ world: worldName, schedule: { kind, seed: s }, seed: s, seedRules, ...SIZES }));
  const gens = runs[0].arms.base.length;
  const series = metric => Object.fromEntries(ARMS.map(arm => [arm, Array.from({ length: gens }, (_, g) => {
    const xs = runs.map(r => r.arms[arm][g][metric]);
    return { mean: r4(mean(xs)), sd: r4(sd(xs)) };
  })]));
  const gap = Object.fromEntries(Object.keys(runs[0].gap).map(which => [which, Array.from({ length: gens }, (_, g) => {
    const xs = runs.map(r => r.gap[which][g]);
    return { mean: r4(mean(xs)), sd: r4(sd(xs)), positive: xs.filter(x => x > 0).length };
  })]));
  const recovery = Object.fromEntries(ARMS.map(arm => {
    const all = runs.flatMap(r => r.recovery[arm]);
    const back = all.filter(x => x.generations !== null).map(x => x.generations);
    return [arm, { shocks: all.length, recovered: back.length, meanGenerations: back.length ? r4(mean(back)) : null }];
  }));
  const bestRun = runs.reduce((b, r) => r.arms.base.at(-1).score > b.arms.base.at(-1).score ? r : b, runs[0]);
  out.schedules[kind] = {
    sizes: runs[0].sizes, bodyGen: runs[0].arms.base.map(g => g.bodyGen),
    ...Object.fromEntries(METRICS.map(m => [m, series(m)])),
    gap, recovery,
    winner: { seed: bestRun.seed, id: bestRun.winner, traits: bestRun.winnerTraits, pedigree: bestRun.pedigree }
  };
  console.log(kind, 'done', Math.round((Date.now() - started) / 1000) + ' s');
}
out.seconds = Math.round((Date.now() - started) / 1000);
const file = { house: 'bees/life/results.json', forest: 'bees/life/forest-results.json',
  forestNatural: 'bees/life/forest-natural-results.json' }[worldName];
writeFileSync(file, JSON.stringify(out));
console.log('written', file, 'in', out.seconds, 's');
