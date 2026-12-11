import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, phys, box, cyl, sph, text3d, parquetTex, marbleTex, wallpaperTex, paperTex, contractTex, sealTex, cashBundle, coinMat, coin, building, eiffel, tree, lamp, car } from './world.js';
import { glowSprite } from './props.js';
import { rng } from './textures.js';

const goldM = () => new THREE.MeshStandardMaterial({ color: 0xd9ab47, metalness: 1, roughness: 0.28, emissive: 0x3a2506, emissiveIntensity: 0.4 });
const bulbM = () => new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc070, emissiveIntensity: 3 });

export function chandelier(scale = 1) {
  const g = new THREE.Group(); const gm = goldM();
  g.add(cyl(0.04, 0.04, 1.6, gm, [0, 0.8, 0]));
  g.add(sph(0.2, gm, [0, 0, 0], [1, 1.3, 1]));
  const crystals = []; const bm = bulbM();
  const octa = new THREE.OctahedronGeometry(0.035, 0);
  const cm = new THREE.MeshStandardMaterial({ color: 0xfff4dd, emissive: 0xffd9a0, emissiveIntensity: 0.9, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.9 });
  [[0.5, -0.1, 8], [0.85, -0.38, 12], [1.2, -0.68, 16]].forEach(([r, y, n]) => {
    const tor = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 40), gm); tor.rotation.x = Math.PI / 2; tor.position.y = y; g.add(tor);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      g.add(cyl(0.02, 0.02, 0.14, gm, [x, y + 0.07, z], [0, 0, 0], 6));
      g.add(sph(0.045, bm, [x, y + 0.18, z], [1, 1.5, 1], 10));
      for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(octa, cm); o.position.set(x * (0.96 - k * 0.0), y - 0.07 - k * 0.1, z); o.scale.set(1, 2.2, 1); g.add(o); }
    }
  });
  g.scale.setScalar(scale);
  return g;
}

export function column(h = 6, r = 0.36) {
  const g = new THREE.Group(); const stone = std(0xe9dcc0, { roughness: 0.55 }); const gm = goldM();
  g.add(cyl(r, r, h, stone, [0, h / 2, 0], [0, 0, 0], 28, true)); g.add(box(r * 2.9, 0.3, r * 2.9, stone, [0, 0.15, 0])); g.add(box(r * 2.4, 0.18, r * 2.4, gm, [0, 0.39, 0]));
  g.add(box(r * 3.0, 0.32, r * 3.0, stone, [0, h + 0.1, 0])); g.add(box(r * 2.5, 0.14, r * 2.5, gm, [0, h - 0.1, 0]));
  return g;
}

