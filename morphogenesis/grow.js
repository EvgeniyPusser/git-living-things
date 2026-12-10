// Growing a house part by part.
//
// Nothing here places a part at a stored coordinate. The rule predicts where a part belongs — on the
// planning grid, at the storey height, at a standard size — and the part is then adjusted to the gap
// it actually finds, because the parts already standing carry their own adjustments. That adjustment
// is morphogenesis: nobody wrote it down, it came out of the situation. A mason does exactly this.
//
// Three outcomes per number, and the ledger refuses a fourth:
//   the rule hit it                  -> gene
//   the rule was close, adjusted     -> morphogenesis
//   the assembly tolerance moved it  -> noise
//
// A part the rule cannot reach at all is not morphogenesis — nobody on site decided to put a window
// three metres off the grid, a person did, at a desk. Such a part becomes an EXCEPTION: its position
// is carried in the genome and counted against the genome's budget. Many exceptions mean a long
// genome and poor compression, which is the honest answer rather than a flattering one.
//
// Noise defaults to zero. The reproduction check runs without it (rules against the drawing); with it
// on, the house drifts away from the drawing, and that drift is what makes this house and not its twin.
import { values } from './genes.js';
import { createField } from './field.js';
import { createLedger } from './ledger.js';

// A small deterministic generator, so a run can be repeated exactly. Mulberry32.
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const snap = (value, step) => Math.round(value / step) * step;

