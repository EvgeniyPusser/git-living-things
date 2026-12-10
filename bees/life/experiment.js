// The experiment: three kinds of inheritance — base, parent, none — lived out on identical worlds.
// Every life generation the same houses are built for all three arms, under the same conditions, and the same
// factory-default control drones fly in them; each arm's drones are born from its own inheritance. Bodies change
// at the given life generations (three body generations). Spec 2026-12-10-drone-bee-generations-design.
import { random } from '../random.js';
import { conditionsAt, makeHouse } from './world.js';
import { defaultTraits, universality } from './traits.js';
import { live } from './live.js';
import { createInheritance, score } from './inherit.js';

const ARMS = ['base', 'parent', 'none'];

const bodyGenOf = (g, bodyGenAt) => 1 + bodyGenAt.filter(at => at > 0 && g >= at).length;

export function runPaired({ schedule, seed, houses = 20, dronesPerHouse = 5, lifeGens = 30, bodyGenAt = [0, 10, 20],
  days = 60, mutationRate = 0.15 }) {
  const inherit = Object.fromEntries(ARMS.map(kind => [kind, createInheritance(kind, random(seed * 31 + 7), { mutationRate })]));
  const arms = Object.fromEntries(ARMS.map(kind => [kind, []]));
  const worldHash = Object.fromEntries(ARMS.map(kind => [kind, '']));
  const conditionsLog = [];

  for (let g = 0; g < lifeGens; g += 1) {
    const conditions = conditionsAt(schedule, g);
    const bodyGen = bodyGenOf(g, bodyGenAt);
    conditionsLog.push(conditions);
    const world = Array.from({ length: houses }, (_, h) => makeHouse(random(seed * 1000003 + g * 1009 + h), conditions, days));
    const hash = world.map(w => w.rooms.length + ':' + w.faults.length).join(',');
    // The control drones: factory default, no mutation — the same in every arm.
    const control = world.map((house, h) => live(defaultTraits(), bodyGen, house, random(seed * 7 + g * 101 + h * 13 + 99999), { days }));

    for (const kind of ARMS) {
      worldHash[kind] += hash + '|';
      const inh = inherit[kind];
      const lives = [];
      world.forEach((house, h) => {
        inh.recordControl(control[h], { house: g + ':' + h });
        for (let d = 0; d < dronesPerHouse; d += 1) {
          const born = inh.newborn(bodyGen, conditions);
          const life = live(born.traits, bodyGen, house, random(seed * 7 + g * 101 + h * 13 + d * 3), { days });
          inh.record(born.variantId, life, { drone: kind + ':' + g + ':' + h + ':' + d, house: g + ':' + h, lifeGen: g, bodyGen, conditions });
          lives.push({ life, traits: born.traits });
        }
      });
      inh.endGeneration(g);
      const n = lives.length;
      const sum = f => lives.reduce((s, l) => s + f(l), 0);
      const found = sum(l => l.life.found), missed = sum(l => l.life.missed);
      arms[kind].push({
        lifeGen: g, bodyGen,
        foundShare: +(found / Math.max(1, found + missed)).toFixed(4),
        score: +(sum(l => score(l.life)) / n).toFixed(3),
        falseAlarms: +(sum(l => l.life.falseAlarms) / n).toFixed(3),
        energyPerFound_J: Math.round(sum(l => l.life.energy_J) / Math.max(1, found)),
        crashes: +(sum(l => (l.life.death === 'crash' || l.life.death === 'propeller') ? 1 : 0) / n).toFixed(3),
        lifeDays: +(sum(l => l.life.days) / n).toFixed(2),
        universality: +(sum(l => universality(l.traits)) / n).toFixed(4)
      });
    }
  }

  const gapOf = other => arms.base.map((g, i) => +(g.foundShare - arms[other][i].foundShare).toFixed(4));
  const winner = inherit.base.best(conditionsLog.at(-1));
  return {
    schedule, seed, sizes: { houses, dronesPerHouse, lifeGens, bodyGenAt, days, mutationRate },
    arms, gap: { baseVsNone: gapOf('none'), baseVsParent: gapOf('parent') },
    recovery: Object.fromEntries(ARMS.map(kind => [kind, recovery(arms[kind], conditionsLog)])),
    worldHash, winner, pedigree: winner ? inherit.base.pedigree(winner) : null,
    winnerTraits: winner ? inherit.base.traitsOf(winner) : null
  };
}

// After each big change of conditions, how many life generations until the found share is back to its mean over
// the three generations before the change; null if it never comes back within the run.
function recovery(series, conditionsLog) {
  const out = [];
  for (let g = 3; g < series.length; g += 1) {
    const a = conditionsLog[g - 1], b = conditionsLog[g];
    if (Math.abs(a.humidity - b.humidity) + Math.abs(a.temperature - b.temperature) / 25 < 0.3) continue;
    const before = (series[g - 1].foundShare + series[g - 2].foundShare + series[g - 3].foundShare) / 3;
    let k = g;
    while (k < series.length && series[k].foundShare < before) k += 1;
    out.push({ at: g, generations: k < series.length ? k - g : null });
  }
  return out;
}
