// Three kinds of inheritance, on identical worlds:
//   base   — ours: a DNA base; any newborn may take what helped any drone, of any generation, without mating.
//            A rule enters the base only after it beat the factory default in the same houses (the control drones
//            fly there too), by a margin, and without crashing more — the test of the living-car experiment.
//   parent — biology's way: one parent of the last generation, chosen in proportion to how well it did.
//   none   — the factory default every time; nothing is kept.
// In all three every newborn then varies by the same mutation at the same rate. Only memory differs.
// Every variant has a pedigree: where it came from, what it was tested against, whether it was kept and why,
// who took it, where it helped and where it harmed.
// The world (worlds.js) supplies the default traits, the mutation, the score of a life and how near two conditions are.
//   fromHouses — the base, started with rules accepted in the houses and carried into the forest.
//   firmware   — how fleets learn today: one current setting for all, with the same variation as everyone; after each
//                generation the engineers take the setting with the best result on the fleet's real goal and send it to all.
//   factory    — the factory program, the same every generation, no variation at all.
import { WORLDS, houseScore } from './worlds.js';
import { createEgregor } from '../../cloud-dna/egregor.js';

export const score = houseScore;

const MARGIN = 0.5;          // must beat the control by this much on average [INVENTED, as in living-car]
const CRASH_MARGIN = 0.15;   // and crash no more than this share above the control [INVENTED]

