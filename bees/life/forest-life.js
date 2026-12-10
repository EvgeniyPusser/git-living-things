// One life of a drone bee in the radioactive forest, and the excavators that collect what the drones mark.
// Spec 2026-12-10-drone-bee-forest-design. Real anchors are in forest.js; the body is the same as in the houses
// (bees/assemble.js, bees/body.js). Invented and fixed before any run: the flying speed, the camera's chance,
// how the mark's error grows with height, the crash hazards among trees, the excavators' trips per day.
import { assemble, newStock } from '../assemble.js';
import { capabilities } from '../body.js';
import { values } from '../../morphogenesis/genes.js';
import { bodyGenome } from './traits.js';
import { FOREST_SENSORS, DOSE_LIMIT_GY, doseRateAt, seeRange } from './forest.js';

const SENSOR_NAMES = Object.keys(FOREST_SENSORS);
const ORDERS = ['rows', 'spiral', 'random'];
const FLIGHTS_PER_DAY = 3;          // [INVENTED]
const SPEED_M_S = 2;                // [INVENTED] between cells
const BATTERY_CYCLES = 300;         // [OPEN]/[INVENTED], as in the houses
const PROPELLER_HOURS = 40;         // run-to-failure study
const CRASH_PER_HOUR = 0.01;        // [INVENTED], raised among trees, by wind, rough ground and low flight
const HOT_uSv_h = 50;               // a reading above this counts as a hot spot for avoidHot [INVENTED]
const MATCH_M = 4;                  // a mark within this of a fragment points at it [INVENTED]

export function forestDefaultTraits() {
  return { sensors: ['gamma', 'camera'], altitude_m: 3, order: 'rows', secondsPerCell: 3, threshold: 3, avoidHot: 0,
    returnReserve: 0.2, healingReserve_g: 0.5, batteryScale: 1 };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function forestMutate(traits, rng, rate) {
  const t = { ...traits, sensors: [...traits.sensors] };
  if (rate <= 0) return t;
  const hit = () => rng() < rate;
  if (hit()) {
    const name = SENSOR_NAMES[Math.floor(rng() * SENSOR_NAMES.length)];
    if (t.sensors.includes(name)) { if (t.sensors.length > 1) t.sensors = t.sensors.filter(s => s !== name); }
    else t.sensors = [...t.sensors, name].sort((a, b) => SENSOR_NAMES.indexOf(a) - SENSOR_NAMES.indexOf(b));
  }
  if (hit()) t.altitude_m = +clamp(t.altitude_m * (0.7 + rng() * 0.6), 1, 10).toFixed(2);
  if (hit()) t.order = ORDERS[Math.floor(rng() * ORDERS.length)];
  if (hit()) t.secondsPerCell = +clamp(t.secondsPerCell * (0.7 + rng() * 0.6), 1, 12).toFixed(2);
  if (hit()) t.threshold = +clamp(t.threshold + (rng() - 0.5), 1, 6).toFixed(2);
  if (hit()) t.avoidHot = +clamp(t.avoidHot + (rng() - 0.5) * 0.4, 0, 1).toFixed(2);
  if (hit()) t.returnReserve = +clamp(t.returnReserve + (rng() - 0.5) * 0.1, 0, 0.5).toFixed(3);
  if (hit()) t.healingReserve_g = +clamp(t.healingReserve_g + (rng() - 0.5) * 0.3, 0, 1.5).toFixed(2);
  if (hit()) t.batteryScale = +clamp(t.batteryScale * (0.8 + rng() * 0.45), 0.7, 1.6).toFixed(3);
  return t;
}

// 0 = one sensor, flying at an extreme height with an extreme threshold; 1 = both sensors, middle of every range.
export function forestUniversality(t) {
  const breadth = t.sensors.length / SENSOR_NAMES.length;
  const middle = 1 - (Math.abs(t.altitude_m - 4) / 6 + Math.abs(t.threshold - 3) / 3) / 2;
  return (breadth + clamp(middle, 0, 1)) / 2;
}

const bodies = new Map();
function bodyOf(traits, bodyGen) {
  const key = bodyGen + '|' + traits.sensors.join(',') + '|' + traits.batteryScale + '|' + traits.healingReserve_g;
  if (!bodies.has(key)) {
    const g = bodyGenome(bodyGen, traits, FOREST_SENSORS);
    const { body } = assemble(g, newStock(g));
    const c = capabilities(body, g);
    bodies.set(key, { ...c, flightTime_min: c.payloadLeft_g < 0 ? 0 : c.flightTime_min, fade: values(g).batteryEndOfLifeFade });
  }
  return bodies.get(key);
}

// The order of the cells a drone sweeps.
function sweep(site, order, rng) {
  const { w, h } = site.cells;
  const cells = [];
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) cells.push([j % 2 ? w - 1 - i : i, j]);
  if (order === 'spiral') {
    const cx = (w - 1) / 2, cy = (h - 1) / 2;
    cells.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
  } else if (order === 'random') {
    for (let k = cells.length - 1; k > 0; k -= 1) { const r = Math.floor(rng() * (k + 1)); [cells[k], cells[r]] = [cells[r], cells[k]]; }
  }
  return cells;
}

