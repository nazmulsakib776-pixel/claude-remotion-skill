import * as THREE from 'three';
export { THREE };
export const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = ease;
export const seg = (u, a, b) => clamp((u - a) / (b - a));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

const matCache = new Map();
export const cfg = { toon: false };
let _grad = null;
const gradMap = () => { if (!_grad) { _grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; } return _grad; };
export function M(color, o = {}) {
  const k = color + JSON.stringify(o) + cfg.toon;
  if (!matCache.has(k)) {
    const common = { color, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: o.opacity != null, opacity: o.opacity ?? 1 };
    matCache.set(k, cfg.toon ? new THREE.MeshToonMaterial({ ...common, gradientMap: gradMap() }) : new THREE.MeshStandardMaterial({ ...common, flatShading: true, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0.05 }));
  }
  return matCache.get(k);
}
export const GOLD = 0xffc23a;
export const goldMat = () => M(GOLD, { metal: 0.55, rough: 0.35, emissive: 0x6a4a00, ei: 0.55 });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
export { mesh };
export const box = (w, h, d, mat, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
export const cyl = (rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 8) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
export const sph = (r, mat, x = 0, y = 0, z = 0, ws = 10, hs = 8) => mesh(new THREE.SphereGeometry(r, ws, hs), mat, x, y, z);
export const cone = (r, h, mat, x = 0, y = 0, z = 0, seg = 8) => mesh(new THREE.ConeGeometry(r, h, seg), mat, x, y, z);

// ---------- terrain ----------
export function ground(color, size = 600, amp = 0, freq = 0.02, seed = 3, flatR = 0) {
  const g = new THREE.PlaneGeometry(size, size, 90, 90); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const d = Math.hypot(x, z); const f = flatR ? clamp((d - flatR) / (flatR * 1.2)) : 1;
    p.setY(i, (Math.sin(x * freq + seed) * Math.cos(z * freq * 1.3 + seed * 2) + 0.5 * Math.sin(x * freq * 2.3 + z * freq * 1.7)) * amp * f);
  }
  g.computeVertexNormals();
  return mesh(g, M(color, { rough: 1 }));
}
export function blob(r = 0.6, op = 0.35) {
  const m = mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m;
}

// ---------- text sprite (Latin / digits only) ----------
export function label(text, o = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d'); g.font = `800 ${o.size ?? 92}px Arial, Helvetica, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = o.stroke ?? '#000'; g.strokeText(text, 256, 84); g.fillStyle = o.color ?? '#fff'; g.fillText(text, 256, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false }));
  const sc = o.scale ?? 4; s.scale.set(sc, sc * 160 / 512, 1); s.renderOrder = 10; return s;
}

