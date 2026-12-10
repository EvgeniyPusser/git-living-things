// The real construction schedule of a house, read out of its "As Planned" model, and tied to the parts
// of the design model the page grows. No dependencies.
//
// Usage:
//   node scripts/model-schedule.mjs "<as planned.ifc>" "<design.ifc>" morphogenesis/schependomlaan/schedule.json
//
// The As Planned model of Schependomlaan carries a Synchro work schedule: IFCTASK (name, order number),
// IFCSCHEDULETIMECONTROL (planned start and finish), IFCRELASSIGNSTASKS (task -> its times) and
// IFCRELASSIGNSTOPROCESS (parts -> the task that puts them in). Parts are matched to the design model by
// the design part's number, which the As Planned model keeps at the end of each part's name.
import { readFileSync, writeFileSync } from 'node:fs';

// One IFC statement per line in these files: "#12= IFCNAME(args);"
function entities(path) {
  const out = new Map();
  for (const line of readFileSync(path, 'latin1').split(/\r?\n/)) {
    const m = /^#(\d+)\s*=\s*([A-Z0-9_]+)\((.*)\);\s*$/.exec(line);
    if (m) out.set(Number(m[1]), { type: m[2], raw: m[3] });
  }
  return out;
}

// Splits the top level of an argument list, keeping strings and nested lists whole.
function args(raw) {
  const out = [];
  let depth = 0, quoted = false, start = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const c = raw[i];
    if (quoted) { if (c === "'" && raw[i + 1] === "'") i += 1; else if (c === "'") quoted = false; continue; }
    if (c === "'") quoted = true;
    else if (c === '(') depth += 1;
    else if (c === ')') depth -= 1;
    else if (c === ',' && depth === 0) { out.push(raw.slice(start, i).trim()); start = i + 1; }
  }
  out.push(raw.slice(start).trim());
  return out;
}
const str = a => (a && a.startsWith("'") ? a.slice(1, -1).replace(/''/g, "'") : null);
const ref = a => (a && a.startsWith('#') ? Number(a.slice(1)) : null);
const refs = a => (a && a.startsWith('(') ? a.slice(1, -1).split(',').map(s => ref(s.trim())).filter(Boolean) : []);

// What each Dutch task name means, in plain English. Repeated names (one per floor) share a meaning.
const ENGLISH = {
  'Maatvoering gemeente': 'Setting out by the municipality',
  'Uitzetten grondwerk': 'Setting out the earthworks',
  'Grondwerk': 'Earthworks',
  'Stellen bruggetjes': 'Setting the profile boards',
  'Nuts invoeren': 'Bringing in the utilities',
  'Werkvloer liftput': 'Blinding floor of the lift pit',
  'Wapening liftvloer': 'Reinforcement of the lift pit floor',
  'Bekisten liftvloer': 'Formwork of the lift pit floor',
  'Stort liftvloer': 'Pouring the lift pit floor',
  'Bekisten liftwanden': 'Formwork of the lift pit walls',
  'Wapening liftwanden': 'Reinforcement of the lift pit walls',
  'Stort liftwanden': 'Pouring the lift pit walls',
  'Maatvoering fundering': 'Setting out the foundation',
  'Aanvullen liftput': 'Backfilling the lift pit',
  'Stellen funderingkist incl. poeren': 'Foundation formwork and pad footings',
  'Wapening': 'Reinforcement',
  'Stort': 'Pouring concrete',
  'Opstorten fundering': 'Raising the foundation',
  'Bodemafsluiting aanbrengen': 'Sealing the ground',
  'Installaties onder peil': 'Services below ground level',
  'Stelwerk metselwerk onder peil': 'Setting out masonry below ground level',
  'Metselwerk onderpeil (buitenblad)': 'Masonry below ground level, outer leaf',
  'Maatvoering begane grondvloer': 'Setting out the ground floor',
  'Kanaalplaatvloer leggen (lev. week 16)': 'Laying the hollow-core floor',
  'Bekisten': 'Formwork',
  'Afstorten kanaalplaat': 'Topping the hollow-core floor',
  'Maatvoering': 'Setting out',
  'Plaatsen stalen kolommen': 'Placing the steel columns',
  'Prefab trappen en bordes': 'Precast stairs and landings',
  'Prefab trappen en bordes 2e verd.': 'Precast stairs and landings, second floor',
  'Stelwerk kalkzandsteen': 'Setting out the sand-lime walls',
  'Lijmwerk kalkzandsteen elementen': 'Gluing the sand-lime wall elements',
  'Opstellen': 'Propping',
  'Leggen breedplaat incl. Veiligheid': 'Laying the wide-slab floor, with edge protection',
  'Randkist': 'Edge formwork',
  'Stalen balken': 'Steel beams',
  'Installateurs': 'Services fitted in the floor',
  'Staalconstuctie dak': 'Steel structure of the roof',
  'Stelwerk /lijmwerk lift': 'Lift shaft walls',
  'GEVEL': 'The facade',
  'Stelwerk buitengevel': 'Setting out the outer facade',
  'Plaatsen kozijnen': 'Placing the window frames',
  'Prefab betonband': 'Precast concrete bands',
  'Steiger': 'Scaffolding',
  'Metselwerk': 'Brickwork',
  'DAK': 'The roof',
  'Maatvoering kap': 'Setting out the roof',
  'Plaatsen scharnierkap incl. goot en platte daken': 'Placing the hinged roof, gutters and flat roofs',
  'Zinken bekleding dakkapelen': 'Zinc cladding of the dormers',
  'Dakramen': 'Roof windows',
  'Dakbedekking platte daken': 'Covering the flat roofs',
  'Dakpannen': 'Roof tiles',
  'Zink goot': 'Zinc gutters',
  'Afbouw': 'Finishing'
};

