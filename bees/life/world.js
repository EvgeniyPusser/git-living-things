// The world of the drone bees: houses with faults, under conditions that change between life generations.
// Spec 2026-12-10-drone-bee-generations-design.
//
// Real anchors (read 2026-12-10):
//   leaks — nine percent of US homes have leaks that waste 50 gallons or more a day
//           (https://www.epa.gov/watersense/fix-leak-week);
//   damp  — 15.5% of the EU population lived in a dwelling with dampness in 2023, 12.7% in 2019
//           (https://www.eea.europa.eu/en/analysis/publications/beating-chronic-respiratory-disease/indoor-environment-mould-and-dampness);
//   electrical — about 24,000 residential building electrical fires a year in the US, 2014-2016
//           (https://www.usfa.fema.gov/statistics/reports/fire-causes/electrical-fires-v19i8.html) — fires are
//           the rare end of overheating; the overheating faults here are far more common [INVENTED].
// Turning "share of homes with the problem" into "chance it starts on a given day" needs how long a fault lasts,
// which none of these sources gives: the durations below are [INVENTED]. Cracks have no source here [INVENTED].
// Sensors: the camera is the AI-deck's own (no extra mass); the other sensors' masses, powers and what they see
// are [INVENTED].
import { random } from '../random.js';

export const FAULTS = ['leak', 'crack', 'mould', 'overheat'];

export const SENSORS = {
  moisture: { mass_g: 0.5, power_mW: 5, sees: { leak: 0.8, mould: 0.5 } },
  thermal: { mass_g: 1.5, power_mW: 50, sees: { overheat: 0.9, leak: 0.4, mould: 0.2 } },
  camera: { mass_g: 0, power_mW: 0, sees: { crack: 0.7, mould: 0.6, leak: 0.3 } },
  gas: { mass_g: 0.8, power_mW: 30, sees: { overheat: 0.5, mould: 0.3 } }
};

const LEAK_SHARE = 0.09;      // EPA
const DAMP_SHARE = 0.155;     // EEA, 2023
const LASTS_DAYS = 30;        // [INVENTED] how long a fault stays before someone notices it without drones

// Chance per house per day that a fault of each kind starts, under the given conditions.
export function faultRates({ humidity, temperature, dust, wind }) {
  return {
    leak: LEAK_SHARE / LASTS_DAYS * (0.5 + humidity),
    mould: DAMP_SHARE / LASTS_DAYS * (0.2 + 1.6 * humidity),
    crack: 0.002 * (1 + Math.abs(temperature - 20) / 15 + wind * 0.5),        // [INVENTED]
    overheat: 0.001 * Math.pow(Math.max(temperature, 5) / 20, 2) * (1 + dust)   // [INVENTED]
  };
}

// A house is an apartment building of 3 to 8 flats, each of 4 to 8 rooms: the rates above are per flat (per home),
// so a building gives the drones enough faults to learn from while every rate stays a real household rate.
export function makeHouse(rng, conditions, days = 60) {
  const flats = 3 + Math.floor(rng() * 6);
  const rooms = [];
  for (let f = 0; f < flats; f += 1) {
    const n = 4 + Math.floor(rng() * 5);
    for (let r = 0; r < n; r += 1) rooms.push({ flat: f, area_m2: Math.round(8 + rng() * 22) });
  }
  const rates = faultRates(conditions);
  const faults = [];
  for (let day = 0; day < days; day += 1) {
    for (let f = 0; f < flats; f += 1) {
      for (const kind of FAULTS) {
        if (rng() < rates[kind]) {
          const own = rooms.map((room, i) => [room, i]).filter(([room]) => room.flat === f);
          const [, index] = own[Math.floor(rng() * own.length)];
          faults.push({ room: index, kind, day, harmDay: day + 7 + Math.floor(rng() * 24) });   // harm after 7-30 days [INVENTED]
        }
      }
    }
  }
  return { rooms, conditions: { ...conditions }, faults };
}

// Conditions of a life generation. The schedule's seed fixes the starting climate; the kind says how it moves.
//   stable — never changes;  drift — small steps every generation;  fast — a new climate every generation;
//   shocks — stays, then jumps far, every 7 to 10 generations.
export function conditionsAt(schedule, lifeGen) {
  const rng = random(schedule.seed * 7919 + 17);
  const draw = () => ({ humidity: rng(), temperature: 10 + rng() * 25, dust: rng(), wind: rng() });
  let c = draw();
  if (schedule.kind === 'stable') return round(c);
  let nextShock = 7 + Math.floor(rng() * 4);
  for (let g = 1; g <= lifeGen; g += 1) {
    if (schedule.kind === 'drift') {
      c = { humidity: clamp(c.humidity + (rng() - 0.5) * 0.08, 0, 1),
        temperature: clamp(c.temperature + (rng() - 0.5) * 1.5, 10, 35),
        dust: clamp(c.dust + (rng() - 0.5) * 0.08, 0, 1), wind: clamp(c.wind + (rng() - 0.5) * 0.08, 0, 1) };
    } else if (schedule.kind === 'fast') {
      c = draw();
    } else if (schedule.kind === 'shocks' && g === nextShock) {
      const old = c;
      do { c = draw(); } while (Math.abs(c.humidity - old.humidity) + Math.abs(c.temperature - old.temperature) / 25 < 0.4);
      nextShock = g + 7 + Math.floor(rng() * 4);
    }
  }
  return round(c);
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = c => ({ humidity: +c.humidity.toFixed(3), temperature: +c.temperature.toFixed(2),
  dust: +c.dust.toFixed(3), wind: +c.wind.toFixed(3) });
