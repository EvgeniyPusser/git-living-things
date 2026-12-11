// The worlds the drone bees live in. The experiment engine (experiment.js) and inheritance (inherit.js) know
// nothing about houses or forests: a world supplies its conditions, its sites, its traits and mutation, a life,
// the score of a life, how near two conditions are, and how a generation is summed up.
import { conditionsAt, makeHouse } from './world.js';
import { defaultTraits, mutate, universality } from './traits.js';
import { live } from './live.js';
import { forestConditionsAt, makeSite } from './forest.js';
import { forestDefaultTraits, forestMutate, forestUniversality, forestLive, excavate } from './forest-life.js';

const mean = (xs, f) => xs.reduce((s, x) => s + f(x), 0) / Math.max(1, xs.length);
const crashed = o => o.death === 'crash' || o.death === 'propeller' || o.death === 'radiation';

// What a house life was worth [INVENTED weights, fixed before any run].
export function houseScore(o) {
  return o.found - 0.5 * o.missed - 0.25 * o.falseAlarms - (o.death === 'crash' || o.death === 'propeller' ? 3 : 0);
}

// What a forest life was worth: the share of the site's activity it marked truly, a small price per false mark
// (excavator trips are scarce), and a death [INVENTED weights, fixed before any run].
export function forestScore(o) {
  return 10 * (o.foundActivityShare || 0) - 0.02 * o.falseMarks - (crashed(o) ? 3 : 0);
}

const TRIPS_PER_DAY = 1;   // excavator trips per site per day, the same in every arm [INVENTED]

export const WORLDS = {
  house: {
    name: 'house',
    arms: ['base', 'parent', 'none', 'firmware', 'factory', 'egregor'],
    fleetGoal: o => o.found - o.missed,
    conditionsAt, makeSite: makeHouse, defaultTraits, mutate, universality, live, score: houseScore,
    near: (a, b) => Math.abs(a.humidity - b.humidity) + Math.abs(a.temperature - b.temperature) / 25
      + Math.abs(a.dust - b.dust) / 2 + Math.abs(a.wind - b.wind) / 2,
    bigChange: (a, b) => Math.abs(a.humidity - b.humidity) + Math.abs(a.temperature - b.temperature) / 25 >= 0.3,
    // lives: [{ life, traits, site }]
    summarize(lives) {
      const found = lives.reduce((s, l) => s + l.life.found, 0), missed = lives.reduce((s, l) => s + l.life.missed, 0);
      return {
        foundShare: +(found / Math.max(1, found + missed)).toFixed(4),
        score: +mean(lives, l => houseScore(l.life)).toFixed(3),
        falseAlarms: +mean(lives, l => l.life.falseAlarms).toFixed(3),
        energyPerFound_J: Math.round(lives.reduce((s, l) => s + l.life.energy_J, 0) / Math.max(1, found)),
        crashes: +mean(lives, l => (l.life.death === 'crash' || l.life.death === 'propeller') ? 1 : 0).toFixed(3),
        lifeDays: +mean(lives, l => l.life.days).toFixed(2),
        universality: +mean(lives, l => universality(l.traits)).toFixed(4)
      };
    },
    headline: 'foundShare'
  },

  forest: {
    name: 'forest',
    arms: ['base', 'parent', 'none', 'fromHouses', 'firmware', 'factory', 'egregor'],
    fleetGoal: o => o.foundActivityShare || 0,
    conditionsAt: forestConditionsAt, makeSite, defaultTraits: forestDefaultTraits, mutate: forestMutate,
    universality: forestUniversality,
    live(traits, bodyGen, site, rng, opts) {
      const o = forestLive(traits, bodyGen, site, rng, opts);
      const total = site.fragments.reduce((s, f) => s + f.dose_uSv_h_at_1m, 0);
      const hit = new Set(o.marks.filter(m => m.fragment !== null).map(m => m.fragment));
      const activity = [...hit].reduce((s, i) => s + site.fragments[i].dose_uSv_h_at_1m, 0);
      return { ...o, foundActivityShare: total ? +(activity / total).toFixed(4) : 0 };
    },
    score: forestScore,
    near: (a, b) => Math.abs(a.density - b.density) + Math.abs(a.wind - b.wind) + Math.abs(a.background_uSv_h - b.background_uSv_h) / 20,
    bigChange: (a, b) => Math.abs(a.background_uSv_h - b.background_uSv_h) >= 5 || Math.abs(a.density - b.density) >= 0.4,
    // The excavators of each site collect on the marks of all the drones of this arm in that site.
    summarize(lives) {
      const bySite = new Map();
      for (const l of lives) { if (!bySite.has(l.site)) bySite.set(l.site, []); bySite.get(l.site).push(l); }
      let removed = 0, total = 0, wasted = 0, fragments = 0, foundFragments = 0;
      for (const group of bySite.values()) {
        const site = group[0].site;
        const marks = group.flatMap(l => l.life.marks);
        const e = excavate(site, marks, { tripsPerDay: TRIPS_PER_DAY, days: site.days });
        removed += e.removedActivity;
        total += site.fragments.reduce((s, f) => s + f.dose_uSv_h_at_1m, 0);
        wasted += e.wastedTrips;
        fragments += site.fragments.length;
        foundFragments += new Set(marks.filter(m => m.fragment !== null).map(m => m.fragment)).size;
      }
      return {
        removedShare: +(total ? removed / total : 0).toFixed(4),
        foundShare: +(fragments ? foundFragments / fragments : 0).toFixed(4),
        score: +mean(lives, l => forestScore(l.life)).toFixed(3),
        falseMarks: +mean(lives, l => l.life.falseMarks).toFixed(2),
        wastedTrips: +(wasted / Math.max(1, bySite.size)).toFixed(2),
        dose_uGy: +mean(lives, l => l.life.dose_Gy * 1e6).toFixed(2),
        radiationDeaths: +mean(lives, l => l.life.death === 'radiation' ? 1 : 0).toFixed(3),
        crashes: +mean(lives, l => crashed(l.life) ? 1 : 0).toFixed(3),
        lifeDays: +mean(lives, l => l.life.days).toFixed(2),
        universality: +mean(lives, l => forestUniversality(l.traits)).toFixed(4)
      };
    },
    headline: 'removedShare'
  }
};