// ===== grand hotel hall, runs along z, centre x=0 =====
export function grandHall(scene, { z0 = 6, z1 = -34, W = 10, Hh = 7.6 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const L = z0 - z1, zc = (z0 + z1) / 2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshStandardMaterial({ map: marbleTex([W / 2, L / 2]), roughness: 0.18, metalness: 0.15 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, zc); fl.receiveShadow = true; g.add(fl);
  g.add(box(3.4, 0.025, L, std(0x6d1520, { roughness: 0.95 }), [0, 0.015, zc]));
  for (const x of [-1.55, 1.55]) g.add(box(0.14, 0.03, L, goldM(), [x, 0.02, zc]));
  const wall = std(0xe9dcbb, { roughness: 0.9 }); const wp = std(0xffffff, { map: wallpaperTex([L / 3, 1], '#d7c59b', '#b58a3a'), roughness: 0.9 });
  for (const sx of [-1, 1]) {
    g.add(box(0.4, Hh, L, wp, [sx * (W / 2 + 0.2), Hh / 2, zc], [0, 0, 0], true));
    for (let z = z0 - 3; z > z1 + 2; z -= 5.5) {
      const c = column(Hh - 0.9); c.position.set(sx * (W / 2 - 0.55), 0, z); g.add(c);
      // mirror between columns
      const mz = z - 2.75;
      if (mz > z1 + 1.5) {
        g.add(box(0.1, 4.2, 2.6, goldM(), [sx * (W / 2 - 0.02), 2.7, mz]));
        g.add(box(0.08, 3.9, 2.3, new THREE.MeshStandardMaterial({ color: 0xcfe0f0, metalness: 1, roughness: 0.04 }), [sx * (W / 2 - 0.09), 2.7, mz]));
        g.add(box(0.2, 0.2, 0.4, goldM(), [sx * (W / 2 - 0.12), 0.15, mz]));
      }
    }
  }
  // ceiling with beams
  g.add(box(W + 1, 0.3, L, std(0xefe4c8, { roughness: 0.95 }), [0, Hh + 0.15, zc], [0, 0, 0], true));
  for (let z = z0; z > z1; z -= 2.8) g.add(box(W, 0.3, 0.32, std(0xe0cf9f, { roughness: 0.8 }), [0, Hh - 0.1, z]));
  for (const sx of [-1, 1]) g.add(box(0.3, 0.12, L, new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffbf70, emissiveIntensity: 1.6 }), [sx * (W / 2 - 0.4), Hh - 0.28, zc]));
  // end wall + great window glow
  g.add(box(W + 1, Hh + 1, 0.4, wall, [0, Hh / 2, z1 - 0.2]));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 6.4), new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false })); win.position.set(0, 3.6, z1 + 0.02); g.add(win);
  for (const x of [-2.4, 2.4]) g.add(box(0.3, 6.6, 0.3, goldM(), [x, 3.6, z1 + 0.05])); g.add(box(5.2, 0.3, 0.3, goldM(), [0, 6.9, z1 + 0.05])); g.add(box(0.14, 6.4, 0.3, goldM(), [0, 3.6, z1 + 0.05]));
  const glow = glowSprite(0xffd890, 12); glow.position.set(0, 3.8, z1 + 1.5); glow.material.opacity = 0.5; g.add(glow);
  g.userData.chand = [];
  const lights = [];
  for (let z = z0 - 3; z > z1 + 3; z -= 9) { const c = chandelier(1.4); c.position.set(0, Hh - 1.7, z); g.add(c); g.userData.chand.push(c); }
  return g;
}