// ---------- humanoid ----------
function limb(len, r, mat) { const g = new THREE.CapsuleGeometry(r, len - r * 2, 3, 7); const m = new THREE.Mesh(g, mat); m.position.y = -len / 2; return m; }
export function person(o = {}) {
  const skin = M(o.skin ?? 0xc99467), cloth = M(o.robe ?? 0x2e6fb5), cloth2 = M(o.robe2 ?? o.robe ?? 0x2e6fb5), pants = M(o.pants ?? o.robe2 ?? 0x333333);
  const root = new THREE.Group(); const sc = o.scale ?? 1; root.scale.setScalar(sc);
  const hips = new THREE.Group(); hips.position.y = 0.95; root.add(hips);
  const P = { root, hips };
  const mkLeg = (sx) => {
    const th = new THREE.Group(); th.position.set(sx * 0.12, 0, 0); th.add(limb(0.48, 0.085, pants));
    const kn = new THREE.Group(); kn.position.y = -0.48; kn.add(limb(0.48, 0.075, pants));
    const ft = box(0.13, 0.07, 0.26, M(o.shoe ?? 0x2a1a10), 0, -0.46, 0.05); kn.add(ft); th.add(kn); hips.add(th); return { th, kn };
  };
  const L = mkLeg(1), R = mkLeg(-1); P.legL = L; P.legR = R;
  const torso = new THREE.Group(); hips.add(torso); P.torso = torso;
  const body = cyl(0.2, 0.17, 0.62, cloth, 0, 0.31, 0, 8); body.scale.z = 0.72; torso.add(body);
  if (o.belt) torso.add(cyl(0.205, 0.205, 0.07, M(o.belt), 0, 0.02, 0, 8)).scale;
  if (o.vest) { const v = cyl(0.21, 0.18, 0.5, M(o.vest), 0, 0.33, 0, 8); v.scale.z = 0.76; torso.add(v); }
  if (o.cross) { const cb = box(0.07, 0.62, 0.02, M(o.cross), 0.0, 0.32, 0.135); cb.rotation.z = 0.7; torso.add(cb); const cb2 = cb.clone(); cb2.rotation.z = -0.7; torso.add(cb2); }
  const mkArm = (sx) => {
    const sh = new THREE.Group(); sh.position.set(sx * 0.27, 0.56, 0); sh.add(limb(0.32, 0.065, cloth2));
    const el = new THREE.Group(); el.position.y = -0.32; el.add(limb(0.3, 0.058, cloth2)); const hd = sph(0.06, skin, 0, -0.31, 0); el.add(hd); sh.add(el);
    sh.rotation.z = sx * 0.12; torso.add(sh); return { sh, el };
  };
  const AL = mkArm(1), AR = mkArm(-1); P.armL = AL; P.armR = AR;
  // long robe skirt
  if (o.longRobe) {
    const sk = cyl(0.2, o.skirtR ?? 0.36, 0.98, cloth, 0, -0.45, 0, 10); hips.add(sk); P.skirt = sk;
    L.th.visible = false; R.th.visible = false;
    const f1 = box(0.13, 0.07, 0.26, M(0x2a1a10), 0.12, -0.93, 0.1), f2 = box(0.13, 0.07, 0.26, M(0x2a1a10), -0.12, -0.93, 0.1); hips.add(f1, f2); P.feet = [f1, f2];
  }
  // head
  const head = new THREE.Group(); head.position.y = 0.76; torso.add(head); P.head = head;
  head.add(cyl(0.05, 0.06, 0.1, skin, 0, -0.1, 0, 6));
  const hs = sph(0.14, skin, 0, 0.06, 0, 12, 10); hs.scale.y = 1.08; head.add(hs);
  const eyeM = M(0x111111);
  head.add(sph(0.018, eyeM, 0.05, 0.09, 0.125, 6, 5), sph(0.018, eyeM, -0.05, 0.09, 0.125, 6, 5));
  head.add(box(0.02, 0.035, 0.03, skin, 0, 0.055, 0.14)); head.add(box(0.06, 0.012, 0.01, M(0x5a2a22), 0, 0.0, 0.132));
  if (o.beard) { const b = cone(0.11, 0.22, M(o.beard), 0, -0.07, 0.04, 7); b.rotation.x = Math.PI; b.scale.z = 0.8; head.add(b); head.add(box(0.1, 0.02, 0.02, M(o.beard), 0, 0.03, 0.13)); }
  const hat = o.hat;
  if (hat === 'turban') {
    const t = sph(0.17, M(o.hatColor ?? 0xf2ede0), 0, 0.14, 0, 10, 8); t.scale.set(1.12, 0.78, 1.12); head.add(t);
    const tt = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.04, 6, 14), M(o.hatColor2 ?? o.hatColor ?? 0xf2ede0)); tt.rotation.x = Math.PI / 2; tt.position.y = 0.12; head.add(tt);
    if (o.jewel) head.add(sph(0.03, M(o.jewel, { emissive: o.jewel, ei: 0.8 }), 0, 0.17, 0.165, 6, 5));
  } else if (hat === 'crown') {
    const c = cyl(0.15, 0.13, 0.12, goldMat(), 0, 0.2, 0, 10); head.add(c);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; head.add(cone(0.03, 0.09, goldMat(), Math.sin(a) * 0.14, 0.31, Math.cos(a) * 0.14, 4)); }
    if (o.jewel) head.add(sph(0.03, M(o.jewel, { emissive: o.jewel, ei: 0.8 }), 0, 0.2, 0.15, 6, 5));
  } else if (hat === 'veil') {
    const v = sph(0.175, M(o.hatColor ?? 0x7a2e8c), 0, 0.06, -0.045, 12, 10); head.add(v);
    const d = cone(0.3, 0.55, M(o.hatColor ?? 0x7a2e8c), 0, -0.2, -0.04, 10); d.scale.z = 0.7; head.add(d);
  } else if (hat === 'shako') {
    head.add(cyl(0.12, 0.13, 0.3, M(0x15151c), 0, 0.3, 0, 10), cyl(0.14, 0.14, 0.03, M(0x15151c), 0, 0.15, 0.03, 10));
    head.add(box(0.12, 0.06, 0.02, M(0xd8b848), 0, 0.25, 0.13));
  } else if (hat === 'helmet') {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(o.hatColor ?? 0x8a8f98, { metal: 0.6, rough: 0.4 })); h.position.y = 0.1; head.add(h);
    head.add(cone(0.03, 0.12, M(o.hatColor ?? 0x8a8f98, { metal: 0.6 }), 0, 0.3, 0, 6));
  } else if (hat === 'cap') {
    const h = sph(0.15, M(o.hatColor ?? 0xe8e0c8), 0, 0.12, 0, 10, 8); h.scale.set(1, 0.6, 1); head.add(h);
  } else if (hat === 'hair') { head.add(sph(0.15, M(0x1d1410), 0, 0.1, -0.025, 10, 8)); }
  // pivot defaults
  P.skin = skin; return P;
}
export function resetPose(p) {
  p.legL.th.rotation.set(0, 0, 0); p.legR.th.rotation.set(0, 0, 0); p.legL.kn.rotation.set(0, 0, 0); p.legR.kn.rotation.set(0, 0, 0);
  p.armL.sh.rotation.set(0, 0, 0.12); p.armR.sh.rotation.set(0, 0, -0.12); p.armL.el.rotation.set(0, 0, 0); p.armR.el.rotation.set(0, 0, 0);
  p.torso.rotation.set(0, 0, 0); p.head.rotation.set(0, 0, 0); p.hips.position.y = 0.95; p.hips.rotation.set(0, 0, 0);
}
export function walk(p, ph, amp = 1, speed = 1) {
  resetPose(p); const s = Math.sin(ph), c = Math.cos(ph);
  p.legL.th.rotation.x = s * 0.7 * amp; p.legR.th.rotation.x = -s * 0.7 * amp;
  p.legL.kn.rotation.x = Math.max(0, -c) * 0.9 * amp; p.legR.kn.rotation.x = Math.max(0, c) * 0.9 * amp;
  p.armL.sh.rotation.x = -s * 0.6 * amp; p.armR.sh.rotation.x = s * 0.6 * amp;
  p.armL.el.rotation.x = -0.3 - Math.max(0, s) * 0.3; p.armR.el.rotation.x = -0.3 - Math.max(0, -s) * 0.3;
  p.hips.position.y = 0.95 + Math.abs(Math.cos(ph)) * 0.04 * amp; p.torso.rotation.y = s * 0.08 * amp;
  if (p.skirt) { p.skirt.rotation.z = s * 0.04 * amp; p.skirt.rotation.x = c * 0.03 * amp; }
  if (p.feet) { p.feet[0].position.z = 0.1 + s * 0.12 * amp; p.feet[1].position.z = 0.1 - s * 0.12 * amp; p.feet[0].position.y = -0.93 + Math.max(0, c) * 0.06 * amp; p.feet[1].position.y = -0.93 + Math.max(0, -c) * 0.06 * amp; }
}
export function seat(p) { p.legL.th.rotation.x = -1.45; p.legR.th.rotation.x = -1.45; p.legL.kn.rotation.x = 1.3; p.legR.kn.rotation.x = 1.3; p.hips.position.y = 0.55; }
export function armsUp(p, a, side = 'both') { // a 0..1 raise
  if (side !== 'R') { p.armL.sh.rotation.z = lerp(0.12, 2.5, a); }
  if (side !== 'L') { p.armR.sh.rotation.z = lerp(-0.12, -2.5, a); }
}
export function reach(p, a, side = 'R', dir = 1.3) { const arm = side === 'R' ? p.armR : p.armL; arm.sh.rotation.x = -dir * a; arm.el.rotation.x = -0.2 * a; }
export function ridePose(p) { resetPose(p); p.legL.th.rotation.set(-0.5, 0, 0.3); p.legR.th.rotation.set(-0.5, 0, -0.3); p.legL.kn.rotation.x = 0.7; p.legR.kn.rotation.x = 0.7; p.torso.rotation.x = 0.08; p.armL.sh.rotation.x = -0.8; p.armR.sh.rotation.x = -0.8; p.armL.el.rotation.x = -0.6; p.armR.el.rotation.x = -0.6; }
export function face(p, yaw, pitch = 0) { p.head.rotation.y = yaw; p.head.rotation.x = pitch; }

