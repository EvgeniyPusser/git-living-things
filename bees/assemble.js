// Birth in the hive: the hive reads a newborn's genome and builds its body, slot by slot.
//
// The gene says what each slot needs and how many. The situation in the hive decides what is actually fitted:
// a used part from a dead drone is taken first when its wear is within the gene's limit — the closed cycle of the
// death-and-recycling card — and a new part otherwise. Fitting slips by the hive's tolerance when noise is on.
// Every number of the body goes into the ledger with its one origin: gene, morphogenesis or noise
// (morphogenesis/ledger.js refuses a fourth).
import { values } from '../morphogenesis/genes.js';
import { createLedger } from '../morphogenesis/ledger.js';

// A small deterministic generator, so a birth can be repeated exactly (Mulberry32, as in morphogenesis/grow.js).
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A hive that has only new parts: exactly what the genome asks for.
export function newStock(genome) {
  const stock = [];
  for (const s of values(genome).slots) {
    for (let i = 0; i < s.count; i += 1) {
      stock.push({ id: 'new-' + s.slot + '-' + (i + 1), part: s.slot, mass_g: s.mass_g, wear: 0 });
    }
  }
  return stock;
}

export function assemble(genome, stock, { noise = 0, seed = 1 } = {}) {
  const gene = values(genome);
  const ledger = createLedger({ step: 0.1, unit: 'g' });
  const roll = random(seed);
  const left = [...stock];
  const body = {};
  const steps = [];
  const missing = [];
  const plan = new Map(gene.slots.map(s => [s.slot, s]));

  for (const slot of gene.assemblyOrder) {
    const want = plan.get(slot);
    body[slot] = [];
    ledger.put(want.count, 'gene', 'how many parts the slot needs');
    for (let n = 0; n < want.count; n += 1) {
      const used = left.filter(p => p.part === slot && p.wear > 0 && p.wear <= gene.usedPartWearLimit)
        .sort((a, b) => a.wear - b.wear);
      const fresh = left.filter(p => p.part === slot && p.wear === 0);
      const chosen = used[0] || fresh[0] || null;
      if (!chosen) {
        if (!missing.includes(slot)) missing.push(slot);
        steps.push({ slot, part: want.part, chosen: null, source: 'gene',
          why: 'the gene asks for a ' + want.part + ', and the hive has none' });
        continue;
      }
      left.splice(left.indexOf(chosen), 1);
      let source;
      let why;
      if (chosen.wear > 0) {
        source = 'morphogenesis';
        ledger.put(chosen.mass_g, 'morphogenesis', 'a used part from the hive');
        ledger.put(chosen.wear, 'morphogenesis', 'the wear it brings');
        why = 'a used part from a dead drone, wear ' + Math.round(chosen.wear * 100) + '% — within the gene’s limit of '
          + Math.round(gene.usedPartWearLimit * 100) + '%, so the hive takes it first';
      } else {
        source = 'gene';
        ledger.put(chosen.mass_g, 'gene', 'a new part as the gene specifies');
        why = 'a new part, exactly as the gene specifies';
      }
      let slip_mm = 0;
      if (noise > 0) {
        slip_mm = Math.round((roll() * 2 - 1) * noise * gene.assemblyTolerance_mm * 1000) / 1000;
        ledger.put(slip_mm, 'noise', 'fitted off its place by the hive’s tolerance');
      }
      const fitted = { id: chosen.id, part: slot, mass_g: chosen.mass_g, wear: chosen.wear, slip_mm };
      body[slot].push(fitted);
      steps.push({ slot, part: want.part, chosen: fitted, source, why });
    }
  }
  return { body, steps, ledger, missing };
}