export function readSchedule(planned, design) {
  const p = entities(planned);
  const d = entities(design);

  // GlobalId -> express id in the design model, for every product the design model holds
  const designId = new Map();
  for (const [id, e] of d) {
    const g = str(args(e.raw)[0]);
    if (g && g.length === 22) designId.set(g, id);
  }

  const date = id => {
    const dt = p.get(id); if (!dt) return null;
    const [dRef, tRef] = args(dt.raw).map(ref);
    const [day, month, year] = args(p.get(dRef).raw).map(Number);
    const [hour] = args(p.get(tRef).raw).map(Number);
    return new Date(Date.UTC(year, month - 1, day, hour || 0)).toISOString().slice(0, 13);
  };

  const tasks = new Map();
  for (const [id, e] of p) {
    if (e.type !== 'IFCTASK') continue;
    const a = args(e.raw);
    tasks.set(id, { order: Number(str(a[3])), code: str(a[5]), name: str(a[2]), milestone: a[8] === '.T.',
      start: null, end: null, parts: [] });
  }
  for (const e of p.values()) {
    if (e.type === 'IFCRELASSIGNSTASKS') {
      const a = args(e.raw);
      const control = p.get(ref(a[7]));
      if (!control) continue;
      const c = args(control.raw);
      for (const t of refs(a[4])) {
        const task = tasks.get(t);
        if (task) { task.start = date(ref(c[8])); task.end = date(ref(c[12])); }
      }
    }
    if (e.type === 'IFCRELASSIGNSTOPROCESS') {
      const a = args(e.raw);
      const task = tasks.get(ref(a[6]));
      if (!task) continue;
      for (const part of refs(a[4])) {
        // Each part of the As Planned model is named after the design part it copies: "name_(#5715)".
        // The GlobalIds differ between the two files; this suffix does not.
        const a2 = args(p.get(part)?.raw || "''");
        const named = /\(#(\d+)\)\s*$/.exec(str(a2[2]) || '');
        const id = named ? Number(named[1]) : designId.get(str(a2[0]));
        if (id) task.parts.push(id);
      }
    }
  }

  const list = [...tasks.values()].filter(t => t.name).sort((a, b) =>
    (a.start || '').localeCompare(b.start || '') || a.order - b.order);
  return list.map(t => ({
    order: t.order, code: t.code, name: ENGLISH[t.name.trim()] || t.name.trim(), dutch: t.name.trim(),
    start: t.start, end: t.end, parts: [...new Set(t.parts)].sort((a, b) => a - b)
  }));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const [, , planned, design, out] = process.argv;
  const schedule = readSchedule(planned, design);
  writeFileSync(out, JSON.stringify({ source: 'As Planned model of Schependomlaan, Synchro work schedule', tasks: schedule }));
  const withParts = schedule.filter(t => t.parts.length);
  console.log(schedule.length + ' tasks, ' + withParts.length + ' with parts, '
    + withParts.reduce((n, t) => n + t.parts.length, 0) + ' part assignments, from '
    + schedule[0].start + ' to ' + schedule.at(-1).end);
  const untranslated = schedule.filter(t => t.name === t.dutch);
  if (untranslated.length) console.log('untranslated:', untranslated.map(t => t.dutch));
}