export function createInheritance(kind, rng, { mutationRate = 0.15, world = WORLDS.house, seed = [] } = {}) {
  if (kind === 'egregor') return createEgregor({ world, rng, mutationRate });   // Cloud DNA, step 1
  const { defaultTraits, mutate, near } = world;
  const score = world.score;
  const isBase = kind === 'base' || kind === 'fromHouses';
  let firmware = null;              // for firmware: the id of the setting sent to all
  const rate = kind === 'factory' ? 0 : mutationRate;
  const variants = new Map();       // id -> { traits, origin, tests, adopters, helped, harmed, lives: [...] }
  let next = 1;
  let generation = [];              // lives recorded in this generation: { id, score, crashed, house, conditions, bodyGen }
  let controls = [];                // control lives in this generation: { score, crashed, house }
  let lastGeneration = [];          // for parent
  const accepted = [];              // for base: ids in the order they were accepted

  const add = (traits, origin) => {
    const id = kind + '-' + (next++);
    variants.set(id, { traits, origin, tests: [], adopters: 0, helped: 0, harmed: 0, lives: [] });
    return id;
  };
  const meanScore = (v, conditions) => {
    const close = v.lives.filter(l => near(l.conditions, conditions) < 0.35);
    const pool = close.length ? close : v.lives;
    return pool.reduce((s, l) => s + l.score, 0) / Math.max(1, pool.length);
  };

  function choose(bodyGen, conditions) {
    if (kind === 'parent' && lastGeneration.length) {
      const lowest = Math.min(...lastGeneration.map(l => l.score));
      const weights = lastGeneration.map(l => world.parentWeight ? world.parentWeight(l.score) : l.score - lowest + 1);
      if (!weights.some(w => w > 0)) return null;          // nobody left offspring: the line dies out
      let r = rng() * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < weights.length; i += 1) { r -= weights[i]; if (r <= 0) return lastGeneration[i].id; }
      return lastGeneration.at(-1).id;
    }
    if (kind === 'firmware') return firmware;
    if (isBase && accepted.length) {
      // Any drone, any generation: prefer rules proven on this body; else take the best from any body.
      const sameBody = accepted.filter(id => variants.get(id).origin.bodyGen === bodyGen);
      const pool = sameBody.length ? sameBody : accepted;
      return pool.reduce((best, id) => meanScore(variants.get(id), conditions) > meanScore(variants.get(best), conditions) ? id : best, pool[0]);
    }
    return null;
  }

  // Rules carried in from another world start in the base as accepted, with their own pedigree.
  for (const traits of seed) {
    const id = add(traits, { kind: 'from the houses', parent: null, bodyGen: 1, drone: 'house base', house: null, lifeGen: null, conditions: null });
    variants.get(id).tests.push({ lifeGen: null, against: 'the factory control in the houses', result: null, accepted: true,
      why: 'accepted in the houses and carried into this world' });
    accepted.push(id);
  }

  return {
    newborn(bodyGen, conditions) {
      const parentId = choose(bodyGen, conditions);
      const from = parentId ? variants.get(parentId).traits : defaultTraits();
      if (parentId) variants.get(parentId).adopters += 1;
      const traits = mutate(from, rng, rate);
      const id = add(traits, { kind: parentId ? 'inherited' : 'factory', parent: parentId, bodyGen,
        drone: null, house: null, lifeGen: null, conditions });
      return { traits, variantId: id };
    },
    record(variantId, outcome, { drone, house, lifeGen, bodyGen, conditions }) {
      const v = variants.get(variantId);
      if (v.origin.drone === null) Object.assign(v.origin, { drone, house, lifeGen, bodyGen });
      const s = score(outcome);
      const crashed = outcome.death === 'crash' || outcome.death === 'propeller';
      v.lives.push({ score: s, crashed, house, conditions, lifeGen });
      generation.push({ id: variantId, score: s, crashed, house, conditions, bodyGen, outcome });
    },
    recordControl(outcome, { house }) {
      controls.push({ score: score(outcome), crashed: outcome.death === 'crash' || outcome.death === 'propeller', house });
    },
    endGeneration(lifeGen) {
      if (isBase) {
        const ids = [...new Set(generation.map(l => l.id))];
        for (const id of ids) {
          const mine = generation.filter(l => l.id === id);
          const houses = new Set(mine.map(l => l.house));
          const ctl = controls.filter(c => houses.has(c.house));
          const v = variants.get(id);
          const mean = mine.reduce((s, l) => s + l.score, 0) / mine.length;
          let accept = false, why;
          if (world.acceptRule) ({ accept, why } = world.acceptRule(mine));
          else if (!ctl.length) why = 'no control drone flew in the same houses';
          else {
            const ctlMean = ctl.reduce((s, c) => s + c.score, 0) / ctl.length;
            const crash = mine.filter(l => l.crashed).length / mine.length;
            const ctlCrash = ctl.filter(c => c.crashed).length / ctl.length;
            if (mean < ctlMean + MARGIN) why = 'did not beat the factory control (' + mean.toFixed(1) + ' against ' + ctlMean.toFixed(1) + ')';
            else if (crash > ctlCrash + CRASH_MARGIN) why = 'beat the control but crashed more';
            else { accept = true; why = 'beat the factory control (' + mean.toFixed(1) + ' against ' + ctlMean.toFixed(1) + ') without crashing more'; }
            if (v.origin.parent) {
              const parentMean = meanScore(variants.get(v.origin.parent), mine[0].conditions);
              if (mean > parentMean) variants.get(v.origin.parent).helped += 1; else variants.get(v.origin.parent).harmed += 1;
            }
          }
          v.tests.push({ lifeGen, against: 'factory control in the same houses', result: +mean.toFixed(2), accepted: accept, why });
          if (accept && !accepted.includes(id)) accepted.push(id);
        }
      }
      if (kind === 'firmware' && generation.length) {
        const goal = world.fleetGoal || world.score;
        const byId = new Map();
        for (const l of generation) { if (!byId.has(l.id)) byId.set(l.id, []); byId.get(l.id).push(goal(l.outcome)); }
        let best = null, bestValue = -Infinity;
        for (const [id, xs] of byId) { const m = xs.reduce((a, b) => a + b, 0) / xs.length; if (m > bestValue) { bestValue = m; best = id; } }
        firmware = best;
        variants.get(best).tests.push({ lifeGen, against: 'the rest of the fleet, by the engineers', result: +bestValue.toFixed(3), accepted: true,
          why: 'best result on the fleet\u2019s goal in this generation: sent to all' });
      }
      lastGeneration = generation;
      generation = [];
      controls = [];
    },
    pedigree(variantId) {
      const v = variants.get(variantId);
      return v && { origin: { ...v.origin }, tests: v.tests.map(t => ({ ...t })), adopters: v.adopters, helped: v.helped, harmed: v.harmed };
    },
    best(conditions) {
      const pool = isBase ? accepted : kind === 'firmware' && firmware ? [firmware] : [...variants.keys()];
      if (!pool.length) return null;
      return pool.reduce((b, id) => meanScore(variants.get(id), conditions) > meanScore(variants.get(b), conditions) ? id : b, pool[0]);
    },
    traitsOf(variantId) { return variants.get(variantId)?.traits; },
    get acceptedCount() { return accepted.length; }
  };
}
