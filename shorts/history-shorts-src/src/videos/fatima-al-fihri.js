import * as K from '../kit.js';
const { THREE, lerp, ease, easeOut, seg, clamp } = K; const V = K.V;
const fat = (s = 1) => K.person({ robe: 0x1f6a6a, robe2: 0x2a8a80, belt: 0xd8a020, hat: 'veil', hatColor: 0x7a2e8c, longRobe: true, skin: 0xc99467, scale: s });
const scholar = (i) => K.person({ robe: [0x3a6ab0, 0xb04a3a, 0x5aa04a, 0xd0a030][i % 4], hat: i % 2 ? 'turban' : 'cap', hatColor: 0xf2ede0, longRobe: true, beard: i % 3 ? 0x2a2a2a : null, skin: [0xc99467, 0xa9744a, 0x8a5a38][i % 3] });
const bounce = (k) => { k = clamp(k); return k < 1 ? ease(k) * (1 + Math.sin(k * Math.PI) * 0.12) : 1; };
const DUSK = { top: 0x2a3a78, bot: 0xf0a070, fogColor: 0xd08a70, fogNear: 40, fogFar: 260, sun: 0xffc090, sunI: 2.0, sunPos: [-40, 18, 30], hemiSky: 0xd0a0c0, hemiGround: 0x906040, hemiI: 1.2 };
const DAY = { top: 0x4a8ad0, bot: 0xf6dcae, fogColor: 0xf0d8a8, fogNear: 60, fogFar: 320, sun: 0xfff0d0, sunI: 2.6, sunPos: [30, 50, 25], hemiGround: 0xb89060 };

