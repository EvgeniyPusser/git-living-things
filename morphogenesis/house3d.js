// The house as it was drawn, in three dimensions: the real geometry of every part, in the
// architect's own surface colours, under a sky with a sun. Loaded only when the visitor asks.
// Data: schependomlaan/house.json + house.bin.gz, made by scripts/model-mesh.mjs from the design model.
// No orbit library: dragging turns the house, a click on the house and the wheel, or a pinch, bring it closer.
//
// It can also be grown: every part buds out of its own centre in the order the genome grew it,
// glowing while it grows and then taking the colour of where its numbers came from. At the end the
// colours of origin give way to the architects' own colours — the object the genome became.

const THREE_SRC = '../house-model/vendor/three.min.js';

function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = THREE_SRC;
    script.onload = () => resolve(window.THREE);
    script.onerror = () => reject(new Error('could not load the 3D library'));
    document.head.appendChild(script);
  });
}

// The file is gzipped by us. If a server has already unpacked it on the way, it arrives plain.
async function unzip(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function loadHouse() {
  const [meta, bin] = await Promise.all([
    fetch('./schependomlaan/house.json').then(r => r.json()),
    fetch('./schependomlaan/house.bin.gz').then(r => r.arrayBuffer()).then(unzip)
  ]);
  const positions = new Int16Array(bin, 0, meta.vertices * 3);
  const indices = new Uint16Array(bin, meta.vertices * 6, meta.indices);
  return { meta, positions, indices };
}

const ORIGIN_RGB = { gene: [0x1f, 0x7a, 0x6a], morphogenesis: [0xc9, 0x74, 0x2c], exception: [0xb3, 0x32, 0x1f],
  unread: [0xb8, 0xbe, 0xc2] };

// The colour of a grown part: from green to orange in the proportion its own numbers came from the
// gene and from morphogenesis; red if no rule reached it.
export function originColour(part) {
  if (part.by === 'exception') return ORIGIN_RGB.exception;
  const g = part.tally.gene, m = part.tally.morphogenesis;
  const t = g + m ? m / (g + m) : 0;
  return ORIGIN_RGB.gene.map((c, k) => Math.round(c + (ORIGIN_RGB.morphogenesis[k] - c) * t));
}

// Builds one geometry per surface colour: few draw calls, and colour is a material, so glass can be glass.
function build(THREE, house) {
  const { meta, positions, indices } = house;
  const groups = new Map();
  const boxes = new Map();   // the box of each part, over all its colours, so it can bud from its centre
  let v = 0, i = 0;
  const { min, step } = meta;
  const at = (k) => min[k % 3] + (positions[k] + 32768) * step;
  for (const [el, , colour, vCount, iCount] of meta.chunks) {
    if (!groups.has(colour)) groups.set(colour, []);
    groups.get(colour).push({ el, v, vCount, i, iCount });
    let box = boxes.get(el);
    if (!box) boxes.set(el, box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
    for (let k = v * 3; k < (v + vCount) * 3; k += 1) {
      const value = at(k), a = k % 3;
      if (value < box[a]) box[a] = value;
      if (value > box[a + 3]) box[a + 3] = value;
    }
    v += vCount; i += iCount;
  }
  const centres = new Map([...boxes].map(([el, b]) =>
    [el, new THREE.Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2)]));
  const meshes = [];
  for (const [colour, parts] of groups) {
    const rgba = meta.colors[colour];
    if (rgba[3] === 0) continue;                       // drawn invisible in the model itself
    const vTotal = parts.reduce((s, p) => s + p.vCount, 0);
    const iTotal = parts.reduce((s, p) => s + p.iCount, 0);
    const pos = new Float32Array(vTotal * 3);
    const centre = new Float32Array(vTotal * 3);
    const idx = new Uint32Array(iTotal);
    const owner = new Int32Array(vTotal);
    let pv = 0, pi = 0;
    for (const p of parts) {
      const c = centres.get(p.el);
      for (let k = 0; k < p.vCount; k += 1) {
        for (let a = 0; a < 3; a += 1) pos[(pv + k) * 3 + a] = at((p.v + k) * 3 + a);
        centre[(pv + k) * 3] = c.x; centre[(pv + k) * 3 + 1] = c.y; centre[(pv + k) * 3 + 2] = c.z;
      }
      for (let k = 0; k < p.iCount; k += 1) idx[pi + k] = indices[p.i + k] + pv;
      owner.fill(p.el, pv, pv + p.vCount);
      pv += p.vCount; pi += p.iCount;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('centre', new THREE.BufferAttribute(centre, 3));
    geometry.setAttribute('ownerId', new THREE.BufferAttribute(Float32Array.from(owner), 1));
    geometry.setAttribute('birth', new THREE.BufferAttribute(new Float32Array(vTotal), 1));
    geometry.setAttribute('ready', new THREE.BufferAttribute(new Float32Array(vTotal), 1));
    geometry.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(vTotal * 4), 4));
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(vTotal * 3), 3));
    geometry.setIndex(new THREE.BufferAttribute(idx, 1));
    const glass = rgba[3] < 255;
    const params = {
      color: new THREE.Color().setRGB(rgba[0] / 255, rgba[1] / 255, rgba[2] / 255).convertSRGBToLinear(),
      flatShading: true, roughness: glass ? 0.08 : 0.85, metalness: glass ? 0.1 : 0,
      transparent: glass, opacity: glass ? 0.38 : 1, side: THREE.DoubleSide, depthWrite: !glass
    };
    const material = new THREE.MeshStandardMaterial(params);
    const mesh = new THREE.Mesh(geometry, material);
    const runs = new Map();
    for (let k = 0, from = 0; k <= owner.length; k += 1) {
      if (k === owner.length || owner[k] !== owner[from]) {
        if (!runs.has(owner[from])) runs.set(owner[from], []);
        runs.get(owner[from]).push([from, k]);
        from = k;
      }
    }
    mesh.castShadow = !glass;
    mesh.receiveShadow = true;
    mesh.userData = { owner, runs, natural: material, glass, params };
    meshes.push(mesh);
  }
  return { meshes, centres };
}

