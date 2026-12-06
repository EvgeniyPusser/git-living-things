// Checks a genome built of proteins, modules and goals
// (docs/superpowers/specs/2026-12-06-genome-proteins-design.md).
// Proteins live in section 8000 (family = kind); goals and modules in 1000–7999 (family = function),
// goals before modules inside a family. A module is made of proteins of this genome, is switched on by a
// receptor or a goal, and serves goals. No behaviour rules ("if … then") in the genome.
// Usage: node scripts/check-genome.mjs <file.json>
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const KIND_FAMILY = {
  structural: 8100, channel: 8200, receptor: 8300, enzyme: 8400, motor: 8500, signal: 8600, storage: 8700
};
export const MODULE_TYPES = ['grow', 'remove', 'attach', 'move', 'fuse', 'rebuild'];
const STATUSES = ['passport', 'norm', 'invented', 'unknown'];
const RULE = /(^|[\s,.;:«"(])(если|if)\s/i;

const familyOf = id => Math.floor(id / 100) * 100;

// A list field: reports a non-array and returns [] so the checks go on instead of throwing.
function list(e, field, problems) {
  const x = e[field];
  if (x === undefined) return [];
  if (Array.isArray(x)) return x;
  problems.push(`${e.id}: ${field} must be an array`);
  return [];
}

function checkValues(e, problems) {
  for (const val of list(e, 'values', problems)) {
    if (!val || typeof val !== 'object') { problems.push(`${e.id}: bad value ${JSON.stringify(val)}`); continue; }
    if (!STATUSES.includes(val.status)) problems.push(`${e.id}: bad status ${val.status}`);
    if (val.status === 'norm' && !/^https?:\/\//.test(val.source ?? '')) problems.push(`${e.id}: norm value without source`);
    else if (val.source && !/^https?:\/\//i.test(val.source)) problems.push(`${e.id}: source must be an http link`);
    const r = val.value;
    if (r && typeof r === 'object' && Number(r.min) > Number(r.max)) problems.push(`${e.id}: range min > max`);
  }
}

function checkModule(e, byId, problems) {
  const isProtein = id => byId.get(id)?.layer === 'protein';
  if (!MODULE_TYPES.includes(e.type)) problems.push(`${e.id}: unknown module type`);
  const parts = list(e, 'parts', problems);
  if (!parts.length) problems.push(`${e.id}: no parts`);
  for (const part of parts) {
    if (part === 'OPEN') continue;
    if (part && Array.isArray(part.oneOf)) {
      if (part.oneOf.length < 2) problems.push(`${e.id}: oneOf needs at least 2 proteins`);
      for (const id of part.oneOf) if (!isProtein(id)) problems.push(`${e.id}: part ${id} is not a protein in this genome`);
    } else if (!isProtein(part)) problems.push(`${e.id}: part ${JSON.stringify(part)} is not a protein in this genome`);
  }
  const s = e.signal;
  if (s && s.receptor !== undefined) {
    const p = byId.get(s.receptor);
    if (!p || p.layer !== 'protein' || p.kind !== 'receptor') problems.push(`${e.id}: signal ${s.receptor} is not a receptor`);
  } else if (s && s.goal !== undefined) {
    if (byId.get(s.goal)?.layer !== 'goal') problems.push(`${e.id}: signal goal ${s.goal} not found`);
  } else if (s !== 'OPEN') problems.push(`${e.id}: signal must be a receptor, a goal or OPEN`);
  const serves = list(e, 'serves', problems);
  if (!serves.length) problems.push(`${e.id}: serves no goal`);
  for (const id of serves) {
    if (byId.get(id)?.layer !== 'goal') problems.push(`${e.id}: serves ${id} which is not a goal`);
  }
  const text = [e.ru, e.en, ...list(e, 'ability', problems)].join(' \n ');
  if (RULE.test(text)) problems.push(`${e.id}: behaviour rule in text`);
}

export function checkGenome(genome) {
  const problems = [];
  if (!genome || typeof genome !== 'object') genome = {};
  const entries = Array.isArray(genome.entries) ? genome.entries.filter(e => e && typeof e === 'object') : [];
  if (!entries.length) problems.push('entries must be a non-empty array');
  if (!genome.object) problems.push('object not set');
  const families = genome.families && typeof genome.families === 'object' ? genome.families : {};
  const byId = new Map();
  for (const e of entries) {
    if (byId.has(e.id)) problems.push(`duplicate id ${e.id}`);
    else byId.set(e.id, e);
  }
  const span = new Map(); // family -> { goalMax, moduleMin }
  for (const e of entries) {
    if (!Number.isInteger(e.id)) { problems.push(`bad id ${JSON.stringify(e.id)}`); continue; }
    const fam = familyOf(e.id);
    if (e.id % 100 === 0) problems.push(`${e.id} sits on a family base`);
    if (!families[fam]) problems.push(`${e.id}: family ${fam} not named`);
    if (e.layer === 'protein') {
      if (e.id < 8000 || e.id > 8999) problems.push(`protein ${e.id} outside section 8000`);
      else if (KIND_FAMILY[e.kind] !== fam) {
        problems.push(KIND_FAMILY[e.kind] ? `${e.id}: kind ${e.kind} belongs in ${KIND_FAMILY[e.kind]}` : `${e.id}: unknown kind ${e.kind}`);
      }
    } else if (e.layer === 'goal' || e.layer === 'module') {
      if (e.id < 1000 || e.id > 7999) problems.push(`${e.id}: goals and modules belong in 1000-7999`);
      const s = span.get(fam) ?? { goalMax: -Infinity, moduleMin: Infinity };
      if (e.layer === 'goal') s.goalMax = Math.max(s.goalMax, e.id);
      else s.moduleMin = Math.min(s.moduleMin, e.id);
      span.set(fam, s);
    } else problems.push(`${e.id}: unknown layer ${e.layer}`);
    if (e.layer === 'goal' && !['project', 'free'].includes(e.tag)) problems.push(`${e.id}: tag must be project or free`);
    if (e.layer === 'module') checkModule(e, byId, problems);
    checkValues(e, problems);
  }
  for (const [fam, s] of span) if (s.goalMax > s.moduleMin) problems.push(`${fam}: goals must come before modules`);
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const file = process.argv[2];
  if (!file) { console.error('usage: node scripts/check-genome.mjs <file.json>'); process.exit(2); }
  let genome;
  try { genome = JSON.parse(readFileSync(file, 'utf8')); }
  catch (err) { console.error(`cannot read ${file}: ${err.message}`); process.exit(1); }
  let problems;
  try { problems = checkGenome(genome); }
  catch (err) { console.error(`cannot check ${file}: ${err.message}`); process.exit(1); }
  if (problems.length) { problems.forEach(p => console.log(p)); process.exit(1); }
  console.log('ok');
}
