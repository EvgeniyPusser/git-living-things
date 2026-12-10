// A genome is an array of addressed genes. The address is organ / kind / number, the nine organs of
// docs/object-frame.md, and every gene also names the task it answers (docs/patterns/patterns-v1.md).
// That addressing is for people and for comparing objects; the code reads genes by their short key,
// so values() folds the array into a flat lookup once, at the start of a growth run.
export const ORGANS = ['body and skeleton', 'senses', 'nerves', 'brain', 'blood and metabolism',
  'immunity and healing', 'memory and genes', 'growth', 'movement'];

export const ORGAN_KEYS = ['body', 'senses', 'nerves', 'brain', 'blood', 'immunity', 'memory', 'growth', 'movement'];

export function values(genome) {
  const flat = {};
  for (const gene of genome) {
    if (Object.hasOwn(flat, gene.key)) throw new Error('two genes carry the key ' + gene.key);
    flat[gene.key] = gene.value;
  }
  return flat;
}

// How many numbers a genome holds. A gene whose value is a list or an object counts every number
// inside it: the budget of 500 is a budget of numbers, not of genes.
export function countNumbers(value) {
  if (typeof value === 'number') return 1;
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countNumbers(item), 0);
  if (value && typeof value === 'object') {
    return Object.values(value).reduce((sum, item) => sum + countNumbers(item), 0);
  }
  return 0;
}
