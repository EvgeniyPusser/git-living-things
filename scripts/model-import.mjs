// Read a real house out of an IFC file, with no dependencies.
//
// Usage: node scripts/model-import.mjs <file.ifc> <out.json>
//
// This is a narrow subset parser, and it is deliberately blunt about geometry. A real architectural
// export (ArchiCAD, in the model we use) writes most elements as IfcFacetedBrep — explicit faces —
// and only a few as extruded rectangles. Chasing profiles would read a tenth of the building. So the
// size of a part is taken as the box around every point its representation reaches, transformed by
// its chain of placements. For what we measure — where a part stands and how big it is — a box is
// the right answer, and it works for every representation the file contains.
//
// The one rule that must not be bent: a product the parser does not understand is COUNTED BY NAME,
// never dropped. The share of the house "coming from the genome" would be flattered by every element
// that quietly went missing, so the count is what keeps the measurement honest.
import { readFileSync, writeFileSync } from 'node:fs';

const KINDS = {
  IFCWALL: 'wall', IFCWALLSTANDARDCASE: 'wall', IFCSLAB: 'slab', IFCROOF: 'roof',
  IFCWINDOW: 'window', IFCDOOR: 'door', IFCCOLUMN: 'column', IFCBEAM: 'beam',
  IFCSTAIR: 'stair', IFCSTAIRFLIGHT: 'stair', IFCCOVERING: 'covering', IFCPLATE: 'plate',
  IFCMEMBER: 'member', IFCFOOTING: 'footing', IFCCURTAINWALL: 'curtainwall',
  IFCRAILING: 'railing'
};
// Products that exist in a file but are not building fabric: they are counted, not read.
const NOT_FABRIC = new Set(['IFCSITE', 'IFCBUILDING', 'IFCBUILDINGSTOREY', 'IFCSPACE',
  'IFCOPENINGELEMENT', 'IFCANNOTATION', 'IFCGRID', 'IFCPROXY']);

// What counts as a product of this building is decided by the file, not by its names. Everything
// physically in the building is listed by IfcRelContainedInSpatialStructure, so that list IS the
// product list. Guessing from the entity name looked simpler and was wrong: "IFCCOMPOSITECURVE"
// holds the letters of "SITE", and 3461 curves were counted as building products, which pushed the
// unread share to 65% of a file that is in fact almost fully read.
function productIds(entities) {
  const ids = new Set();
  for (const [, entity] of entities) {
    if (entity.type !== 'IFCRELCONTAINEDINSPATIALSTRUCTURE') continue;
    for (const id of references(split(entity.args)[4])) ids.add(id);
  }
  return ids;
}

export function countProducts(text) {
  const entities = index(text);
  let count = 0;
  for (const id of productIds(entities)) {
    const entity = entities.get(id);
    if (entity && !NOT_FABRIC.has(entity.type)) count += 1;
  }
  return count;
}

// --- the file as entities -------------------------------------------------------------------

// IFC-SPF statements end with a semicolon and may run over many lines. Semicolons and apostrophes
// inside quoted strings have to be stepped over, or the file falls apart at the first Dutch name.
function* statements(text) {
  const body = text.slice(Math.max(0, text.indexOf('DATA;')));
  let i = 0;
  let start = 0;
  let quoted = false;
  while (i < body.length) {
    const char = body[i];
    if (quoted) {
      if (char === "'") quoted = body[i + 1] === "'" ? (i += 1, true) : false;
    } else if (char === "'") quoted = true;
    // A comment may sit between statements. Leaving it in front of the next one stops it being
    // recognised at all, and every entity after it disappears — which is how this was found.
    else if (char === '/' && body[i + 1] === '*') {
      const end = body.indexOf('*/', i + 2);
      if (end === -1) break;
      if (start <= i) start = end + 2;
      i = end + 1;
    } else if (char === ';') {
      const raw = body.slice(start, i);
      const match = /^\s*#(\d+)\s*=\s*([A-Z0-9_]+)\s*\(([\s\S]*)\)\s*$/.exec(raw);
      if (match) yield [Number(match[1]), match[2], match[3]];
      start = i + 1;
    }
    i += 1;
  }
}

function index(text) {
  const entities = new Map();
  for (const [id, type, args] of statements(text)) entities.set(id, { type, args });
  return entities;
}