// ---------- animals ----------
export function horse(o = {}) {
  const col = M(o.color ?? 0x6b4226), dk = M(o.mane ?? 0x1c120b);
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); body.position.y = 1.25;
  const tr = sph(0.5, col, 0, 0, 0, 10, 8); tr.scale.set(0.85, 0.9, 1.7); body.add(tr);
  const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.7); body.add(neck); neck.rotation.x = -0.7;
  neck.add(cyl(0.15, 0.26, 0.75, col, 0, 0.3, 0, 7));
  const head = new THREE.Group(); head.position.set(0, 0.68, 0); neck.add(head); head.rotation.x = 1.1;
  head.add(box(0.26, 0.55, 0.24, col, 0, 0.1, 0)); head.add(box(0.07, 0.12, 0.06, dk, 0.09, 0.4, -0.05), box(0.07, 0.12, 0.06, dk, -0.09, 0.4, -0.05));
  neck.add(box(0.05, 0.62, 0.1, dk, 0, 0.32, -0.12));
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.7); body.add(tail); tail.add(cone(0.08, 0.7, dk, 0, -0.3, 0, 6)); tail.rotation.x = 0.4;
  const mkLeg = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.2, z); t.add(cyl(0.14, 0.1, 0.6, col, 0, -0.3, 0, 6)); const k = new THREE.Group(); k.position.y = -0.6; k.add(cyl(0.085, 0.075, 0.6, col, 0, -0.3, 0, 6)); k.add(box(0.16, 0.09, 0.2, dk, 0, -0.63, 0.03)); t.add(k); body.add(t); return { t, k }; };
  const legs = [mkLeg(0.24, 0.62), mkLeg(-0.24, 0.62), mkLeg(0.24, -0.62), mkLeg(-0.24, -0.62)];
  root.add(blob(1.1, 0.3));
  return { root, body, neck, head, tail, legs };
}
export function gallop(h, ph, amp = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  h.legs[0].t.rotation.x = s * 0.9 * amp; h.legs[1].t.rotation.x = Math.sin(ph + 0.5) * 0.9 * amp;
  h.legs[2].t.rotation.x = Math.sin(ph + Math.PI) * 0.8 * amp; h.legs[3].t.rotation.x = Math.sin(ph + Math.PI + 0.5) * 0.8 * amp;
  h.legs.forEach((l, i) => { l.k.rotation.x = Math.max(0, -Math.cos(ph + (i < 2 ? i * 0.5 : Math.PI + (i - 2) * 0.5) + 0.8)) * 1.2 * amp; });
  h.body.position.y = 1.25 + Math.abs(c) * 0.16 * amp; h.body.rotation.x = s * 0.06 * amp; h.neck.rotation.x = -0.7 + s * 0.12 * amp; h.tail.rotation.z = s * 0.2;
}
export function trot(h, ph) { gallop(h, ph, 0.55); }
export function mountRider(h, p) { // seat the person on the horse body
  ridePose(p); p.root.position.set(0, -0.42, -0.05); h.body.add(p.root); p.root.scale.multiplyScalar(0.9); p.hips.userData.ride = 1;
}
export function camel(o = {}) {
  const col = M(o.color ?? 0xc79a58), dk = M(0x6a4a28);
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 1.55; root.add(body);
  const tr = sph(0.5, col, 0, 0, 0, 10, 8); tr.scale.set(0.8, 0.85, 1.7); body.add(tr);
  body.add(sph(0.3, col, 0, 0.5, 0.15, 8, 6), sph(0.28, col, 0, 0.48, -0.4, 8, 6));
  const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.75); body.add(neck); neck.rotation.x = -0.35; neck.add(cyl(0.1, 0.16, 1.0, col, 0, 0.5, 0, 7));
  const head = new THREE.Group(); head.position.y = 1.0; neck.add(head); head.rotation.x = 1.3; head.add(box(0.2, 0.5, 0.2, col, 0, 0.12, 0));
  const mkLeg = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.25, z); t.add(cyl(0.1, 0.08, 0.8, col, 0, -0.4, 0, 6)); const k = new THREE.Group(); k.position.y = -0.8; k.add(cyl(0.07, 0.06, 0.8, col, 0, -0.4, 0, 6)); k.add(box(0.15, 0.06, 0.2, dk, 0, -0.83, 0.03)); t.add(k); body.add(t); return { t, k }; };
  const legs = [mkLeg(0.22, 0.6), mkLeg(-0.22, 0.6), mkLeg(0.22, -0.6), mkLeg(-0.22, -0.6)];
  root.add(blob(1.3, 0.3)); return { root, body, neck, head, legs };
}
export function camelWalk(c, ph) {
  c.legs.forEach((l, i) => { const p = ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0); l.t.rotation.x = Math.sin(p) * 0.5; l.k.rotation.x = Math.max(0, Math.cos(p)) * 0.6; });
  c.body.position.y = 1.55 + Math.abs(Math.sin(ph)) * 0.05; c.body.rotation.z = Math.sin(ph) * 0.03; c.neck.rotation.x = -0.35 + Math.sin(ph * 2) * 0.05;
}
export function elephant(o = {}) {
  const col = M(o.color ?? 0x8a8a92), dk = M(0x6a6a72);
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 2.1; root.add(body);
  const tr = sph(1.2, col, 0, 0, 0, 10, 8); tr.scale.set(0.95, 0.95, 1.5); body.add(tr);
  const head = new THREE.Group(); head.position.set(0, 0.35, 1.75); body.add(head); head.add(sph(0.7, col, 0, 0, 0, 10, 8));
  const ear = (sx) => { const e = sph(0.62, dk, sx * 0.75, 0.05, -0.15, 8, 6); e.scale.set(0.25, 1, 0.9); head.add(e); return e; };
  const eL = ear(1), eR = ear(-1);
  const trunk = new THREE.Group(); trunk.position.set(0, -0.15, 0.55); head.add(trunk); const segs = [];
  let parent = trunk; for (let i = 0; i < 4; i++) { const s = new THREE.Group(); s.position.y = i ? -0.4 : 0; s.add(cyl(0.2 - i * 0.03, 0.24 - i * 0.03, 0.42, col, 0, -0.2, 0, 7)); parent.add(s); segs.push(s); parent = s; }
  head.add(cone(0.07, 0.8, M(0xf2ead6), 0.35, -0.45, 0.6, 6), cone(0.07, 0.8, M(0xf2ead6), -0.35, -0.45, 0.6, 6));
  head.children[head.children.length - 1].rotation.x = 2.2; head.children[head.children.length - 2].rotation.x = 2.2;
  const mkLeg = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.6, z); t.add(cyl(0.38, 0.34, 1.5, col, 0, -0.75, 0, 7)); body.add(t); return t; };
  const legs = [mkLeg(0.6, 1.0), mkLeg(-0.6, 1.0), mkLeg(0.6, -1.0), mkLeg(-0.6, -1.0)];
  const tail = cyl(0.04, 0.08, 1.0, dk, 0, 0, -1.9, 5); tail.rotation.x = 0.3; tail.position.set(0, -0.2, -1.75); body.add(tail);
  root.add(blob(2.2, 0.3)); return { root, body, head, trunk, segs, legs, eL, eR };
}
export function elephantWalk(e, ph) {
  e.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI * 0.5 : 0)) * 0.35; });
  e.body.position.y = 2.1 + Math.abs(Math.sin(ph)) * 0.05; e.body.rotation.z = Math.sin(ph) * 0.02;
  e.segs.forEach((s, i) => { s.rotation.x = 0.35 + Math.sin(ph * 0.5 - i * 0.5) * 0.2; });
  e.eL.rotation.y = Math.sin(ph * 0.5) * 0.25; e.eR.rotation.y = -Math.sin(ph * 0.5) * 0.25;
}
export function felucca() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.8, 6.5, 6, 1), M(0x7b4b26)); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.45); hull.position.y = 0.2; g.add(hull);
  g.add(box(2.6, 0.12, 5.6, M(0xb88a55), 0, 0.5, 0));
  g.add(cyl(0.07, 0.09, 6.5, M(0x4a2c14), 0, 3.6, 0.4, 6));
  const sail = new THREE.Mesh(new THREE.BufferGeometry(), M(0xf5eedd, { side: THREE.DoubleSide }));
  sail.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 6.5, 0.4, 0, 1.2, 0.4, 0, 1.2, -4.2, 0, 6.5, 0.4, 0, 1.2, -4.2, 0, 5.6, -4.0].slice(0, 9)), 3));
  sail.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 6.7, 0.4, 0, 1.2, 0.4, 0, 1.4, 4.8]), 3)); sail.geometry.computeVertexNormals(); g.add(sail);
  return g;
}
// ---------- buildings & props ----------
export function pyramid(s, col = 0xd9b26a) { const m = cone(s * 0.72, s * 0.62, M(col), 0, s * 0.31, 0, 4); m.rotation.y = Math.PI / 4; return m; }
export function palm(h = 7) {
  const g = new THREE.Group(); const tr = cyl(0.25, 0.4, h, M(0x7a5a34), 0, h / 2, 0, 6); tr.rotation.z = 0.08; g.add(tr);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const l = box(0.45, 0.05, 3.4, M(i % 2 ? 0x2f7a35 : 0x3b8a3f), 0, 0, 1.6); const pv = new THREE.Group(); pv.position.set(0.3, h, 0); pv.rotation.y = a; l.rotation.x = 0.55; pv.add(l); g.add(pv); } return g;
}
export function tree(h = 5, c = 0x2f7a35) { const g = new THREE.Group(); g.add(cyl(0.3, 0.45, h * 0.45, M(0x5a3d22), 0, h * 0.22, 0, 6)); g.add(sph(h * 0.38, M(c), 0, h * 0.62, 0, 8, 6)); g.add(sph(h * 0.28, M(c), h * 0.2, h * 0.5, 0.1, 7, 5)); return g; }
export function dome(r, mat, base = 0xe8dcc0) { const g = new THREE.Group(); g.add(cyl(r, r, r * 0.5, M(base), 0, r * 0.25, 0, 12)); const d = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat); d.position.y = r * 0.5; g.add(d); const f = cone(r * 0.06, r * 0.5, goldMat(), 0, r * 1.75, 0, 5); g.add(f); return g; }
export function minaret(h = 14, col = 0xe8dcc0) { const g = new THREE.Group(); g.add(box(1.8, h, 1.8, M(col), 0, h / 2, 0)); g.add(box(2.4, 0.4, 2.4, M(0xc9b88a), 0, h * 0.8, 0)); g.add(box(1.4, 2, 1.4, M(col), 0, h + 1, 0)); g.add(cone(1.1, 2.4, M(0x2f7a60), 0, h + 3.2, 0, 4)); return g; }
export function arch(w = 3, h = 4, d = 0.7, col = 0xe8dcc0, o = {}) {
  const g = new THREE.Group(); const m = M(col);
  g.add(box(0.5, h, d, m, -w / 2 + 0.25, h / 2, 0), box(0.5, h, d, m, w / 2 - 0.25, h / 2, 0));
  const t = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - 0.25, 0.25, 6, 14, Math.PI), m); t.position.y = h; t.scale.z = d / 0.5; g.add(t);
  if (o.cap !== false) g.add(box(w, 0.5, d, m, 0, h + w / 2 + 0.1, 0)); return g;
}
export function house(w = 5, h = 4, d = 5, col = 0xe5d3a8, roof = null) {
  const g = new THREE.Group(); g.add(box(w, h, d, M(col), 0, h / 2, 0)); g.add(box(w + 0.3, 0.3, d + 0.3, M(0xc9b17a), 0, h + 0.15, 0));
  g.add(box(1, 1.9, 0.1, M(0x4a2c14), 0, 0.95, d / 2 + 0.01)); g.add(box(0.9, 0.9, 0.1, M(0x2a2a3a), w * 0.28, h * 0.62, d / 2 + 0.01));
  if (roof) { const r = cone(Math.max(w, d) * 0.78, h * 0.5, M(roof), 0, h + h * 0.28, 0, 4); r.rotation.y = Math.PI / 4; g.add(r); } return g;
}
export function goldBar(s = 1) { const g = new THREE.Group(); const b = box(0.5 * s, 0.22 * s, 0.26 * s, goldMat()); g.add(b); const t = box(0.4 * s, 0.1 * s, 0.18 * s, goldMat(), 0, 0.14 * s, 0); g.add(t); return g; }
export function coinGeo() { return new THREE.CylinderGeometry(0.16, 0.16, 0.035, 12); }
export function sack(col = 0xc9a56a, r = 0.4) { const g = new THREE.Group(); const b = sph(r, M(col), 0, r * 0.9, 0, 9, 7); b.scale.set(1, 1.1, 1); g.add(b); g.add(cyl(r * 0.28, r * 0.5, r * 0.5, M(col), 0, r * 1.75, 0, 7)); g.add(box(r * 0.75, 0.05, r * 0.75, M(0x4a2c14), 0, r * 1.45, 0)); return g; }
export function chest(w = 1.2) { const g = new THREE.Group(); const m = M(0x6a3e1e); g.add(box(w, w * 0.5, w * 0.6, m, 0, w * 0.25, 0)); const lid = cyl(w * 0.3, w * 0.3, w, m, 0, w * 0.5, 0, 8); lid.rotation.z = Math.PI / 2; lid.scale.set(1, 1, 1); g.add(lid); g.add(box(w * 1.02, 0.07, 0.07, goldMat(), 0, w * 0.25, w * 0.3)); return g; }
export function throne(col = 0x8a1c1c) { const g = new THREE.Group(); g.add(box(1.6, 0.6, 1.3, goldMat(), 0, 0.3, 0)); g.add(box(1.5, 0.12, 1.2, M(col), 0, 0.66, 0)); g.add(box(1.5, 2.2, 0.25, goldMat(), 0, 1.7, -0.55)); g.add(box(1.0, 1.7, 0.1, M(col), 0, 1.7, -0.4)); g.add(box(0.2, 0.9, 1.1, goldMat(), 0.75, 1.0, 0), box(0.2, 0.9, 1.1, goldMat(), -0.75, 1.0, 0)); g.add(sph(0.2, goldMat(), 0, 3.0, -0.55, 8, 6)); return g; }
export function pole(h, col = 0x5a3d22) { return cyl(0.05, 0.05, h, M(col), 0, h / 2, 0, 5); }
export function flag(h, color, w = 1.4, hh = 0.9) {
  const g = new THREE.Group(); g.add(pole(h)); const geo = new THREE.PlaneGeometry(w, hh, 8, 3); const f = new THREE.Mesh(geo, M(color, { side: THREE.DoubleSide })); f.position.set(w / 2, h - hh / 2 - 0.05, 0); g.add(f);
  g.userData.wave = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + w / 2; p.setZ(i, Math.sin(x * 3 - t * 6) * 0.12 * x / w); } p.needsUpdate = true; geo.computeVertexNormals(); }; return g;
}
export function book(col = 0x6a2a1a) { const g = new THREE.Group(); g.add(box(0.5, 0.08, 0.7, M(col))); g.add(box(0.46, 0.06, 0.66, M(0xf2ead6), 0.02, 0, 0)); return g; }
export function cannon() { const g = new THREE.Group(); const b = cyl(0.22, 0.3, 2.0, M(0x25252a, { metal: 0.5, rough: 0.5 }), 0, 0.9, 0, 10); b.rotation.x = Math.PI / 2 - 0.15; g.add(b); for (const s of [1, -1]) { const w = cyl(0.55, 0.55, 0.12, M(0x5a3d22), s * 0.4, 0.55, 0, 10); w.rotation.z = Math.PI / 2; g.add(w); } g.add(box(0.5, 0.2, 1.2, M(0x5a3d22), 0, 0.6, -0.6)); return g; }
export function tent(col = 0xe5d3a8) { const g = new THREE.Group(); const c = cone(2.6, 2.8, M(col), 0, 1.4, 0, 6); g.add(c); g.add(box(0.9, 1.6, 0.05, M(0x3a2a1a), 0, 0.8, 2.2)); return g; }
export function torch(o = {}) { const g = new THREE.Group(); g.add(cyl(0.06, 0.08, 1.4, M(0x4a2c14), 0, 0.7, 0, 5)); const f = cone(0.15, 0.4, M(0xffa020, { emissive: 0xff7010, ei: 1.4 }), 0, 1.6, 0, 6); g.add(f); const l = new THREE.PointLight(0xff9a40, o.i ?? 30, o.d ?? 14); l.position.y = 1.8; g.add(l); g.userData.flame = f; return g; }
export function glow(color, size, op = 0.5) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); const col = new THREE.Color(color); const rgb = `${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0}`; gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.4, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); return s; }

