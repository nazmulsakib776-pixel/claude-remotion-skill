import * as THREE from 'three';
import { glowSprite } from './props.js';
import { fabricTexture } from './textures.js';

const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}

// ---------------- terrain with real trenches ----------------
export const FLOOR = -1.15;
export const trenchX = (side, z) => (side === 'brit' ? -8 : 8) + 0.7 * Math.sin(z * 0.31 + (side === 'brit' ? 0 : 2));
const CRATERS = [[-1.6, 3.4, 1.2, 0.55], [2.4, -4.2, 1.5, 0.65], [-3.2, -8.5, 1.0, 0.45], [3.0, 9, 1.3, 0.55], [0.6, -13, 1.6, 0.7], [-2, 15, 1.2, 0.5]];
export function groundH(x, z) {
  let h = (vnoise(x * 0.16 + 3, z * 0.16) - 0.5) * 0.32 + (vnoise(x * 0.7, z * 0.7) - 0.5) * 0.07;
  for (const s of ['brit', 'germ']) {
    const d = Math.abs(x - trenchX(s, z));
    const t = 1 - sstep(0.9, 1.4, d);
    const mound = 0.42 * Math.exp(-(((d - 2.0) / 0.75) ** 2));
    h = lerp(h + mound * (1 - t), FLOOR, t);
  }
  for (const [cx, cz, r, dp] of CRATERS) {
    const d = Math.hypot(x - cx, z - cz);
    h -= dp * Math.exp(-((d / r) ** 2) * 2.2);
    h += 0.16 * Math.exp(-(((d - r * 1.15) / (r * 0.3)) ** 2));
  }
  return h;
}