// ===== the suite: windows to the -z side, avenue outside =====
export function suite(scene, { W = 11, D = 10, Hh = 4.6, z = 0 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const zb = -D / 2, zf = D / 2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: parquetTex([W / 2.6, D / 2.6]), roughness: 0.35, metalness: 0.05 }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.02, 48), new THREE.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#5a1620'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#c9a24d'; x.lineWidth = 6; for (let r = 40; r < 130; r += 22) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), roughness: 1 }));
  rug.position.y = 0.012; rug.receiveShadow = true; g.add(rug);
  const wp = std(0xffffff, { map: wallpaperTex([5, 1], '#5d1822', '#c9a24d'), roughness: 0.9 });
  const trim = goldM(); const wood = std(0x3a2212, { roughness: 0.8 });
  // side walls
  for (const sx of [-1, 1]) {
    g.add(box(0.3, Hh, D, wp, [sx * (W / 2 + 0.15), Hh / 2, 0], [0, 0, 0], true));
    g.add(box(0.12, 1.1, D, wood, [sx * (W / 2 - 0.05), 0.55, 0])); g.add(box(0.14, 0.08, D, trim, [sx * (W / 2 - 0.06), 1.12, 0]));
    for (const pz of [-2.6, 0, 2.6]) {
      g.add(box(0.1, 1.5, 1.1, trim, [sx * (W / 2 - 0.05), 2.5, pz])); g.add(box(0.12, 1.3, 0.9, std(0x2d3b34, { roughness: 0.7 }), [sx * (W / 2 - 0.08), 2.5, pz]));
      g.add(sph(0.08, new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc070, emissiveIntensity: 2.5 }), [sx * (W / 2 - 0.3), 3.2, pz + 1.3], [1, 1.4, 1], 10));
    }
  }
  // front wall (behind camera usually)
  g.add(box(W + 0.6, Hh, 0.3, wp, [0, Hh / 2, zf + 0.15], [0, 0, 0], true));
  // back wall with two tall windows
  const wy0 = 0.9, wy1 = 3.7, wx = [-3.1, 3.1], ww = 2.2;
  const bw = (w, h, x, y) => g.add(box(w, h, 0.4, wp, [x, y, zb - 0.2], [0, 0, 0], true));
  bw(W + 0.6, Hh - wy1, 0, (Hh + wy1) / 2); bw(W + 0.6, wy0, 0, wy0 / 2);
  const edges = [-W / 2 - 0.3, wx[0] - ww / 2, wx[0] + ww / 2, wx[1] - ww / 2, wx[1] + ww / 2, W / 2 + 0.3];
  for (let i = 0; i < 3; i++) { const a = edges[i * 2], b = edges[i * 2 + 1]; bw(b - a, wy1 - wy0, (a + b) / 2, (wy0 + wy1) / 2); }
  for (const x of wx) { // window frames + curtains
    g.add(box(0.1, wy1 - wy0, 0.2, trim, [x - ww / 2, (wy0 + wy1) / 2, zb + 0.1])); g.add(box(0.1, wy1 - wy0, 0.2, trim, [x + ww / 2, (wy0 + wy1) / 2, zb + 0.1]));
    g.add(box(ww, 0.1, 0.2, trim, [x, wy1, zb + 0.1])); g.add(box(ww, 0.1, 0.2, trim, [x, wy0, zb + 0.1])); g.add(box(0.06, wy1 - wy0, 0.1, trim, [x, (wy0 + wy1) / 2, zb + 0.05]));
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const cw = 0.12; const cx = x + s * (ww / 2 + 0.08 + k * cw * 0.9); g.add(box(cw, 3.4, 0.16 + (k % 2) * 0.1, std(0x7a1e28, { roughness: 0.95 }), [cx, 2.35, zb + 0.35 + (k % 2) * 0.04])); }
    g.add(box(ww + 1.4, 0.12, 0.25, trim, [x, 4.15, zb + 0.35]));
  }
  // ceiling + cove
  g.add(box(W + 0.6, 0.3, D, std(0xefe4c8, { roughness: 0.95 }), [0, Hh + 0.15, 0], [0, 0, 0], true));
  g.add(box(W, 0.18, 0.3, trim, [0, Hh - 0.1, zf - 0.15])); g.add(box(0.3, 0.18, D, trim, [-W / 2 + 0.15, Hh - 0.1, 0])); g.add(box(0.3, 0.18, D, trim, [W / 2 - 0.15, Hh - 0.1, 0]));
  const ch = chandelier(1.05); ch.position.set(0, Hh - 1.3, 0); g.add(ch); g.userData.chand = ch;
  // table
  const felt = std(0x1c4a34, { roughness: 1 });
  const table = new THREE.Group();
  table.add(cyl(1.3, 1.3, 0.07, wood, [0, 0.8, 0], [0, 0, 0], 48, true)); table.add(cyl(1.15, 1.15, 0.02, felt, [0, 0.84, 0], [0, 0, 0], 48));
  table.add(cyl(0.2, 0.34, 0.76, wood, [0, 0.38, 0], [0, 0, 0], 24, true)); table.add(cyl(0.7, 0.8, 0.08, wood, [0, 0.04, 0], [0, 0, 0], 32, true));
  g.add(table);
  // chairs
  const chairs = [];
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 55 * Math.PI / 180; const r = 1.78;
    const c = new THREE.Group(); const vel = std(0x6a1b26, { roughness: 0.8 });
    c.add(box(0.56, 0.1, 0.56, vel, [0, 0.4, 0], [0, 0, 0], true)); c.add(box(0.56, 0.62, 0.07, vel, [0, 0.76, -0.27], [0.08, 0, 0], true));
    for (const [x, zz] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) c.add(cyl(0.03, 0.03, 0.36, wood, [x, 0.18, zz], [0, 0, 0], 8));
    c.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); c.rotation.y = a + Math.PI; g.add(c); chairs.push({ pos: [Math.sin(a) * r, Math.cos(a) * r], a, obj: c });
  }
  // props on table
  const bottle = (x, zz) => { const gr = new THREE.Group(); const gm = new THREE.MeshPhysicalMaterial({ color: 0x1f3a22, roughness: 0.1, transmission: 0, metalness: 0, clearcoat: 1 }); gr.add(cyl(0.05, 0.05, 0.24, gm, [0, 0.12, 0], [0, 0, 0], 16)); gr.add(cyl(0.02, 0.05, 0.1, gm, [0, 0.29, 0], [0, 0, 0], 16)); gr.position.set(x, 0.85, zz); return gr; };
  g.add(bottle(0.5, -0.7)); g.add(bottle(-0.7, 0.4));
  for (const [x, zz] of [[0.9, 0.3], [-0.4, -0.9], [0.1, 0.9], [-0.95, -0.2]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.1, 16), new THREE.MeshPhysicalMaterial({ color: 0xffeecc, roughness: 0.02, transmission: 0.0, transparent: true, opacity: 0.55, metalness: 0, clearcoat: 1 })); gl.position.set(x, 0.91, zz); g.add(gl); }
  g.userData = { chairs, table, W, D, Hh, zb };
  return g;
}

