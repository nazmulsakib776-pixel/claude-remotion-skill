import * as C from '../common.js';
const { THREE, V, lerp, smooth, easeOut, easeInOut, range, clamp } = C;
import { cam, place, shake } from '../anim.js';
import { glowSprite } from '../props.js';

const rider = (cl, hc = 0x6b4226) => { const h = C.horse({ color: hc }); const p = C.person({ cloth: cl, cloth2: cl, helmet: 0x9aa0a8, skin: 0xb07a52, hair: 0x1a120c, bigBeard: true }); C.mount(h, p); return { h, p }; };
const SK = (scene, a = 0x3f86dc, b = 0x86b8ee, c = 0xf4dcb0, g = 0xc9a86a) => { C.sky(scene, a, b, c, g); C.land(scene, g, 300); scene.fog = new THREE.Fog(c, 35, 150); };
const flagAt = (scene, col, x, z, hgt = 3) => { const f = C.flag(hgt, col); f.position.set(x, 0, z); scene.add(f); return f; };
const town = (scene, z0, o = {}) => { const R = C.rng(5); for (let i = 0; i < 24; i++) { const h = C.house(5 + R() * 3, 4 + R() * 4, 5 + R() * 2, [0xd9c59a, 0xe8d7ae, 0xc9a870, 0xb98a5a][i % 4]); h.position.set(-30 + (i % 8) * 8.5 + R() * 2, 0, z0 - Math.floor(i / 8) * 8); scene.add(h); } };