let _terrain = null;
function terrainGeo() {
  if (_terrain) return _terrain;
  const xs = []; let x = -46;
  while (x <= 46) { xs.push(x); const dB = Math.min(Math.abs(x + 8), Math.abs(x - 8)); x += dB < 4.5 ? 0.1 : 0.1 + Math.min(1, (dB - 4.5) / 8) * 0.9; }
  const zs = []; for (let z = -46; z <= 46.001; z += 0.3) zs.push(z);
  const nx = xs.length, nz = zs.length;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  const idx = [];
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const o = (i * nz + k) * 3;
    pos[o] = xs[i]; pos[o + 1] = groundH(xs[i], zs[k]); pos[o + 2] = zs[k];
  }
  for (let i = 0; i < nx - 1; i++) for (let k = 0; k < nz - 1; k++) {
    const a = i * nz + k, b = (i + 1) * nz + k, c = (i + 1) * nz + k + 1, d = i * nz + k + 1;
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal;
  for (let v = 0; v < nx * nz; v++) {
    const px = pos[v * 3], py = pos[v * 3 + 1], pz = pos[v * 3 + 2], ny = nrm.getY(v);
    const n = vnoise(px * 2.2, pz * 2.2) * 0.06 + vnoise(px * 0.5, pz * 0.5) * 0.04;
    let r = 0.9 + n, gr = 0.93 + n, b = 1.0;
    const wall = sstep(0.1, 0.5, 1 - ny);
    const trench = sstep(FLOOR + 0.5, FLOOR + 0.05, py);
    const patch = sstep(0.62, 0.78, vnoise(px * 0.35 + 9, pz * 0.35));
    const mud = Math.max(wall * 0.9, trench, patch * 0.4);
    const mr = 0.2 + n * 0.8, mg = 0.155 + n * 0.6, mb = 0.115 + n * 0.4;
    r = lerp(r, mr, mud); gr = lerp(gr, mg, mud); b = lerp(b, mb, mud);
    col[v * 3] = r; col[v * 3 + 1] = gr; col[v * 3 + 2] = b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  _terrain = g; return g;
}
let _terrMat = null;
function terrainMat() {
  if (_terrMat) return _terrMat;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const im = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 120 + hash(i % 256, (i / 256) | 0) * 100; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  _terrMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, bumpMap: t, bumpScale: 0.5 });
  return _terrMat;
}
// uv for bump: planar
function withUV(g) {
  if (g.attributes.uv) return g;
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.9; uv[i * 2 + 1] = p.getZ(i) * 0.9; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// ---------------- instanced bits ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
let _bagGeo, _bagMat;
function sandbags(side, scene) {
  if (!_bagGeo) { _bagGeo = new THREE.BoxGeometry(1, 1, 1, 5, 4, 6); const p = _bagGeo.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize().multiplyScalar(0.62); const k = 0.55; p.setXYZ(i, v.x + (n.x - v.x) * k, v.y + (n.y - v.y) * k * 0.9, v.z + (n.z - v.z) * k); }
    _bagGeo.computeVertexNormals(); }
  _bagMat = _bagMat || new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, bumpMap: fabricTexture(3), bumpScale: 2 });
  const dir = side === 'brit' ? 1 : -1;
  const items = [];
  for (let z = -42; z < 42; z += 0.52) {
    if (Math.abs(z) < 0.01) continue;
    for (let course = 0; course < 2; course++) {
      const zz = z + (course ? 0.26 : 0);
      const x = trenchX(side, zz) + dir * (1.28 + (course ? 0.04 : 0) + (hash(zz, 1) - 0.5) * 0.08);
      const y = groundH(x, zz) + 0.1 + course * 0.2;
      items.push([x, y, zz, hash(zz, course + 4)]);
    }
  }
  const im = new THREE.InstancedMesh(_bagGeo, _bagMat, items.length);
  const col = new THREE.Color();
  items.forEach(([x, y, z, r], i) => {
    _e.set(0, (r - 0.5) * 0.4 + 0.05, (r - 0.5) * 0.15); _q.setFromEuler(_e);
    _s.set(0.34 + r * 0.04, 0.2, 0.55); _p.set(x, y, z);
    _m.compose(_p, _q, _s); im.setMatrixAt(i, _m);
    col.setRGB(0.4 + r * 0.1, 0.34 + r * 0.08, 0.24 + r * 0.05); im.setColorAt(i, col);
  });
  im.castShadow = im.receiveShadow = true; scene.add(im);
}
let _slatGeo, _slatMat;
function duckboards(side, scene) {
  _slatGeo = _slatGeo || new THREE.BoxGeometry(1.15, 0.035, 0.12);
  _slatMat = _slatMat || new THREE.MeshStandardMaterial({ color: 0x5a4430, roughness: 0.9 });
  const arr = [];
  for (let z = -42; z < 42; z += 0.2) arr.push(z);
  const im = new THREE.InstancedMesh(_slatGeo, _slatMat, arr.length);
  arr.forEach((z, i) => {
    _e.set(0, Math.atan(0.7 * 0.31 * Math.cos(z * 0.31 + (side === 'brit' ? 0 : 2))) * -1 + Math.PI / 2 * 0, 0);
    _q.setFromEuler(_e); _p.set(trenchX(side, z), FLOOR + 0.03, z); _s.set(1, 1, 1);
    _m.compose(_p, _q, _s); im.setMatrixAt(i, _m);
  });
  im.receiveShadow = true; scene.add(im);
}
let _stepGeo, _stepMat;
function firesteps(side, scene) {
  _stepGeo = _stepGeo || new THREE.BoxGeometry(0.46, 0.5, 0.54);
  _stepMat = _stepMat || new THREE.MeshStandardMaterial({ color: 0x4d3a27, roughness: 0.95 });
  const dir = side === 'brit' ? 1 : -1; const zs = [];
  for (let z = -42; z < 42; z += 0.5) zs.push(z);
  const im = new THREE.InstancedMesh(_stepGeo, _stepMat, zs.length);
  zs.forEach((z, i) => { _e.set(0, 0, 0); _q.setFromEuler(_e); _p.set(trenchX(side, z) + dir * 0.66, FLOOR + 0.25, z); _s.set(1, 1, 1); _m.compose(_p, _q, _s); im.setMatrixAt(i, _m); });
  im.receiveShadow = im.castShadow = true; scene.add(im);
}
let _coilGeo, _coilMat;
function wire(x, z0, z1, scene) {
  _coilGeo = _coilGeo || new THREE.TorusGeometry(0.3, 0.007, 5, 14);
  _coilMat = _coilMat || new THREE.MeshStandardMaterial({ color: 0x23262b, metalness: 0.8, roughness: 0.45 });
  const zs = []; for (let z = z0; z < z1; z += 0.17) zs.push(z);
  const im = new THREE.InstancedMesh(_coilGeo, _coilMat, zs.length);
  zs.forEach((z, i) => {
    const r = hash(z, x);
    _e.set((r - 0.5) * 0.6, (r - 0.5) * 0.9, r * 6); _q.setFromEuler(_e);
    _p.set(x + (r - 0.5) * 0.12, groundH(x, z) + 0.3 + (hash(z, 3) - 0.5) * 0.05, z); _s.set(1, 1, 1);
    _m.compose(_p, _q, _s); im.setMatrixAt(i, _m);
  });
  im.castShadow = true; scene.add(im);
  const postGeo = new THREE.CylinderGeometry(0.022, 0.026, 1.0, 6);
  for (let z = z0; z < z1; z += 2.4) {
    const p = new THREE.Mesh(postGeo, _coilMat);
    p.position.set(x, groundH(x, z) + 0.42, z); p.rotation.set((hash(z, 9) - 0.5) * 0.3, 0, (hash(z, 2) - 0.5) * 0.3);
    p.castShadow = true; scene.add(p);
  }
}
function stump(x, z, h, scene) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x2c2520, roughness: 1 });
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, h, 8, 3), mat); t.position.y = h / 2; g.add(t);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 6), mat); tip.position.y = h + 0.3; tip.rotation.z = 0.15; g.add(tip);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.04, 0.9, 5), mat);
    b.position.set(0.25 * Math.cos(i * 2.1), h * (0.55 + i * 0.12), 0.25 * Math.sin(i * 2.1));
    b.rotation.set(Math.sin(i * 2.1) * 1.0, 0, -Math.cos(i * 2.1) * 1.0); g.add(b);
  }
  g.position.set(x, groundH(x, z) - 0.1, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);
}

