import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { rng } from './textures.js';
import { glowSprite } from './props.js';

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
export const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, ...o });
export const box = (w, h, d, mat, p = [0, 0, 0], r = [0, 0, 0], shadow = false) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...p); m.rotation.set(...r);
  m.castShadow = shadow; m.receiveShadow = true; return m;
};
export const cyl = (rt, rb, h, mat, p = [0, 0, 0], r = [0, 0, 0], seg = 24, shadow = false) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(...p); m.rotation.set(...r);
  m.castShadow = shadow; m.receiveShadow = true; return m;
};
export const sph = (r, mat, p = [0, 0, 0], s = [1, 1, 1], seg = 24, shadow = false) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.position.set(...p); m.scale.set(...s);
  m.castShadow = shadow; m.receiveShadow = true; return m;
};

// ---------- fonts (3D lettering) ----------
let FONT = null;
export const PRELOAD = new FontLoader().loadAsync('./node_modules/three/examples/fonts/helvetiker_bold.typeface.json').then(f => { FONT = f; });
export function text3d(str, size, depth, mat, { bevel = true } = {}) {
  const g = new TextGeometry(str, { font: FONT, size, depth, curveSegments: 6, bevelEnabled: bevel, bevelThickness: depth * 0.12, bevelSize: size * 0.025, bevelSegments: 2 });
  g.computeBoundingBox(); const bb = g.boundingBox;
  g.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2, -depth / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

// ---------- canvas textures ----------
function canvasTex(w, h, draw, { repeat = [1, 1], aniso = 4 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = aniso; return t;
}
const noise = (ctx, w, h, amt, seed = 1) => {
  const r = rng(seed); const id = ctx.getImageData(0, 0, w, h); const d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  ctx.putImageData(id, 0, 0);
};
const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());

export const cobbleTex = (rep = [60, 60]) => once('cobble' + rep, () => canvasTex(512, 512, (ctx, w, h) => {
  const r = rng(5); ctx.fillStyle = '#5c544d'; ctx.fillRect(0, 0, w, h);
  const n = 16, cw = w / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const ox = (y % 2) * cw / 2, tone = 78 + r() * 40;
    ctx.fillStyle = `rgb(${tone + 8},${tone},${tone - 8})`;
    ctx.beginPath(); ctx.roundRect(x * cw + ox + 2, y * cw + 2, cw - 4, cw - 4, 6); ctx.fill();
  }
  noise(ctx, w, h, 14);
}, { repeat: rep }));

export const parquetTex = (rep = [4, 4]) => once('parq' + rep, () => canvasTex(512, 512, (ctx, w, h) => {
  const r = rng(11); const n = 8, s = w / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const hz = (x + y) % 2 === 0;
    for (let k = 0; k < 4; k++) {
      const tone = 105 + r() * 35; ctx.fillStyle = `rgb(${tone + 40},${tone},${tone * 0.55})`;
      if (hz) ctx.fillRect(x * s, y * s + k * s / 4, s, s / 4 - 1.5); else ctx.fillRect(x * s + k * s / 4, y * s, s / 4 - 1.5, s);
    }
  }
  noise(ctx, w, h, 10);
}, { repeat: rep }));

export const marbleTex = (rep = [6, 12]) => once('marble' + rep, () => canvasTex(256, 256, (ctx, w, h) => {
  const s = w / 2;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { ctx.fillStyle = (x + y) % 2 ? '#1d1c1f' : '#e9e2d3'; ctx.fillRect(x * s, y * s, s, s); }
  noise(ctx, w, h, 12);
}, { repeat: rep }));

export const wallpaperTex = (rep = [4, 1], base = '#6b1c25', stripe = '#c9a24d') => once('wp' + rep + base, () => canvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = stripe; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
  for (let x = 0; x <= w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  ctx.globalAlpha = 0.28; ctx.fillStyle = stripe;
  for (let y = 16; y < h; y += 64) for (let x = 32; x < w; x += 64) { ctx.beginPath(); ctx.ellipse(x, y + 16, 7, 14, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + 16, 14, 5, 0, 0, 7); ctx.fill(); }
  noise(ctx, w, h, 10);
}, { repeat: rep }));