export function grow(genome, model, { noise = 0, seed = 1, order: sequence = null } = {}) {
  const gene = values(genome);
  const field = createField({
    centres: gene.centres, reach: gene.reach,
    wallAbove: gene.wallAbove, openingBelow: gene.openingBelow
  });
  const ledger = createLedger({ step: gene.step ?? 1, unit: 'mm' });
  const roll = random(seed);
  const placed = [];
  const exceptions = [];
  let genomeNumbers = countGenomeNumbers(genome);

  if (!gene.centres || gene.centres.length === 0) {
    return { placed, ledger, exceptions, genomeNumbers, stopped: 'no place to start: the field has no centre' };
  }

  // Bottom-up, the way a building actually goes together: a part is placed once its neighbours stand.
  // Given a sequence (the contractor's schedule: a list of part ids), the parts grow in that order
  // instead, and the parts it does not name follow, bottom-up.
  const bottomUp = (a, b) =>
    a.placement.z - b.placement.z || a.placement.y - b.placement.y || a.placement.x - b.placement.x;
  let order = [...model.elements].sort(bottomUp);
  if (sequence) {
    const rank = new Map(sequence.map((id, index) => [id, index]));
    const key = element => rank.get(Number(String(element.id).replace('#', '')));
    order = [...order.filter(e => key(e) !== undefined).sort((a, b) => key(a) - key(b)),
      ...order.filter(e => key(e) === undefined)];
  }

  // How far the parts already standing have drifted, by axis. A new part is fitted to them, not to
  // the drawing, so the drift is what it has to absorb — and the level rule pulls it back.
  const drift = { x: 0, y: 0, z: 0 };

  for (const element of order) {
    const centre = {
      x: element.placement.x + element.size.length / 2,
      y: element.placement.y + element.size.width / 2,
      z: element.placement.z + element.size.height / 2
    };
    const reading = field.read(centre);
    // Two rules can say where a part belongs, and a builder uses whichever reference is at hand:
    //   the grid   — the drawing's module
    //   the neighbour — this part abuts the one already standing
    // The real house turned out to be almost entirely the second: only 2.8% of its coordinates sit
    // on a 1200 mm grid, because an architect does not lay a building out on a module — a room is
    // as wide as it needs to be and the next wall starts where the last one ended. Which rule
    // reached is recorded, so the two can be told apart in the result.
    const predicted = {
      x: snap(element.placement.x, gene.grid),
      y: snap(element.placement.y, gene.grid),
      z: snap(element.placement.z, gene.storeyHeight)
    };
    const by = { x: 'grid', y: 'grid', z: 'storey' };
    if (gene.neighbours !== false) {
      for (const axis of ['x', 'y', 'z']) {
        const span = axis === 'x' ? 'length' : axis === 'y' ? 'width' : 'height';
        let best = Math.abs(element.placement[axis] - predicted[axis]);
        for (const other of placed) {
          for (const edge of [other.placement[axis], other.placement[axis] + other.size[span]]) {
            const off = Math.abs(element.placement[axis] - edge);
            if (off < best) {
              best = off;
              predicted[axis] = edge;
              by[axis] = 'neighbour';
            }
          }
        }
      }
    }
    const residual = {
      x: element.placement.x - predicted.x,
      y: element.placement.y - predicted.y,
      z: element.placement.z - predicted.z
    };
    const worst = Math.max(Math.abs(residual.x), Math.abs(residual.y), Math.abs(residual.z));
    const unreachable = reading.kind === 'nothing' || worst > gene.fitTolerance;

    const placement = { angle: element.placement.angle ?? 0 };
    let numbers = 0;
    let deviation = 0;
    // The page fills its counters while the house grows, so each part carries its own tally of
    // where its numbers came from. Without it the counters could only be drawn, not counted.
    const tally = { gene: 0, morphogenesis: 0, noise: 0 };
    const put = (value, source, why) => {
      tally[source] += 1;
      return ledger.put(value, source, why);
    };

    for (const axis of ['x', 'y', 'z']) {
      let value;
      if (unreachable) {
        // carried in the genome: three numbers the rules never produced
        value = put(element.placement[axis], 'gene', 'exception carried in the genome');
      } else {
        put(predicted[axis], 'gene', by[axis] === 'neighbour'
          ? 'placed against the neighbour already standing' : 'position on the grid');
        value = predicted[axis];
        if (residual[axis] !== 0) {
          value += put(residual[axis], 'morphogenesis', 'fitted to the neighbours');
          numbers += 1;
        }
        numbers += 1;
      }
      if (noise > 0) {
        // The joint slips by its own tolerance, and then the level rule holds the run: a mason does
        // not let a course wander past the tolerance, he takes it back out on the next joint. So the
        // drift is bounded by levelTolerance however long the wall runs — which is why real walls do
        // not lean. What differs between this house and its twin is not how far it drifted but the
        // particular place each part ended up inside that bound.
        const slip = (roll() * 2 - 1) * noise;
        const held = Math.min(gene.levelTolerance, Math.max(-gene.levelTolerance, drift[axis] + slip));
        const applied = put(held - drift[axis], 'noise', 'assembly tolerance, held to level');
        drift[axis] += applied;
        value += drift[axis];
        deviation = Math.max(deviation, Math.abs(drift[axis]));
        numbers += 1;
      }
      placement[axis] = value;
    }

    if (unreachable) {
      exceptions.push(element.id);
      genomeNumbers += 3;
      numbers += 3;
    }

    // Size: a standard part out of the genome, or cut to the gap it found.
    const standard = gene.partSizes?.[element.kind];
    const size = { ...element.size };
    for (const key of ['width', 'height']) {
      if (standard && standard[key] !== undefined) {
        put(standard[key], 'gene', 'standard part size');
        numbers += 1;
        const cut = element.size[key] - standard[key];
        if (cut !== 0) {
          put(cut, 'morphogenesis', 'cut to the gap');
          numbers += 1;
        }
      } else {
        put(element.size[key], 'gene', 'size carried in the genome');
        numbers += 1;
      }
    }
    put(element.size.length, 'morphogenesis', 'run to the next part');
    numbers += 1;

    placed.push({
      id: element.id, kind: element.kind, storey: element.storey,
      placement, size, layers: element.layers, openings: element.openings,
      reading: reading.kind, centre: reading.source,
      by: unreachable ? 'exception' : by,
      source: unreachable ? 'gene' : 'morphogenesis',
      deviation, numbers, tally
    });
  }

  return { placed, ledger, exceptions, genomeNumbers, stopped: 'the field asks for nothing more' };
}

function countGenomeNumbers(genome) {
  let total = 0;
  const walk = value => {
    if (typeof value === 'number') total += 1;
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  genome.forEach(entry => walk(entry.value));
  return total;
}