// ---------------- sky ----------------
const SKY_V = `varying vec3 vDir; void main(){ vDir = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`;
const SKY_F = `uniform vec3 top, mid, horizon; varying vec3 vDir;
  void main(){ float y = normalize(vDir).y;
    vec3 c = y > 0.0 ? mix(mix(horizon, mid, smoothstep(0.0,0.18,y)), top, smoothstep(0.1,0.9,y)) : horizon*0.8;
    gl_FragColor = vec4(c,1.0);
    #include <colorspace_fragment>
  }`;
function skyMesh(top, mid, hor) {
  const m = new THREE.ShaderMaterial({ uniforms: { top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, horizon: { value: new THREE.Color(hor) } }, vertexShader: SKY_V, fragmentShader: SKY_F, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false });
  const s = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

export const MOODS = {
  night:   { top: 0x050a1c, mid: 0x0d1a3a, hor: 0x25365e, fog: 0x14203c, dens: 0.022, hemi: [0x6f88c8, 0x2c3558, 1.25], key: [0x9db8ff, 1.5, [-6, 10, 5]], stars: 1, exposure: 1.15, fill: [0x8fa8e0, 0.8] },
  dawn:    { top: 0x5c7fb8, mid: 0xd9a58a, hor: 0xffcf9a, fog: 0xe8c3a6, dens: 0.026, hemi: [0xbfd3ff, 0xb89c8a, 0.9], key: [0xffc58a, 2.6, [-14, 5, 3]], stars: 0, exposure: 1.0, fill: [0xffe0c0, 0.45] },
  grey:    { top: 0x8e98a6, mid: 0xaab2bc, hor: 0xc9ced4, fog: 0xb4bbc4, dens: 0.03, hemi: [0xd6deea, 0x8d9199, 1.1], key: [0xeef2ff, 1.3, [4, 12, 6]], stars: 0, exposure: 1.0, fill: [0xe6ecf5, 0.4] },
  dusk:    { top: 0x1c2a52, mid: 0x6b5a7c, hor: 0xf0a070, fog: 0x7c6a7e, dens: 0.028, hemi: [0x8fa6df, 0x6a5a62, 0.85], key: [0xffb07a, 2.4, [12, 4, -4]], stars: 0.4, exposure: 1.05, fill: [0xc0b0e0, 0.6] },
  dim:     { top: 0x161a28, mid: 0x3a3a4c, hor: 0x8a6a5c, fog: 0x3a3642, dens: 0.034, hemi: [0x7080b0, 0x3a3038, 0.7], key: [0xffa070, 1.3, [10, 3, 2]], stars: 0.2, exposure: 1.05, fill: [0xb0a0c0, 0.5] },
};

export function makeWorld(moodName, { shadow = 14, trenches = true, craters = true, wireOn = true } = {}) {
  const mood = MOODS[moodName];
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(mood.fog, mood.dens);
  const sky = skyMesh(mood.top, mood.mid, mood.hor); scene.add(sky); scene.userData.sky = sky;
  if (mood.stars) {
    const n = 500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = hash(i, 1) * 6.283, e = 0.12 + hash(i, 2) * 1.2, r = 80; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const st = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8 * mood.stars, fog: false, depthWrite: false }));
    st.frustumCulled = false; scene.add(st); scene.userData.stars = st;
  }
  const terr = new THREE.Mesh(withUV(terrainGeo()), terrainMat()); terr.receiveShadow = true; terr.castShadow = true; scene.add(terr);
  if (trenches) { for (const s of ['brit', 'germ']) { sandbags(s, scene); duckboards(s, scene); firesteps(s, scene); } }
  if (wireOn) { wire(-3.9, -30, -4, scene); wire(-3.9, 4, 30, scene); wire(3.9, -30, -4, scene); wire(3.9, 4, 30, scene); }
  stump(-2.4, -7.5, 2.6, scene); stump(2.8, 6.4, 3.2, scene); stump(0.2, -12, 2.2, scene); stump(-3, 13, 3.0, scene); stump(4.6, -9, 2.0, scene);
  const hemi = new THREE.HemisphereLight(mood.hemi[0], mood.hemi[1], mood.hemi[2]); scene.add(hemi);
  const key = new THREE.DirectionalLight(mood.key[0], mood.key[1]); key.position.set(...mood.key[2]); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const c = key.shadow.camera; c.left = c.bottom = -shadow; c.right = c.top = shadow; c.near = 1; c.far = 70;
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; key.shadow.radius = 3;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(mood.fill[0], mood.fill[1]); scene.add(fill, fill.target); scene.userData.fill = fill;
  const keyDir = new THREE.Vector3(...mood.key[2]);
  const world = {
    scene, key, mood, exposure: mood.exposure,
    focus(p, size) { // keep shadow box on the action
      key.target.position.copy(p); key.position.copy(p).add(keyDir);
      const c = key.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.updateProjectionMatrix();
      key.target.updateMatrixWorld();
    },
  };
  world.focus(new THREE.Vector3(0, 0, 0), shadow);
  return world;
}

