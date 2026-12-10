// The radioactive forest: sites of forest with fragments of radioactive debris, a background, and conditions that
// change between life generations. Drone bees find and mark; excavators collect (see forest-life.js).
// Spec 2026-12-10-drone-bee-forest-design.
//
// Real anchors (read 2026-12-10):
//   electronics — microcontrollers in robots tolerate 3-10 krad (30-100 Gy); COTS microcontroller units failed
//     catastrophically below 100 krad (Holbert & Clark 2016, https://www.osti.gov/servlets/purl/1238384);
//   background — the drone survey of the Chornobyl zone recorded caesium-equivalent dose rates up to 4.65 uSv/h in one
//     area and 12.8 uSv/h around the plant; earlier surveys measured up to about 170 uSv/h in part of the Red Forest
//     (https://pmc.ncbi.nlm.nih.gov/articles/PMC7805828/); a spot of more than 1 mSv/h was found at Kopachi
//     (https://www.bristol.ac.uk/physics/news/news-archive/2019/iac-drones-chernobyl-research.html);
//   detector — the BG51 PIN-diode sensor weighs 2.2 g, counts 5 per minute per uSv/h, 0.1 uSv/h to 100 mSv/h, 25 uA
//     (https://en.ofweek.com/product/radiation-sensor-bg51-oem_3082.html).
// What these mean together: at forest dose rates a drone's electronics would take decades to reach their limit;
// what makes the forest hard is counting — a few pulses a minute above a background of a few. Invented and fixed
// before any run: the site size, how many fragments and how strong (a log-normal around 50 uSv/h at 1 m), how the
// forest's density, wind and roughness vary, and how far the camera sees through leaves.
import { random } from '../random.js';

export const DOSE_LIMIT_GY = [30, 100];   // range of a drone's electronics limit (Holbert & Clark 2016)

export const FOREST_SENSORS = {
  gamma: { mass_g: 2.2, power_mW: 0.1, cpm_per_uSv_h: 5 },
  camera: { mass_g: 0, power_mW: 0 }   // the AI-deck's own camera
};

// How far a sensor finds a fragment from, in metres. The gamma detector is not stopped by leaves; the camera is.
export function seeRange(sensor, conditions) {
  if (sensor === 'gamma') return 12;                                    // [INVENTED] search radius of the counting
  return 8 * (1 - 0.75 * conditions.density);                           // [INVENTED]
}

// Dose rate (uSv/h) at a point (x, y) at a height h above ground: background plus each fragment, inverse square.
export function doseRateAt(site, x, y, h) {
  let rate = site.background_uSv_h;
  for (const f of site.fragments) {
    const d2 = (f.x - x) ** 2 + (f.y - y) ** 2 + h * h;
    rate += f.dose_uSv_h_at_1m / Math.max(1, d2);
  }
  return rate;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const r3 = v => +v.toFixed(3);

// Conditions of a life generation, by the same four schedules as the houses. The season turns every generation
// (four seasons a cycle): leaves thicken the forest in summer, wind rises in autumn and winter.
export function forestConditionsAt(schedule, lifeGen) {
  const rng = random(schedule.seed * 6007 + 29);
  const draw = () => ({ density: rng(), wind: rng() * 0.8, roughness: rng(), background_uSv_h: 0.2 + rng() * 19.8 });
  let c = draw();
  let nextShock = 7 + Math.floor(rng() * 4);
  const season0 = Math.floor(rng() * 4);
  if (schedule.kind !== 'stable') {
    for (let g = 1; g <= lifeGen; g += 1) {
      if (schedule.kind === 'drift') {
        c = { density: clamp(c.density + (rng() - 0.5) * 0.08, 0, 1), wind: clamp(c.wind + (rng() - 0.5) * 0.08, 0, 0.8),
          roughness: clamp(c.roughness + (rng() - 0.5) * 0.08, 0, 1), background_uSv_h: clamp(c.background_uSv_h * (0.9 + rng() * 0.2), 0.2, 20) };
      } else if (schedule.kind === 'fast') {
        c = draw();
      } else if (schedule.kind === 'shocks' && g === nextShock) {
        const old = c;
        do { c = draw(); } while (Math.abs(c.background_uSv_h - old.background_uSv_h) < 5 && Math.abs(c.density - old.density) < 0.4);
        nextShock = g + 7 + Math.floor(rng() * 4);
      }
    }
  }
  const season = (season0 + lifeGen) % 4;                         // 0 spring, 1 summer, 2 autumn, 3 winter
  const leaves = [0.1, 0.25, 0, -0.3][season];
  const gusts = [0, 0, 0.1, 0.15][season];
  return { density: r3(clamp(c.density + leaves, 0, 1)), wind: r3(clamp(c.wind + gusts, 0, 1)), roughness: r3(c.roughness),
    season, background_uSv_h: r3(c.background_uSv_h) };
}

// A site: a square of forest in cells, fragments scattered in clusters, each with its dose rate at 1 m.
export function makeSite(rng, conditions, days = 60) {
  const cells = { w: 24, h: 24, size_m: 5 };                       // 120 m x 120 m [INVENTED]
  const span = cells.w * cells.size_m;
  const clusters = 2 + Math.floor(rng() * 4);
  const fragments = [];
  for (let c = 0; c < clusters; c += 1) {
    const cx = rng() * span, cy = rng() * span;
    const n = 3 + Math.floor(rng() * 8);
    for (let i = 0; i < n; i += 1) {
      const a = rng() * Math.PI * 2, r = Math.abs(gauss(rng)) * 12;
      const lognormal = Math.exp(Math.log(50) + 1.2 * gauss(rng));  // median 50 uSv/h at 1 m [INVENTED]
      fragments.push({ x: r3(clamp(cx + Math.cos(a) * r, 0, span)), y: r3(clamp(cy + Math.sin(a) * r, 0, span)),
        dose_uSv_h_at_1m: r3(Math.min(5000, lognormal)) });
    }
  }
  return { cells, fragments, background_uSv_h: conditions.background_uSv_h, conditions: { ...conditions }, days };
}

function gauss(rng) {
  const u = Math.max(1e-12, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