// paper with fake text lines
export const paperTex = (seed = 3, headline = true, stamp = false) => canvasTex(512, 640, (ctx, w, h) => {
  const r = rng(seed); ctx.fillStyle = '#e9dfc6'; ctx.fillRect(0, 0, w, h);
  noise(ctx, w, h, 18);
  ctx.fillStyle = '#2a2622';
  if (headline) { ctx.fillRect(30, 28, w - 60, 18); ctx.fillRect(30, 56, w * 0.6, 12); ctx.fillStyle = '#5a5248'; ctx.fillRect(30, 84, w - 60, 2); ctx.fillStyle = '#2a2622'; }
  const cols = 3;
  for (let c = 0; c < cols; c++) for (let y = headline ? 104 : 40; y < h - 40; y += 11) {
    const L = (w - 60) / cols - 10; const ww = L * (0.6 + r() * 0.4);
    ctx.globalAlpha = 0.55; ctx.fillRect(30 + c * (L + 15), y, ww, 4); ctx.globalAlpha = 1;
  }
  if (headline) { ctx.fillStyle = '#8a8272'; ctx.fillRect(40, 130, 180, 130); ctx.fillStyle = '#6c6556'; ctx.fillRect(48, 140, 164, 110); }
  if (stamp) { }
}, { aniso: 8 });

export const contractTex = () => canvasTex(512, 700, (ctx, w, h) => {
  ctx.fillStyle = '#efe6cd'; ctx.fillRect(0, 0, w, h); noise(ctx, w, h, 16);
  ctx.strokeStyle = '#b08a3c'; ctx.lineWidth = 6; ctx.strokeRect(22, 22, w - 44, h - 44); ctx.lineWidth = 2; ctx.strokeRect(34, 34, w - 68, h - 68);
  ctx.fillStyle = '#2a2622'; ctx.fillRect(110, 70, w - 220, 14); ctx.fillRect(150, 96, w - 300, 8);
  const r = rng(8); ctx.globalAlpha = 0.6;
  for (let y = 140; y < h - 190; y += 17) ctx.fillRect(60, y, (w - 120) * (0.7 + r() * 0.3), 5);
  ctx.globalAlpha = 1; ctx.strokeStyle = '#1b2a6b'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(70, h - 120); for (let x = 70; x < 260; x += 8) ctx.lineTo(x, h - 120 + Math.sin(x * 0.15) * 14 - (x - 70) * 0.05); ctx.stroke();
  ctx.fillStyle = '#2a2622'; ctx.fillRect(70, h - 100, 200, 3);
}, { aniso: 8 });

export const sealTex = () => canvasTex(256, 256, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = '#c4121a'; ctx.fillStyle = '#c4121a'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(128, 128, 104, 0, 7); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(128, 128, 84, 0, 7); ctx.stroke();
  ctx.font = 'bold 74px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SOLD', 128, 134);
  noise(ctx, w, h, 0);
});

