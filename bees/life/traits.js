// Traits of adaptation: the heritable, changeable part of a drone bee's genome — what it carries and how it works.
// The body genome DB-01 (bees/db-01/genome.js) stays the frame; traits add sensors, resize the battery and set
// the way the drone searches. Three body generations change the frame itself.
import { genome as DB01 } from '../db-01/genome.js';
import { FAULTS, SENSORS } from './world.js';

const SENSOR_NAMES = Object.keys(SENSORS);
const ORDERS = ['nearest', 'likely', 'random'];

export function defaultTraits() {
  return { sensors: ['camera', 'moisture'], batteryScale: 1, order: 'nearest', minutesPerRoom: 2, revisitDays: 3,
    returnReserve: 0.2, healingReserve_g: 0.5, weights: { leak: 0.25, crack: 0.25, mould: 0.25, overheat: 0.25 } };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Each trait changes with probability `rate`. The same operator, at the same rate, in every kind of inheritance.
export function mutate(traits, rng, rate) {
  const t = { ...traits, sensors: [...traits.sensors], weights: { ...traits.weights } };
  if (rate <= 0) return t;
  const hit = () => rng() < rate;
  if (hit()) {
    const name = SENSOR_NAMES[Math.floor(rng() * SENSOR_NAMES.length)];
    if (t.sensors.includes(name)) { if (t.sensors.length > 1) t.sensors = t.sensors.filter(s => s !== name); }
    else t.sensors = [...t.sensors, name].sort((a, b) => SENSOR_NAMES.indexOf(a) - SENSOR_NAMES.indexOf(b));
  }
  if (hit()) t.batteryScale = +clamp(t.batteryScale * (0.8 + rng() * 0.45), 0.7, 1.6).toFixed(3);
  if (hit()) t.order = ORDERS[Math.floor(rng() * ORDERS.length)];
  if (hit()) t.minutesPerRoom = +clamp(t.minutesPerRoom * (0.7 + rng() * 0.6), 0.5, 6).toFixed(2);
  if (hit()) t.revisitDays = clamp(t.revisitDays + (rng() < 0.5 ? -1 : 1), 1, 10);
  if (hit()) t.returnReserve = +clamp(t.returnReserve + (rng() - 0.5) * 0.1, 0, 0.5).toFixed(3);
  if (hit()) t.healingReserve_g = +clamp(t.healingReserve_g + (rng() - 0.5) * 0.3, 0, 1.5).toFixed(2);
  if (hit()) {
    for (const f of FAULTS) t.weights[f] = Math.max(0, t.weights[f] + (rng() - 0.5) * 0.3);
    const sum = FAULTS.reduce((s, f) => s + t.weights[f], 0) || 1;
    for (const f of FAULTS) t.weights[f] = sum ? t.weights[f] / sum : 0.25;
    if (!FAULTS.some(f => t.weights[f] > 0)) for (const f of FAULTS) t.weights[f] = 0.25;
  }
  return t;
}

// 0 = one sensor and all attention on one fault; 1 = all four sensors and attention spread evenly.
export function universality(traits) {
  const breadth = traits.sensors.length / SENSOR_NAMES.length;
  const top = Math.max(...FAULTS.map(f => traits.weights[f]));
  const evenness = 1 - (top - 1 / FAULTS.length) / (1 - 1 / FAULTS.length);
  return (breadth + evenness) / 2;
}

// The genome of a newborn: the body of its body generation, with its traits' sensors and battery.
//   1 — DB-01, the Crazyflie;
//   2 — a 40% bigger battery, 3 g heavier [INVENTED];
//   3 — the same plus motors with 25% more thrust, 1 g heavier each [INVENTED].
export function bodyGenome(bodyGen, traits, sensors = SENSORS) {
  return DB01.map(gene => {
    if (gene.key === 'slots') {
      const slots = gene.value.map(s => {
        if (s.slot === 'battery') {
          const grow = bodyGen >= 2 ? 1.4 : 1;
          return { ...s, mass_g: +(s.mass_g * grow * traits.batteryScale + (bodyGen >= 2 ? 0.4 : 0)).toFixed(2) };
        }
        if (s.slot === 'motor' && bodyGen >= 3) return { ...s, mass_g: s.mass_g + 1 };
        if (s.slot === 'healing_reserve') return { ...s, mass_g: traits.healingReserve_g };
        return s;
      });
      for (const name of traits.sensors) {
        if (sensors[name].mass_g > 0) slots.push({ slot: 'sensor_' + name, part: name + ' sensor', count: 1, mass_g: sensors[name].mass_g, source: '[INVENTED]' });
      }
      return { ...gene, value: slots };
    }
    if (gene.key === 'assemblyOrder') {
      const extra = traits.sensors.filter(n => sensors[n].mass_g > 0).map(n => 'sensor_' + n);
      return { ...gene, value: [...gene.value.slice(0, -1), ...extra, 'battery'] };
    }
    if (gene.key === 'batteryCapacity_mAh') return { ...gene, value: Math.round(gene.value * (bodyGen >= 2 ? 1.4 : 1) * traits.batteryScale) };
    if (gene.key === 'payloadMax_g' && bodyGen >= 3) return { ...gene, value: Math.round((29 + gene.value) * 1.25 - 29) };
    if (gene.key === 'generation') return { ...gene, value: bodyGen };
    return gene;
  });
}