// The growing material: the natural one, taught to bud each part out of its centre once its birth
// has come, to glow while it grows, and to mix the colour of origin with the architects' colour.
function growingMaterial(THREE, params, shared, glass) {
  const material = new THREE.MeshStandardMaterial({ ...params, vertexColors: !glass });
  const own = { uMix: { value: glass ? 1 : 0 } };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, shared, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float birth; attribute float ready; attribute vec3 centre; attribute float ownerId;
        attribute vec4 tint;
        uniform float uNow; uniform float uSpan; uniform float uHi;
        varying float vGlow; varying float vGhost; varying vec4 vTint;`)
      .replace('#include <begin_vertex>', `
        vec3 transformed = vec3(position);
        float age = uNow - birth;
        float grown = clamp(age / uSpan, 0.0, 1.0);
        grown = grown * grown * (3.0 - 2.0 * grown);
        // made ready before it was made (formwork, setting out): full size, in timber, no budding
        float readied = (uNow >= ready && ready < birth) ? 1.0 : 0.0;
        float s = max(grown, readied);
        transformed = centre + (transformed - centre) * s;
        vGhost = (readied > 0.5 && age < 0.0) ? 1.0 : 0.0;
        vGlow = age >= 0.0 ? 1.0 - grown : 0.0;
        if (abs(ownerId - uHi) < 0.5) vGlow = max(vGlow, 0.9);
        vTint = tint;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uMix; varying float vGlow; varying float vGhost; varying vec4 vTint;`)
      .replace('#include <color_fragment>', `
        #if defined( USE_COLOR )
          diffuseColor.rgb = mix( vColor, diffuseColor.rgb, uMix );
        #endif
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.62, 0.42, 0.2 ), vGhost * 0.85 );
        diffuseColor.rgb = mix( diffuseColor.rgb, vTint.rgb, vTint.a );
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.78, 0.45 ), vGlow * 0.8 );`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3( 1.0, 0.55, 0.2 ) * vGlow * 0.55;`);
  };
  material.userData.own = own;
  return material;
}

// A few trees of our own, drawn plainly, so the house stands in a garden and not in a void.
// Placed by a fixed rule (no randomness), outside the house's footprint.
function trees(THREE, size) {
  const group = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x6b4f3a).convertSRGBToLinear(), roughness: 1 });
  const leaves = [0x5f8f45, 0x6f9a4c, 0x4f7f3e, 0x86a957].map(c =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.95, flatShading: true }));
  const spots = [[1.05, 0.2, 1.0], [1.25, 1.1, 1.25], [0.95, 2.2, 0.85], [1.35, 3.0, 1.1],
    [1.1, 3.9, 0.95], [1.5, 4.7, 1.3], [1.2, 5.5, 0.8], [1.6, 0.9, 1.45], [1.75, 2.6, 1.2], [1.9, 4.2, 1.5]];
  spots.forEach(([far, angle, scale], i) => {
    const d = Math.max(size.x, size.z) * 0.5 * far + 9;
    const tree = new THREE.Group();
    const h = 6.5 * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, h * 0.45, 7), bark);
    trunk.position.y = h * 0.225;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.34, 1), leaves[i % leaves.length]);
    crown.position.y = h * 0.62;
    crown.scale.set(1, 1.15, 1);
    [trunk, crown].forEach(m => { m.castShadow = true; m.receiveShadow = true; tree.add(m); });
    tree.position.set(Math.cos(angle) * d, 0, Math.sin(angle) * d);
    group.add(tree);
  });
  return group;
}

