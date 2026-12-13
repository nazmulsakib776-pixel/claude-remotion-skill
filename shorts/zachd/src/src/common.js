// Shared helpers for the ZachD-style history shorts (built on the zach-d-films engine).
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { materials } from './materials.js';
import { glowSprite } from './props.js';
import { clamp, lerp, smooth, easeOut, easeInOut, range, V } from './anim.js';
export { THREE };

export const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.7, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, side: o.side, transparent: o.op != null, opacity: o.op ?? 1 });
export const mat = std;
export const goldM = () => new THREE.MeshPhysicalMaterial({ color: 0xffc23a, metalness: 1, roughness: 0.28, emissive: 0x5a3a00, emissiveIntensity: 0.5, clearcoat: 0.5 });
const sh = (o) => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
export const shadow = sh;
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (rt, rb, h, m, x, y, z, s = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), m, x, y, z);
export const sph = (r, m, x, y, z, s = 28) => mesh(new THREE.SphereGeometry(r, s, Math.round(s * 0.75)), m, x, y, z);
export const cone = (r, h, m, x, y, z, s = 24) => mesh(new THREE.ConeGeometry(r, h, s), m, x, y, z);
export const cap = (r, len, m, x, y, z) => mesh(new THREE.CapsuleGeometry(r, len, 8, 16), m, x, y, z);