export function build(DATA) {
  const S = DATA.sentences, DUR = DATA.duration; const T = (i, off = 0) => S[i].start + off - 0.1;
  const sh = (a, b, fn) => ({ start: a, end: b, build: (o) => fn({ ...o, len: b - a }) });
  const SHOTS = [];
  const cols = [0x2e6a4a, 0x3a5a9a, 0x8a3a2a, 0x2e6a4a, 0x3a5a9a, 0x8a3a2a];
  // 1 ---- eighteen riders charge
  SHOTS.push(sh(0, T(1), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 12 }); SK(scene); C.dunes(scene, 0xc9a86a, 14, 6, 20, 60);
    const rs = []; for (let i = 0; i < 6; i++) { const r = rider(cols[i], [0x6b4226, 0x2a1c14, 0xb98a5a, 0x8a6a4a][i % 4]); scene.add(r.h.root); rs.push(r); }
    const lab = C.label('১৮', { scale: 5, color: '#ffd24a' }); scene.add(lab); const dust = C.dust(40, te => ({ x: 0, y: 0, z: 8 + te * 9 }), { size: 1.5, op: 0.25, dt: 0.09 }); scene.add(dust); scene.add(C.sparkles(30, 12, 4)); const c = cam(42);
    return { scene, camera: c, update(t) { const z0 = t * 9; rs.forEach((r, i) => { r.h.root.position.set((i % 3 - 1) * 2.1, 0, z0 - Math.floor(i / 3) * 5 - 8 + (i % 2) * 1.5); C.gallop(r.h, t * 12 + i, 1); C.pose(r.p, C.ridePose({ spine: [0.15, 0, 0] }), t); });
      dust.update(t); const u = t / len; const ca = lerp(0.7, -0.5, u); place(c, [Math.sin(ca) * 8, lerp(1.4, 3.2, u), z0 + 10 + Math.cos(ca) * 3], [0, 1.9, z0 - 3]); const s = shake(t, 3);
      lab.position.set(0, 7, z0 - 3); lab.material.opacity = smooth(range(t, 0.3, 1.2)) * (1 - smooth(range(t, 3.2, 4))); return { bloom: 0.35 }; } };
  }));
  // 2 ---- far ahead of the main army
  SHOTS.push(sh(T(1), T(1, 5.8), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 12 }); SK(scene, 0x3a78d0, 0x9cc4ee, 0xffe3b0, 0xd0ae6e); C.dunes(scene, 0xd0ae6e, 18, 5, 20, 80);
    const rs = []; for (let i = 0; i < 3; i++) { const r = rider(cols[i]); scene.add(r.h.root); rs.push(r); }
    const army = []; for (let i = 0; i < 28; i++) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1, 4, 8), C.mat(0x555a66)); g.castShadow = true; scene.add(g); army.push(g); }
    const dust = C.dust(36, te => ({ x: 0, y: 0, z: te * 11 }), { size: 1.5, op: 0.25, dt: 0.09 }); scene.add(dust); const fl = flagAt(scene, 0x2e8a4a, 3, 0, 4); const c = cam(42);
    return { scene, camera: c, update(t) { const z0 = t * 11; rs.forEach((r, i) => { r.h.root.position.set((i - 1) * 2.3, 0, z0 - (i % 2) * 2); C.gallop(r.h, t * 12 + i, 1); C.pose(r.p, C.ridePose({ spine: [0.15, 0, 0] }), t); });
      army.forEach((g, i) => { g.position.set(-8 + (i % 7) * 2.5, 0.9, z0 - 55 - Math.floor(i / 7) * 3 + Math.sin(t * 4 + i) * 0.2); }); fl.position.z = z0 - 1; fl.wave(t);
      dust.update(t); const u = t / len; place(c, [lerp(-5, 5, u), lerp(1.8, 1.5, u), z0 + lerp(10, 6, u)], [0, 1.6, z0 - 2]); return { bloom: 0.3 }; } };
  }));
  // 3 ---- Nadia gate: horse traders
  SHOTS.push(sh(T(1, 5.8), T(2), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 12 }); SK(scene, 0x3a78d0, 0x9cc4ee, 0xffe3b0, 0xc8aa72); town(scene, -26);
    const gate = new THREE.Group(); gate.add(C.box(4, 7, 2.4, C.mat(0xc9b080), -5.5, 3.5, 0), C.box(4, 7, 2.4, C.mat(0xc9b080), 5.5, 3.5, 0), C.box(15, 2, 2.4, C.mat(0xb89a68), 0, 8, 0)); for (let i = 0; i < 7; i++) gate.add(C.box(1.1, 1, 2.6, C.mat(0xc9b080), -7 + i * 2.3, 9.4, 0)); gate.position.z = -14; scene.add(gate);
    const rs = []; for (let i = 0; i < 4; i++) { const r = rider(cols[i]); scene.add(r.h.root); rs.push(r); }
    const folk = []; for (let i = 0; i < 6; i++) { const p = C.person({ robe: [0xe8e0c8, 0xb04a3a, 0x3a6ab0, 0xd0a030, 0x5aa04a, 0x8a4ab0][i], turban: 0xf2ede0, skin: 0xa9744a, hair: 0x222222 }); const s = i % 2 ? 1 : -1; p.root.position.set(s * (3.6 + (i >> 1) * 1.1), 0, -2 - (i >> 1) * 2.5); p.root.rotation.y = -s * 1.1 + Math.PI * 0; scene.add(p.root); folk.push(p); }
    const q = C.label('?', { scale: 2.6, color: '#fff' }); scene.add(q); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; rs.forEach((r, i) => { r.h.root.position.set((i % 2 - 0.5) * 2.2, 0, lerp(16, -9, easeInOut(u)) + Math.floor(i / 2) * -5.2 + 0.0); r.h.root.rotation.y = Math.PI; C.gallop(r.h, t * 4 + i, 0.35); C.pose(r.p, C.ridePose(), t); });
      folk.forEach((p, i) => { C.pose(p, { rSh: [-0.2, 0, -1.2 * smooth(range(u, 0.3, 0.5))], head: [0, Math.sin(t * 2 + i) * 0.3, 0] }, t); C.mouth(p, t + i, u > 0.3); }); q.position.set(3.5, 4.4 + Math.sin(t * 3) * 0.2, -3); q.material.opacity = smooth(range(u, 0.35, 0.5));
      place(c, [lerp(-3, 3, u), 2.2, 18], [0, 2.4, -4]); return { bloom: 0.25 }; } };
  }));
  // 4 ---- Lakshman Sen eating, flees by back door
  SHOTS.push(sh(T(3), T(4), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); C.sky(scene, 0x3a2a1c, 0x4a3422, 0x6a4a2a); scene.fog = null; scene.add(C.box(30, 0.3, 30, C.mat(0x7a5a3a, { r: 0.6 }), 0, -0.15, 0)); scene.add(C.box(30, 14, 0.4, C.mat(0xd8c490), 0, 7, -7), C.box(0.4, 14, 30, C.mat(0xd8c490), -9, 7, 0), C.box(0.4, 14, 30, C.mat(0xd8c490), 9, 7, 0));
    const door = C.box(3, 5, 0.3, C.mat(0x3a2414), 0, 2.5, -6.8); scene.add(door); scene.add(C.box(14, 0.6, 5, C.mat(0xb04a2a), 0, 0.3, -3));
    for (const x of [-6, -2, 2, 6]) scene.add(C.cyl(0.5, 0.55, 8, C.mat(0xe8d9a8), x, 4, -4, 24));
    const tb = C.box(5, 0.15, 2, C.mat(0x6a4a2a), 0, 1.2, 1); scene.add(tb); scene.add(C.box(0.2, 1.2, 0.2, C.mat(0x4a3220), -2.2, 0.6, 1), C.box(0.2, 1.2, 0.2, C.mat(0x4a3220), 2.2, 0.6, 1)); for (let i = 0; i < 5; i++) scene.add(C.sph(0.22, C.mat([0xd0402a, 0xe8a030, 0x6aa040][i % 3]), -1.8 + i * 0.9, 1.45, 1 + (i % 2) * 0.3, 14));
    const king = C.person({ robe: 0x8a2a5a, skirt: 0.34, crown: true, skin: 0xc08a62, hair: 0x555555, bigBeard: true, scale: 1.05 }); scene.add(king.root);
    const rs = []; for (let i = 0; i < 3; i++) { const p = C.person({ cloth: cols[i], cloth2: cols[i], helmet: 0x9aa0a8, skin: 0xb07a52, bigBeard: true }); scene.add(p.root); rs.push(p); }
    const sp = C.sparkles(50, 10, 4); scene.add(sp); const q = C.label('!', { scale: 3, color: '#ff4a3a' }); scene.add(q); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; const eat = u < 0.38; const kk = smooth(range(u, 0.4, 0.75));
      king.root.position.set(lerp(0.0, 0.2, kk), 0, lerp(2.6, -6.2, kk)); king.root.rotation.y = lerp(Math.PI, 0, smooth(range(u, 0.38, 0.5))); C.pose(king, eat ? { ...C.sit(), rSh: [-1.0 + Math.sin(t * 6) * 0.4, 0, -0.3], rEl: [-1.4, 0, 0] } : { lSh: [-0.5, 0, 2.2], rSh: [-0.5, 0, -2.2], head: [0.2, 0, 0] }, t); if (!eat) C.walk(king, t * 8, 1.2, { lSh: [-0.5, 0, 2.2], rSh: [-0.5, 0, -2.2] }); C.mouth(king, t, eat);
      rs.forEach((p, i) => { const k = smooth(range(u, 0.3, 0.55)); p.root.position.set((i - 1) * 2.4, 0, lerp(14, 4, k) - i * 0.6); p.root.rotation.y = Math.PI; C.walk(p, t * 9, k < 1 ? 1.1 : 0, { rSh: [-1.2, 0, -0.3], rEl: [-0.4, 0, 0] }); }); door.rotation.y = -smooth(range(u, 0.7, 0.9)) * 1.3; door.position.x = -smooth(range(u, 0.7, 0.9)) * 1.4;
      q.position.set(0, 4.2, 2.6); q.material.opacity = smooth(range(u, 0.38, 0.48)) * (1 - smooth(range(u, 0.6, 0.7))); sp.update(t); const s = shake(t, u > 0.38 ? 3 : 0.4);
      place(c, [lerp(-5, 3, u) + s[0], lerp(3.4, 4.2, u), lerp(13, 9, u)], [0, 2, lerp(1, -3, u)]); return { bloom: 0.3 }; } };
  }));
  // 5 ---- main army arrives, city falls
  SHOTS.push(sh(T(4), T(5), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 14 }); SK(scene, 0x3a78d0, 0x9cc4ee, 0xffe3b0, 0xc8aa72); town(scene, -22);
    const rs = []; for (let i = 0; i < 18; i++) { const r = rider(cols[i % 6], [0x6b4226, 0x2a1c14, 0xb98a5a][i % 3]); scene.add(r.h.root); rs.push(r); }
    const fls = []; for (let i = 0; i < 6; i++) fls.push(flagAt(scene, 0x2e8a4a, -9 + i * 3.6, -9, 4.5)); const dust = C.dust(50, te => ({ x: 0, y: 0, z: -5 + te * 8 }), { size: 1.5, op: 0.25, dt: 0.09 }); scene.add(dust); const sp = C.sparkles(70, 16, 6); scene.add(sp); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; rs.forEach((r, i) => { const row = Math.floor(i / 6), col = i % 6; r.h.root.position.set(-6.5 + col * 2.6, 0, lerp(20, -3, easeOut(clamp(u * 1.2))) + row * 4.4); r.h.root.rotation.y = Math.PI; C.gallop(r.h, t * 11 + i, 0.9 * (1 - smooth(range(u, 0.7, 1)))); C.pose(r.p, C.ridePose({ rSh: [-1.6, 0, -0.5] }), t); });
      fls.forEach((f, i) => { f.scale.setScalar(smooth(range(u, 0.5 + i * 0.05, 0.7 + i * 0.05))); f.wave(t + i); }); dust.update(t); sp.update(t); const s = shake(t, 2);
      place(c, [lerp(-7, 5, u) + s[0], lerp(2.4, 5.5, u), 18], [0, 2.6, -2]); return { bloom: 0.4 }; } };
  }));
  // 6 ---- eighteen or seventeen
  SHOTS.push(sh(T(5), T(6), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 10 }); SK(scene, 0x24305a, 0x5a5a96, 0xe8a070, 0x8a6a50);
    const rs = []; for (let i = 0; i < 6; i++) { const r = rider(cols[i]); r.h.root.position.set((i % 3 - 1) * 2.4, 0, 0 - Math.floor(i / 3) * 5); scene.add(r.h.root); rs.push(r); }
    const L1 = C.label('১৮', { scale: 4, color: '#ffd24a' }), L2 = C.label('১৭', { scale: 4, color: '#ffffff' }); scene.add(L1, L2); const q = C.label('?', { scale: 3, color: '#ff6a4a' }); scene.add(q); scene.add(C.sparkles(40, 10, 5)); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; rs.forEach((r, i) => { const flick = i === 5 ? (Math.sin(t * 7) > 0 ? 1 : 0.25) : 1; r.h.root.traverse(o => { if (o.isMesh) { o.material.transparent = flick < 1; o.material.opacity = flick; } }); r.h.root.rotation.y = 0.5 * Math.sin(u * 3); C.gallop(r.h, t * 8 + i, 0.5); C.pose(r.p, C.ridePose(), t); });
      const k = Math.sin(t * 3) > 0; L1.position.set(-2.5, 6.4, -2); L2.position.set(2.5, 6.4, -2); L1.scale.setScalar(k ? 4.6 : 3.6); L2.scale.setScalar(k ? 3.6 : 4.6); q.position.set(0, 8.4 + Math.sin(t * 3) * 0.2, -2);
      place(c, [lerp(-9, 9, u), 3.2, 14], [0, 2.8, -1]); return { bloom: 0.4 }; } };
  }));
  // 7 ---- speed was the weapon: close-up
  SHOTS.push(sh(T(6), T(7), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); SK(scene, 0x3a78d0, 0x9cc4ee, 0xffe3b0, 0xc8aa72); const r = rider(0x2e6a4a, 0x2a1c14); scene.add(r.h.root);
    const lines = []; for (let i = 0; i < 40; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 4 + (i % 4)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, toneMapped: false })); scene.add(l); lines.push(l); }
    const gl = glowSprite(0xffd24a, 6); scene.add(gl); const dust = C.dust(30, te => ({ x: 0, y: 0, z: -te * 18 }), { size: 1.5, op: 0.25, dt: 0.09 }); scene.add(dust); const c = cam(40);
    return { scene, camera: c, update(t) { const u = t / len; r.h.root.position.set(0, 0, 0); r.h.root.rotation.y = Math.PI * 0.5 * 0 + Math.PI; C.gallop(r.h, t * 14, 1.1); C.pose(r.p, C.ridePose({ spine: [0.25, 0, 0], rSh: [-0.9, 0, -0.4] }), t);
      lines.forEach((l, i) => { const z = ((i * 7.3 - t * 40) % 40 + 40) % 40 - 20; l.position.set(Math.sin(i * 12.9) * 5, 0.5 + (i * 0.37) % 4, z); }); gl.position.set(0, 2.4, 1); dust.update(t * 0); const s = shake(t, 4);
      const a = lerp(2.4, 0.8, u); place(c, [Math.sin(a) * 9 + s[0], lerp(1.6, 3, u), Math.cos(a) * 9], [0, 2.1, 0]); return { bloom: 0.7 }; } };
  }));
  // 8 ---- Gaur, Muslim rule in Bengal
  SHOTS.push(sh(T(7), T(8), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 14 }); SK(scene, 0x3a78d0, 0x9cc4ee, 0xffe3b0, 0xcfb078); const R = C.rng(9);
    for (let i = 0; i < 4; i++) { const m = C.minaret(14 + i * 2); m.position.set(-12 + i * 8, 0, -16); scene.add(m); } for (let i = 0; i < 3; i++) { const d = C.domeBuilding(4.5 + i); d.position.set(-9 + i * 9, 0, -9); scene.add(d); } for (let i = 0; i < 8; i++) { const h = C.house(5, 4 + R() * 3, 5, [0xe8d7ae, 0xd9c59a][i % 2]); h.position.set(-16 + i * 5, 0, -26); scene.add(h); }
    const fls = []; for (let i = 0; i < 5; i++) fls.push(flagAt(scene, 0x1f9a4a, -10 + i * 5, -3, 5.5)); const k = rider(0x2e6a4a, 0x2a1c14); k.h.root.position.set(0, 0, 4); k.h.root.rotation.y = Math.PI; scene.add(k.h.root); const sp = C.sparkles(90, 14, 3); scene.add(sp); const dust = C.dust(20, te => ({ x: 0, y: 0, z: 4 + te * 0 }), { size: 2.6, dt: 0.1 }); scene.add(dust); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; k.h.root.position.z = lerp(14, 3, easeOut(clamp(u * 1.4))); C.gallop(k.h, t * 9, 0.8 * (1 - smooth(range(u, 0.5, 0.8)))); C.pose(k.p, C.ridePose({ rSh: [-2.4, 0, -0.4] }), t); fls.forEach((f, i) => { f.scale.setScalar(smooth(range(u, 0.1 + i * 0.1, 0.3 + i * 0.1))); f.wave(t + i); }); sp.update(t); dust.update(t);
      place(c, [lerp(-5, 4, u), lerp(2.2, 5, u), 22], [0, 4.5, -8]); return { bloom: 0.45 }; } };
  }));
  // 9 ---- would you take this risk?
  SHOTS.push(sh(T(8), T(9), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 10 }); SK(scene, 0x24305a, 0x9a6a8a, 0xf0a870, 0xa08a60); C.dunes(scene, 0xa08a60, 10, 3, 20, 70); const r = rider(0x2e6a4a, 0x2a1c14); scene.add(r.h.root); const q = C.label('?', { scale: 5, color: '#ffd24a' }); scene.add(q); const sp = C.sparkles(40, 10, 8); scene.add(sp); const c = cam(40);
    return { scene, camera: c, update(t) { const u = t / len; r.h.root.position.set(0, 0, 0); r.h.root.rotation.y = lerp(0.6, 0, smooth(range(u, 0, 0.6))); C.gallop(r.h, 0, 0); r.h.body.position.y = 1.3 + Math.sin(t * 2) * 0.04; r.h.head.rotation.x = 1.15 + Math.sin(t * 1.5) * 0.1; C.pose(r.p, C.ridePose({ head: [0, Math.sin(t) * 0.3, 0] }), t); q.position.set(0, 5.2 + Math.sin(t * 2.4) * 0.25, 0.5); sp.update(t);
      place(c, [lerp(5, 2, u), lerp(1.8, 2.2, u), lerp(8, 7, u)], [0, 2.4, 0]); return { bloom: 0.4 }; } };
  }));
  // 10 ---- CTA, gallop to sunrise
  SHOTS.push(sh(T(9), DUR, ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 10 }); SK(scene, 0x4a7ad0, 0xf0a070, 0xffc080, 0xc8a066); C.dunes(scene, 0xc8a066, 12, 7, 20, 70); const sun = glowSprite(0xffcc66, 40); sun.position.set(0, 10, -80); scene.add(sun); const rs = []; for (let i = 0; i < 6; i++) { const r = rider(cols[i]); scene.add(r.h.root); rs.push(r); } const dust = C.dust(36, te => ({ x: 0, y: 0, z: -te * 9 }), { size: 3, op: 0.5, dt: 0.07 }); scene.add(dust); const sp = C.sparkles(40, 10, 8); scene.add(sp); const c = cam(42);
    return { scene, camera: c, update(t) { const u = t / len; const z0 = -t * 9; rs.forEach((r, i) => { r.h.root.position.set((i % 3 - 1) * 2.3, 0, z0 - Math.floor(i / 3) * 5 + 4); r.h.root.rotation.y = Math.PI; C.gallop(r.h, t * 12 + i, 1); C.pose(r.p, C.ridePose({ spine: [0.15, 0, 0] }), t); });
      dust.update(t); sp.update(t); sun.position.z = z0 - 90; place(c, [lerp(-6, 5, u), lerp(1.6, 3, u), z0 + 12], [0, 2.0, z0 - 6]); return { bloom: 0.6 }; } };
  }));
  return { SHOTS, DURATION: DUR, FADES: [[DUR - 0.9, DUR - 0.3, DUR, DUR + 1]] };
}