export async function showHouse(container, status) {
  status('Loading the house…');
  const [THREE, house] = await Promise.all([loadThree(), loadHouse()]);
  status('');
  const width = () => container.clientWidth;
  const height = () => Math.round(Math.min(620, Math.max(280, container.clientWidth * 0.62)));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width(), height());
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const label = document.createElement('span');
  label.className = 'part-label';
  label.hidden = true;
  container.appendChild(label);

  const scene = new THREE.Scene();
  const { meshes, centres } = build(THREE, house);
  const root = new THREE.Group();
  meshes.forEach(m => root.add(m));
  scene.add(root);

  // centre the house on the ground
  const box = new THREE.Box3().setFromObject(root);
  const centre = box.getCenter(new THREE.Vector3());
  root.position.set(-centre.x, -box.min.y, -centre.z);
  root.updateMatrixWorld();
  const size = box.getSize(new THREE.Vector3());
  const radius = Math.max(size.x, size.z) * 0.75;
  // the lawn fades into the sky, so no edge of the world is seen
  scene.fog = new THREE.Fog(0xd5e4ea, radius * 5, radius * 14);

  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x8a7a5c, 0.75));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.1);
  sun.position.set(radius * 1.4, radius * 2.0, radius * 0.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -radius * 1.6; sc.right = sc.top = radius * 1.6;
  sc.near = 1; sc.far = radius * 6;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(radius * 30, 64),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(0x7fa55a).convertSRGBToLinear(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);
  scene.add(trees(THREE, size));

  const camera = new THREE.PerspectiveCamera(35, width() / height(), 0.5, radius * 40);
  const view = { yaw: -0.75, pitch: 0.27, distance: radius * 2.45 * Math.max(1, 1.45 / (width() / height())),
    target: new THREE.Vector3(0, size.y * 0.4, 0) };
  const place = () => {
    const cp = Math.cos(view.pitch);
    camera.position.set(view.target.x + view.distance * cp * Math.sin(view.yaw),
      view.target.y + view.distance * Math.sin(view.pitch),
      view.target.z + view.distance * cp * Math.cos(view.yaw));
    camera.lookAt(view.target);
  };

  // growing state, shared by every growing material
  const shared = { uNow: { value: 1e9 }, uSpan: { value: 1 }, uHi: { value: -1 } };
  let growing = null;   // the growing materials, once made
  let highlighted = null;

  let dirty = true;
  let spinning = true;
  let resumeAt = 0;
  const frame = (now) => {
    if (!spinning && resumeAt && now > resumeAt && !pointers.size) { spinning = true; resumeAt = 0; }
    if (spinning) { view.yaw += 0.0016; dirty = true; }
    if (dirty) {
      place();
      renderer.render(scene, camera);
      dirty = false;
      if (highlighted !== null && centres.has(highlighted)) {
        const p = centres.get(highlighted).clone().applyMatrix4(root.matrixWorld).project(camera);
        label.style.left = ((p.x + 1) / 2 * width()) + 'px';
        label.style.top = ((1 - p.y) / 2 * height()) + 'px';
        label.hidden = p.z > 1;
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // drag to turn, pinch to come closer; the wheel zooms only after the visitor has touched the
  // house, so scrolling the page past it never gets caught. The house turns again a few seconds
  // after it is let go.
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'pan-y';
  let engaged = false;
  container.addEventListener('pointerleave', () => { engaged = false; });
  canvas.style.cursor = 'grab';
  const pointers = new Map();
  let pinch = 0;
  let travelled = 0;
  const pickHandlers = [];
  const letGo = e => { pointers.delete(e.pointerId); pinch = 0; if (!spinning) resumeAt = performance.now() + 5000; };
  canvas.addEventListener('pointerdown', e => {
    engaged = true; travelled = 0; pointers.set(e.pointerId, e);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', e => {
    letGo(e);
    if (travelled < 5) pick(e);
  });
  canvas.addEventListener('pointercancel', letGo);
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const last = pointers.get(e.pointerId);
    pointers.set(e.pointerId, e);
    travelled += Math.abs(e.clientX - last.clientX) + Math.abs(e.clientY - last.clientY);
    if (travelled < 5) return;           // a click is not a drag: the house keeps turning
    spinning = false; resumeAt = 0;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (pinch) zoom(pinch / d);
      pinch = d;
      return;
    }
    view.yaw -= (e.clientX - last.clientX) * 0.006;
    view.pitch = Math.min(1.45, Math.max(0.04, view.pitch + (e.clientY - last.clientY) * 0.005));
    dirty = true;
  });
  const zoom = f => { view.distance = Math.min(radius * 6, Math.max(radius * 0.6, view.distance * f)); dirty = true; };
  canvas.addEventListener('wheel', e => {
    if (!engaged) return;
    e.preventDefault(); spinning = false; resumeAt = performance.now() + 6000; zoom(e.deltaY > 0 ? 1.1 : 0.9);
  }, { passive: false });

  // A click (not a drag) on a part names it. Only parts already grown can be picked.
  const raycaster = new THREE.Raycaster();
  function pick(e) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(meshes.filter(m => m.visible), false);
    for (const hit of hits) {
      const vertex = hit.face.a;
      if (growing && hit.object.geometry.getAttribute('birth').getX(vertex) > shared.uNow.value) continue;
      const id = hit.object.userData.owner[vertex];
      pickHandlers.forEach(fn => fn(id));
      return;
    }
  }

  window.addEventListener('resize', () => {
    renderer.setSize(width(), height());
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    dirty = true;
  });

  const setShadows = on => meshes.forEach(m => { m.castShadow = on && !m.userData.glass; });

  const api = {
    // The architects' house, as it stands.
    natural() {
      meshes.forEach(m => { m.material = m.userData.natural; m.visible = true; });
      setShadows(true);
      api.highlight(null);
      dirty = true;
    },
    // Ready the growing: each part gets its turn (its place in the order of growth) and its colour
    // of origin. Parts the genome did not grow come last, in grey.
    // Ready the growing. Each part gets the moment it is made (birth), the moment its place is made
    // ready (ready, if earlier), and its colour of origin. Parts not given a birth come at the end, grey.
    prepare({ birth, ready = new Map(), colour = new Map(), last = 1e6 }) {
      const linear = rgb => rgb.map(c => new THREE.Color().setRGB(c / 255, 0, 0).convertSRGBToLinear().r);
      const tints = new Map([...colour].map(([id, rgb]) => [id, linear(rgb)]));
      const grey = linear(ORIGIN_RGB.unread);
      growing ||= new Map();
      for (const m of meshes) {
        const { owner, glass, params } = m.userData;
        const b = m.geometry.getAttribute('birth');
        const r = m.geometry.getAttribute('ready');
        const t = m.geometry.getAttribute('color');
        const w = m.geometry.getAttribute('tint');
        for (let k = 0; k < owner.length; k += 1) {
          const born = birth.has(owner[k]) ? birth.get(owner[k]) : last;
          b.setX(k, born);
          r.setX(k, ready.has(owner[k]) ? ready.get(owner[k]) : born);
          t.setXYZ(k, ...(tints.get(owner[k]) || grey));
          w.setXYZW(k, 0, 0, 0, 0);
        }
        b.needsUpdate = r.needsUpdate = t.needsUpdate = w.needsUpdate = true;
        if (!growing.has(m)) growing.set(m, growingMaterial(THREE, params, shared, glass));
        m.material = growing.get(m);
        m.visible = true;
      }
    },
    // Colour the parts a piece of work is being done to (reinforcement, services, concrete);
    // null clears them.
    tint(ids, rgb, strength = 0.75) {
      const c = rgb ? rgb.map(v => new THREE.Color().setRGB(v / 255, 0, 0).convertSRGBToLinear().r) : [0, 0, 0];
      const a = rgb ? strength : 0;
      for (const m of meshes) {
        const w = m.geometry.getAttribute('tint');
        let touched = false;
        for (const id of ids) {
          for (const [from, to] of m.userData.runs.get(id) || []) {
            for (let k = from; k < to; k += 1) w.setXYZW(k, c[0], c[1], c[2], a);
            touched = true;
          }
        }
        if (touched) w.needsUpdate = true;
      }
      dirty = true;
    },
    // How far the growing has come (in parts) and how many parts are budding at once.
    setNow(now, span = 0.3) {
      shared.uNow.value = now;
      shared.uSpan.value = Math.max(0.01, span);
      setShadows(false);
      dirty = true;
    },
    // 0: colours of origin; 1: the architects' colours.
    setMix(mix) {
      for (const material of growing?.values() || []) if (!material.transparent) material.userData.own.uMix.value = mix;
      dirty = true;
    },
    // The whole house in its colours of origin, grown.
    origins(placed) {
      api.prepare({ birth: new Map(placed.map(part => [Number(String(part.id).replace('#', '')), 0])),
        colour: new Map(placed.map(part => [Number(String(part.id).replace('#', '')), originColour(part)])), last: 0 });
      api.setNow(1e9);
      api.setMix(0);
      setShadows(true);
      meshes.forEach(m => { if (m.userData.glass) m.visible = false; });
    },
    finish() { setShadows(true); dirty = true; },
    highlight(id) {
      highlighted = id;
      shared.uHi.value = id === null ? -1 : id;
      label.hidden = id === null;
      if (id !== null) label.textContent = '#' + id;
      dirty = true;
    },
    onPick(fn) { pickHandlers.push(fn); },
    spin(on) { spinning = on; }
  };
  return api;
}
