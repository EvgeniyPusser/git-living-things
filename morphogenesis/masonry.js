// One wall, brick by brick.
//
// No BIM model holds bricks: a wall in it is a layered solid with dimensions. Bricks exist only on
// the real site, and they are produced there by a rule plus a mason. So here they are produced the
// same way — from the wall and five numbers — and the last brick of every course is cut to whatever
// gap is left. That cut is nobody's drawing: it is the situation, which is what morphogenesis means.
//
// A mason will not end a course with a sliver, because a short end piece falls out. When the
// remainder comes to less than the minimum cut, he robs the brick before it and splits the two.
// That rule is why real courses end in halves and three-quarters and almost never in slivers.
export const brickArea = ({ brickLength, brickHeight, joint }) =>
  (brickLength + joint) * (brickHeight + joint);

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const insideOpening = (openings, x, z, length, height) => openings.some(hole =>
  x + length > hole.x && x < hole.x + hole.length &&
  z + height > hole.z && z < hole.z + hole.height);

export function layBricks(wall, gene, ledger, { noise = 0, seed = 1 } = {}) {
  const { brickLength, brickHeight, brickWidth, joint, bondOffset, levelTolerance, minimumCut } = gene;
  const courseHeight = brickHeight + joint;
  const courses = Math.floor(wall.size.height / courseHeight);
  const roll = random(seed);
  const bricks = [];
  let numbers = 0;
  let drift = 0;

  for (let course = 0; course < courses; course += 1) {
    const base = ledger.put(course * courseHeight, 'gene', 'course height from the genome');
    numbers += 1;
    if (noise > 0) {
      const held = Math.min(levelTolerance, Math.max(-levelTolerance, drift + (roll() * 2 - 1) * noise));
      drift += ledger.put(held - drift, 'noise', 'bed joint tolerance, held to level');
      numbers += 1;
    }
    const z = base + drift;

    // Every other course starts half a brick along. The offset is a gene, not a stored list.
    const start = ledger.put((course % 2) * brickLength * bondOffset, 'gene', 'bond offset');
    numbers += 1;

    // Lay the whole bricks of this course, then deal with what is left.
    const run = [];
    let x = start > 0 ? 0 : 0;
    if (start > 0) {
      // the course opens with the piece that fills up to the offset
      run.push({ x: 0, length: start - joint > 0 ? start - joint : start, cut: true });
      x = start;
    }
    while (x + brickLength <= wall.size.length) {
      run.push({ x, length: brickLength, cut: false });
      x += brickLength + joint;
    }
    let remainder = wall.size.length - x;
    if (remainder > 0) {
      if (remainder < minimumCut && run.length > 0) {
        // rob the brick before it and split the two, so the course does not end in a sliver
        const previous = run[run.length - 1];
        const together = previous.length + remainder;
        previous.length = ledger.put(Math.round(together / 2), 'morphogenesis', 'robbed to avoid a sliver');
        previous.cut = true;
        numbers += 1;
        x = previous.x + previous.length + joint;
        remainder = wall.size.length - x;
      }
      run.push({ x, length: ledger.put(remainder, 'morphogenesis', 'cut to the gap at the end of the course'), cut: true });
      numbers += 1;
    }

    for (const piece of run) {
      if (insideOpening(wall.openings || [], piece.x, z, piece.length, brickHeight)) continue;
      const placedX = ledger.put(piece.x, piece.cut ? 'morphogenesis' : 'gene',
        piece.cut ? 'placed after a cut piece' : 'brick length from the genome');
      numbers += 1;
      bricks.push({ course, x: placedX, z, length: piece.length, height: brickHeight,
        width: brickWidth, cut: piece.cut });
    }
  }

  return { bricks, courses, numbers };
}