// ---- scenery ----
export function sky(scene, top, mid, horizon, floor) { const u = scene.userData.sky.material.uniforms; u.top.value.set(top); u.mid.value.set(mid); u.horizon.value.set(horizon); u.floorC.value.set(floor ?? horizon); }
export function land(scene, color, size = 400) {
  const g = new THREE.Mesh(new THREE.CircleGeometry(size, 64), std(color, { r: 0.95 })); g.rotation.x = -Math.PI / 2; g.position.y = -0.002; g.receiveShadow = true; scene.add(g); return g;
}
export function dunes(scene, color, n = 18, seed = 3, rMin = 18, rMax = 70) {
  const r = rng(seed); const m = std(color, { r: 1 });
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = rMin + r() * (rMax - rMin), s = 5 + r() * 12; const o = sph(s, m, Math.sin(a) * d, -s * 0.62, Math.cos(a) * d, 20); o.scale.set(1.6, 0.6, 1.2); o.rotation.y = r() * 3; o.castShadow = false; scene.add(o); }
}
export function palm(h = 6) {
  const g = new THREE.Group(); const tm = std(0x8a6a44, { r: 0.9 });
  const tr = cyl(0.16, 0.24, h, tm, 0, h / 2, 0, 12); tr.rotation.z = 0.07; g.add(tr);
  const lm = std(0x2e8a3a, { r: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const l = box(0.5, 0.03, 3.0, lm, 0, 0, 1.5); l.scale.x = 0.7; const pv = new THREE.Group(); pv.position.set(0.25, h, 0); pv.rotation.y = i * 0.7; l.rotation.x = 0.5 + (i % 2) * 0.15; pv.add(l); g.add(pv); }
  return g;
}
export function pyramid(s, color = 0xe3bb72) { const m = cone(s * 0.72, s * 0.62, std(color, { r: 1 }), 0, s * 0.31, 0, 4); m.rotation.y = Math.PI / 4; return m; }
export function house(w = 4, h = 3.5, d = 4, color = 0xe8d6a8) {
  const g = new THREE.Group(); g.add(box(w, h, d, std(color, { r: 1 }), 0, h / 2, 0)); g.add(box(w + 0.2, 0.2, d + 0.2, std(0xcdb88a), 0, h + 0.1, 0));
  g.add(box(0.8, 1.6, 0.06, std(0x4a2c14), 0, 0.8, d / 2 + 0.01)); g.add(box(0.7, 0.7, 0.06, std(0x2a2a3a), w * 0.28, h * 0.62, d / 2 + 0.01)); return g;
}
export function domeBuilding(r = 3, base = 0xefe4c8, dome = 0x2f9a70) {
  const g = new THREE.Group(); g.add(box(r * 2, r * 1.3, r * 2, std(base, { r: 1 }), 0, r * 0.65, 0));
  const d = mesh(new THREE.SphereGeometry(r * 0.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(dome, { r: 0.4, m: 0.3 }), 0, r * 1.3, 0); g.add(d);
  g.add(cone(r * 0.06, r * 0.5, goldM(), 0, r * 2.5, 0, 8)); return g;
}
export function minaret(h = 12, color = 0xefe4c8) { const g = new THREE.Group(); g.add(cyl(0.7, 0.9, h, std(color, { r: 1 }), 0, h / 2, 0, 16)); g.add(cyl(1.1, 1.1, 0.3, std(0xcdb88a), 0, h * 0.8, 0, 16)); g.add(cone(0.8, 2, std(0x2f9a70, { r: 0.4 }), 0, h + 1, 0, 16)); return g; }
export function archway(w = 4, h = 4.2, d = 0.8, color = 0xe5d3a8) {
  const g = new THREE.Group(); const m = std(color, { r: 1 });
  g.add(box(0.6, h, d, m, -w / 2 + 0.3, h / 2, 0), box(0.6, h, d, m, w / 2 - 0.3, h / 2, 0));
  const t = mesh(new THREE.TorusGeometry(w / 2 - 0.3, 0.3, 12, 24, Math.PI), m, 0, h, 0); t.scale.z = d / 0.6; g.add(t); g.add(box(w, 0.8, d, m, 0, h + w / 2, 0)); return g;
}
export function tree(h = 5, c = 0x2f8a3a) { const g = new THREE.Group(); g.add(cyl(0.2, 0.32, h * 0.5, std(0x6a4a2a), 0, h * 0.25, 0, 10)); g.add(sph(h * 0.34, std(c, { r: 0.8 }), 0, h * 0.62, 0, 16)); g.add(sph(h * 0.24, std(c, { r: 0.8 }), h * 0.2, h * 0.5, 0.1, 14)); return g; }
export function goldBar(s = 1) { const g = new THREE.Group(); const m = goldM(); g.add(box(0.5 * s, 0.2 * s, 0.26 * s, m)); g.add(box(0.4 * s, 0.1 * s, 0.18 * s, m, 0, 0.14 * s, 0)); return g; }
export const coinGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.025, 20);
export function sack(color = 0xc9a56a, r = 0.35) { const g = new THREE.Group(); const m = std(color, { r: 1 }); g.add(sph(r, m, 0, r * 0.9, 0, 18)); g.add(cyl(r * 0.28, r * 0.5, r * 0.5, m, 0, r * 1.7, 0, 12)); g.add(box(r * 0.8, 0.05, r * 0.8, std(0x4a2c14), 0, r * 1.4, 0)); return g; }
export function chest(w = 1) { const g = new THREE.Group(); const m = std(0x6a3e1e, { r: 0.7 }); g.add(box(w, w * 0.5, w * 0.6, m, 0, w * 0.25, 0)); const lid = cyl(w * 0.3, w * 0.3, w, m, 0, w * 0.5, 0, 16); lid.rotation.z = Math.PI / 2; g.add(lid); g.add(box(w * 1.02, 0.06, 0.06, goldM(), 0, w * 0.25, w * 0.3)); return g; }
export function flag(h, color, w = 1.4, hh = 0.9) {
  const g = new THREE.Group(); g.add(cyl(0.03, 0.03, h, std(0x5a3d22), 0, h / 2, 0, 8)); const geo = new THREE.PlaneGeometry(w, hh, 12, 4); const f = new THREE.Mesh(geo, std(color, { r: 0.8, side: THREE.DoubleSide })); f.castShadow = true; f.position.set(w / 2, h - hh / 2 - 0.05, 0); g.add(f);
  g.wave = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + w / 2; p.setZ(i, Math.sin(x * 3 - t * 6) * 0.1 * x / w); } p.needsUpdate = true; geo.computeVertexNormals(); }; g.f = f; return g;
}
export function label(text, o = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d'); g.font = `800 ${o.size ?? 120}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.strokeText(text, 256, 100); g.fillStyle = o.color ?? '#fff'; g.fillText(text, 256, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false }));
  const sc = o.scale ?? 1; s.scale.set(sc, sc * 192 / 512, 1); s.renderOrder = 20; return s;
}