// ---------- deterministic particle bursts (pure function of time) ----------
// items: launched at t0[i] from origin with velocity v[i]; bounce once on floor y=floor
export function burst(n, geo, mat, o = {}) {
  const r = rng(o.seed ?? 5); const g = new THREE.Group(); const items = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat); g.add(m);
    items.push({ m, t0: (o.t0 ?? 0) + (o.span ?? 1) * r(), v: new THREE.Vector3((r() - 0.5) * (o.sx ?? 4), (o.vy ?? 6) * (0.6 + r() * 0.6), (o.vz ?? 3) * (0.4 + r() * 0.9)), spin: new THREE.Vector3(r() * 8, r() * 8, r() * 8), life: o.life ?? 99 });
  }
  const origin = o.origin ?? V(0, 0, 0), grav = o.g ?? 9.8, floor = o.floor ?? 0;
  g.userData.update = (t) => {
    for (const it of items) {
      const tau = t - it.t0; if (tau < 0 || tau > it.life) { it.m.visible = false; continue; } it.m.visible = true;
      let y = origin.y + it.v.y * tau - 0.5 * grav * tau * tau;
      let x = origin.x + it.v.x * tau, z = origin.z + it.v.z * tau;
      if (y < floor) { // bounce
        const tf = (it.v.y + Math.sqrt(it.v.y * it.v.y + 2 * grav * (origin.y - floor))) / grav; const tb = tau - tf;
        const vb = 0.35 * Math.sqrt(it.v.y * it.v.y + 2 * grav * (origin.y - floor));
        y = floor + Math.max(0, vb * tb - 0.5 * grav * tb * tb); if (tb < 0) y = floor;
        const k = tb > 0 ? 0.35 : 1; x = origin.x + it.v.x * (tf + (tb > 0 ? tb * k : 0)); z = origin.z + it.v.z * (tf + (tb > 0 ? tb * k : 0));
      }
      it.m.position.set(x, y, z); const sp = Math.min(tau, 1.2); it.m.rotation.set(it.spin.x * sp, it.spin.y * sp, it.spin.z * sp);
      it.m.scale.setScalar(o.scale ?? 1);
    }
  };
  return g;
}
// dust puffs trailing a moving point: pos(te) gives world pos at emit time te
export function dustTrail(n, posFn, o = {}) {
  const g = new THREE.Group(); const items = [];
  for (let i = 0; i < n; i++) { const s = glow(o.color ?? 0xd8c08a, 1, 0.5); s.material.blending = THREE.NormalBlending; g.add(s); items.push(s); }
  g.userData.update = (t) => {
    items.forEach((s, i) => {
      const age = i * (o.dt ?? 0.08); const te = t - age; const p = posFn(te); s.position.set(p.x + Math.sin(i * 12.9) * 0.5, (p.y ?? 0) + 0.4 + age * 1.2, p.z + Math.cos(i * 7.7) * 0.5);
      const a = age / (n * (o.dt ?? 0.08)); s.scale.setScalar((o.size ?? 2.6) * (0.5 + a * 2.2)); s.material.opacity = (o.op ?? 0.5) * (1 - a);
    });
  };
  return g;
}
export function sparkleField(n, radius, seed = 2, col = 0xffd870) {
  const r = rng(seed); const pts = []; const g = new THREE.BufferGeometry(); const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = (r() - 0.5) * radius; arr[i * 3 + 1] = r() * radius * 0.6; arr[i * 3 + 2] = (r() - 0.5) * radius; }
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 0.35, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); p.userData.update = (t) => { p.rotation.y = t * 0.1; }; return p;
}
// camera helpers
export const orbit = (c, rad, y, a0, a1, u, lookY = 1.2) => { const a = lerp(a0, a1, u); return { pos: [c[0] + Math.sin(a) * rad, y, c[2] + Math.cos(a) * rad], look: [c[0], lookY, c[2]] }; };
export const path = (pts, u) => { const n = pts.length - 1; const f = clamp(u) * n; const i = Math.min(n - 1, Math.floor(f)); const k = ease(f - i); return pts[i].map((v, j) => lerp(v, pts[i + 1][j], k)); };
export const lin = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export function crowd(n, o = {}) { const r = rng(o.seed ?? 9); const cols = o.colors ?? [0xb04a3a, 0x3a6ab0, 0x5aa04a, 0xd0a030, 0x8a4ab0, 0xe8e0c8]; const arr = []; for (let i = 0; i < n; i++) { const p = person({ robe: cols[(r() * cols.length) | 0], skin: [0xc99467, 0xa9744a, 0x8a5a38, 0xe0b080][(r() * 4) | 0], hat: r() > 0.5 ? 'turban' : 'cap', hatColor: cols[(r() * cols.length) | 0], longRobe: r() > 0.4, scale: 0.92 + r() * 0.15 }); arr.push(p); } return arr; }

