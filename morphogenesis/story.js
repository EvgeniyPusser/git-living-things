// The words under the growing house: what is being built now, and where each part's numbers came from.
// Everything said here is read off the grown result (grow.js) — nothing is a summary written by hand.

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