// ---- people ----
export function person(o = {}) {
  const h = makeHuman(o.outfit ?? 'vest'); const M = materials();
  const skin = M.skin.clone(); skin.color.set(o.skin ?? 0xc08a62);
  const cloth = M.cloth.clone(); cloth.color.set(o.cloth ?? 0x2e6fb5); cloth.roughness = 0.75;
  const cloth2 = M.clothGrey.clone(); cloth2.color.set(o.cloth2 ?? o.cloth ?? 0x2e6fb5);
  const hair = M.hair.clone(); hair.color.set(o.hair ?? 0x1a120c); const beard = M.beard.clone(); beard.color.set(o.beardC ?? o.hair ?? 0x1a120c);
  h.root.traverse(c => { if (!c.isMesh) return; if (c.material === M.skin) c.material = skin; else if (c.material === M.cloth) c.material = cloth; else if (c.material === M.clothGrey) c.material = cloth2; else if (c.material === M.hair) c.material = hair; else if (c.material === M.beard) c.material = beard; });
  h.mats = { skin, cloth, cloth2 };
  const sc = o.scale ?? 1; h.root.scale.setScalar(sc);
  // robe (hides legs; swings in walk())
  if (o.robe) { const rm = std(o.robe, { r: o.robeR ?? 0.7, m: o.robeM ?? 0 }); const g = new THREE.Group(); const sk = cyl(0.2, o.skirt ?? 0.34, 0.98, rm, 0, -0.46, 0, 32); g.add(sk); const up = cyl(0.17, 0.2, 0.2, rm, 0, 0.0, 0, 32); g.add(up); h.j.pelvis.add(g); h.skirt = g; h.hideLegs = true; h.j.pelvis.traverse(c => { }); ['lHip', 'rHip'].forEach(k => h.j[k].traverse(c => { if (c.isMesh) c.visible = false; })); if (o.sash) { const sa = cyl(0.205, 0.205, 0.07, std(o.sash, { r: 0.5 }), 0, 0.08, 0, 32); sa.scale.z = 0.8; h.j.pelvis.add(sa); } }
  // headwear
  const head = h.j.head; const hm = (c, o2 = {}) => std(c, { r: 0.8, ...o2 });
  if (o.turban) { const t = sph(0.15, hm(o.turban), 0, 0.2, 0, 30); t.scale.set(1.12, 0.8, 1.15); head.add(t); const tt = mesh(new THREE.TorusGeometry(0.13, 0.04, 12, 28), hm(o.turban2 ?? o.turban), 0, 0.17, 0); tt.rotation.x = Math.PI / 2; head.add(tt); if (o.jewel) head.add(sph(0.025, std(o.jewel, { e: o.jewel, ei: 1, m: 0.5 }), 0, 0.2, 0.15, 12)); head.traverse(c => { if (c.material === hair) c.visible = false; }); }
  if (o.crown) { const c = cyl(0.12, 0.11, 0.1, goldM(), 0, 0.27, 0, 24); head.add(c); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; head.add(cone(0.022, 0.08, goldM(), Math.sin(a) * 0.115, 0.35, Math.cos(a) * 0.115, 8)); } head.add(sph(0.022, std(0xe03040, { e: 0xe03040, ei: 1.2, m: 0.4 }), 0, 0.27, 0.12, 12)); head.traverse(cc => { if (cc.material === hair) cc.visible = false; }); }
  if (o.cap) { const t = sph(0.115, hm(o.cap), 0, 0.17, -0.005, 24); t.scale.set(1, 0.7, 1.05); head.add(t); head.traverse(c => { if (c.material === hair) c.visible = false; }); }
  if (o.helmet) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.125, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: o.helmet, metalness: 1, roughness: 0.3 })); t.position.y = 0.13; t.castShadow = true; head.add(t); head.add(cone(0.02, 0.1, std(0xb0b4bc, { m: 1 }), 0, 0.3, 0, 8)); head.traverse(c => { if (c.material === hair) c.visible = false; }); }
  if (o.bigBeard) { const b = cone(0.085, 0.2, beard, 0, -0.07, 0.04, 20); b.rotation.x = Math.PI; b.scale.z = 0.8; head.add(b); head.add(box(0.1, 0.02, 0.02, beard, 0, 0.04, 0.1)); }
  h.pose = {}; return h;
}
export const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
export function pose(h, p = {}, t = 0, bob = 1) { const q = { ...STAND, ...p }; q.chest = [Math.sin(t * 1.6) * 0.012 * bob + (p.chest?.[0] || 0), p.chest?.[1] || 0, p.chest?.[2] || 0]; h.setPose(q); if (h.skirt) { h.skirt.rotation.set(0, 0, 0); } }
export function walkPose(ph, amp = 1, extra = {}) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return { lHip: [s * 0.65 * amp, 0, 0.04], rHip: [-s * 0.65 * amp, 0, -0.04], lKn: [Math.max(0, -c) * 0.9 * amp, 0, 0], rKn: [Math.max(0, c) * 0.9 * amp, 0, 0], lSh: [-s * 0.55 * amp, 0, 0.12], rSh: [s * 0.55 * amp, 0, -0.12], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], drop: -Math.abs(c) * 0.03 * amp, spine: [0, s * 0.08 * amp, 0], ...extra };
}
export function walk(h, ph, amp = 1, extra = {}) { h.setPose(walkPose(ph, amp, extra)); if (h.skirt) { h.skirt.rotation.z = Math.sin(ph) * 0.05 * amp; h.skirt.rotation.x = Math.cos(ph) * 0.04 * amp; } }
export const mouth = (h, t, talk = true) => h.setMouth(talk ? Math.max(0, Math.sin(t * 11)) * 0.6 : 0);
export function sit(extra = {}) { return { lHip: [-1.4, 0, 0.1], rHip: [-1.4, 0, -0.1], lKn: [1.4, 0, 0], rKn: [1.4, 0, 0], drop: -0.42, ...extra }; }
export function ridePose(extra = {}) { return { lHip: [-0.5, 0, 0.45], rHip: [-0.5, 0, -0.45], lKn: [0.85, 0, 0], rKn: [0.85, 0, 0], lSh: [-0.9, 0, 0.12], rSh: [-0.9, 0, -0.12], lEl: [-0.7, 0, 0], rEl: [-0.7, 0, 0], spine: [0.08, 0, 0], ...extra }; }