function facadeTex(seed, lit) {
  return canvasTex(168, 800, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = '#dccdaa'; ctx.fillRect(0, 0, w, h);
    noise(ctx, w, h, 12, seed);
    // floor bands
    for (let f = 0; f < 6; f++) { ctx.fillStyle = 'rgba(90,70,40,.22)'; ctx.fillRect(0, f * 120 + 2, w, 3); }
    ctx.fillStyle = '#c3b18a'; ctx.fillRect(0, 0, w, 20); ctx.fillStyle = '#b09c74'; ctx.fillRect(0, 20, w, 4);
    for (let f = 0; f < 5; f++) {
      const y = 70 + f * 120, big = (f === 1 || f === 3);
      const wx = 34, ww = 100, wh = big ? 96 : 84;
      const on = r() < lit;
      const g = ctx.createLinearGradient(0, y, 0, y + wh);
      if (on) { g.addColorStop(0, '#ffd890'); g.addColorStop(1, '#e8a45a'); } else { g.addColorStop(0, '#31465f'); g.addColorStop(1, '#161e2b'); }
      ctx.fillStyle = '#efe6d0'; ctx.fillRect(wx - 7, y - 8, ww + 14, wh + 12);
      ctx.fillStyle = g; ctx.fillRect(wx, y, ww, wh);
      ctx.fillStyle = '#f4efe2'; ctx.fillRect(wx + ww / 2 - 2, y, 4, wh); ctx.fillRect(wx, y + wh * 0.38, ww, 4);
      if (!on) { ctx.fillStyle = 'rgba(255,200,150,.18)'; ctx.beginPath(); ctx.moveTo(wx, y); ctx.lineTo(wx + ww * 0.55, y); ctx.lineTo(wx, y + wh * 0.5); ctx.fill(); }
      if (big) { ctx.fillStyle = '#16171a'; ctx.fillRect(4, y + wh - 24, w - 8, 5); for (let x = 8; x < w - 4; x += 8) ctx.fillRect(x, y + wh - 22, 2.5, 28); ctx.fillRect(4, y + wh + 6, w - 8, 3); }
      else { ctx.fillStyle = '#16171a'; ctx.fillRect(wx - 4, y + wh - 14, ww + 8, 4); for (let x = wx; x < wx + ww; x += 9) ctx.fillRect(x, y + wh - 12, 2, 18); }
    }
    // ground floor arch shop
    const gy = 670; ctx.fillStyle = '#b9a67e'; ctx.fillRect(0, gy - 6, w, 140);
    for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(80,60,30,.18)'; ctx.fillRect(0, gy + k * 22, w, 2); }
    const sg = ctx.createLinearGradient(0, gy + 14, 0, gy + 130); sg.addColorStop(0, '#ffd78a'); sg.addColorStop(1, '#c47a38');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(26, h); ctx.lineTo(26, gy + 56); ctx.arc(84, gy + 56, 58, Math.PI, 0); ctx.lineTo(142, h); ctx.fill();
    ctx.fillStyle = '#25201b'; ctx.fillRect(80, gy + 4, 5, 130);
    ctx.fillStyle = '#25201b'; ctx.fillRect(26, gy + 70, 116, 4);
  }, { aniso: 8 });
}
const facades = [];
const getFacade = (i) => facades[i] || (facades[i] = facadeTex(40 + i, [0.25, 0.4, 0.15][i % 3]));

// ---------- building ----------
const zinc = () => once('zinc', () => std(0x54627a, { roughness: 0.45, metalness: 0.25 }));
export function building(w, h = 20, d = 14, seed = 0) {
  const g = new THREE.Group();
  const ft = getFacade(seed % 3).clone(); ft.needsUpdate = true; ft.repeat.set(Math.max(1, Math.round(w / 4.2)), 1);
  const side = std(0xcdbd98, { roughness: 0.95 });
  const front = std(0xffffff, { map: ft, roughness: 0.9, emissiveMap: ft, emissive: 0x302010, emissiveIntensity: 0.18 });
  const mats = [side, side, side, side, front, side];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  // mansard roof
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(d / 2 - 2.6, 4.6); sh.lineTo(-d / 2 + 2.6, 4.6); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
  rg.rotateY(Math.PI / 2); rg.translate(-w / 2, h, 0);
  const roof = new THREE.Mesh(rg, zinc()); roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  const r = rng(seed + 9);
  const nd = Math.max(2, Math.round(w / 4.2));
  for (let i = 0; i < nd; i++) {
    const x = -w / 2 + (i + 0.5) * (w / nd);
    g.add(box(1.4, 1.6, 1.2, std(0xe3d7b8), [x, h + 1.3, d / 2 - 1.4]));
    g.add(box(1.0, 1.1, 0.1, std(0x1b2330, { emissive: r() < 0.3 ? 0x7a4a1a : 0x000000 }), [x, h + 1.3, d / 2 - 0.78]));
    const dr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.8, 4), zinc()); dr.rotation.y = Math.PI / 4; dr.scale.set(1, 1, 0.9); dr.position.set(x, h + 2.5, d / 2 - 1.4); g.add(dr);
  }
  for (let i = 0; i < 3; i++) g.add(box(0.9, 2.4, 0.9, std(0x8b4f3a), [-w / 2 + 1.5 + r() * (w - 3), h + 4.6 + 0.6, -d / 4 + r() * 2]));
  return g;
}