// ---------------- snow ----------------
export function snow(scene, { count = 1400, box = [26, 14, 26], speed = 0.9, size = 0.045, wind = 0.5, seed = 1 } = {}) {
  const base = new Float32Array(count * 3), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) { base[i * 3] = hash(i, seed) * box[0]; base[i * 3 + 1] = hash(i, seed + 5) * box[1]; base[i * 3 + 2] = hash(i, seed + 9) * box[2]; ph[i] = hash(i, seed + 13); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...box) }, uSpeed: { value: speed }, uSize: { value: size }, uWind: { value: wind }, uPx: { value: 640 } },
    vertexShader: `uniform float uT,uSpeed,uSize,uWind,uPx; uniform vec3 uCam,uBox; attribute float ph; varying float vA;
      void main(){
        vec3 p = position;
        p.y -= uT*uSpeed*(0.6+ph*0.8); p.x += uT*uWind*(0.5+ph) + sin(uT*0.9+ph*40.)*0.25; p.z += cos(uT*0.7+ph*30.)*0.25;
        p = mod(p - uCam + uBox*0.5, uBox) - uBox*0.5 + uCam;
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = max(1.5, uSize*(0.6+ph*0.8)*uPx/ -mv.z);
        vA = smoothstep(0.3, 1.5, -mv.z) * (0.55+ph*0.45);
      }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor = vec4(vec3(0.95,0.97,1.0), vA*smoothstep(0.5,0.1,d)); }`,
    transparent: true, depthWrite: false,
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 3;
  scene.add(pts);
  pts.tick = (t, cam) => { mat.uniforms.uT.value = t; mat.uniforms.uCam.value.copy(cam.position); };
  return pts;
}

