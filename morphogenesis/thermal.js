// How the house works, in about twenty numbers.
//
// Form has to be enumerated: every brick needs its place. Work does not — it obeys a law with a
// handful of coefficients, and a whole year of a house follows from them. That is why the functional
// vector is short while the geometric one is enormous.
//
// What is computed here:
//   htc       heat loss coefficient, W/K — fabric plus ventilation
//   capacity  thermal capacity, J/K
//   tau       time constant, hours: how long the house takes to cool by e with the heating off
//   year      heating, electricity and water over a year
//
// And the difference that matters: the same coefficients computed twice, once from the drawing and
// once from the house as it grew. Joints that ended up a few millimetres open leak air, so the grown
// house always loses at least as much as the drawn one, never less.
//
// THIS DIFFERENCE IS NOT THE PERFORMANCE GAP. The gap in the literature is calculation against
// MEASURED consumption; this house does not exist and nothing about it has been measured. What is
// computed here is assembly deviation — at most one candidate contributor to that gap. The name
// travels with the number so it cannot be quoted as something it is not.

// Volumetric heat capacity of air, W·h per m3 per kelvin: the standard constant behind every
// ventilation heat loss calculation (density about 1.2 kg/m3, specific heat about 1000 J/kgK).
export const AIR = 0.33;

const HOURS_IN_YEAR = 8760;
const DAYS_IN_YEAR = 365;

// A real building names its materials in its own language and with its own codes:
// "03 Metselwerk - kalkzandsteen C" is Dutch for sand-lime masonry. So the genome holds a list of
// [what the name contains, conductivity], first match wins, and an unmatched material is an error
// rather than a guess — a silently assumed lambda would quietly change every heat figure.
export function conductivityOf(table, material) {
  if (!table) return null;
  if (!Array.isArray(table)) return table[material] ?? null;
  const name = String(material).toLowerCase();
  for (const [fragment, value] of table) {
    if (name.includes(String(fragment).toLowerCase())) return value;
  }
  return null;
}

// U of a part: given directly, or computed from its material layers.
// U = 1 / (Rsi + sum(thickness / conductivity) + Rse), thicknesses in millimetres.
export function uValue(part, gene) {
  if (typeof part.u === 'number') return part.u;
  const inside = gene.surfaceResistanceInside ?? 0.13;
  const outside = gene.surfaceResistanceOutside ?? 0.04;
  const layers = (part.layers || []).reduce((sum, layer) => {
    const conductivity = conductivityOf(gene.conductivity, layer.material);
    if (!conductivity) throw new Error('no conductivity in the genome for "' + layer.material + '"');
    return sum + (layer.thickness / 1000) / conductivity;
  }, 0);
  return 1 / (inside + layers + outside);
}

export function coefficients(parts, gene) {
  let fabric = 0;
  let gapArea = 0;
  for (const part of parts) {
    fabric += part.area * uValue(part, gene);
    // a joint that ended up open by `deviation` mm along `jointLength` metres is a hole of this area
    gapArea += ((part.deviation || 0) / 1000) * (part.jointLength || 0);
  }
  // A gap passes roughly its own area of air per second at the pressure a house normally sees.
  // The coefficient is ours and unmeasured: it is the one number here marked [INVENTED], and the
  // sensitivity of the result to it is reported alongside.
  const extraChanges = gene.volume > 0 ? (gapArea * 3600 * (gene.gapFlow ?? 1)) / gene.volume : 0;
  const ventilation = AIR * ((gene.airChanges ?? 0) + extraChanges) * (gene.volume ?? 0);
  const htc = fabric + ventilation;
  const capacity = (gene.capacityPerArea ?? 0) * (gene.floorArea ?? 0);
  return {
    htc, fabric, ventilation, capacity,
    tau: htc > 0 ? capacity / htc / 3600 : 0,
    extraChanges, gapArea,
    // the household genes travel with the coefficients: a year needs the people as well as the fabric
    boilerEfficiency: gene.boilerEfficiency ?? 1,
    baseLoad: gene.baseLoad ?? 0,
    residents: gene.residents ?? 0,
    waterPerPerson: gene.waterPerPerson ?? 0
  };
}

// A year by degree days: the simplest method that needs no licensed weather file, and enough for
// the coefficients. The degree-day figure carries its own source in the data.
export function year(coeffs, climate) {
  const needed = coeffs.htc * (climate.degreeDays ?? 0) * 24 * 3600;    // joules
  const efficiency = coeffs.boilerEfficiency ?? climate.boilerEfficiency ?? 1;
  const heating = needed / efficiency;
  return {
    heating,
    heatingGJ: heating / 1e9,
    electricity: ((coeffs.baseLoad ?? 0) * HOURS_IN_YEAR) / 1000,
    water: (coeffs.residents ?? 0) * (coeffs.waterPerPerson ?? 0) * DAYS_IN_YEAR,
    degreeDays: climate.degreeDays ?? 0,
    source: climate.source ?? '[OPEN]'
  };
}

export function assemblyDeviation(designed, grown) {
  const watts = Math.max(0, grown.htc - designed.htc);
  return {
    name: 'assembly deviation',
    watts,
    share: designed.htc > 0 ? (watts / designed.htc) * 100 : 0,
    note: 'not a performance gap: that one is calculation against measured use, and nothing here was measured'
  };
}