export const place = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const upd = (list, t) => list.forEach(o => o.userData.update && o.userData.update(t));
export function stars(n = 400, r = 600, seed = 4) {
  const R = rng(seed); const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = R() * Math.PI * 2, ph = Math.acos(R() * 1.7 - 0.7); a[i * 3] = Math.sin(ph) * Math.cos(th) * r; a[i * 3 + 1] = Math.cos(ph) * r; a[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false }));
}
const CONT = {
  africa: [[-17,21],[-10,30],[-5,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[41,-2],[40,-15],[35,-25],[27,-34],[18,-34],[12,-17],[9,-2],[9,4],[-8,4],[-17,14]],
  europe: [[-10,36],[-9,43],[-1,44],[-4,48],[2,51],[8,54],[10,57],[5,62],[15,69],[30,70],[40,66],[40,55],[30,45],[28,41],[24,37],[16,38],[12,44],[8,44],[3,42],[-6,36]],
  asia: [[28,41],[40,55],[40,66],[60,70],[100,77],[140,72],[170,66],[160,52],[140,45],[122,30],[110,20],[105,10],[100,2],[95,16],[80,8],[72,20],[60,25],[48,30],[36,36]],
  arabia: [[35,28],[43,12],[51,12],[58,22],[55,26],[48,30],[36,32]],
  namerica: [[-168,66],[-140,70],[-95,72],[-60,60],[-55,48],[-75,40],[-80,25],[-97,18],[-90,10],[-105,22],[-125,40],[-125,50],[-150,60]],
  samerica: [[-80,10],[-60,10],[-35,-6],[-40,-22],[-58,-38],[-68,-54],[-75,-45],[-72,-20],[-81,-5]],
  australia: [[113,-22],[130,-12],[142,-11],[153,-27],[147,-38],[135,-35],[115,-34]],
};
export function worldCanvas(bg, land, o = {}) {
  const w = 2048, h = 1024; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const X = (lon) => (lon + 180) / 360 * w, Y = (lat) => (90 - lat) / 180 * h;
  g.fillStyle = land; g.strokeStyle = o.edge ?? 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.lineJoin = 'round';
  for (const k in CONT) { g.beginPath(); CONT[k].forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.fill(); g.stroke(); }
  if (o.after) o.after(g, X, Y);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { tex: t, X, Y, canvas: c };
}
export const lonlat = (lon, lat, r) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return V(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)); };
export function walkAlong(p, x, z, heading, ph, amp = 1) { p.root.position.x = x; p.root.position.z = z; p.root.rotation.y = heading; walk(p, ph, amp); }
export function ring(r, w, color, op = 1) { const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); return m; }
export function arrowDown(col = 0xe03030, s = 1) { const g = new THREE.Group(); g.add(box(0.8 * s, 2 * s, 0.4 * s, M(col, { emissive: col, ei: 0.5 }), 0, 1 * s, 0)); const c = cone(1.1 * s, 1.3 * s, M(col, { emissive: col, ei: 0.5 }), 0, -0.4 * s, 0, 3); c.rotation.x = Math.PI; c.scale.z = 0.4; g.add(c); return g; }
