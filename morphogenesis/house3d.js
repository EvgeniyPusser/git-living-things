// The house as it was drawn, in three dimensions: the real geometry of every part, in the
// architect's own surface colours, under a sky with a sun. Loaded only when the visitor asks.
// Data: schependomlaan/house.json + house.bin.gz, made by scripts/model-mesh.mjs from the design model.
// No orbit library: dragging turns the house, the wheel or a pinch brings it closer.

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
  unread: [0xc8, 0xcd, 0xd0] };

// Builds one geometry per surface colour: few draw calls, and colour is a material, so glass can be glass.
function build(THREE, house) {
  const { meta, positions, indices } = house;
  const groups = new Map();
  let v = 0, i = 0;
  for (const [el, , colour, vCount, iCount] of meta.chunks) {
    if (!groups.has(colour)) groups.set(colour, []);
    groups.get(colour).push({ el, v, vCount, i, iCount });
    v += vCount; i += iCount;
  }
  const { min, step } = meta;
  const meshes = [];
  for (const [colour, parts] of groups) {
    const rgba = meta.colors[colour];
    if (rgba[3] === 0) continue;                       // drawn invisible in the model itself
    const vTotal = parts.reduce((s, p) => s + p.vCount, 0);
    const iTotal = parts.reduce((s, p) => s + p.iCount, 0);
    const pos = new Float32Array(vTotal * 3);
    const idx = new Uint32Array(iTotal);
    const owner = new Int32Array(vTotal);
    let pv = 0, pi = 0;
    for (const p of parts) {
      for (let k = 0; k < p.vCount * 3; k += 1) {
        pos[pv * 3 + k] = min[k % 3] + (positions[p.v * 3 + k] + 32768) * step;
      }
      for (let k = 0; k < p.iCount; k += 1) idx[pi + k] = indices[p.i + k] + pv;
      owner.fill(p.el, pv, pv + p.vCount);
      pv += p.vCount; pi += p.iCount;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(vTotal * 3), 3));
    geometry.setIndex(new THREE.BufferAttribute(idx, 1));
    const glass = rgba[3] < 255;
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setRGB(rgba[0] / 255, rgba[1] / 255, rgba[2] / 255).convertSRGBToLinear(),
      flatShading: true, roughness: glass ? 0.08 : 0.85, metalness: glass ? 0.1 : 0,
      transparent: glass, opacity: glass ? 0.38 : 1, side: THREE.DoubleSide, depthWrite: !glass
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = !glass;
    mesh.receiveShadow = true;
    mesh.userData = { owner, natural: material, glass };
    meshes.push(mesh);
  }
  return meshes;
}

// A few trees of our own, drawn plainly, so the house stands in a garden and not in a void.
// Placed by a fixed rule (no randomness), outside the house's footprint.
function trees(THREE, size, radius) {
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

  const scene = new THREE.Scene();
  const meshes = build(THREE, house);
  const root = new THREE.Group();
  meshes.forEach(m => root.add(m));
  scene.add(root);

  // centre the house on the ground
  const box = new THREE.Box3().setFromObject(root);
  const centre = box.getCenter(new THREE.Vector3());
  root.position.set(-centre.x, -box.min.y, -centre.z);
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
  scene.add(trees(THREE, size, radius));

  const camera = new THREE.PerspectiveCamera(35, width() / height(), 0.5, radius * 40);
  const view = { yaw: -0.75, pitch: 0.27, distance: radius * 2.45 * Math.max(1, 1.45 / (width() / height())), target: new THREE.Vector3(0, size.y * 0.4, 0) };
  const place = () => {
    const cp = Math.cos(view.pitch);
    camera.position.set(view.target.x + view.distance * cp * Math.sin(view.yaw),
      view.target.y + view.distance * Math.sin(view.pitch),
      view.target.z + view.distance * cp * Math.cos(view.yaw));
    camera.lookAt(view.target);
  };

  let dirty = true;
  let spinning = true;
  const frame = () => {
    if (spinning) { view.yaw += 0.0016; dirty = true; }
    if (dirty) { place(); renderer.render(scene, camera); dirty = false; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // drag to turn, pinch to come closer; the wheel zooms only after the visitor has touched the
  // house, so scrolling the page past it never gets caught
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'pan-y';
  let engaged = false;
  container.addEventListener('pointerleave', () => { engaged = false; });
  canvas.style.cursor = 'grab';
  const pointers = new Map();
  let pinch = 0;
  canvas.addEventListener('pointerdown', e => { engaged = true; pointers.set(e.pointerId, e); spinning = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', e => { pointers.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const last = pointers.get(e.pointerId);
    pointers.set(e.pointerId, e);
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
    e.preventDefault(); spinning = false; zoom(e.deltaY > 0 ? 1.1 : 0.9);
  }, { passive: false });

  window.addEventListener('resize', () => {
    renderer.setSize(width(), height());
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    dirty = true;
  });

  // Colour by origin: the parts the grown genome placed, coloured like the plan and the section.
  let originMaterial = null;
  const api = {
    natural() {
      meshes.forEach(m => { m.material = m.userData.natural; m.visible = true; });
      dirty = true;
    },
    origins(placed) {
      // Each part is mixed from green to orange in the proportion its own numbers came from the
      // gene and from morphogenesis (its tally); a part no rule reached is red.
      const byId = new Map();
      for (const part of placed) {
        let rgb = ORIGIN_RGB.exception;
        if (part.by !== 'exception') {
          const g = part.tally.gene, m = part.tally.morphogenesis;
          const t = g + m ? m / (g + m) : 0;
          rgb = ORIGIN_RGB.gene.map((c, k) => Math.round(c + (ORIGIN_RGB.morphogenesis[k] - c) * t));
        }
        byId.set(Number(String(part.id).replace('#', '')), rgb);
      }
      originMaterial ||= new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9,
        side: THREE.DoubleSide });
      for (const m of meshes) {
        const { owner, glass } = m.userData;
        const colour = m.geometry.getAttribute('color');
        for (let k = 0; k < owner.length; k += 1) {
          const rgb = byId.get(owner[k]) || ORIGIN_RGB.unread;
          colour.setXYZ(k, ...rgb.map(c => new THREE.Color().setRGB(c / 255, 0, 0).convertSRGBToLinear().r));
        }
        colour.needsUpdate = true;
        m.material = originMaterial;
        m.visible = !glass;
      }
      dirty = true;
    },
    spin(on) { spinning = on; }
  };
  return api;
}