// Knuth's method: fine for the small means of a few pulses a cell.
function poisson(rng, mean) {
  if (mean > 50) return Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(Math.max(1e-12, rng()))) * Math.cos(2 * Math.PI * rng())));
  const l = Math.exp(-mean); let k = 0, p = 1;
  do { k += 1; p *= rng(); } while (p > l);
  return k - 1;
}

function gauss(rng) {
  const u = Math.max(1e-12, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// With lethalMiss (natural selection, spec 2026-12-10-drone-bee-natural-selection-design): a drone that was over the
// cell where a fragment lies and did not mark it dies; turning away from such a cell counts as a miss too.
export function forestLive(traits, bodyGen, site, rng, { days = 60, lethalMiss = false } = {}) {
  const body = bodyOf(traits, bodyGen);
  const { density, wind, roughness } = site.conditions;
  const size = site.cells.size_m;
  const cpm = FOREST_SENSORS.gamma.cpm_per_uSv_h;
  const hasGamma = traits.sensors.includes('gamma');
  const hasCamera = traits.sensors.includes('camera');
  const limit = DOSE_LIMIT_GY[0] + rng() * (DOSE_LIMIT_GY[1] - DOSE_LIMIT_GY[0]);
  const propLife = PROPELLER_HOURS * (0.8 + rng() * 0.4);
  const marks = [];
  const markedCells = new Set();
  const foundBy = new Set();        // fragments this drone has truly marked
  let order = sweep(site, traits.order, rng), pos = 0;
  let dose_Gy = 0, energy_J = 0, flights = 0, cycles = 0, propHours = 0, death = null, day = 0, lastHot = false;

  const cellSeconds = traits.secondsPerCell + size / SPEED_M_S;
  for (day = 0; day < days && !death; day += 1) {
    for (let f = 0; f < FLIGHTS_PER_DAY && !death; f += 1) {
      const capacityLeft = 1 - body.fade * Math.min(1, cycles / BATTERY_CYCLES);
      if (body.flightTime_min <= 0) { death = 'too heavy'; break; }
      if (cycles >= BATTERY_CYCLES) { death = 'battery'; break; }
      const seconds = body.flightTime_min * 60 * capacityLeft * (1 - traits.returnReserve);
      let left = seconds;
      flights += 1; cycles += 1;
      while (left >= cellSeconds) {
        if (pos >= order.length) { order = sweep(site, traits.order, rng); pos = 0; }
        const [i, j] = order[pos++];
        left -= cellSeconds;
        const x = (i + 0.5) * size, y = (j + 0.5) * size;
        const rate = doseRateAt(site, x, y, traits.altitude_m);
        const here = lethalMiss ? fragmentsInCell(site, i, j) : [];
        if (lastHot && rng() < traits.avoidHot) {               // it turns away from the hot spot it just met
          dose_Gy += rate * (size / SPEED_M_S) / 3600 * 1e-6;
          lastHot = rate > HOT_uSv_h;
          if (here.some(k => !foundBy.has(k))) { death = 'missed a fragment'; break; }
          continue;
        }
        dose_Gy += rate * cellSeconds / 3600 * 1e-6;
        lastHot = rate > HOT_uSv_h;
        if (dose_Gy >= limit) { death = 'radiation'; break; }
        const key = i + ',' + j;
        if (markedCells.has(key)) continue;
        let detected = false, estimate = 0;
        if (hasGamma) {
          const counts = poisson(rng, cpm * rate * traits.secondsPerCell / 60);
          const bg = cpm * site.background_uSv_h * traits.secondsPerCell / 60;
          if (counts > bg + traits.threshold * Math.sqrt(Math.max(bg, 1))) {
            detected = true;
            estimate = Math.max(0, (counts / (cpm * traits.secondsPerCell / 60) - site.background_uSv_h)) * traits.altitude_m ** 2;
          }
        }
        let error = 1 + 0.5 * traits.altitude_m;                 // [INVENTED] metres
        if (hasCamera) {
          const range = seeRange('camera', site.conditions);
          const nearest = nearestFragment(site, x, y);
          if (nearest && nearest.d <= range && rng() < 0.35 * (1 - density)) {   // [INVENTED]
            detected = true; error = 1; estimate = estimate || nearest.f.dose_uSv_h_at_1m * 0.5;
          }
        }
        if (detected) {
          const mx = x + gauss(rng) * error, my = y + gauss(rng) * error;
          const near = nearestFragment(site, mx, my);
          marks.push({ fragment: near && near.d <= MATCH_M ? near.index : null, x: +mx.toFixed(2), y: +my.toFixed(2),
            error_m: +error.toFixed(2), estimate: +estimate.toFixed(2) });
          markedCells.add(key);
          if (near && near.d <= MATCH_M) foundBy.add(near.index);
        }
        if (lethalMiss && !detected && here.some(k => !foundBy.has(k))) { death = 'missed a fragment'; break; }
      }
      const flown = seconds - Math.max(0, left);
      energy_J += body.hover_W * flown;
      propHours += flown / 3600;
      const hazard = CRASH_PER_HOUR * (1 + 2 * wind + density + 0.5 * roughness) * (traits.returnReserve < 0.1 ? 4 : 1)
        * (traits.altitude_m < 2 ? 1 + (2 - traits.altitude_m) : 1);
      if (!death && rng() < hazard * flown / 3600) death = 'crash';
      if (!death && propHours > propLife) {
        if (traits.healingReserve_g >= 0.25) propHours *= 0.6; else death = 'propeller';
      }
    }
  }
  const found = new Set(marks.filter(m => m.fragment !== null).map(m => m.fragment));
  return { marks, found: found.size, falseMarks: marks.filter(m => m.fragment === null).length,
    missed: site.fragments.length - found.size, dose_Gy: +dose_Gy.toFixed(6), energy_J: Math.round(energy_J), flights,
    days: day, death: death || (day >= days ? 'old age' : null) };
}

const inCellCache = new WeakMap();
function fragmentsInCell(site, i, j) {
  if (!inCellCache.has(site)) {
    const map = new Map();
    site.fragments.forEach((f, k) => {
      const key = Math.min(site.cells.w - 1, Math.floor(f.x / site.cells.size_m)) + ',' + Math.min(site.cells.h - 1, Math.floor(f.y / site.cells.size_m));
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(k);
    });
    inCellCache.set(site, map);
  }
  return inCellCache.get(site).get(i + ',' + j) || [];
}

function nearestFragment(site, x, y) {
  let best = null;
  site.fragments.forEach((f, index) => {
    const d = Math.hypot(f.x - x, f.y - y);
    if (!best || d < best.d) best = { f, index, d };
  });
  return best;
}

// The excavators of a site: a fixed number of trips; they drive to the marks with the highest estimate first.
// A true mark removes its fragment (once); a false mark wastes the trip; a vague mark takes longer to search.
export function excavate(site, marks, { tripsPerDay = 6, days = 60 } = {}) {
  let trips = tripsPerDay * days;
  const total = site.fragments.reduce((s, f) => s + f.dose_uSv_h_at_1m, 0);
  const removed = [];
  let wastedTrips = 0, searchMinutes = 0, removedActivity = 0;
  const used = [];
  const queue = [...marks].sort((a, b) => b.estimate - a.estimate);
  for (const m of queue) {
    if (trips < 1) break;
    if (m.fragment !== null && removed.includes(m.fragment)) continue;   // already collected: no trip needed
    trips -= 1;
    const before = Math.floor(searchMinutes / 60);
    searchMinutes += 5 + m.error_m * 2;                                    // [INVENTED] minutes of search at the mark
    trips -= Math.floor(searchMinutes / 60) - before;                      // every hour of searching costs a trip
    if (m.fragment === null) { wastedTrips += 1; continue; }
    removed.push(m.fragment);
    used.push(m);
    removedActivity += site.fragments[m.fragment].dose_uSv_h_at_1m;
  }
  return { removed, used, removedActivity, removedShare: total ? removedActivity / total : 0, wastedTrips, searchMinutes: Math.round(searchMinutes) };
}