// ---------------- props ----------------
const wood = () => new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.85 });
export function fir(h = 1.4, candles = 7, { snowy = true } = {}) {
  const g = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: 0x1d4a2a, roughness: 0.9 });
  const white = new THREE.MeshStandardMaterial({ color: 0xe8efff, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * h, 0.05 * h, 0.2 * h, 6), wood()); trunk.position.y = 0.1 * h; g.add(trunk);
  const tiers = 4, tips = [];
  for (let i = 0; i < tiers; i++) {
    const r = (0.42 - i * 0.09) * h * 0.6, hh = 0.34 * h, y = 0.18 * h + i * 0.2 * h;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 12, 1), green); c.position.y = y + hh / 2; g.add(c);
    if (snowy) { const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78, hh * 0.45, 12, 1), white); s.position.y = y + hh * 0.78; g.add(s); }
    for (let k = 0; k < 4 && tips.length < candles; k++) { const a = (k / 4 + i * 0.17) * 6.283; tips.push([Math.cos(a) * r * 0.82, y + 0.08 * h, Math.sin(a) * r * 0.82]); }
  }
  const star = glowSprite(0xffe9a0, 0.18 * h); star.position.y = 0.18 * h + (tiers - 1) * 0.2 * h + 0.36 * h; g.add(star);
  const candleMat = new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.6 });
  const flames = [];
  tips.forEach(([x, y, z], i) => {
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * h, 0.008 * h, 0.05 * h, 6), candleMat); cm.position.set(x, y, z); g.add(cm);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.011 * h, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })); fl.scale.y = 1.7; fl.position.set(x, y + 0.04 * h, z); g.add(fl);
    const gl = glowSprite(0xff9a3a, 0.16 * h); gl.position.copy(fl.position); g.add(gl);
    flames.push({ fl, gl, ph: i * 1.7 });
  });
  g.userData.flicker = (t, k = 1) => flames.forEach(f => { const v = 0.82 + 0.18 * Math.sin(t * 9 + f.ph) * Math.sin(t * 5.3 + f.ph * 2); f.gl.material.opacity = v * k; f.fl.scale.set(1, 1.7 * v, 1); f.fl.visible = k > 0.02; f.gl.visible = k > 0.02; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function cross(h = 0.9) {
  const g = new THREE.Group(); const m = wood();
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.04), m); a.position.y = h / 2; g.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.04), m); b.position.y = h * 0.78; g.add(b);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, 6.283, 0, 1.2), new THREE.MeshStandardMaterial({ color: 0x5e4c3c, roughness: 1 }));
  mound.scale.set(1, 0.35, 2.2); mound.position.set(0, -0.02, 0.9); g.add(mound);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  return g;
}

export function ladder(h = 1.9) {
  const g = new THREE.Group(); const m = wood();
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.05), m); r.position.set(s * 0.22, h / 2, 0); g.add(r); }
  for (let y = 0.25; y < h; y += 0.34) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 6), m); r.rotation.z = Math.PI / 2; r.position.y = y; g.add(r); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ball textures
function ballTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#b48a58'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#5a3a1e'; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 43, 0); g.bezierCurveTo(i * 43 + 25, 70, i * 43 - 15, 190, i * 43 + 10, 256); g.stroke(); }
  g.strokeStyle = '#d8c7a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke();
  for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(i * 12.8, 118); g.lineTo(i * 12.8, 138); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let _bt;
export function ball(r = 0.14, kind = 'leather') {
  const g = new THREE.Group();
  if (kind === 'leather') {
    _bt = _bt || ballTexture();
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshStandardMaterial({ map: _bt, roughness: 0.65 })); m.castShadow = true; g.add(m); g.userData.spin = m;
  } else if (kind === 'rubber') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ color: 0xc22a22, roughness: 0.4 })); m.castShadow = true; g.add(m); g.userData.spin = m;
    const st = new THREE.Mesh(new THREE.TorusGeometry(r * 1.001, r * 0.06, 6, 24), new THREE.MeshStandardMaterial({ color: 0xf0e6d0, roughness: 0.5 })); st.castShadow = true; m.add(st);
  } else { // straw bundle
    const m = new THREE.Group();
    const straw = new THREE.MeshStandardMaterial({ color: 0xcfa94e, roughness: 1 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), straw); body.scale.set(1.15, 0.9, 0.95); m.add(body);
    for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, r * 1.2, 3), straw); const a = i * 2.4, b = i * 1.3; s.position.set(Math.cos(a) * r * 0.9, Math.sin(b) * r * 0.8, Math.sin(a) * r * 0.9); s.rotation.set(a, b, a * b); m.add(s); }
    const rope = new THREE.Mesh(new THREE.TorusGeometry(r * 0.93, 0.01, 5, 20), new THREE.MeshStandardMaterial({ color: 0x4a3524 })); rope.rotation.y = Math.PI / 2; m.add(rope);
    m.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(m); g.userData.spin = m;
  }
  g.userData.r = r;
  return g;
}

