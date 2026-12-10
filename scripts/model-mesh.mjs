// The real geometry of a building model, made light enough for a web page: house.bin.gz + house.json.
// Usage (web-ifc is not a dependency of the portal; install it in a separate folder first):
//   npm install web-ifc@0.0.66
//   node scripts/model-mesh.mjs "<file.ifc>" morphogenesis/schependomlaan
// Positions quantized to Int16 over the bounding box (0.36 mm for Schependomlaan), indices Uint16 per
// part, colour per part = the architect's own surface colour. Pipework and loose equipment are left out.
// The binary is gzipped here, so its weight does not depend on the server; the page unpacks it.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as WebIFC from 'web-ifc';

const [, , src, outDir] = process.argv;
const SKIP = new Set(['IfcFlowSegment', 'IfcFlowFitting', 'IfcFlowTerminal', 'IfcDistributionElement',
  'IfcBuildingElementProxy', 'IfcFurnishingElement', 'IfcSpace', 'IfcOpeningElement', 'IfcAnnotation']);

const api = new WebIFC.IfcAPI();
await api.Init();
const id = api.OpenModel(new Uint8Array(readFileSync(src)), { COORDINATE_TO_ORIGIN: false });

const chunks = []; // {el, type, rgba, pos: Float64Array-like array, idx: []}
api.StreamAllMeshes(id, (mesh) => {
  const type = api.GetNameFromTypeCode(api.GetLineType(id, mesh.expressID));
  if (SKIP.has(type)) return;
  for (let i = 0; i < mesh.geometries.size(); i++) {
    const pg = mesh.geometries.get(i);
    const g = api.GetGeometry(id, pg.geometryExpressID);
    const v = api.GetVertexArray(g.GetVertexData(), g.GetVertexDataSize());
    const ix = api.GetIndexArray(g.GetIndexData(), g.GetIndexDataSize());
    const m = pg.flatTransformation;
    const pos = new Float64Array((v.length / 6) * 3);
    for (let k = 0, j = 0; k < v.length; k += 6, j += 3) {
      const x = v[k], y = v[k + 1], z = v[k + 2];
      pos[j] = m[0] * x + m[4] * y + m[8] * z + m[12];
      pos[j + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      pos[j + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    }
    const c = pg.color;
    chunks.push({ el: mesh.expressID, type, rgba: [c.x, c.y, c.z, c.w].map((t) => Math.round(t * 255)),
      pos, idx: Array.from(ix) });
    g.delete();
  }
});
api.CloseModel(id);

// bbox
const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
for (const c of chunks) for (let j = 0; j < c.pos.length; j++) {
  const a = j % 3; if (c.pos[j] < min[a]) min[a] = c.pos[j]; if (c.pos[j] > max[a]) max[a] = c.pos[j];
}
const span = max.map((t, a) => t - min[a]);
const step = Math.max(...span) / 65535;

// Weld each chunk on quantized positions (flat shading in the browser makes normals unnecessary).
const out = [];
let nV = 0, nI = 0;
for (const c of chunks) {
  const map = new Map(); const q = []; const remap = new Int32Array(c.pos.length / 3);
  for (let k = 0; k < c.pos.length / 3; k++) {
    const qx = Math.round((c.pos[3 * k] - min[0]) / step) - 32768;
    const qy = Math.round((c.pos[3 * k + 1] - min[1]) / step) - 32768;
    const qz = Math.round((c.pos[3 * k + 2] - min[2]) / step) - 32768;
    const key = qx + ',' + qy + ',' + qz;
    let r = map.get(key);
    if (r === undefined) { r = q.length / 3; map.set(key, r); q.push(qx, qy, qz); }
    remap[k] = r;
  }
  const idx = [];
  for (let t = 0; t < c.idx.length; t += 3) {
    const a = remap[c.idx[t]], b = remap[c.idx[t + 1]], d = remap[c.idx[t + 2]];
    if (a !== b && b !== d && a !== d) idx.push(a, b, d); // drop collapsed triangles
  }
  if (!idx.length || q.length / 3 > 65535) { if (q.length / 3 > 65535) console.warn('big chunk skipped', c.el); continue; }
  out.push({ el: c.el, type: c.type, rgba: c.rgba, q, idx });
  nV += q.length / 3; nI += idx.length;
}

const posBuf = new Int16Array(nV * 3), idxBuf = new Uint16Array(nI);
const meta = [];
let pv = 0, pi = 0;
for (const c of out) {
  posBuf.set(c.q, pv * 3); idxBuf.set(c.idx, pi);
  meta.push([c.el, c.type, c.rgba.join(','), c.q.length / 3, c.idx.length]);
  pv += c.q.length / 3; pi += c.idx.length;
}
const bin = Buffer.concat([Buffer.from(posBuf.buffer), Buffer.from(idxBuf.buffer)]);
const types = [...new Set(meta.map((m) => m[1]))];
const colors = [...new Set(meta.map((m) => m[2]))];
const json = { units: 'm', min, step, vertices: nV, indices: nI, types,
  colors: colors.map((s) => s.split(',').map(Number)),
  // per chunk: [expressID, typeIndex, colorIndex, vertexCount, indexCount]
  chunks: meta.map((m) => [m[0], types.indexOf(m[1]), colors.indexOf(m[2]), m[3], m[4]]) };
writeFileSync(`${outDir}/house.bin.gz`, gzipSync(bin, { level: 9 }));
writeFileSync(`${outDir}/house.json`, JSON.stringify(json));
const js = JSON.stringify(json);
console.log({ chunks: out.length, vertices: nV, triangles: nI / 3, span: span.map((s) => s.toFixed(1)), stepMm: (step * 1000).toFixed(2),
  binMB: (bin.length / 1e6).toFixed(2), binGzMB: (gzipSync(bin, { level: 9 }).length / 1e6).toFixed(2),
  jsonKB: (js.length / 1e3).toFixed(0), jsonGzKB: (gzipSync(js).length / 1e3).toFixed(0), colors: colors.length });