// seated pose (use with root at the chair seat centre)
export const SIT = { drop: -0.43, lHip: [-1.52, 0, 0.1], rHip: [-1.52, 0, -0.1], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lAn: [0.0, 0, 0], rAn: [0, 0, 0], lSh: [0.05, 0, 0.12], rSh: [0.05, 0, -0.12], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0] };

export function mousetrap(s = 1) {
  const g = new THREE.Group(); const wood = std(0x7a5230, { roughness: 0.8 }); const steel = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, metalness: 1, roughness: 0.25 });
  g.add(box(0.36, 0.035, 0.2, wood, [0, 0.0175, 0]));
  const hinge = new THREE.Group(); hinge.position.set(-0.13, 0.05, 0); g.add(hinge);
  const bar = new THREE.Group(); bar.add(box(0.012, 0.012, 0.17, steel, [0.0, 0, 0])); bar.add(box(0.24, 0.012, 0.012, steel, [0.12, 0, 0.085])); bar.add(box(0.24, 0.012, 0.012, steel, [0.12, 0, -0.085])); bar.add(box(0.012, 0.012, 0.17, steel, [0.24, 0, 0])); hinge.add(bar);
  for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 16), steel); sp.rotation.y = Math.PI / 2; sp.position.set(-0.13, 0.05, -0.04 + i * 0.012); g.add(sp); }
  const bait = coin(0.05); bait.position.set(0.1, 0.05, 0); bait.scale.setScalar(1.1); g.add(bait);
  g.add(box(0.04, 0.012, 0.02, steel, [0.04, 0.045, 0]));
  g.userData.hinge = hinge; g.userData.bait = bait; g.scale.setScalar(s); return g;
}

export function briefcase() {
  const g = new THREE.Group(); const lea = std(0x4a2a18, { roughness: 0.55 }); const gm = goldM();
  g.add(box(0.5, 0.14, 0.34, lea, [0, 0.07, 0], [0, 0, 0], true));
  g.add(box(0.46, 0.02, 0.3, std(0x1b2a1a, { roughness: 0.9 }), [0, 0.15, 0]));
  const rows = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const b = cashBundle(); b.position.set(-0.17 + i * 0.113, 0.19, -0.1 + j * 0.1); g.add(b); }
  const lid = new THREE.Group(); lid.position.set(0, 0.14, -0.17); g.add(lid); lid.add(box(0.5, 0.05, 0.34, lea, [0, 0.025, 0.17], [0, 0, 0], true));
  lid.add(box(0.1, 0.03, 0.02, gm, [0, 0.0, 0.34]));
  g.userData.lid = lid; return g;
}