// ---------- Eiffel tower ----------
export function eiffel(H = 100, B = 21) {
  const g = new THREE.Group();
  const geos = []; const BG = new THREE.BoxGeometry(1, 1, 1);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), mid = new THREE.Vector3(), sc = new THREE.Vector3();
  const beam = (a, b, r) => { d.subVectors(b, a); const L = d.length(); if (L < 1e-4) return; mid.addVectors(a, b).multiplyScalar(0.5); q.setFromUnitVectors(up, d.normalize()); sc.set(r, L, r); m4.compose(mid, q, sc); geos.push(BG.clone().applyMatrix4(m4)); };
  const w = t => B * (0.93 * Math.exp(-3.7 * t) + 0.05 * (1 - t));
  const tm = 0.55;
  const inner = t => t >= tm ? 0 : w(t) * 0.8 * (1 - t / tm);
  const N = 46; const T = []; for (let i = 0; i <= N; i++) T.push(Math.pow(i / N, 1.18));
  const P = (x, y, z) => new THREE.Vector3(x, y, z);
  const rp = t => 0.1 + 0.55 * (w(t) / B), rb = t => rp(t) * 0.42;
  for (let i = 0; i < N; i++) {
    const t0 = T[i], t1 = T[i + 1], y0 = t0 * H, y1 = t1 * H;
    if (t1 <= tm) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const ring = (t, y) => { const W = w(t), G = inner(t); return [P(sx * W, y, sz * W), P(sx * G, y, sz * W), P(sx * G, y, sz * G), P(sx * W, y, sz * G)]; };
        const a = ring(t0, y0), b = ring(t1, y1);
        for (let k = 0; k < 4; k++) {
          beam(a[k], b[k], rp(t0));
          beam(a[k], a[(k + 1) % 4], rb(t0));
          beam(a[k], b[(k + 1) % 4], rb(t0)); beam(a[(k + 1) % 4], b[k], rb(t0));
        }
      }
    } else if (t0 >= tm) {
      const W0 = w(t0), W1 = w(t1);
      const a = [P(W0, y0, W0), P(-W0, y0, W0), P(-W0, y0, -W0), P(W0, y0, -W0)];
      const b = [P(W1, y1, W1), P(-W1, y1, W1), P(-W1, y1, -W1), P(W1, y1, -W1)];
      for (let k = 0; k < 4; k++) { beam(a[k], b[k], rp(t0)); beam(a[k], a[(k + 1) % 4], rb(t0)); beam(a[k], b[(k + 1) % 4], rb(t0)); beam(a[(k + 1) % 4], b[k], rb(t0)); }
    } else {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) beam(P(sx * w(t0), y0, sz * w(t0)), P(sx * w(t1), y1, sz * w(t1)), rp(t0));
    }
  }
  // arches
  const ya = 0.115 * H, G0 = inner(0), W0 = w(0);
  for (const face of [0, 1, 2, 3]) {
    const pts = [];
    for (let k = 0; k <= 22; k++) { const a = k / 22 * Math.PI; const u = Math.cos(a) * G0; const y = ya * Math.pow(Math.sin(a), 0.8); pts.push([u, y]); }
    const place = (u, y, off) => { const sgn = face < 2 ? 1 : -1; return face % 2 === 0 ? P(u, y, sgn * (W0 + off)) : P(sgn * (W0 + off), y, u); };
    for (let k = 0; k < pts.length - 1; k++) {
      for (const off of [0, -0.4]) beam(place(pts[k][0], pts[k][1], off), place(pts[k + 1][0], pts[k + 1][1], off), 0.5);
      if (k % 2 === 0) beam(place(pts[k][0], pts[k][1], 0), place(pts[k][0], pts[k][1] + 4.5 + 3 * Math.sin(k / 22 * Math.PI), 0), 0.28);
    }
  }
  const mat = new THREE.MeshStandardMaterial({ color: 0x6b4a34, roughness: 0.62, metalness: 0.4, emissive: 0x1f1109, emissiveIntensity: 0.6 });
  const lat = new THREE.Mesh(mergeGeometries(geos), mat); lat.castShadow = false; lat.receiveShadow = true; g.add(lat);
  // platforms
  const plat = (t, sc2, hh) => { const W = w(t) * 2 + sc2; g.add(box(W, hh, W, mat, [0, t * H, 0])); g.add(box(W + 0.8, 0.5, W + 0.8, mat, [0, t * H + hh / 2 + 0.6, 0])); };
  plat(0.2, 3.2, 1.4); plat(0.42, 2.0, 1.0); plat(0.72, 1.0, 0.8);
  g.add(box(2.6, 2.2, 2.6, mat, [0, H * 0.9, 0]));
  const sp = cyl(0.12, 0.5, H * 0.14, mat, [0, H * 0.96, 0], [0, 0, 0], 8); g.add(sp);
  // twinkling bulbs
  const bp = [];
  for (let i = 4; i < N; i += 1) { const t = T[i]; const W = w(t); for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) bp.push(sx * W, t * H, sz * W); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
  const bulbs = new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.6, color: 0xffc866, map: glowSprite().material.map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
  bulbs.frustumCulled = false; g.add(bulbs); g.userData.bulbs = bulbs;
  g.userData.w = w; g.userData.H = H; g.userData.B = B;
  return g;
}