// ---- animals ----
export function horse(o = {}) {
  const col = std(o.color ?? 0x6b4226, { r: 0.55 }), dk = std(o.mane ?? 0x1c120b, { r: 0.9 });
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 1.3; root.add(body);
  const tr = sph(0.5, col, 0, 0, 0, 32); tr.scale.set(0.85, 0.92, 1.75); body.add(tr);
  const neck = new THREE.Group(); neck.position.set(0, 0.22, 0.72); body.add(neck); neck.rotation.x = -0.75; neck.add(cap(0.15, 0.55, col, 0, 0.3, 0));
  const head = new THREE.Group(); head.position.set(0, 0.68, 0); neck.add(head); head.rotation.x = 1.15; head.add(cap(0.12, 0.4, col, 0, 0.12, 0)); head.add(cone(0.04, 0.12, dk, 0.08, 0.4, -0.05, 8), cone(0.04, 0.12, dk, -0.08, 0.4, -0.05, 8)); head.add(sph(0.025, std(0x111111), 0.11, 0.2, 0.05, 10), sph(0.025, std(0x111111), -0.11, 0.2, 0.05, 10));
  neck.add(box(0.06, 0.62, 0.12, dk, 0, 0.36, -0.14));
  const tail = new THREE.Group(); tail.position.set(0, 0.25, -0.85); body.add(tail); tail.add(cone(0.09, 0.75, dk, 0, -0.32, 0, 10)); tail.rotation.x = 0.4;
  const leg = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.25, z); t.add(cap(0.11, 0.45, col, 0, -0.3, 0)); const k = new THREE.Group(); k.position.y = -0.6; k.add(cap(0.075, 0.45, col, 0, -0.28, 0)); k.add(box(0.15, 0.09, 0.2, dk, 0, -0.62, 0.03)); t.add(k); body.add(t); return { t, k }; };
  const legs = [leg(0.24, 0.62), leg(-0.24, 0.62), leg(0.24, -0.62), leg(-0.24, -0.62)];
  return { root, body, neck, head, tail, legs };
}
export function gallop(h, ph, amp = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  h.legs[0].t.rotation.x = s * 0.9 * amp; h.legs[1].t.rotation.x = Math.sin(ph + 0.5) * 0.9 * amp; h.legs[2].t.rotation.x = Math.sin(ph + Math.PI) * 0.8 * amp; h.legs[3].t.rotation.x = Math.sin(ph + Math.PI + 0.5) * 0.8 * amp;
  h.legs.forEach((l, i) => { l.k.rotation.x = Math.max(0, -Math.cos(ph + (i < 2 ? i * 0.5 : Math.PI + (i - 2) * 0.5) + 0.8)) * 1.2 * amp; });
  h.body.position.y = 1.3 + Math.abs(c) * 0.16 * amp; h.body.rotation.x = s * 0.06 * amp; h.neck.rotation.x = -0.75 + s * 0.12 * amp; h.tail.rotation.z = s * 0.2;
}
export const trot = (h, ph) => gallop(h, ph, 0.5);
export function mount(h, p) { h.body.add(p.root); p.root.position.set(0, 0.4, -0.05); p.root.scale.multiplyScalar(0.92); p.root.rotation.y = 0; p.setPose(ridePose()); }
export function camel(o = {}) {
  const col = std(o.color ?? 0xc79a58, { r: 0.8 }), dk = std(0x6a4a28);
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 1.7; root.add(body);
  const tr = sph(0.55, col, 0, 0, 0, 32); tr.scale.set(0.8, 0.85, 1.8); body.add(tr); body.add(sph(0.32, col, 0, 0.52, 0.18, 24), sph(0.3, col, 0, 0.5, -0.42, 24));
  const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.8); body.add(neck); neck.rotation.x = -0.4; neck.add(cap(0.12, 0.9, col, 0, 0.5, 0));
  const head = new THREE.Group(); head.position.y = 1.05; neck.add(head); head.rotation.x = 1.3; head.add(cap(0.11, 0.35, col, 0, 0.12, 0));
  const leg = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.3, z); t.add(cap(0.11, 0.7, col, 0, -0.4, 0)); const k = new THREE.Group(); k.position.y = -0.8; k.add(cap(0.075, 0.7, col, 0, -0.4, 0)); k.add(box(0.17, 0.07, 0.22, dk, 0, -0.84, 0.03)); t.add(k); body.add(t); return { t, k }; };
  const legs = [leg(0.24, 0.65), leg(-0.24, 0.65), leg(0.24, -0.65), leg(-0.24, -0.65)];
  return { root, body, neck, head, legs };
}
export function camelWalk(c, ph) { c.legs.forEach((l, i) => { const p = ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0); l.t.rotation.x = Math.sin(p) * 0.5; l.k.rotation.x = Math.max(0, Math.cos(p)) * 0.6; }); c.body.position.y = 1.7 + Math.abs(Math.sin(ph)) * 0.05; c.body.rotation.z = Math.sin(ph) * 0.03; c.neck.rotation.x = -0.4 + Math.sin(ph * 2) * 0.05; }

