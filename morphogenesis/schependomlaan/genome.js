// The genome of a real house: Schependomlaan, Nijmegen.
//
// Every value here was read out of the building itself (morphogenesis/schependomlaan/model.json,
// 3192 elements), not chosen to make the result look good. Where a number is the most common value
// in the house, the source says so and gives the count.
//
// The address of a gene is organ / kind / number, the nine organs of docs/object-frame.md, and each
// gene also names the task it answers from docs/patterns/patterns-v1.md. The code never looks a gene
// up by address — it reads the short key — but the address is how this house can be compared with a
// road, a composite panel or a robot hand.
//
// The source model: Dataset Schependomlaan, TU Eindhoven (ISBE) with Hendriks Bouw en Ontwikkeling,
// ROOT, TNO and RAAMAC, Creative Commons Attribution 4.0.
const gene = (address, task, key, label, value, unit, source, kind = 'free') =>
  ({ address, task, key, label, value, unit, source, kind });

export const genome = [
  // --- the field: what tells a part where it is ------------------------------------------------
  gene('nerves/body/1', 'notice', 'centres', 'Morphogenetic centres',
    [{ key: 'c1', at: { x: 0, y: 0, z: 0 } }, { key: 'c2', at: { x: 30000, y: -10000, z: 6000 } }],
    'mm', 'placed on the two wings of the building (model bbox) [INVENTED]', 'project'),
  gene('nerves/limit/1', 'notice', 'reach', 'How far a centre reaches', 90000, 'mm',
    'the building box is 101 x 62 m; a centre has to cover its own wing [INVENTED]', 'project'),
  gene('nerves/behaviour/1', 'notice', 'wallAbove', 'Field above which material goes in', 0.05, '—',
    '[INVENTED]'),
  gene('nerves/behaviour/2', 'notice', 'openingBelow', 'Field below which an opening is left', 0.01, '—',
    '[INVENTED]'),

  // --- placement: how a part finds its place ----------------------------------------------------
  gene('body/body/1', 'manufacture', 'grid', 'Planning grid', 100, 'mm',
    'the grid that most coordinates sit on: 15.8% at 100 mm, against 2.8% at 1200 mm (model)', 'project'),
  gene('body/body/2', 'manufacture', 'storeyHeight', 'Storey height', 3000, 'mm',
    'slab levels run -400, 2600, 5600, 8900, 11600: a 3000 mm step (model)', 'project'),
  gene('body/limit/1', 'manufacture', 'fitTolerance', 'How far a rule may reach to still count', 60, 'mm',
    'half the thinnest common wall; beyond it a rule is not explaining the part [INVENTED]'),
  gene('body/limit/2', 'manufacture', 'levelTolerance', 'How far a run may drift before it is pulled back',
    5, 'mm', 'ordinary levelling tolerance in masonry [INVENTED]'),
  gene('memory/body/1', 'prove', 'step', 'Quantisation the bits are counted at', 1, 'mm',
    'the millimetre the model itself is written in'),
  gene('nerves/behaviour/3', 'notice', 'neighbours', 'Place a part against the neighbour standing', true, '—',
    'the house is not on a module: a part abuts the part before it (model)'),

  // --- the parts themselves: standard sizes --------------------------------------------------
  gene('body/body/3', 'manufacture', 'partSizes', 'Standard sizes of a part',
    {
      wall: { width: 100, height: 2700 },
      slab: { width: 5400, height: 260 },
      window: { width: 100, height: 1400 },
      door: { width: 100, height: 2100 },
      beam: { width: 200, height: 400 },
      column: { width: 300, height: 2700 },
      covering: { width: 100, height: 2700 },
      railing: { width: 50, height: 1000 },
      stair: { width: 1000, height: 3000 },
      member: { width: 100, height: 1000 }
    },
    'mm', 'the most common value of each in the house: wall width 100 mm in 476 of 930 walls, ' +
    'wall height 2700 mm in 305 (model)'),

  // --- how the house works ---------------------------------------------------------------------
  // The house names its own materials, in Dutch and with the builder's codes. Each line matches by
  // what the name contains; the values are the ordinary published design figures for these materials
  // (ISO 10456 and the Dutch practice built on it). An unmatched material is an error, not a guess.
  gene('blood/body/1', 'energy', 'conductivity', 'Conductivity of the materials',
    [
      ['kalkzandsteen', 1.0],            // sand-lime masonry
      ['baksteen', 0.9],                 // clay facing brick
      ['metselwerk', 0.9],               // masonry, unspecified
      ['beton gewapend', 2.0],           // reinforced concrete
      ['beton ongewapend', 1.7],         // plain concrete
      ['beton', 1.9],
      ['cementdekvloer', 1.4],           // cement screed
      ['hardhout', 0.17],
      ['multiplex', 0.13],
      ['spaanplaat', 0.14],
      ['hout', 0.15],
      ['eps', 0.036],
      ['glaswol', 0.035],
      ['isolatie', 0.035],               // any other insulation
      ['gipsblokken', 0.35],
      ['scheidingswand', 0.25],          // light partition, taken as plasterboard
      ['lucht', 0.025],                  // a cavity, taken as still air [INVENTED: a cavity is a resistance, not a lambda]
      ['schoonloopmat', 0.06]            // entrance mat [INVENTED]
    ],
    'W/mK', 'published design values for these materials (ISO 10456 and Dutch practice); ' +
    'the names are the ones the house itself uses'),
  gene('blood/body/4', 'energy', 'windowU', 'Window U-value', 1.65, 'W/m2K',
    'double glazing of the period; the model carries no layers for glazing [INVENTED]'),
  gene('blood/body/5', 'energy', 'doorU', 'Door U-value', 2.0, 'W/m2K',
    'an ordinary insulated external door [INVENTED]'),
  gene('blood/body/6', 'energy', 'floorArea', 'Floor area of the house', 4874, 'm2',
    'the slabs of the model add up to this (model)'),
  gene('blood/body/7', 'energy', 'volume', 'Volume inside', 13100, 'm3',
    'floor area times a 2.7 m storey height (model)'),
  gene('blood/body/2', 'energy', 'airChanges', 'Air changes an hour, by design', 0.5, '1/h',
    'the usual design figure for a dwelling [INVENTED]'),
  gene('blood/body/3', 'energy', 'capacityPerArea', 'Thermal capacity per square metre of floor',
    60000, 'J/m2K', 'a heavy building: concrete floors and sand-lime walls [INVENTED]'),
  gene('blood/limit/1', 'energy', 'gapFlow', 'How much air a millimetre of open joint passes', 1, '—',
    'ours and unmeasured; the result is reported together with its sensitivity [INVENTED]'),
  gene('blood/behaviour/1', 'energy', 'boilerEfficiency', 'Boiler efficiency', 0.9, '—',
    'an ordinary condensing boiler [INVENTED]'),
  gene('brain/behaviour/1', 'when', 'residents', 'People living here', 2, 'people',
    'an average Dutch household [INVENTED]'),
  gene('brain/behaviour/2', 'when', 'baseLoad', 'Standing electrical load', 85, 'W',
    'about 2500 kWh a year, the Dutch household average [INVENTED]'),
  gene('brain/behaviour/3', 'when', 'waterPerPerson', 'Water a person a day', 129, 'l',
    'the Dutch average [INVENTED]'),

  // --- masonry: the one wall that grows brick by brick -----------------------------------------
  gene('body/body/4', 'manufacture', 'brickLength', 'Brick length', 210, 'mm', 'waalformaat'),
  gene('body/body/5', 'manufacture', 'brickHeight', 'Brick height', 50, 'mm', 'waalformaat'),
  gene('body/body/6', 'manufacture', 'brickWidth', 'Brick width', 100, 'mm', 'waalformaat'),
  gene('body/body/7', 'manufacture', 'joint', 'Joint thickness', 10, 'mm', 'ordinary mortar joint'),
  gene('body/behaviour/1', 'manufacture', 'bondOffset', 'Offset of every other course', 0.5, '—',
    'half-brick bond'),
  gene('body/limit/3', 'manufacture', 'minimumCut', 'Shortest piece that may end a course', 50, 'mm',
    'shorter than this falls out of the wall [INVENTED]')
];

export default genome;