export function paperSheet(w = 0.3, h = 0.42, tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 12), new THREE.MeshStandardMaterial({ map: tex || contractTex(), side: THREE.DoubleSide, roughness: 0.9 }));
  m.castShadow = true; m.receiveShadow = true; m.rotation.x = -Math.PI / 2; return m;
}

export function envelope() {
  const g = new THREE.Group(); const m = std(0xeadfbc, { roughness: 0.85 });
  g.add(box(0.2, 0.012, 0.12, m)); const fl = box(0.2, 0.004, 0.06, std(0xdccf9e), [0, 0.008, -0.03], [0.2, 0, 0]); g.add(fl);
  for (let i = 0; i < 2; i++) { const b = cashBundle(); b.scale.set(0.8, 0.5, 0.8); b.position.set(-0.03 + i * 0.05, 0.022, 0.0); b.rotation.y = 0.2 * i; g.add(b); }
  g.add(sph(0.012, std(0xb0141c, { roughness: 0.3 }), [0, 0.012, -0.015], [1, 0.4, 1], 10));
  return g;
}

// ===== skyline of distant buildings =====
export function skyline(scene, { z = -120, x0 = -140, x1 = 140, row = 2, seed = 3, depthStep = 30 } = {}) {
  const r = rng(seed); const g = new THREE.Group();
  for (let k = 0; k < row; k++) for (let x = x0; x < x1; x += 14 + r() * 6) {
    const b = building(12 + r() * 6, 20, 14, Math.floor(r() * 9)); b.position.set(x, 0, z - k * depthStep + r() * 10); g.add(b);
  }
  scene.add(g); return g;
}

