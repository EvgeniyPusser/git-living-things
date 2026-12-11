// The egregor of Cloud DNA, step 1 — the collective memory and mind of a species, for any genes of any species.
// Spec docs/superpowers/specs/2026-12-11-cloud-dna-egregor-design.md.
//
// It knows nothing about houses, forests or drones. A world gives it: the default genes (world.defaultTraits),
// how genes vary (world.mutate), the real goal of the fleet (world.fleetGoal, else world.score) and how near two
// conditions are (world.near). From that it does seven things:
//   1. memory of everything, forever — every life, survivors and the dead, gene by gene (accumulation, as Cloud_DNA v0.5);
//   2. re-evaluation — every generation every gene is judged again on all who carried it; newer lives weigh more;
//   3. similarity — lives in conditions and bodies like today's weigh more;
//   4. mixing — a newborn is assembled gene by gene from different drones and years; good combinations are also
//      remembered whole and sometimes given whole, because genes act together;
//   5. diversity — each gene's value is drawn by confidence, not always the best (Thompson-style sampling);
//   6. memory of deaths — values that died in conditions like these are marked down;
//   7. more variation in trouble — when a generation falls well below what was expected here, it varies more.
// Interface: the same as bees/life/inherit.js (newborn, record, recordControl, endGeneration, pedigree, best, traitsOf).

const DECAY = 0.85;           // weight of a life one generation older [INVENTED, fixed before any run]
const ELITE_SHARE = 0.2;      // share of newborns given a remembered combination whole [INVENTED]
const ELITES = 5;
const DEATH_WEIGHT = 1;       // how much a death rate counts against a value, in units of the outcome's spread
const TROUBLE = 0.25;         // a generation this far below expectation is trouble
const DEATHS = new Set(['crash', 'propeller', 'radiation', 'missed a fragment']);