// ---------- street props ----------
export function lamp(h = 5.2) {
  const g = new THREE.Group(); const iron = std(0x1d1f22, { metalness: 0.6, roughness: 0.4 });
  g.add(cyl(0.12, 0.2, 0.7, iron, [0, 0.35, 0])); g.add(cyl(0.06, 0.1, h, iron, [0, h / 2, 0]));
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffb860, emissiveIntensity: 2.2 })); l.position.y = h + 0.3; g.add(l);
  g.add(cyl(0.05, 0.38, 0.22, iron, [0, h + 0.62, 0])); g.add(cyl(0.34, 0.2, 0.1, iron, [0, h + 0.02, 0]));
  return g;
}
export function tree(seed = 0, s = 1) {
  const g = new THREE.Group(); const r = rng(seed + 3);
  g.add(cyl(0.12 * s, 0.2 * s, 3.2 * s, std(0x4a3828), [0, 1.6 * s, 0]));
  const col = [0x6f8f3a, 0x8a9a35, 0xb59a30, 0x5f8a3a][seed % 4];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry((1.3 + r() * 0.6) * s, 2), std(col + Math.floor(r() * 0x101010) * 0, { roughness: 1 }));
    m.position.set((r() - 0.5) * 1.8 * s, (3.6 + r() * 1.6) * s, (r() - 0.5) * 1.8 * s); m.scale.y = 0.85; m.castShadow = false; g.add(m);
  }
  return g;
}
export function car(color = 0x1c2a3a, seed = 0) {
  const g = new THREE.Group(); const body = phys(color, { roughness: 0.3, metalness: 0.6, clearcoat: 0.6 }); const blk = std(0x111214, { roughness: 0.6 });
  g.add(box(1.7, 0.75, 4.0, body, [0, 0.85, 0], [0, 0, 0], true));
  g.add(box(1.6, 0.9, 1.8, body, [0, 1.6, -0.35], [0, 0, 0], true));
  g.add(box(1.62, 0.5, 1.6, std(0x9fb6c8, { roughness: 0.1, metalness: 0.6 }), [0, 1.68, -0.35]));
  g.add(box(1.7, 0.1, 2.0, blk, [0, 2.1, -0.35]));
  for (const x of [-0.95, 0.95]) for (const z of [-1.3, 1.3]) {
    g.add(cyl(0.45, 0.45, 0.22, blk, [x, 0.45, z], [0, 0, Math.PI / 2], 20, true));
    g.add(cyl(0.2, 0.2, 0.24, std(0xc9b78a, { metalness: 0.8 }), [x, 0.45, z], [0, 0, Math.PI / 2], 12));
    g.add(box(0.3, 0.12, 1.0, blk, [x * 1.02, 0.78, z]));
  }
  for (const x of [-0.55, 0.55]) g.add(sph(0.17, new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffe0a0, emissiveIntensity: 1.5 }), [x, 1.0, 2.05]));
  g.add(box(1.0, 0.7, 0.1, std(0x888888, { metalness: 1, roughness: 0.3 }), [0, 0.85, 2.05]));
  return g;
}

