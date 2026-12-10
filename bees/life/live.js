// One life of a drone bee in one house: flights, finds, false alarms, wear, wounds, death.
// The body comes from the hive's assembly (bees/assemble.js) and its capabilities (bees/body.js).
//
// Real: the battery loses 30% of its capacity by the end of its life (NASA); a plastic propeller ran about 40 h
// to failure (run-to-failure study, see the body-and-wear card). Not published for a nano-drone LiPo: how many
// cycles it lasts [OPEN] — 300 is used here [INVENTED]. Everything else below is [INVENTED] and fixed before
// any run: flights per day, how attention and dust change detection, false alarms, crash hazards, healing.
import { assemble, newStock } from '../assemble.js';
import { capabilities } from '../body.js';
import { values } from '../../morphogenesis/genes.js';
import { bodyGenome } from './traits.js';
import { SENSORS } from './world.js';

const FLIGHTS_PER_DAY = 3;           // [INVENTED]
const BATTERY_CYCLES = 300;          // [OPEN]/[INVENTED] cycles to the NASA end of life
const PROPELLER_HOURS = 40;          // run-to-failure study
const FALSE_ALARM_PER_SENSOR = 0.01; // per room visit [INVENTED]
const CRASH_PER_HOUR = 0.01;         // [INVENTED], raised by wind, dust and a thin reserve

const byRoomCache = new WeakMap();
function faultsByRoom(house) {
  if (!byRoomCache.has(house)) {
    const rooms = house.rooms.map(() => []);
    house.faults.forEach((fault, idx) => rooms[fault.room].push(idx));
    byRoomCache.set(house, rooms);
  }
  return byRoomCache.get(house);
}

const bodies = new Map();
function bodyOf(traits, bodyGen) {
  const key = bodyGen + '|' + traits.sensors.join(',') + '|' + traits.batteryScale + '|' + traits.healingReserve_g;
  if (!bodies.has(key)) {
    const g = bodyGenome(bodyGen, traits);
    const { body } = assemble(g, newStock(g));
    const c = capabilities(body, g);
    const sensorPower_W = traits.sensors.reduce((s, n) => s + SENSORS[n].power_mW, 0) / 1000;
    const fade = values(g).batteryEndOfLifeFade;
    bodies.set(key, { ...c, sensor_W: sensorPower_W, flightTime_min: c.payloadLeft_g < 0 ? 0 : c.flightTime_min * c.hover_W / (c.hover_W + sensorPower_W), fade });
  }
  return bodies.get(key);
}

export function live(traits, bodyGen, house, rng, { days = 60 } = {}) {
  const body = bodyOf(traits, bodyGen);
  const { dust, wind } = house.conditions;
  const found = new Set();
  let airMinutes = 0, falseAlarms = 0, energy_J = 0, flights = 0, cycles = 0, propHours = 0, lastVisit = house.rooms.map(() => -99);
  const propLife = PROPELLER_HOURS * (0.8 + rng() * 0.4);
  let death = null, day = 0;
  const seenByRoom = house.rooms.map(() => 0);
  const byRoom = faultsByRoom(house);

  for (day = 0; day < days && !death; day += 1) {
    for (let f = 0; f < FLIGHTS_PER_DAY && !death; f += 1) {
      const capacityLeft = 1 - body.fade * Math.min(1, cycles / BATTERY_CYCLES);
      if (capacityLeft <= 1 - body.fade || body.flightTime_min <= 0) { death = body.flightTime_min <= 0 ? 'too heavy' : 'battery'; break; }
      let minutes = body.flightTime_min * capacityLeft * (1 - traits.returnReserve);
      const flown = minutes;
      flights += 1; cycles += 1;
      let order = house.rooms.map((_, i) => i);
      if (traits.order === 'likely') order.sort((a, b) => seenByRoom[b] - seenByRoom[a] || house.rooms[b].area_m2 - house.rooms[a].area_m2);
      if (traits.order === 'random') order = order.map(i => [rng(), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      const due = order.filter(i => day - lastVisit[i] >= traits.revisitDays);
      for (const room of (due.length ? due : order)) {
        const need = traits.minutesPerRoom * house.rooms[room].area_m2 / 15;
        if (minutes < need) break;
        minutes -= need;
        lastVisit[room] = day;
        for (const idx of byRoom[room]) {
          const fault = house.faults[idx];
          if (fault.day > day || found.has(idx)) continue;
          const attention = 0.4 + 2.4 * traits.weights[fault.kind];
          const time = Math.min(1, traits.minutesPerRoom / 3);
          let miss = 1;
          for (const name of traits.sensors) {
            const p = Math.min(0.99, (SENSORS[name].sees[fault.kind] || 0) * attention * time * (1 - 0.4 * dust));
            miss *= 1 - p;
          }
          if (rng() > miss) { found.add(idx); seenByRoom[room] += 1; }
        }
        if (rng() < FALSE_ALARM_PER_SENSOR * traits.sensors.length) falseAlarms += 1;
      }
      const hours = flown / 60;
      energy_J += (body.hover_W + body.sensor_W) * flown * 60;
      airMinutes += flown;
      propHours += hours;
      const hazard = CRASH_PER_HOUR * (1 + 2 * wind + dust) * (traits.returnReserve < 0.1 ? 4 : 1);
      if (rng() < hazard * hours) death = 'crash';   // the hazard is per hour in the air
      if (!death && propHours > propLife) {
        if (traits.healingReserve_g >= 0.25) propHours *= 0.6;   // the crack is healed, the blade is weaker [INVENTED]
        else death = 'propeller';
      }
    }
  }
  const appeared = house.faults.filter(f => f.day < day).length;
  return { found: found.size, missed: appeared - found.size, falseAlarms, energy_J: Math.round(energy_J), flights,
    airMinutes: Math.round(airMinutes),
    days: day, death: death || (day >= days ? 'old age' : null),
    wear: { battery: +Math.min(1, cycles / BATTERY_CYCLES).toFixed(3), propeller: +Math.min(1, propHours / propLife).toFixed(3) } };
}