// Split an argument list on commas at depth zero, respecting quoted strings.
function split(args) {
  const parts = [];
  let depth = 0;
  let quoted = false;
  let start = 0;
  for (let i = 0; i < args.length; i += 1) {
    const char = args[i];
    if (quoted) {
      if (char === "'") quoted = args[i + 1] === "'" ? (i += 1, true) : false;
    } else if (char === "'") quoted = true;
    else if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (char === ',' && depth === 0) {
      parts.push(args.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(args.slice(start).trim());
  return parts;
}

const reference = token => (token && token[0] === '#' ? Number(token.slice(1)) : null);
const references = token => [...String(token).matchAll(/#(\d+)/g)].map(m => Number(m[1]));
const text = token => (token && token[0] === "'" ? token.slice(1, -1).replace(/''/g, "'") : null);
const numbers = token => [...String(token).matchAll(/-?\d+\.?\d*(?:[eE][-+]?\d+)?/g)].map(Number);

// --- placements -----------------------------------------------------------------------------

const unit = v => {
  const length = Math.hypot(v[0], v[1], v[2]);
  return length ? [v[0] / length, v[1] / length, v[2] / length] : [0, 0, 1];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// An axis placement is an origin plus a z axis and an x axis; the y axis follows. The result is a
// frame applied as: world = origin + x * local.x + y * local.y + z * local.z.
function frameOf(entities, id) {
  const identity = { origin: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  const entity = id && entities.get(id);
  if (!entity || !entity.type.startsWith('IFCAXIS2PLACEMENT')) return identity;
  const parts = split(entity.args);
  const point = entities.get(reference(parts[0]));
  const origin = point ? numbers(point.args).slice(0, 3) : [0, 0, 0];
  while (origin.length < 3) origin.push(0);
  const axisEntity = entities.get(reference(parts[1]));
  const refEntity = entities.get(reference(parts[2]));
  const z = axisEntity ? unit(numbers(axisEntity.args).slice(0, 3)) : [0, 0, 1];
  let x = refEntity ? unit(numbers(refEntity.args).slice(0, 3)) : [1, 0, 0];
  const dot = x[0] * z[0] + x[1] * z[1] + x[2] * z[2];
  x = unit([x[0] - dot * z[0], x[1] - dot * z[1], x[2] - dot * z[2]]);
  return { origin, x, y: cross(z, x), z };
}

// A transformation operator: three axes, a scale and a local origin, each of which may be missing
// and then takes its default. IfcCartesianTransformationOperator3D(Axis1, Axis2, LocalOrigin, Scale, Axis3).
function operatorOf(entities, id) {
  const identity = { origin: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], scale: 1 };
  const entity = id && entities.get(id);
  if (!entity || !entity.type.startsWith('IFCCARTESIANTRANSFORMATIONOPERATOR')) return identity;
  const parts = split(entity.args);
  const direction = (token, fallback) => {
    const found = entities.get(reference(token));
    return found ? unit(numbers(found.args).slice(0, 3)) : fallback;
  };
  const point = entities.get(reference(parts[2]));
  const origin = point ? numbers(point.args).slice(0, 3) : [0, 0, 0];
  while (origin.length < 3) origin.push(0);
  const x = direction(parts[0], [1, 0, 0]);
  const z = direction(parts[4], [0, 0, 1]);
  const y = direction(parts[1], cross(z, x));
  const scale = numbers(parts[3])[0];
  return { origin, x, y, z, scale: Number.isFinite(scale) && scale !== 0 ? scale : 1 };
}

const apply = (frame, p) => [
  frame.origin[0] + frame.x[0] * p[0] + frame.y[0] * p[1] + frame.z[0] * p[2],
  frame.origin[1] + frame.x[1] * p[0] + frame.y[1] * p[1] + frame.z[1] * p[2],
  frame.origin[2] + frame.x[2] * p[0] + frame.y[2] * p[1] + frame.z[2] * p[2]
];

// The chain of local placements, from the element up to the site, composed into one frame.
function placementOf(entities, id, seen = new Set()) {
  const identity = { origin: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  const entity = id && entities.get(id);
  if (!entity || entity.type !== 'IFCLOCALPLACEMENT' || seen.has(id)) return identity;
  seen.add(id);
  const parts = split(entity.args);
  const parent = placementOf(entities, reference(parts[0]), seen);
  const own = frameOf(entities, reference(parts[1]));
  return {
    origin: apply(parent, own.origin),
    x: apply({ ...parent, origin: [0, 0, 0] }, own.x),
    y: apply({ ...parent, origin: [0, 0, 0] }, own.y),
    z: apply({ ...parent, origin: [0, 0, 0] }, own.z)
  };
}

// --- geometry: the box around every point a representation reaches -----------------------------

function collectPoints(entities, id, into, seen, depth = 0) {
  if (!id || seen.has(id) || depth > 40) return;
  seen.add(id);
  const entity = entities.get(id);
  if (!entity) return;
  if (entity.type === 'IFCCARTESIANPOINT') {
    const value = numbers(entity.args);
    into.push([value[0] ?? 0, value[1] ?? 0, value[2] ?? 0]);
    return;
  }
  // A rectangle profile carries its size as numbers rather than as points: turn it into corners.
  // The profile is centred on its own 2D position, which is not always the origin — the real model
  // holds 88 of these — so the position is read and the corners are moved onto it.
  if (entity.type === 'IFCRECTANGLEPROFILEDEF') {
    const parts = split(entity.args);
    const half = numbers(parts[3] + ',' + parts[4]);
    const [x, y] = [half[0] / 2, half[1] / 2];
    const position = entities.get(reference(parts[2]));
    let [atX, atY] = [0, 0];
    if (position && position.type === 'IFCAXIS2PLACEMENT2D') {
      const point = entities.get(reference(split(position.args)[0]));
      if (point) [atX = 0, atY = 0] = numbers(point.args);
    }
    into.push([atX - x, atY - y, 0], [atX + x, atY - y, 0], [atX + x, atY + y, 0], [atX - x, atY + y, 0]);
    return;
  }
  // An extrusion takes its profile up by a depth along a direction.
  if (entity.type === 'IFCEXTRUDEDAREASOLID') {
    const parts = split(entity.args);
    const profile = [];
    collectPoints(entities, reference(parts[0]), profile, new Set(), depth + 1);
    const frame = frameOf(entities, reference(parts[1]));
    const directionEntity = entities.get(reference(parts[2]));
    const direction = directionEntity ? unit(numbers(directionEntity.args).slice(0, 3)) : [0, 0, 1];
    const depthValue = numbers(parts[3])[0] ?? 0;
    for (const point of profile) {
      const base = apply(frame, point);
      into.push(base, [
        base[0] + direction[0] * depthValue,
        base[1] + direction[1] * depthValue,
        base[2] + direction[2] * depthValue
      ]);
    }
    return;
  }
  // A mapped item re-uses one representation in many places — 899 times in the real model. Its
  // points live in the mapping's own frame, and the target operator carries the move to where this
  // copy actually stands. Ignoring the operator leaves foundation beams sixteen metres underground.
  if (entity.type === 'IFCMAPPEDITEM') {
    const parts = split(entity.args);
    const map = entities.get(reference(parts[0]));
    if (!map) return;
    const mapParts = split(map.args);
    const local = [];
    collectPoints(entities, reference(mapParts[1]), local, new Set(), depth + 1);
    const origin = frameOf(entities, reference(mapParts[0]));
    const target = operatorOf(entities, reference(parts[1]));
    for (const point of local) {
      const inMap = apply(origin, point);
      into.push([
        target.origin[0] + target.scale * (target.x[0] * inMap[0] + target.y[0] * inMap[1] + target.z[0] * inMap[2]),
        target.origin[1] + target.scale * (target.x[1] * inMap[0] + target.y[1] * inMap[1] + target.z[1] * inMap[2]),
        target.origin[2] + target.scale * (target.x[2] * inMap[0] + target.y[2] * inMap[1] + target.z[2] * inMap[2])
      ]);
    }
    return;
  }
  for (const next of references(entity.args)) collectPoints(entities, next, into, seen, depth + 1);
}

const boxOf = points => points.reduce((box, p) => ({
  min: { x: Math.min(box.min.x, p[0]), y: Math.min(box.min.y, p[1]), z: Math.min(box.min.z, p[2]) },
  max: { x: Math.max(box.max.x, p[0]), y: Math.max(box.max.y, p[1]), z: Math.max(box.max.z, p[2]) }
}), { min: { x: Infinity, y: Infinity, z: Infinity }, max: { x: -Infinity, y: -Infinity, z: -Infinity } });

// --- the model ---------------------------------------------------------------------------------

export function readModel(source) {
  const raw = typeof source === 'string' ? readFileSync(source, 'utf8') : source.text;
  const entities = index(raw);

  // millimetres unless the file says otherwise; everything downstream is in millimetres
  let scale = 1;
  let units = 'mm';
  for (const [, entity] of entities) {
    if (entity.type === 'IFCSIUNIT' && entity.args.includes('.LENGTHUNIT.')) {
      if (entity.args.includes('.MILLI.')) { scale = 1; units = 'mm'; }
      else if (entity.args.includes('.METRE.')) { scale = 1000; units = 'm, read as mm'; }
      break;
    }
  }

  // which storey holds which element, and which openings void which element
  const storeyOf = new Map();
  const openingsOf = new Map();
  const materialOf = new Map();
  const externalOf = new Map();
  const quantitiesOf = new Map();
  for (const [, entity] of entities) {
    if (entity.type === 'IFCRELCONTAINEDINSPATIALSTRUCTURE') {
      const parts = split(entity.args);
      const storey = entities.get(reference(parts[5]));
      const name = storey ? text(split(storey.args)[2]) : null;
      for (const id of references(parts[4])) storeyOf.set(id, name);
    } else if (entity.type === 'IFCRELVOIDSELEMENT') {
      const parts = split(entity.args);
      const host = reference(parts[4]);
      if (!openingsOf.has(host)) openingsOf.set(host, []);
      openingsOf.get(host).push(reference(parts[5]));
    } else if (entity.type === 'IFCRELASSOCIATESMATERIAL') {
      const parts = split(entity.args);
      for (const id of references(parts[4])) materialOf.set(id, reference(parts[5]));
    } else if (entity.type === 'IFCRELDEFINESBYPROPERTIES' &&
        entities.get(reference(split(entity.args)[5]))?.type === 'IFCELEMENTQUANTITY') {
      // The model carries the architect's own computed quantities — 42 315 areas in this one. They
      // are the right source for an envelope area: element boxes cannot give it, because this house
      // is drawn as overlapping segments (walls in pieces under a square metre, window frames
      // spanning a whole facade), and adding their boxes up counts the same surface many times.
      const parts = split(entity.args);
      const quantitySet = entities.get(reference(parts[5]));
      const found = {};
      for (const quantityId of references(split(quantitySet.args)[5])) {
        const quantity = entities.get(quantityId);
        if (!quantity || !quantity.type.startsWith('IFCQUANTITY')) continue;
        const bits = split(quantity.args);
        const value = numbers(bits[3])[0];
        if (Number.isFinite(value)) found[text(bits[0])] = value;
      }
      for (const id of references(parts[4])) {
        quantitiesOf.set(id, { ...(quantitiesOf.get(id) || {}), ...found });
      }
    } else if (entity.type === 'IFCRELDEFINESBYPROPERTIES') {
      // Which parts face the weather. Without it every internal partition counts as losing heat to
      // outside, and the house comes out with a heat loss coefficient of several thousand watts per
      // kelvin — a number that would be nonsense shown next to anything real.
      const parts = split(entity.args);
      const set = entities.get(reference(parts[5]));
      if (!set || set.type !== 'IFCPROPERTYSET') continue;
      for (const propertyId of references(split(set.args)[4])) {
        const property = entities.get(propertyId);
        if (!property || property.type !== 'IFCPROPERTYSINGLEVALUE') continue;
        const bits = split(property.args);
        if (text(bits[0]) !== 'IsExternal') continue;
        const value = /\.T\./.test(bits[2]);
        for (const id of references(parts[4])) externalOf.set(id, value);
      }
    }
  }

  const elements = [];
  const unsupported = {};
  const noGeometry = {};
  const degenerate = {};
  for (const id of productIds(entities)) {
    const entity = entities.get(id);
    if (!entity || NOT_FABRIC.has(entity.type)) continue;
    const kind = KINDS[entity.type];
    if (!kind) {
      unsupported[entity.type] = (unsupported[entity.type] || 0) + 1;
      continue;
    }
    const parts = split(entity.args);
    const placementId = reference(parts[5]);
    const shapeId = reference(parts[6]);
    // A real file holds products with no geometry at all — abstract coverings, for instance. They
    // are not a parse failure and not something to drop: they are counted by type and reported, so
    // the reconciliation still adds up. A shape that IS there but yields no point is a parse
    // failure, and that one throws with its number.
    if (!shapeId) {
      noGeometry[entity.type] = (noGeometry[entity.type] || 0) + 1;
      continue;
    }
    const points = [];
    collectPoints(entities, shapeId, points, new Set());
    if (points.length === 0) throw new Error('#' + id + ' (' + entity.type + ') has a shape with no points');
    const frame = placementOf(entities, placementId);
    const world = points.map(p => apply(frame, p));
    const box = boxOf(world);
    const span = {
      x: (box.max.x - box.min.x) * scale,
      y: (box.max.y - box.min.y) * scale,
      z: (box.max.z - box.min.z) * scale
    };
    // A box that is flat in any direction cannot be built from and must not enter the measurement as
    // a zero: four roof upstands in the real model are drawn with no body. Counted, not dropped.
    if (!(span.x > 0) || !(span.y > 0) || !(span.z > 0)) {
      degenerate[kind] = (degenerate[kind] || 0) + 1;
      continue;
    }
    elements.push({
      id: '#' + id,
      name: text(parts[2]),
      kind,
      storey: storeyOf.get(id) ?? null,
      external: externalOf.get(id) ?? null,
      quantities: quantitiesOf.get(id) ?? null,
      placement: {
        x: box.min.x * scale, y: box.min.y * scale, z: box.min.z * scale,
        angle: Math.atan2(frame.x[1], frame.x[0])
      },
      // length is the longer footprint side, width the shorter: a wall is long and thin whichever
      // way it was drawn, and the measurement must not depend on which way that was.
      size: {
        length: Math.max(span.x, span.y),
        width: Math.min(span.x, span.y),
        height: span.z
      },
      layers: layersOf(entities, materialOf.get(id), scale),
      openings: openingsOf.get(id) ?? []
    });
  }

  const all = elements.flatMap(e => [
    [e.placement.x, e.placement.y, e.placement.z],
    [e.placement.x + e.size.length, e.placement.y + e.size.width, e.placement.z + e.size.height]
  ]);
  const storeys = [...new Set(elements.map(e => e.storey).filter(Boolean))];

  return {
    building: {
      name: buildingName(entities),
      storeys: storeys.length, storeyNames: storeys,
      bbox: all.length ? boxOf(all) : null,
      units
    },
    elements,
    unsupported,
    noGeometry,
    degenerate
  };
}

function buildingName(entities) {
  for (const [, entity] of entities) {
    if (entity.type === 'IFCBUILDING') return text(split(entity.args)[2]) ?? 'building';
  }
  return 'building';
}

function layersOf(entities, usageId, scale) {
  if (!usageId) return [];
  let entity = entities.get(usageId);
  if (entity && entity.type === 'IFCMATERIALLAYERSETUSAGE') {
    entity = entities.get(reference(split(entity.args)[0]));
  }
  if (!entity || entity.type !== 'IFCMATERIALLAYERSET') return [];
  return references(split(entity.args)[0]).map(layerId => {
    const layer = entities.get(layerId);
    if (!layer) return null;
    const parts = split(layer.args);
    const material = entities.get(reference(parts[0]));
    return {
      material: material ? text(split(material.args)[0]) : 'unnamed',
      thickness: (numbers(parts[1])[0] ?? 0) * scale
    };
  }).filter(Boolean);
}

// --- run from the command line -----------------------------------------------------------------

if (process.argv[1] && process.argv[1].endsWith('model-import.mjs')) {
  const [, , input, output] = process.argv;
  if (!input) {
    console.error('usage: node scripts/model-import.mjs <file.ifc> [out.json]');
    process.exit(1);
  }
  const model = readModel(input);
  const byKind = {};
  for (const element of model.elements) byKind[element.kind] = (byKind[element.kind] || 0) + 1;
  const missed = Object.values(model.unsupported).reduce((a, b) => a + b, 0);
  const empty = Object.values(model.noGeometry).reduce((a, b) => a + b, 0);
  const flat = Object.values(model.degenerate).reduce((a, b) => a + b, 0);
  const share = ((missed + empty + flat) / (model.elements.length + missed + empty + flat)) * 100;
  console.log('building   ', model.building.name, '|', model.building.storeys, 'storeys |', model.building.units);
  console.log('box (mm)   ', JSON.stringify(model.building.bbox));
  console.log('elements   ', model.elements.length, JSON.stringify(byKind));
  console.log('unsupported', missed, JSON.stringify(model.unsupported));
  console.log('no geometry', empty, JSON.stringify(model.noGeometry));
  console.log('degenerate ', flat, JSON.stringify(model.degenerate));
  console.log('not read    ' + share.toFixed(1) + '% of products');
  if (output) {
    writeFileSync(output, JSON.stringify(model));
    console.log('written    ', output);
  }
}