// deterministic ball physics: events [{t, p:[x,y,z], v:[vx,vy,vz]}], returns {pos, roll}
export function ballAt(t, events, r = 0.14) {
  let ev = events[0];
  for (const e of events) if (t >= e.t) ev = e;
  const p = new THREE.Vector3(...ev.p), v = new THREE.Vector3(...ev.v);
  let tt = ev.t; const dt = 1 / 120;
  if (t < ev.t) return { pos: p, roll: 0 };
  let dist = 0;
  while (tt < t - 1e-9) {
    const h = Math.min(dt, t - tt);
    v.y -= 9.8 * h; p.addScaledVector(v, h);
    const gy = groundH(p.x, p.z) + r;
    if (p.y < gy) { p.y = gy; if (v.y < -0.8) v.y = -v.y * 0.5; else v.y = 0; v.x *= 0.985; v.z *= 0.985; }
    if (p.y <= gy + 0.001) { const k = Math.exp(-0.9 * h); v.x *= k; v.z *= k; }
    dist += Math.hypot(v.x, v.z) * h; tt += h;
  }
  return { pos: p, roll: dist / r, vel: v };
}

export function flareSprite(size = 3) {
  const g = new THREE.Group();
  const a = glowSprite(0xfff4d0, size); const b = glowSprite(0xffffff, size * 0.35);
  g.add(a, b);
  g.userData.set = (op) => { a.material.opacity = op; b.material.opacity = op; };
  return g;
}

export function gift(kind) {
  if (kind === 'cig') {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.065), new THREE.MeshStandardMaterial({ color: 0xb7352b, roughness: 0.6 })); g.add(box);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.031, 0.02), new THREE.MeshStandardMaterial({ color: 0xe8d9a8 })); g.add(band);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  if (kind === 'choc') {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.018, 0.055), new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.5 })); g.add(b);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.02, 0.057), new THREE.MeshStandardMaterial({ color: 0xcaa83a, metalness: 0.6, roughness: 0.35 })); w.position.x = -0.03; g.add(w);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  // food tin
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 14), new THREE.MeshStandardMaterial({ color: 0x9aa1a8, metalness: 0.8, roughness: 0.4 })); g.add(t);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.0455, 0.0455, 0.03, 14), new THREE.MeshStandardMaterial({ color: 0xc23b2b })); g.add(l);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

export function shovel() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.8, 6), wood()); h.position.y = -0.1; g.add(h);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.012), new THREE.MeshStandardMaterial({ color: 0x777b80, metalness: 0.7, roughness: 0.45 })); b.position.y = -0.58; g.add(b);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// rising warm motes (deterministic): tick(t)
export function embers(scene, { center = [0, 0, 0], size = [10, 6, 10], count = 120, color = [1, 0.7, 0.3], rise = 0.5, px = 1790 } = {}) {
  const base = new Float32Array(count * 3), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) { base[i * 3] = (hash(i, 3) - 0.5) * size[0]; base[i * 3 + 1] = hash(i, 4) * size[1]; base[i * 3 + 2] = (hash(i, 5) - 0.5) * size[2]; ph[i] = hash(i, 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uH: { value: size[1] }, uC: { value: new THREE.Vector3(...color) }, uR: { value: rise }, uPx: { value: px } },
    vertexShader: `uniform float uT,uH,uR,uPx; attribute float ph; varying float vA;
      void main(){ vec3 p = position; p.y = mod(p.y + uT*uR*(0.5+ph), uH); p.x += sin(uT*0.8+ph*20.)*0.3; p.z += cos(uT*0.6+ph*17.)*0.3;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv; gl_PointSize = max(2.0, (0.6+ph)*0.05*uPx/ -mv.z);
        vA = sin(3.14159*p.y/uH) * (0.4+0.6*fract(ph*7.+uT*0.5)); }`,
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor = vec4(uC*2.0, vA*smoothstep(0.5,0.0,d)); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const pts = new THREE.Points(g, mat); pts.position.set(...center); pts.frustumCulled = false;
  scene.add(pts); pts.tick = t => { mat.uniforms.uT.value = t; };
  return pts;
}
