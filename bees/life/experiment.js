// The experiment: kinds of inheritance lived out on identical worlds — houses or a forest (worlds.js).
// Every life generation the same sites are built for every arm, under the same conditions, and the same
// factory-default control drones fly in them; each arm's drones are born from its own inheritance. Bodies change
// at the given life generations. Specs 2026-12-10-drone-bee-generations-design and -forest-design.
import { random } from '../random.js';
import { WORLDS } from './worlds.js';
import { createInheritance } from './inherit.js';

const bodyGenOf = (g, bodyGenAt) => 1 + bodyGenAt.filter(at => at > 0 && g >= at).length;

export function runPaired({ world: worldName = 'house', arms: armNames, seedRules = [], schedule, seed, houses = 20,
  dronesPerHouse = 5, lifeGens = 30, bodyGenAt = [0, 10, 20], days = 60, mutationRate = 0.15 }) {
  const world = WORLDS[worldName];
  const ARMS = armNames || world.arms;
  const inherit = Object.fromEntries(ARMS.map(kind => [kind, createInheritance(kind, random(seed * 31 + 7),
    { mutationRate, world, seed: kind === 'fromHouses' ? seedRules : [] })]));
  const arms = Object.fromEntries(ARMS.map(kind => [kind, []]));
  const worldHash = Object.fromEntries(ARMS.map(kind => [kind, '']));
  const conditionsLog = [];

  for (let g = 0; g < lifeGens; g += 1) {
    const conditions = world.conditionsAt(schedule, g);
    const bodyGen = bodyGenOf(g, bodyGenAt);
    conditionsLog.push(conditions);
    const sites = Array.from({ length: houses }, (_, h) => world.makeSite(random(seed * 1000003 + g * 1009 + h), conditions, days));
    const hash = sites.map(w => (w.rooms ? w.rooms.length : w.cells.w) + ':' + (w.faults || w.fragments).length).join(',');
    // The control drones: factory default, no mutation — the same in every arm.
    const control = sites.map((site, h) => world.live(world.defaultTraits(), bodyGen, site, random(seed * 7 + g * 101 + h * 13 + 99999), { days }));

    for (const kind of ARMS) {
      worldHash[kind] += hash + '|';
      const inh = inherit[kind];
      const lives = [];
      sites.forEach((site, h) => {
        inh.recordControl(control[h], { house: g + ':' + h });
        for (let d = 0; d < dronesPerHouse; d += 1) {
          const born = inh.newborn(bodyGen, conditions);
          const life = world.live(born.traits, bodyGen, site, random(seed * 7 + g * 101 + h * 13 + d * 3), { days });
          lives.push({ life, traits: born.traits, site, born, ctx: { drone: kind + ':' + g + ':' + h + ':' + d, house: g + ':' + h, lifeGen: g, bodyGen, conditions } });
        }
      });
      // A world whose worth is only known after the whole generation (offspring from what the excavators removed)
      // credits each life first; then every life is recorded, in the order it was lived.
      if (world.credit) world.credit(lives);
      for (const l of lives) inh.record(l.born.variantId, l.life, l.ctx);
      inh.endGeneration(g);
      arms[kind].push({ lifeGen: g, bodyGen, ...world.summarize(lives) });
    }
  }

  const head = world.headline;
  const gap = Object.fromEntries(ARMS.filter(k => k !== 'base').map(other => [
    'baseVs' + other[0].toUpperCase() + other.slice(1),
    arms.base.map((g, i) => +(g[head] - arms[other][i][head]).toFixed(4))]));
  const winner = inherit.base.best(conditionsLog.at(-1));
  return {
    world: worldName, schedule, seed, sizes: { houses, dronesPerHouse, lifeGens, bodyGenAt, days, mutationRate },
    arms, gap,
    recovery: Object.fromEntries(ARMS.map(kind => [kind, recovery(arms[kind], conditionsLog, world, head)])),
    worldHash, winner, pedigree: winner ? inherit.base.pedigree(winner) : null,
    winnerTraits: winner ? inherit.base.traitsOf(winner) : null
  };
}

// After each big change of conditions, how many life generations until the headline measure is back to its mean over
// the three generations before the change; null if it never comes back within the run.
function recovery(series, conditionsLog, world, head) {
  const out = [];
  for (let g = 3; g < series.length; g += 1) {
    if (!world.bigChange(conditionsLog[g - 1], conditionsLog[g])) continue;
    const before = (series[g - 1][head] + series[g - 2][head] + series[g - 3][head]) / 3;
    let k = g;
    while (k < series.length && series[k][head] < before) k += 1;
    out.push({ at: g, generations: k < series.length ? k - g : null });
  }
  return out;
}