// ===== trains =====
export function locomotive() {
  const g = new THREE.Group(); const blk = std(0x151618, { roughness: 0.4, metalness: 0.5 }); const red = std(0x8a1a1a, { roughness: 0.4, metalness: 0.4 }); const brass = std(0xc79a3a, { metalness: 1, roughness: 0.3 });
  // faces +x
  g.add(cyl(0.9, 0.9, 5.2, blk, [1.2, 1.75, 0], [0, 0, Math.PI / 2], 28, true));
  g.add(cyl(0.95, 0.95, 0.12, brass, [-0.9, 1.75, 0], [0, 0, Math.PI / 2], 28)); g.add(cyl(0.95, 0.95, 0.12, brass, [1.4, 1.75, 0], [0, 0, Math.PI / 2], 28)); g.add(cyl(0.95, 0.95, 0.12, brass, [3.4, 1.75, 0], [0, 0, Math.PI / 2], 28));
  g.add(cyl(0.3, 0.42, 1.2, blk, [3.1, 3.0, 0], [0, 0, 0], 20, true)); g.add(cyl(0.5, 0.3, 0.2, brass, [3.1, 3.7, 0], [0, 0, 0], 20));
  g.add(cyl(0.35, 0.35, 0.8, brass, [1.1, 2.9, 0], [0, 0, 0], 16, true));
  g.add(box(2.4, 2.8, 2.5, red, [-1.9, 2.0, 0], [0, 0, 0], true)); g.add(box(2.8, 0.18, 2.8, blk, [-1.9, 3.5, 0], [0, 0, 0], true));
  g.add(box(0.2, 1.0, 2.4, new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffa040, emissiveIntensity: 1.2 }), [-0.68, 2.3, 0]));
  g.add(box(7.4, 0.4, 2.3, blk, [0.6, 0.75, 0]));
  g.add(box(0.3, 0.9, 2.6, blk, [4.3, 0.8, 0], [0, 0, -0.5]));
  g.add(sph(0.3, new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffe0a0, emissiveIntensity: 2.5 }), [3.95, 1.85, 0]));
  const wheels = [];
  for (const [x, r] of [[-2.3, 0.85], [-0.6, 0.85], [1.1, 0.85], [3.0, 0.5]]) for (const z of [-1.1, 1.1]) {
    const w = new THREE.Group(); w.position.set(x, r, z); w.add(cyl(r, r, 0.14, blk, [0, 0, 0], [Math.PI / 2, 0, 0], 28, true)); w.add(cyl(r * 0.9, r * 0.9, 0.16, red, [0, 0, 0], [Math.PI / 2, 0, 0], 28));
    for (let k = 0; k < 4; k++) w.add(box(r * 1.7, 0.06, 0.2, brass, [0, 0, 0], [0, 0, k * Math.PI / 4])); g.add(w); wheels.push(w);
  }
  g.userData.wheels = wheels; return g;
}
export function carriage(color = 0x3d6a4a) {
  const g = new THREE.Group(); const body = std(color, { roughness: 0.5, metalness: 0.2 }); const blk = std(0x151618, { roughness: 0.5 }); const lit = new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffa848, emissiveIntensity: 1.2 });
  g.add(box(7.4, 2.6, 2.5, body, [0, 2.1, 0], [0, 0, 0], true)); g.add(cyl(1.25, 1.25, 7.4, body, [0, 3.4, 0], [0, 0, Math.PI / 2], 20, true)); g.children[g.children.length - 1].scale.set(0.2, 1, 1);
  g.add(box(7.6, 0.3, 2.6, blk, [0, 0.95, 0])); g.add(box(7.4, 0.25, 2.55, std(0xcaa24a, { metalness: 0.7, roughness: 0.4 }), [0, 3.35, 0]));
  for (let i = 0; i < 5; i++) for (const z of [-1.26, 1.26]) g.add(box(0.9, 0.9, 0.06, lit, [-2.8 + i * 1.4, 2.4, z]));
  for (const x of [-2.4, 2.4]) for (const z of [-1.0, 1.0]) g.add(cyl(0.45, 0.45, 0.12, blk, [x, 0.5, z], [Math.PI / 2, 0, 0], 20));
  return g;
}
export function rails(len = 80, axis = 'x') {
  const g = new THREE.Group(); const st = std(0x6a6a70, { metalness: 0.8, roughness: 0.4 }); const wood = std(0x3a2a1c, { roughness: 1 });
  for (const z of [-0.72, 0.72]) g.add(box(len, 0.12, 0.1, st, [0, 0.16, z]));
  for (let x = -len / 2; x < len / 2; x += 0.8) g.add(box(0.28, 0.1, 2.0, wood, [x, 0.05, 0]));
  g.add(box(len, 0.05, 3.2, std(0x6b6258, { roughness: 1 }), [0, 0.02, 0]));
  return g;
}

export function flag(w = 3, h = 2) {
  const geo = new THREE.PlaneGeometry(w, h, 32, 16); const c = document.createElement('canvas'); c.width = 3; c.height = 3; const x = c.getContext('2d');
  x.fillStyle = '#ed2939'; x.fillRect(0, 0, 3, 1); x.fillStyle = '#ffffff'; x.fillRect(0, 1, 3, 1); x.fillStyle = '#ed2939'; x.fillRect(0, 2, 3, 1);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 })); m.castShadow = true;
  const p = geo.attributes.position; const base = Float32Array.from(p.array);
  m.wave = (t, amp = 0.18) => { for (let i = 0; i < p.count; i++) { const x0 = base[i * 3], y0 = base[i * 3 + 1]; const k = (x0 + w / 2) / w; p.setZ(i, Math.sin(x0 * 3.2 - t * 6 + y0 * 1.2) * amp * k + Math.sin(x0 * 1.7 - t * 3.3) * amp * 0.4 * k); } p.needsUpdate = true; geo.computeVertexNormals(); };
  m.wave(0); return m;
}