// ---------- the avenue ----------
export function parisAvenue(scene, { z0 = 30, z1 = -150, trees = true, lamps = true, tower = true, towerZ = -175, towerH = 100, towerB = 21, cars = true, seed = 1 } = {}) {
  const grp = new THREE.Group(); scene.add(grp);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: cobbleTex([300, 300]), roughness: 0.85, color: 0xd8c8b8 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.y = -0.01; grp.add(ground);
  const park = new THREE.Mesh(new THREE.PlaneGeometry(520, 330), std(0x6a7f3e, { roughness: 1 })); park.rotation.x = -Math.PI / 2; park.position.set(0, 0.02, z1 - 165 + 4); park.receiveShadow = true; grp.add(park);
  const r = rng(seed * 7 + 1);
  for (const sx of [-1, 1]) {
    grp.add(box(7, 0.18, Math.abs(z1 - z0) + 20, std(0xa49a8a, { roughness: 0.95 }), [sx * 12.5, 0.09, (z0 + z1) / 2]));
    let z = z0; let i = 0;
    while (z > z1) {
      const w = 11 + r() * 7;
      const b = building(w, 20, 14, i + (sx > 0 ? 3 : 0) + seed); b.position.set(sx * (16 + 7), 0, z - w / 2); b.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      // building faces the road: front (+z of building) should face the road centre (-sx direction)
      grp.add(b); z -= w + 0.2; i++;
    }
    if (trees) for (let k = 0, zz = z0; zz > z1; zz -= 12, k++) { const t = tree(k + (sx > 0 ? 7 : 0), 1.0); t.position.set(sx * 10.5, 0, zz); grp.add(t); }
    if (lamps) for (let zz = z0 - 6; zz > z1; zz -= 16) { const l = lamp(); l.position.set(sx * 9.3, 0, zz); grp.add(l); }
  }
  if (cars) { const c1 = car(0x24324a); c1.position.set(7.4, 0, 2); c1.rotation.y = Math.PI; grp.add(c1); const c2 = car(0x5a1f1f); c2.position.set(-7.6, 0, -22); grp.add(c2); const c3 = car(0x2a3a2a); c3.position.set(7.5, 0, -44); c3.rotation.y = Math.PI; grp.add(c3); }
  let tw = null;
  if (tower) { tw = eiffel(towerH, towerB); tw.position.set(0, 0, towerZ); grp.add(tw); grp.userData.tower = tw; }
  return grp;
}

