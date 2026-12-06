// Links inside a genome of proteins, modules and goals: what to light up when one entry is chosen.
// protein → modules that contain it → goals they serve; goal → modules serving or signalled by it → their proteins;
// module → its proteins (with alternatives and the signal receptor) and its goals.

export function proteinsOf(module) {
  const ids = [];
  for (const part of module.parts ?? []) {
    if (Number.isInteger(part)) ids.push(part);
    else if (part && Array.isArray(part.oneOf)) ids.push(...part.oneOf);
  }
  if (Number.isInteger(module.signal?.receptor)) ids.push(module.signal.receptor);
  return ids;
}

export function related(genome, id) {
  const entries = genome.entries ?? [];
  const byId = new Map(entries.map(e => [e.id, e]));
  const modules = entries.filter(e => e.layer === 'module');
  const out = new Set();
  const addModule = m => {
    out.add(m.id);
    proteinsOf(m).forEach(p => out.add(p));
    (m.serves ?? []).forEach(goal => out.add(goal));
  };
  const entry = byId.get(id);
  if (!entry) return out;
  if (entry.layer === 'module') addModule(entry);
  if (entry.layer === 'protein') {
    for (const m of modules) if (proteinsOf(m).includes(id)) { out.add(m.id); (m.serves ?? []).forEach(goal => out.add(goal)); }
  }
  if (entry.layer === 'goal') {
    for (const m of modules) if ((m.serves ?? []).includes(id) || m.signal?.goal === id) addModule(m);
  }
  out.delete(id);
  return out;
}
