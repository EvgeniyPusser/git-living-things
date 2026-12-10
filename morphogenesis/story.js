// The words under the growing house: what is being built now, and where each part's numbers came from.
// Everything said here is read off the grown result (grow.js) — nothing is a summary written by hand.

// The slab levels of this house (genome: storeyHeight, read from the model: -400, 2600, 5600, 8900,
// 11600 mm). A part belongs to the level its base stands on, with 50 mm to spare for the slab itself.
const LEVELS = [
  { name: 'The foundation', below: -450 },
  { name: 'The ground floor', below: 2550 },
  { name: 'The first floor', below: 5550 },
  { name: 'The second floor', below: 8850 },
  { name: 'The third floor', below: 11550 },
  { name: 'The roof', below: Infinity }
];

const KIND = {
  wall: ['wall', 'walls'], covering: ['finish', 'finishes'], slab: ['floor slab', 'floor slabs'],
  window: ['window', 'windows'], door: ['door', 'doors'], beam: ['beam', 'beams'],
  railing: ['railing', 'railings'], column: ['column', 'columns'], stair: ['stair', 'stairs'],
  member: ['member', 'members']
};
const kindName = (kind, n = 1) => (KIND[kind] || [kind, kind + 's'])[n === 1 ? 0 : 1];
const mm = value => Math.round(value).toLocaleString('en-GB');
const count = n => n.toLocaleString('en-GB');
const AXIS = { x: 'along the length', y: 'across', z: 'in height' };
const list = words => words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' and ' + words.at(-1);

export function levelOf(part) {
  return LEVELS.findIndex(level => part.placement.z < level.below);
}

// The grown parts, in the order they grew, cut into chapters by level. The order is bottom-up, so
// each chapter is one unbroken run.
export function chapters(placed) {
  const out = [];
  placed.forEach((part, index) => {
    const level = levelOf(part);
    if (!out.length || out.at(-1).level !== level) {
      out.push({ level, name: LEVELS[level].name, from: index, to: index, kinds: {}, exceptions: 0,
        tally: { gene: 0, morphogenesis: 0, noise: 0 } });
    }
    const chapter = out.at(-1);
    chapter.to = index + 1;
    chapter.kinds[part.kind] = (chapter.kinds[part.kind] || 0) + 1;
    if (part.by === 'exception') chapter.exceptions += 1;
    for (const source of Object.keys(chapter.tally)) chapter.tally[source] += part.tally[source];
  });
  return out;
}

export function chapterText(chapter, number, total) {
  const parts = chapter.to - chapter.from;
  const kinds = Object.entries(chapter.kinds).sort((a, b) => b[1] - a[1])
    .map(([kind, n]) => count(n) + ' ' + kindName(kind, n));
  const numbers = chapter.tally.gene + chapter.tally.morphogenesis + chapter.tally.noise;
  const share = source => Math.round((chapter.tally[source] / numbers) * 100) + '%';
  const lines = [
    count(parts) + ' parts: ' + kinds.join(', ') + '.',
    'Their ' + count(numbers) + ' numbers: ' + share('gene') + ' from the gene, ' + share('morphogenesis')
      + ' fitted to what already stands' + (chapter.tally.noise ? ', ' + share('noise') + ' slipped on site' : '') + '.',
    chapter.exceptions
      ? count(chapter.exceptions) + (chapter.exceptions === 1 ? ' part' : ' parts')
        + ' no rule could reach: written into the genome one by one.'
      : 'Every part here was reached by a rule.'
  ];
  return { title: 'Chapter ' + number + ' of ' + total + ' · ' + chapter.name, lines };
}

// One part, told plainly: what it is, how it found its place, where its size came from.
export function partText(part, gene) {
  const s = part.size;
  // the size is the part's box in the model: length × thickness × height
  const title = '#' + String(part.id).replace('#', '') + ' · ' + kindName(part.kind) + ' · box '
    + mm(s.length) + ' × ' + mm(s.width) + ' × ' + mm(s.height) + ' mm';
  const lines = [];
  if (part.by === 'exception') {
    lines.push('No rule reached it. Its place is written into the genome as three numbers — a person decided it at a desk.');
  } else {
    const against = Object.keys(AXIS).filter(axis => part.by[axis] === 'neighbour');
    const onGrid = Object.keys(AXIS).filter(axis => part.by[axis] === 'grid');
    const onStorey = part.by.z === 'storey';
    if (against.length) lines.push('Placed against a part already standing, ' + list(against.map(a => AXIS[a])) + '.');
    if (onGrid.length) lines.push('On the ' + mm(gene.grid) + ' mm planning grid of the gene, ' + list(onGrid.map(a => AXIS[a])) + '.');
    if (onStorey) lines.push('On the storey level of the gene: a ' + mm(gene.storeyHeight) + ' mm step.');
  }
  const standard = gene.partSizes?.[part.kind];
  if (standard) {
    const cut = ['width', 'height'].filter(key => standard[key] !== undefined && Math.round(s[key]) !== standard[key]);
    if (!cut.length) lines.push('Its thickness and height are the standard ' + kindName(part.kind) + ' of the gene: '
      + mm(standard.width) + ' × ' + mm(standard.height) + ' mm.');
    else lines.push('Cut to the gap it found: ' + cut.map(key => mm(s[key]) + ' mm ' + (key === 'width' ? 'thick' : 'high')
      + ' instead of the standard ' + mm(standard[key])).join(', ') + '.');
  }
  lines.push('Its length is simply how far it ran until the next part: morphogenesis.');
  if (part.deviation) lines.push('On site it slipped ' + part.deviation.toFixed(1) + ' mm, and the level rule held it there.');
  const t = part.tally;
  lines.push(count(t.gene + t.morphogenesis + t.noise) + ' numbers: ' + t.gene + ' from the gene, '
    + t.morphogenesis + ' from morphogenesis' + (t.noise ? ', ' + t.noise + ' from the site' : '') + '.');
  return { title, lines };
}