// ---------- stage wrapper with presets ----------
export const PRESET = {
  golden: { sky: [0x3f6fa8, 0xf0b98c, 0xffd7a8, 0xc9a68a], fog: [0xf2c9a0, 40, 330], sun: [0xffc58a, 3.2], sunDir: [26, 16, 18], hemi: [0xffe2c0, 0x6b5a50, 0.8], fill: [0xaecbff, 0.5] },
  sunset: { sky: [0x24356b, 0xe0735a, 0xffb36b, 0xb97a60], fog: [0xe89a72, 60, 380], sun: [0xff9a55, 3.4], sunDir: [-20, 6, -26], hemi: [0xffc09a, 0x4a3a44, 0.7], fill: [0x8aa4e0, 0.45] },
  grey: { sky: [0x6e7a8a, 0xa5adb6, 0xc9cdd0, 0x8f949a], fog: [0xb9bec3, 24, 160], sun: [0xe8eef8, 1.6], sunDir: [12, 20, 14], hemi: [0xd8e2f0, 0x5a5e66, 0.9], fill: [0xcddcf5, 0.5] },
  interior: { sky: [0x4a78b0, 0xf0b98c, 0xffd7a8, 0xc9a68a], fog: null, sun: [0xffc88f, 4.2], sunDir: [14, 9, -16], hemi: [0xffe3c4, 0x3a2820, 0.42], fill: [0xffe0b8, 0.25] },
  sea: { sky: [0x3a5a9a, 0xf09a78, 0xffd0a0, 0x9a7a6a], fog: [0xf0b890, 50, 420], sun: [0xffb070, 3.0], sunDir: [-24, 9, 20], hemi: [0xffd8b8, 0x405a78, 0.8], fill: [0xa0c0f0, 0.4] },
};
export function warmStage(makeStage, preset, { shadow = 3, mapSize = 1536 } = {}) {
  const P = PRESET[preset];
  const scene = makeStage({ shadowSize: shadow, sunDir: P.sunDir, sun: P.sun[1] });
  const u = scene.userData.sky.material.uniforms;
  u.top.value.set(P.sky[0]); u.mid.value.set(P.sky[1]); u.horizon.value.set(P.sky[2]); u.floorC.value.set(P.sky[3]);
  scene.children.forEach(c => { if (c.isMesh && c.material.isShadowMaterial) c.visible = false; if (c.isHemisphereLight) { c.color.set(P.hemi[0]); c.groundColor.set(P.hemi[1]); c.intensity = P.hemi[2]; } if (c.isDirectionalLight && c !== scene.userData.key) c.visible = false; });
  const key = scene.userData.key; key.color.set(P.sun[0]); key.intensity = P.sun[1]; key.shadow.mapSize.set(mapSize, mapSize);
  const fill = new THREE.DirectionalLight(P.fill[0], P.fill[1]); fill.position.set(-P.sunDir[0], 8, -P.sunDir[2] + 6); scene.add(fill);
  if (P.fog) scene.fog = new THREE.Fog(P.fog[0], P.fog[1], P.fog[2]);
  scene.environmentIntensity = preset === 'interior' ? 0.35 : 0.7;
  const dir = new THREE.Vector3(...P.sunDir);
  scene.userData.follow = (p) => { key.target.position.copy(p); key.position.copy(p).add(dir); key.target.updateMatrixWorld(); };
  scene.userData.follow(new THREE.Vector3(0, 0, 0));
  return scene;
}
export function fogFor(scene, c) { if (scene.fog) scene.fog.color.set(c); }

// ---------- misc props ----------
export function banknote(n = 1) {
  const g = new THREE.Group();
  const m = std(0xb9c9a0, { roughness: 0.7 }); const band = std(0xe6dfc8);
  g.add(box(0.16, 0.012 * n, 0.07, m)); g.add(box(0.05, 0.014 * n, 0.072, band));
  return g;
}
export function cashBundle() {
  const g = new THREE.Group(); const m = std(0x88a070, { roughness: 0.7 }); const band = std(0xe0d5b8, { roughness: 0.6 });
  g.add(box(0.17, 0.055, 0.075, m)); g.add(box(0.045, 0.058, 0.078, band)); return g;
}
export function coinMat() { return once('coinmat', () => new THREE.MeshStandardMaterial({ color: 0xf2c24a, metalness: 1, roughness: 0.22, emissive: 0x7a4a08, emissiveIntensity: 0.35 })); }
export function coin(r = 0.04) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.16, 28), coinMat()); m.castShadow = true; return m; }

