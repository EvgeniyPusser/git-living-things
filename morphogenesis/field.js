// The positional field: what tells a part where it is.
//
// A mason knows where the wall goes from a string line and a plumb bob. A cell knows from a gradient:
// a signal falls off from a source, and the cell reads its place off the number. Wolpert called it
// positional information (1969). Nothing in our objects had it until now: the birth cell has
// morphogenetic centres c1 and c2, but no part could read them.
//
// The field is deliberately simple. Every centre contributes a value that falls off linearly to zero
// at `reach`; the contributions add up and are capped at one, because more centres must not make
// matter denser than material. Two thresholds cut the result into what a part needs to know:
//
//   value >= wallAbove                     material goes here
//   openingBelow <= value <  wallAbove     an opening: material is left out on purpose
//   0 < value < openingBelow               the edge of the object
//   value == 0                             outside; nothing is built
//
// `source` names the nearest centre, so a part can say which centre it grew from.
export function createField({ centres, reach, wallAbove, openingBelow }) {
  if (!(reach > 0)) throw new Error('the field needs a reach greater than zero');
  if (!(wallAbove > openingBelow)) throw new Error('wallAbove must stand above openingBelow');

  const distance = (point, at) =>
    Math.hypot(point.x - at.x, point.y - at.y, (point.z ?? 0) - (at.z ?? 0));

  return {
    read(point) {
      let value = 0;
      let source = null;
      let nearest = Infinity;
      for (const centre of centres) {
        const away = distance(point, centre.at);
        if (away < nearest) {
          nearest = away;
          source = centre.key;
        }
        if (away < reach) value += 1 - away / reach;
      }
      value = Math.min(value, 1);
      if (value <= 0) return { kind: 'nothing', value: 0, source: centres.length ? source : null };
      const kind = value >= wallAbove ? 'wall' : value >= openingBelow ? 'opening' : 'edge';
      return { kind, value, source };
    }
  };
}