function mosque() {
  const g = new THREE.Group(); const parts = [];
  const add = (o, i) => { g.add(o); o.userData.i = i; o.userData.sy = o.scale.y; o.userData.py = o.position.y; parts.push(o); return o; };
  add(K.box(34, 0.6, 28, K.M(0xcdb68a), 0, 0.3, 0), 0); add(K.box(30, 0.2, 24, K.M(0x3a7a8a), 0, 0.7, 0), 0.5);
  const R = K.M(0xe8dcc0);
  add(K.box(30, 7, 1, R, 0, 3.5, -12), 1); add(K.box(1, 7, 24, R, -15, 3.5, 0), 1.2); add(K.box(1, 7, 24, R, 15, 3.5, 0), 1.4);
  for (let i = 0; i < 6; i++) { const a = K.arch(4, 4.2, 0.9, 0xe8dcc0, { cap: false }); a.position.set(-12.5 + i * 5, 0.6, 11.6); add(a, 2 + i * 0.25); }
  add(K.box(30, 7, 1, R, -0, 3.5, 12.4).translateZ(0), 3.5);
  const hall = K.box(18, 9, 12, K.M(0xefe4c8), 0, 4.5, -5.5); add(hall, 3); const roof = K.cone(13.6, 5, K.M(0x2f8a60), 0, 11.5, -5.5, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.66); add(roof, 4.2);
  const mn = K.minaret(16); mn.position.set(12, 0, -8); add(mn, 4.6); const dm = K.dome(3.2, K.M(0x2f8a60), 0xefe4c8); dm.position.set(-9, 9, -5.5); add(dm, 5);
  const fo = K.cyl(2, 2.4, 0.9, K.M(0x9ac0c0), 0, 1.1, 1, 12); add(fo, 5.4); const water = K.cyl(1.7, 1.7, 0.1, K.M(0x4aa8d8, { rough: 0.2 }), 0, 1.55, 1, 12); add(water, 5.6);
  return { g, parts, reveal(u) { parts.forEach(o => { const k = bounce(seg(u, o.userData.i / 7 * 0.7, o.userData.i / 7 * 0.7 + 0.3)); o.visible = k > 0.001; o.scale.y = Math.max(0.001, k) * o.userData.sy; o.position.y = o.userData.py * Math.max(0.001, k) ; }); } };
}
function city(g, R = 7, n = 70, seed = 3) {
  const r = K.rng(seed); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 28 + r() * 90; const h = K.house(6 + r() * 5, 4 + r() * 5, 6 + r() * 5, [0xe5d3a8, 0xd8c08a, 0xefe2bc, 0xc9b17a][i % 4]); h.position.set(Math.sin(a) * d, 0, Math.cos(a) * d * 0.8 - 20); h.rotation.y = r() * 3; g.add(h); }
}
export function build({ data }) {
  const shots = [];
  // ---- A hook: Fez at dusk, Fatima on a hill
  { const g = new THREE.Group(); g.add(K.ground(0x8a7a50, 700, 4, 0.02, 3, 12)); city(g, 7, 90, 3);
    const mq = mosque(); mq.g.position.set(0, 0, -30); mq.g.rotation.y = 0.2; mq.reveal(1); g.add(mq.g);
    const hill = K.cyl(8, 14, 5, K.M(0x7a6a46), 0, 2.5, 22, 10); g.add(hill); const f = fat(1.2); f.root.position.set(0, 5, 22); g.add(f.root);
    const lamps = []; for (let i = 0; i < 20; i++) { const l = K.glow(0xffc060, 3, 0.8); l.position.set(-40 + i * 4 + (i % 3), 2 + (i % 4), -10 - (i % 5) * 6); g.add(l); lamps.push(l); }
    g.add(K.sparkleField(60, 60, 4, 0xffe0a0));
    shots.push({ s0: 0, g, env: DUSK, update(u, t) { K.walk(f, 0, 0); f.root.rotation.y = Math.PI; f.head.rotation.y = Math.sin(t * 0.8) * 0.2; f.armR.sh.rotation.x = -1.6 * ease(seg(u, 0.3, 0.6)); f.armR.sh.rotation.z = -0.4; lamps.forEach((l, i) => l.material.opacity = 0.7 + Math.sin(t * 3 + i) * 0.2); },
      cam: (u) => ({ pos: [lerp(-1.2, 1.2, u), lerp(7.5, 6.5, u), 32 - 34 * ease(seg(u, 0.5, 1))], look: [0, lerp(6.5, 9, u), lerp(10, -30, ease(seg(u, 0.4, 1)))], fov: 50 }) }); }
  // ---- B1 chest of inheritance
  { const g = new THREE.Group(); g.add(K.box(40, 0.5, 40, K.M(0xb89868, { rough: 0.6 }), 0, -0.25, 0)); const rm = new THREE.Mesh(new THREE.BoxGeometry(24, 12, 24), K.M(0x6a5a44, { side: THREE.BackSide })); rm.position.y = 6; g.add(rm);
    for (const s of [-1, 1]) { const a = K.arch(5, 6.5, 1, 0xd8c8a0); a.position.set(s * 6, 0, -11.5); g.add(a); }
    const f = fat(1.25); f.root.position.set(0, 0, 0); f.root.rotation.y = 0.2; g.add(f.root); const ch = K.chest(2.4); ch.position.set(0, 0, 2.4); g.add(ch); const lid = ch.children[1]; const pile = []; for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(K.coinGeo(), K.goldMat()); c.position.set(Math.sin(i * 2.4) * 0.7, 1.28 + (i % 3) * 0.05, 2.4 + Math.cos(i * 2.4) * 0.4); c.scale.setScalar(2); g.add(c); }
    const coins = K.burst(45, K.coinGeo(), K.goldMat(), { seed: 3, t0: 1.6, span: 1.2, sx: 2.5, vy: 4.4, vz: 1.6, origin: V(0, 1.4, 2.4), floor: 0.05, scale: 1.5 }); g.add(coins);
    const lamp = K.torch({ i: 50, d: 20 }); lamp.position.set(4, 0, 2); g.add(lamp);
    shots.push({ s0: 1, g, env: { top: 0x2a1a10, bot: 0x4a3020, fog: 0, sun: 0xffd9a0, sunI: 1.4, sunPos: [10, 20, 30], hemiSky: 0xffe8c0, hemiGround: 0x7a5a38, hemiI: 1.3 }, update(u, t) { K.walk(f, 0, 0); const k = ease(seg(t, 0.4, 1.4)); lid.rotation.x = -k * 1.5; lid.position.set(0, 1.2 + k * 0.1, -0.3 * k); f.head.rotation.x = 0.35; f.armL.sh.rotation.x = -1.0 * k; f.armR.sh.rotation.x = -1.0 * k; f.armL.el.rotation.x = -0.6; f.armR.el.rotation.x = -0.6; K.upd([coins], t); },
      cam: (u) => ({ pos: [lerp(-3, 2.5, u), lerp(2.2, 3.4, u), lerp(8.5, 7, u)], look: [0, 1.5, 1.4], fov: 48 }) }); }
  // ---- B2 the university builds itself ("859")
  { const g = new THREE.Group(); g.add(K.ground(0xb8a070, 700, 2, 0.02, 5, 40)); city(g, 7, 80, 5);
    const mq = mosque(); g.add(mq.g); const lab = K.label('859', { scale: 10, color: '#ffd24a' }); g.add(lab);
    const sp = K.sparkleField(80, 40, 2, 0xffe8a0); sp.position.y = 6; g.add(sp);
    shots.push({ s0: 1, off: 4.6, g, env: DAY, update(u, t) { mq.reveal(seg(u, 0.05, 0.9)); lab.position.set(0, 26 + Math.sin(t * 2) * 0.4, -4); lab.scale.setScalar(1); lab.material.opacity = ease(seg(u, 0.05, 0.2)); sp.userData.update(t); },
      cam: (u) => { const a = lerp(-0.5, 1.0, u); return { pos: [Math.sin(a) * 92, lerp(34, 50, u), Math.cos(a) * 92 - 4], look: [0, 4, -4], fov: 48 }; } }); }
  // ---- C UNESCO / Guinness recognition
  { const g = new THREE.Group(); g.add(K.stars(500, 400, 6)); const pd = K.cyl(8, 9, 1.6, K.M(0x3a2c4a, { metal: 0.3 }), 0, -1, 0, 24); g.add(pd);
    const mq = mosque(); mq.g.scale.setScalar(0.45); mq.g.position.set(0, 0, 0); mq.reveal(1); g.add(mq.g);
    const medals = []; for (let i = 0; i < 2; i++) { const m = new THREE.Group(); m.add(K.cyl(2.6, 2.6, 0.4, K.goldMat(), 0, 0, 0, 24)); m.children[0].rotation.x = Math.PI / 2; const st = K.mesh(new THREE.OctahedronGeometry(1.2, 0), K.M(0xfff0b0, { emissive: 0xffd24a, ei: 1 }), 0, 0, 0.4); m.add(st); const lb = K.label(i ? 'GUINNESS' : 'UNESCO', { scale: 6, size: 80 }); lb.position.set(0, -3.8, 0.6); m.add(lb); medals.push({ m, st }); g.add(m); }
    const halo = K.ring(8, 0.12, 0xffd24a, 0.9); halo.rotation.x = -Math.PI / 2; halo.position.y = 0.5; g.add(halo); const sp = K.sparkleField(90, 24, 3); g.add(sp);
    shots.push({ s0: 2, g, env: { top: 0x080a20, bot: 0x241a3a, fog: 0, sun: 0xfff0d0, sunI: 2.2, sunPos: [20, 30, 30], hemiSky: 0xc0b0ff, hemiGround: 0x403050, hemiI: 1.2 }, update(u, t) { mq.g.rotation.y = t * 0.5; medals.forEach((o, i) => { const a = t * 0.9 + i * Math.PI; o.m.position.set(Math.cos(a) * 10, 6 + Math.sin(t * 1.5 + i) * 0.5, Math.sin(a) * 10); o.m.rotation.y = -a + Math.PI / 2; o.st.rotation.y = t * 2; }); halo.scale.setScalar(1 + Math.sin(t * 2) * 0.05); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-8, 8, u), lerp(8, 12, u), lerp(34, 28, u)], look: [0, 5.5, 0], fov: 46 }) }); }
  // ---- D teaching centuries
  { const g = new THREE.Group(); g.add(K.box(40, 0.6, 40, K.M(0xcdb68a), 0, -0.3, 0)); g.add(K.box(20, 0.1, 20, K.M(0x3a7a8a), 0, 0.02, 0));
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = K.arch(5, 5.5, 1, 0xe8dcc0); a.position.set(s * 11, 0, -12 + i * 7); a.rotation.y = Math.PI / 2; g.add(a); }
    g.add(K.box(30, 9, 1, K.M(0xe8dcc0), 0, 4.5, -18));
    const groups = []; for (let gi = 0; gi < 3; gi++) { const cx = [-5, 5, 0][gi], cz = [-4, -6, 4][gi]; const tt = []; for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + (gi ? 0.5 : 0); const p = scholar(gi * 4 + k); p.root.position.set(cx + Math.sin(a) * 2.2, 0, cz + Math.cos(a) * 2.2); p.root.rotation.y = a + Math.PI; K.walk(p, 0, 0); K.seat(p); g.add(p.root); p.root.position.y = 0.0; p.hips.position.y = 0.5; tt.push(p); } groups.push(tt); }
    const floaters = []; const mk = [new THREE.IcosahedronGeometry(0.9, 0), new THREE.TorusGeometry(0.9, 0.12, 6, 18), new THREE.OctahedronGeometry(0.9, 0), new THREE.BoxGeometry(1.2, 0.2, 0.9)]; const cols = [0x4ac8ff, 0xffd24a, 0xff6a8a, 0x8aff8a];
    for (let i = 0; i < 9; i++) { const m = K.mesh(mk[i % 4], K.M(cols[i % 4], { emissive: cols[i % 4], ei: 0.5, metal: 0.3 }), 0, 0, 0); g.add(m); floaters.push(m); }
    const sp = K.sparkleField(70, 18, 4); sp.position.y = 4; g.add(sp);
    shots.push({ s0: 3, g, env: { ...DAY, fogNear: 30, fogFar: 150 }, update(u, t) { floaters.forEach((m, i) => { const a = i / 9 * 6.283 + t * 0.5; const r = 3 + (i % 3) * 1.4; m.position.set(Math.sin(a) * r, 3.2 + Math.sin(t * 1.5 + i) * 0.5 + (i % 3) * 0.8, Math.cos(a) * r - 1); m.rotation.set(t + i, t * 0.7, 0); }); groups.forEach((gp, gi) => gp.forEach((p, k) => { p.head.rotation.x = 0.2 + Math.sin(t * 1.5 + k) * 0.1; p.head.rotation.y = Math.sin(t + k) * 0.4; p.armR.sh.rotation.x = -0.8 + Math.sin(t * 2 + k + gi) * 0.3; p.armR.el.rotation.x = -0.9; })); sp.userData.update(t); },
      cam: (u) => { const o = K.orbit([0, 0, -1], lerp(14, 9, u), lerp(4.5, 3.5, u), lerp(-0.7, 0.9, u), 1, 2.8); return { ...o, fov: 52 }; } }); }
  // ---- E timeline: 859 then Oxford, Bologna long after
  { const g = new THREE.Group(); g.add(K.ground(0xc8b080, 900, 0, 0.1, 2)); const road = K.box(10, 0.1, 260, K.M(0x4a3a2a), 0, 0.05, -90); g.add(road);
    const pil = (x, z, h, col, txt, tcol) => { const gg = new THREE.Group(); const b = K.box(5, 1, 5, K.M(0x333333), 0, 0.5, 0); gg.add(b); const c = K.box(3.4, h, 3.4, K.M(col, col === 0xffc23a ? { metal: 0.5, emissive: 0x6a4a00, ei: 0.5 } : {}), 0, 1 + h / 2, 0); gg.add(c); const l = K.label(txt, { scale: 8, color: tcol }); l.position.set(0, h + 4, 0); gg.add(l); gg.position.set(x, 0, z); g.add(gg); return { gg, c, l, h }; };
    const q = pil(-5, 0, 14, 0xffc23a, '859', '#ffd24a'); const bo = pil(3.5, -30, 9, 0x5a7ab0, 'BOLOGNA', '#ffffff'); const ox = pil(-3.5, -52, 9, 0xb04a5a, 'OXFORD', '#ffffff');
    const mover = K.sph(0.7, K.goldMat(), 0, 1.4, 0, 10, 8); g.add(mover); const tr = K.glow(0xffd24a, 5, 0.7); mover.add(tr);
    shots.push({ s0: 4, g, env: { ...DAY, fogNear: 70, fogFar: 380 }, update(u, t) { const z = -ease(seg(u, 0.15, 0.9)) * 54; mover.position.set(0, 2 + Math.sin(t * 5) * 0.2, z); [bo, ox].forEach((p, i) => { const k = bounce(seg(u, 0.45 + i * 0.18, 0.62 + i * 0.18)); p.c.scale.y = Math.max(0.001, k); p.c.position.y = 1 + p.h * Math.max(0.001, k) / 2; p.l.visible = k > 0.3; p.l.position.y = 1 + p.h * k + 3; p.l.scale.setScalar(3.2); }); q.l.scale.setScalar(2.4); },
      cam: (u) => ({ pos: [lerp(5, 2, u), lerp(11, 9, u), lerp(42, 30, u)], look: [-1, 6, -36], fov: 52 }) }); }
  // ---- F library: manuscripts
  { const g = new THREE.Group(); g.add(K.box(30, 0.6, 60, K.M(0x6a5036, { rough: 0.5 }), 0, -0.3, -20)); const rm = new THREE.Mesh(new THREE.BoxGeometry(18, 14, 60), K.M(0x5a4430, { side: THREE.BackSide })); rm.position.set(0, 7, -20); g.add(rm);
    const R = K.rng(5); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const sh = new THREE.Group(); sh.add(K.box(0.8, 11, 6, K.M(0x4a2c14), 0, 5.5, 0)); for (let r = 0; r < 6; r++) for (let b = 0; b < 5; b++) { const bk = K.box(0.5, 1.5, 0.35, K.M([0x6a2a1a, 0x2a4a6a, 0x2a6a3a, 0x8a6a1a, 0xe8dcc0][(r + b + i) % 5]), 0.3, 1.3 + r * 1.7, -2.3 + b * 1.1 + R() * 0.1); sh.add(bk); } sh.position.set(s * 8.4, 0, 2 - i * 9); sh.rotation.y = s * -0.0; g.add(sh); }
    const ms = []; for (let i = 0; i < 12; i++) { const m = new THREE.Group(); const pg = K.box(1.8, 0.05, 1.3, K.M(0xf2e4b8, { emissive: 0x6a5020, ei: 0.4 }), 0, 0, 0); m.add(pg); for (let l = 0; l < 4; l++) m.add(K.box(1.4, 0.02, 0.06, K.M(0x3a2a1a), 0, 0.04, -0.4 + l * 0.25)); g.add(m); ms.push(m); }
    const lib = K.person({ robe: 0x7a4a2a, hat: 'turban', hatColor: 0xe8e0c8, longRobe: true, beard: 0x555555, skin: 0xa9744a }); lib.root.position.set(1.2, 0, -8); lib.root.rotation.y = Math.PI; g.add(lib.root); const gl = new THREE.PointLight(0xffc880, 120, 40); gl.position.set(0, 7, -6); g.add(gl); const gl2 = new THREE.PointLight(0xffd8a0, 80, 40); gl2.position.set(0, 7, -30); g.add(gl2);
    const sp = K.sparkleField(60, 14, 4); sp.position.set(0, 5, -8); g.add(sp);
    shots.push({ s0: 5, g, env: { top: 0x1a100a, bot: 0x2a1a10, fog: 0, sun: 0xffd9a0, sunI: 1.4, sunPos: [0, 20, 10], hemiSky: 0xffe0b0, hemiGround: 0x6a4a28, hemiI: 1.5 }, update(u, t) { ms.forEach((m, i) => { const a = i / 12 * 6.283 + t * 0.4; m.position.set(Math.sin(a) * 2.6, 4 + Math.sin(t * 1.2 + i) * 0.7 + (i % 3) * 0.6, -8 + Math.cos(a) * 2.6); m.rotation.set(Math.sin(t + i) * 0.3, a, Math.cos(t * 0.8 + i) * 0.3); }); K.walk(lib, 0, 0); lib.armR.sh.rotation.x = -1.1; lib.armL.sh.rotation.x = -1.1; lib.armR.el.rotation.x = -0.6; lib.armL.el.rotation.x = -0.6; lib.head.rotation.x = 0.2; sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-1.5, 1.2, u), lerp(2.4, 4.4, u), lerp(6, -1.5, u)], look: [0, 3.2, -14], fov: 56 }) }); }
  // ---- G question: modern skyline, Fatima looks on
  { const g = new THREE.Group(); g.add(K.ground(0x3a4a3a, 700, 0, 0.1, 1)); const R = K.rng(8);
    for (let i = 0; i < 40; i++) { const h = 8 + R() * 40; const b = K.box(5 + R() * 4, h, 5 + R() * 4, K.M(0x3a4a6a, { metal: 0.3, rough: 0.4, emissive: 0x6a8ac0, ei: 0.25 }), -50 + (i % 10) * 11 + R() * 3, h / 2, -60 - Math.floor(i / 10) * 18); g.add(b); }
    const hill = K.cyl(6, 11, 4, K.M(0x5a5a40), 0, 2, 4, 10); g.add(hill); const f = fat(1.2); f.root.position.set(0, 4, 4); f.root.rotation.y = Math.PI; g.add(f.root);
    const q = K.label('?', { scale: 14, color: '#ffd24a' }); q.position.set(0, 14, -25); g.add(q); g.add(K.stars(300, 500, 3)); const ln = K.glow(0xffd070, 10, 0.5); ln.position.set(0, 5.2, 3.5); g.add(ln);
    shots.push({ s0: 6, g, env: { top: 0x0a1030, bot: 0xc06a60, fogColor: 0x7a4a5a, fogNear: 50, fogFar: 300, sun: 0xff9a70, sunI: 1.6, sunPos: [-30, 10, 20], hemiSky: 0xb090c0, hemiGround: 0x403040, hemiI: 1.1 }, update(u, t) { K.walk(f, 0, 0); f.head.rotation.y = Math.sin(t * 0.7) * 0.2; f.armR.sh.rotation.x = -1.2; f.armR.sh.rotation.z = -0.5; q.position.y = 14 + Math.sin(t * 2) * 0.4; },
      cam: (u) => ({ pos: [lerp(3, -2, u), lerp(5, 7.5, u), lerp(12, 10, u)], look: [0, 12, -40], fov: 50 }) }); }
  // ---- H CTA
  { const g = new THREE.Group(); g.add(K.ground(0x8a7a50, 700, 3, 0.02, 3, 14)); city(g, 7, 80, 8); const mq = mosque(); mq.g.position.set(0, 0, -34); mq.reveal(1); g.add(mq.g);
    const hill = K.cyl(6, 11, 4, K.M(0x7a6a46), 0, 2, 12, 10); g.add(hill); const f = fat(1.3); f.root.position.set(0, 4, 12); f.root.rotation.y = Math.PI - 0.4; g.add(f.root); const sp = K.sparkleField(80, 40, 5, 0xffe0a0); sp.position.y = 6; g.add(sp);
    shots.push({ s0: 7, g, env: DUSK, update(u, t) { K.walk(f, 0, 0); f.armR.sh.rotation.z = -2.3 + Math.sin(t * 6) * 0.3; f.armR.sh.rotation.x = -0.3; f.head.rotation.y = Math.sin(t) * 0.2; sp.userData.update(t); },
      cam: (u) => { const a = lerp(2.9, 3.6, u); return { pos: [Math.sin(a) * 9, lerp(6, 9, u), 12 + Math.cos(a) * 9 + (-9 + 18 * 0)], look: [0, 5.2, 12], fov: 46 }; } }); }
  return shots;
}