// instanced falling things (banknotes / coins / petals), pure function of t
export function faller(count, { area = [6, 6, 6], center = [0, 6, 0], fall = 1.2, spin = 3, seed = 1, kind = 'note', size = 1, sway = 0.6, up = false } = {}) {
  const r = rng(seed);
  let geo, mat;
  if (kind === 'note') { geo = new THREE.BoxGeometry(0.16 * size, 0.004, 0.07 * size); mat = new THREE.MeshStandardMaterial({ color: 0xc2d2a2, roughness: 0.7, emissive: 0x303820, emissiveIntensity: 0.4 }); }
  else { geo = new THREE.CylinderGeometry(0.04 * size, 0.04 * size, 0.007 * size, 14); mat = coinMat(); }
  const im = new THREE.InstancedMesh(geo, mat, count); im.frustumCulled = false;
  const P = [], S = [];
  for (let i = 0; i < count; i++) P.push([ (r() - 0.5) * area[0], r() * area[1], (r() - 0.5) * area[2], r() * 6.28, r() * 6.28, 0.6 + r() * 0.8, r() * 6.28 ]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  im.update = (t) => {
    for (let i = 0; i < count; i++) {
      const p = P[i]; const dy = ((p[1] - (up ? -1 : 1) * t * fall * p[5]) % area[1] + area[1]) % area[1];
      pos.set(center[0] + p[0] + Math.sin(t * 1.3 + p[6]) * sway, center[1] - area[1] / 2 + dy, center[2] + p[2] + Math.cos(t * 1.1 + p[6]) * sway);
      e.set(p[3] + t * spin * p[5], p[4] + t * spin * 0.7, t * spin * 0.5 * p[5]); q.setFromEuler(e);
      m.compose(pos, q, sc); im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  im.update(0);
  return im;
}

// soft puffs (smoke, steam, dust) as additive-less white sprites
let _puffTex;
function puffTex() {
  if (_puffTex) return _puffTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _puffTex = new THREE.CanvasTexture(c); return _puffTex;
}
export function smoke(count, { color = 0xffffff, origin = [0, 0, 0], rise = 2, drift = [0.5, 0, 0], size = 1, life = 4, spread = 0.4, seed = 2, opacity = 0.5 } = {}) {
  const r = rng(seed); const g = new THREE.Group(); const S = [];
  for (let i = 0; i < count; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color, transparent: true, depthWrite: false, opacity: 0, fog: true }));
    g.add(s); S.push({ s, o: r() * life, a: r() * 6.28, rr: r() });
  }
  g.update = (t) => {
    for (const p of S) {
      const k = (((t + p.o) % life) + life) % life / life;
      p.s.position.set(origin[0] + drift[0] * k * life + Math.cos(p.a) * spread * k, origin[1] + rise * k * life * 0.5, origin[2] + drift[2] * k * life + Math.sin(p.a) * spread * k);
      p.s.scale.setScalar(size * (0.5 + k * 2.2) * (0.8 + p.rr * 0.4));
      p.s.material.opacity = opacity * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k * 0.5);
    }
  };
  g.update(0); return g;
}

export function dust(count, { area = [6, 3, 6], center = [0, 1.5, 0], seed = 4, size = 0.05, color = 0xffe2b0, drift = 0.05 } = {}) {
  const r = rng(seed); const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3); const P = [];
  for (let i = 0; i < count; i++) P.push([r() - 0.5, r(), r() - 0.5, r() * 6.28]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, color, map: glowSprite().material.map, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pts.frustumCulled = false;
  pts.update = (t) => {
    for (let i = 0; i < count; i++) { const p = P[i]; pos[i * 3] = center[0] + p[0] * area[0] + Math.sin(t * 0.4 + p[3]) * 0.3; pos[i * 3 + 1] = center[1] - area[1] / 2 + ((p[1] * area[1] + t * drift * (0.5 + p[3] * 0.1)) % area[1]); pos[i * 3 + 2] = center[2] + p[2] * area[2] + Math.cos(t * 0.35 + p[3]) * 0.3; }
    geo.attributes.position.needsUpdate = true;
  };
  pts.update(0); return pts;
}