function gauss(rng) {
  const u = Math.max(1e-12, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const token = v => typeof v === 'number' ? String(+v.toFixed(3)) : JSON.stringify(v);
const untoken = (t, numeric) => numeric ? Number(t) : JSON.parse(t);

export function createEgregor({ world, rng, mutationRate = 0.15 }) {
  const goal = world.fleetGoal || world.score;
  const defaults = world.defaultTraits();
  const GENES = Object.keys(defaults);
  const numeric = Object.fromEntries(GENES.map(k => [k, typeof defaults[k] === 'number']));
  const memory = [];          // { traits, value, died, conditions, bodyGen, lifeGen, drone, house, id }
  const variants = new Map(); // id -> { traits, origin, tests, adopters }
  const fleet = [];           // per generation: { lifeGen, conditions, mean }
  let generation = [];
  let now = 0;
  let stress = 1;
  let next = 1;
  let cache = null;

  const spread = () => {
    if (memory.length < 2) return 1;
    const m = memory.reduce((s, r) => s + r.value, 0) / memory.length;
    return Math.max(1e-6, Math.sqrt(memory.reduce((s, r) => s + (r.value - m) ** 2, 0) / memory.length));
  };
  const weight = (r, conditions, bodyGen) => Math.pow(DECAY, Math.max(0, now - r.lifeGen))
    * Math.exp(-world.near(r.conditions, conditions) / 0.3) * (r.bodyGen === bodyGen ? 1 : 0.5);

  // What every remembered value of every gene is worth here and now — computed once per generation.
  function estimates(conditions, bodyGen) {
    const key = now + '|' + bodyGen + '|' + JSON.stringify(conditions);
    if (cache && cache.key === key) return cache.table;
    const s = spread();
    const known = memory.filter(r => !r.pending);           // control lives join once their generation is over
    const w = known.map(r => weight(r, conditions, bodyGen));
    const table = {};
    for (const gene of GENES) {
      // candidates: for a number, ten quantiles of recent values; otherwise the last twenty different values
      const recent = memory.slice(-300).filter(r => r.drone !== 'control');
      let values;
      if (numeric[gene]) {
        const xs = recent.map(r => r.traits[gene]).sort((a, b) => a - b);
        const qs = xs.length ? Array.from({ length: 10 }, (_, q) => xs[Math.min(xs.length - 1, Math.floor((q + 0.5) * xs.length / 10))]) : [];
        values = [...new Set([token(defaults[gene]), ...qs.map(token)])];
      } else {
        const seen = [];
        for (let i = recent.length - 1; i >= 0 && seen.length < 20; i -= 1) {
          const t = token(recent[i].traits[gene]);
          if (!seen.includes(t)) seen.push(t);
        }
        values = [...new Set([token(defaults[gene]), ...seen])];
      }
      let width = 1;
      if (numeric[gene]) {
        const xs = memory.map(r => r.traits[gene]);
        width = Math.max(1e-6, 0.15 * (Math.max(...xs, defaults[gene]) - Math.min(...xs, defaults[gene])));
      }
      table[gene] = values.map(t => {
        const v = untoken(t, numeric[gene]);
        let sw = 0, sv = 0, sd = 0, src = null;
        known.forEach((r, i) => {
          const near = numeric[gene] ? Math.exp(-(((r.traits[gene] - v) / width) ** 2)) : (token(r.traits[gene]) === t ? 1 : 0);
          const k = w[i] * near;
          if (k <= 0) return;
          sw += k; sv += k * r.value; sd += k * (r.died ? 1 : 0);
          if (near > 0.99 && (!src || r.lifeGen >= src.lifeGen)) src = r;
        });
        const mean = sw ? sv / sw : 0, deathRate = sw ? sd / sw : 0;
        return { t, v, score: mean - DEATH_WEIGHT * deathRate * s, sd: s / Math.sqrt(sw + 1), src };
      });
    }
    // remembered combinations: the lives that did best here and now
    const elites = known.map((r, i) => ({ r, k: w[i] * (r.value - (r.died ? s : 0)) }))
      .filter(e => e.r.drone !== 'control').sort((a, b) => b.k - a.k).slice(0, ELITES).map(e => e.r);
    cache = { key, table: { genes: table, elites } };
    return cache.table;
  }

  function add(traits, origin) {
    const id = 'egregor-' + (next++);
    variants.set(id, { traits, origin, tests: [], adopters: 0 });
    return id;
  }

  return {
    newborn(bodyGen, conditions) {
      if (!memory.some(r => !r.pending)) {
        const traits = world.mutate(defaults, rng, mutationRate * stress);
        return { traits, variantId: add(traits, { kind: 'factory', genes: Object.fromEntries(GENES.map(g => [g, 'factory'])), bodyGen, conditions, drone: null, house: null, lifeGen: null, parent: null }) };
      }
      const { genes, elites } = estimates(conditions, bodyGen);
      let traits, sources, kind, parent = null;
      if (elites.length && rng() < ELITE_SHARE) {
        const e = elites[Math.floor(rng() * elites.length)];
        traits = JSON.parse(JSON.stringify(e.traits));
        sources = Object.fromEntries(GENES.map(g => [g, e.drone + ' gen ' + e.lifeGen]));
        kind = 'a remembered combination'; parent = e.id;
        if (variants.has(e.id)) variants.get(e.id).adopters += 1;
      } else {
        traits = {}; sources = {}; kind = 'assembled gene by gene';
        for (const gene of GENES) {
          let best = null, bestDraw = -Infinity;
          for (const c of genes[gene]) {
            const draw = c.score + gauss(rng) * c.sd;
            if (draw > bestDraw) { bestDraw = draw; best = c; }
          }
          traits[gene] = JSON.parse(JSON.stringify(best.v));
          sources[gene] = best.src && best.src.drone !== 'control' ? best.src.drone + ' gen ' + best.src.lifeGen : 'factory';
          if (best.src && variants.has(best.src.id)) variants.get(best.src.id).adopters += 1;
        }
      }
      traits = world.mutate(traits, rng, mutationRate * stress);
      return { traits, variantId: add(traits, { kind, genes: sources, parent, bodyGen, conditions, drone: null, house: null, lifeGen: null }) };
    },
    record(variantId, outcome, { drone, house, lifeGen, bodyGen, conditions }) {
      const v = variants.get(variantId);
      Object.assign(v.origin, { drone, house, lifeGen, bodyGen });
      const r = { traits: v.traits, value: goal(outcome), died: DEATHS.has(outcome.death), conditions, bodyGen, lifeGen, drone, house, id: variantId };
      memory.push(r);
      generation.push(r);
      now = Math.max(now, lifeGen);
      cache = null;
    },
    recordControl(outcome, { house }) {
      // the factory drones fly here too: their lives are part of what the species has seen
      const lifeGen = Number(String(house).split(':')[0]) || now;
      memory.push({ traits: defaults, value: goal(outcome), died: DEATHS.has(outcome.death), conditions: generation[0]?.conditions || null,
        bodyGen: generation[0]?.bodyGen || 1, lifeGen, drone: 'control', house, id: null, pending: true });
      // pending lives are not counted until the generation ends, so the estimates need not be recomputed now
    },
    endGeneration(lifeGen) {
      // control lives get this generation's conditions now that they are known
      for (const r of memory) if (r.pending) { r.conditions = generation[0]?.conditions || fleet.at(-1)?.conditions || r.conditions; r.bodyGen = generation[0]?.bodyGen || r.bodyGen; delete r.pending; }
      if (generation.length) {
        const mean = generation.reduce((s, r) => s + r.value, 0) / generation.length;
        const conditions = generation[0].conditions;
        let sw = 0, sv = 0;
        for (const f of fleet) {
          const k = Math.pow(DECAY, lifeGen - f.lifeGen) * Math.exp(-world.near(f.conditions, conditions) / 0.3);
          sw += k; sv += k * f.mean;
        }
        const expected = sw ? sv / sw : null;
        if (expected !== null && mean < expected - TROUBLE * Math.max(Math.abs(expected), spread())) stress = Math.min(3, stress * 2);
        else stress = Math.max(1, stress * 0.75);
        fleet.push({ lifeGen, conditions, mean });
        for (const r of generation) {
          const v = variants.get(r.id);
          if (v) v.tests.push({ lifeGen, against: 'everything the species remembers, weighted by likeness and age', result: +r.value.toFixed(3),
            accepted: true, why: 'remembered for good; judged again every generation' + (r.died ? ' — it died, and that is remembered too' : '') });
        }
      }
      generation = [];
      now = Math.max(now, lifeGen + 1);
      cache = null;
    },
    pedigree(variantId) {
      const v = variants.get(variantId);
      return v && { origin: { ...v.origin, genes: { ...v.origin.genes } }, tests: v.tests.map(t => ({ ...t })), adopters: v.adopters, helped: 0, harmed: 0 };
    },
    best(conditions) {
      const live = memory.filter(r => r.id);
      if (!live.length) return null;
      const bodyGen = live.at(-1).bodyGen;
      return live.reduce((b, r) => weight(r, conditions, bodyGen) * r.value > weight(b, conditions, bodyGen) * b.value ? r : b, live[0]).id;
    },
    traitsOf(variantId) { return variants.get(variantId)?.traits; },
    memorySize() { return memory.filter(r => r.drone !== 'control').length; },
    variation() { return mutationRate * stress; },
    get acceptedCount() { return memory.length; }
  };
}