// ---- pure-function-of-time effects ----
export function coinBurst(n, o = {}) {
  const r = rng(o.seed ?? 5), g = new THREE.Group(); const m = o.bar ? goldM() : goldM(); const geo = o.bar ? new THREE.BoxGeometry(0.4, 0.16, 0.22) : coinGeo; const items = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(geo, m); c.castShadow = true; g.add(c); items.push({ c, t0: (o.t0 ?? 0) + (o.span ?? 1) * r(), v: V((r() - 0.5) * (o.sx ?? 4), (o.vy ?? 5) * (0.6 + r() * 0.6), (o.vz ?? 3) * (0.4 + r() * 0.9)), sp: V(r() * 9, r() * 9, r() * 9) }); }
  const org = o.origin ?? V(0, 0, 0), gr = o.g ?? 9.8, fl = o.floor ?? 0.02;
  g.update = (t) => { for (const it of items) { const tau = t - it.t0; if (tau < 0) { it.c.visible = false; continue; } it.c.visible = true; let y = org.y + it.v.y * tau - 0.5 * gr * tau * tau, x = org.x + it.v.x * tau, z = org.z + it.v.z * tau;
    if (y < fl) { const v0 = it.v.y, tf = (v0 + Math.sqrt(v0 * v0 + 2 * gr * (org.y - fl))) / gr, tb = Math.max(0, tau - tf), vb = 0.3 * Math.sqrt(v0 * v0 + 2 * gr * (org.y - fl)); y = fl + Math.max(0, vb * tb - 0.5 * gr * tb * tb); const e = tf + tb * 0.3; x = org.x + it.v.x * e; z = org.z + it.v.z * e; }
    it.c.position.set(x, y, z); const k = Math.min(tau, 1); it.c.rotation.set(it.sp.x * k, it.sp.y * k, it.sp.z * k); if (o.life && tau > o.life) it.c.visible = false; } };
  g.update(-1); return g;
}
export function dust(n, posFn, o = {}) {
  const g = new THREE.Group(); const items = [];
  for (let i = 0; i < n; i++) { const s = glowSprite(o.color ?? 0xdcc08a, 1); s.material.blending = THREE.NormalBlending; g.add(s); items.push(s); }
  g.update = (t) => items.forEach((s, i) => { const age = i * (o.dt ?? 0.08); const p = posFn(t - age); s.position.set(p.x + Math.sin(i * 12.9) * 0.4, (p.y ?? 0) + 0.3 + age * 1.0, p.z + Math.cos(i * 7.7) * 0.4); const a = age / (n * (o.dt ?? 0.08)); s.scale.setScalar((o.size ?? 2.4) * (0.5 + a * 2)); s.material.opacity = (o.op ?? 0.5) * (1 - a); });
  return g;
}
export function sparkles(n, radius, seed = 2, color = 0xffd870) {
  const r = rng(seed); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * radius; a[i * 3 + 1] = r() * radius * 0.5; a[i * 3 + 2] = (r() - 0.5) * radius; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); p.update = (t) => { p.rotation.y = t * 0.1; }; return p;
}
export function beam(color, r = 0.03) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), new THREE.MeshBasicMaterial({ color, toneMapped: false })); m.set = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }; return m; }

// ---- camera/time helpers ----
export const orbit = (c, rad, y, a0, a1, u, ly = 1.2) => { const a = lerp(a0, a1, u); return { pos: [c[0] + Math.sin(a) * rad, y, c[2] + Math.cos(a) * rad], look: [c[0], ly, c[2]] }; };
export { clamp, lerp, smooth, easeOut, easeInOut, range, V };
export const bounce = (k) => { k = clamp(k); return k < 1 ? smooth(k) * (1 + Math.sin(k * Math.PI) * 0.1) : 1; };