// Natural selection in the forest (spec 2026-12-10-drone-bee-natural-selection-design): no score of ours.
// Missing a real fragment kills (forestLive with lethalMiss); a false mark costs nothing but an excavator trip;
// offspring = the share of the site's activity the excavators actually removed by this drone's marks.
WORLDS.forestNatural = {
  ...WORLDS.forest,
  name: 'forestNatural',
  arms: ['base', 'parent', 'none', 'firmware', 'factory', 'egregor'],
  fleetGoal: o => o.offspring || 0,
  live(traits, bodyGen, site, rng, opts) {
    return WORLDS.forest.live(traits, bodyGen, site, rng, { ...opts, lethalMiss: true });
  },
  credit(lives) {
    const bySite = new Map();
    for (const l of lives) { if (!bySite.has(l.site)) bySite.set(l.site, []); bySite.get(l.site).push(l); }
    for (const group of bySite.values()) {
      const site = group[0].site;
      const owner = new Map();
      for (const l of group) for (const m of l.life.marks) owner.set(m, l);
      const total = site.fragments.reduce((s, f) => s + f.dose_uSv_h_at_1m, 0);
      for (const l of group) l.life.offspring = 0;
      const e = excavate(site, group.flatMap(l => l.life.marks), { tripsPerDay: TRIPS_PER_DAY, days: site.days });
      for (const m of e.used) owner.get(m).life.offspring += total ? 10 * site.fragments[m.fragment].dose_uSv_h_at_1m / total : 0;
    }
  },
  score: o => o.offspring || 0,
  parentWeight: s => s,
  acceptRule(mine) {
    const left = mine.reduce((s, l) => s + l.score, 0) / mine.length;
    return left > 0 ? { accept: true, why: 'its bearers left offspring (' + left.toFixed(2) + ')' }
      : { accept: false, why: 'its bearers left no offspring' };
  },
  summarize(lives) {
    const base = WORLDS.forest.summarize(lives);
    return { ...base,
      score: +mean(lives, l => l.life.offspring || 0).toFixed(3),
      missDeaths: +mean(lives, l => l.life.death === 'missed a fragment' ? 1 : 0).toFixed(3),
      extinct: lives.some(l => (l.life.offspring || 0) > 0) ? 0 : 1 };
  }
};

// A rule learned in the houses, carried into the forest: what has a meaning in both (the reserve for the way home,
// the healing reserve, the battery, the camera) is kept; the rest starts from the forest's default.
export function translateHouseRule(houseTraits) {
  const t = forestDefaultTraits();
  return { ...t, returnReserve: houseTraits.returnReserve, healingReserve_g: houseTraits.healingReserve_g,
    batteryScale: houseTraits.batteryScale,
    sensors: houseTraits.sensors.includes('camera') ? ['gamma', 'camera'] : ['gamma'] };
}