export function liberty() {
  const g = new THREE.Group(); const cu = std(0x6fb5a0, { roughness: 0.5, metalness: 0.3 }); const stone = std(0xb8b0a0, { roughness: 0.9 });
  g.add(box(14, 6, 14, stone, [0, 3, 0], [0, 0, 0], true)); g.add(box(10, 14, 10, stone, [0, 13, 0], [0, 0, 0], true)); g.add(box(12, 1.2, 12, stone, [0, 20.6, 0]));
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 4.6, 17, 20), cu); robe.position.y = 29.6; robe.castShadow = true; g.add(robe);
  g.add(sph(1.9, cu, [0, 39.5, 0], [1, 1.1, 1], 20));
  for (let i = 0; i < 7; i++) { const a = -0.95 + i * 0.32; const sp = cyl(0.12, 0.28, 3.2, cu, [Math.sin(a) * 2.3, 41.7 + Math.cos(a) * 0.4, Math.cos(a) * 1.2 - 0.2], [-Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.9]); g.add(sp); }
  const arm = new THREE.Group(); arm.position.set(2.1, 36, 0); g.add(arm); arm.add(cyl(0.7, 0.85, 9, cu, [0.8, 4.2, 0], [0, 0, -0.18]));
  const torch = new THREE.Group(); torch.position.set(1.7, 9.6, 0); arm.add(torch); torch.add(cyl(0.9, 0.5, 1.2, std(0xd9ab47, { metalness: 1, roughness: 0.3 }), [0, 0, 0])); torch.add(sph(0.95, new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffa840, emissiveIntensity: 4 }), [0, 1.3, 0], [1, 1.6, 1], 14));
  const tg = glowSprite(0xffb050, 9); tg.position.set(3.8, 48, 0); g.add(tg);
  const tab = box(1.6, 2.2, 0.6, cu, [-1.8, 35.5, 2.2], [0, 0, 0.15]); g.add(tab);
  return g;
}

export function ocean(size = 600, seg = 90) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1f4a6b, roughness: 0.2, metalness: 0.7, flatShading: false }));
  const p = geo.attributes.position; const base = Float32Array.from(p.array);
  m.wave = (t, ox = 0, oz = 0) => { for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, Math.sin((x + ox) * 0.09 + t * 1.2) * 0.45 + Math.sin((z + oz) * 0.13 + t * 0.9) * 0.35 + Math.sin((x + z) * 0.31 + t * 2.1) * 0.12); } p.needsUpdate = true; geo.computeVertexNormals(); };
  m.wave(0); m.receiveShadow = true; return m;
}

export function liner() {
  const g = new THREE.Group(); const hull = std(0x1a1d26, { roughness: 0.5, metalness: 0.3 }); const white = std(0xf1ede3, { roughness: 0.6 }); const red = std(0xb2231f, { roughness: 0.5 });
  const sh = new THREE.Shape(); sh.moveTo(-30, 0); sh.lineTo(24, 0); sh.quadraticCurveTo(36, 2.5, 40, 7); sh.lineTo(-30, 7); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false }); hg.translate(0, 0, -4.5);
  const hm = new THREE.Mesh(hg, hull); hm.castShadow = true; g.add(hm);
  g.add(box(66, 0.5, 9, red, [4, 4.2, 0])); g.add(box(60, 0.3, 9.2, std(0x9b7a4e, { roughness: 0.9 }), [0, 7.2, 0]));
  g.add(box(40, 4, 7.2, white, [-4, 9.2, 0], [0, 0, 0], true)); g.add(box(24, 3.4, 6.2, white, [-6, 12.9, 0], [0, 0, 0], true)); g.add(box(8, 3, 5.6, white, [8, 11.7, 0], [0, 0, 0], true));
  for (let i = 0; i < 6; i++) { const f = cyl(1.5, 1.8, 7, std(0x181818), [-14 + i * 0.0 + (i % 3) * 8, 17.5, 0], [0, 0, 0], 20, true); if (i < 3) g.add(f); const band = cyl(1.52, 1.82, 1.2, red, [-14 + (i % 3) * 8, 19.5, 0], [0, 0, 0], 20); if (i < 3) g.add(band); }
  return g;
}
