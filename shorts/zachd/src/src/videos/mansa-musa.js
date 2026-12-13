import * as C from '../common.js';
const { THREE, V, lerp, smooth, easeOut, easeInOut, range, clamp, bounce } = C;
import { cam, place, shake, kf } from '../anim.js';
import { glowSprite, rippleOverlay } from '../props.js';
const ST = (h, p, t) => C.pose(h, p, t);

const king = (s = 1.08) => C.person({ robe: 0xe0a020, robeM: 0.35, robeR: 0.4, sash: 0x8a1c1c, skin: 0x6a3f28, crown: true, bigBeard: true, hair: 0x120c08, scale: s, skirt: 0.36 });
const merchant = (c, t = 0xf2ede0) => C.person({ robe: c, turban: t, skin: [0xc08a62, 0xa9744a, 0x8a5a38][(c >> 3) % 3], hair: 0x1a120c, bigBeard: (c & 1) === 1, scale: 1 });
const sandy = (scene, top = 0x3f86dc, mid = 0x7fb4ee, hor = 0xfbe3b8) => { C.sky(scene, top, mid, hor, 0xe9cf9a); C.land(scene, 0xe3c283, 300); scene.fog = new THREE.Fog(hor, 40, 160); };
function distantPyramids(scene) { for (let i = 0; i < 3; i++) { const p = C.pyramid(30 - i * 6); p.position.set(-30 + i * 28, 0, -110 - i * 6); scene.add(p); } }

export function build(DATA) {
  const S = DATA.sentences, DUR = DATA.duration; const T = (i, off = 0) => S[i].start + off - 0.1;
  const sh = (a, b, fn) => ({ start: a, end: b, build: (o) => fn({ ...o, len: b - a }) });
  const SHOTS = [];
  // 1 ---- gold flung from the king
  SHOTS.push(sh(0, T(1), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); sandy(scene); C.dunes(scene, 0xe0bd78, 14, 4, 20, 60); distantPyramids(scene);
    const dais = C.cyl(2.6, 3.0, 0.5, C.mat(0x8a1c1c), 0, 0.25, 0, 32); scene.add(dais); scene.add(C.cyl(2.5, 2.5, 0.05, C.goldM(), 0, 0.52, 0, 32));
    for (let i = 0; i < 22; i++) { const b = C.goldBar(1.1); b.position.set(Math.sin(i * 2.4) * 1.5, 0.65 + (i % 3) * 0.2, Math.cos(i * 2.4) * 1.5 - 0.5); b.rotation.y = i; scene.add(b); }
    const k = king(); k.root.position.set(0, 0.5, 0); scene.add(k.root);
    const coins = C.coinBurst(110, { seed: 3, t0: 0.4, span: len - 0.6, sx: 9, vy: 8, vz: 8, origin: V(0, 2.5, 0.5) }); const bars = C.coinBurst(24, { seed: 8, bar: true, t0: 0.5, span: len - 0.8, sx: 10, vy: 7, vz: 7, origin: V(0, 2.5, 0.5) }); scene.add(coins, bars);
    const crowd = []; for (let i = 0; i < 6; i++) { const p = merchant([0xb04a3a, 0x3a6ab0, 0x5aa04a, 0xd0a030, 0x8a4ab0, 0xe8e0c8][i]); const a = 2.0 + i * 0.45; p.root.position.set(Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6); p.root.rotation.y = a + Math.PI; scene.add(p.root); crowd.push(p); }
    for (let i = 0; i < 4; i++) { const pm = C.palm(6 + i % 2); pm.position.set(-14 + i * 9, 0, -14 - (i % 2) * 5); scene.add(pm); }
    scene.add(C.sparkles(60, 12, 4)); const c = cam(40);
    return { scene, camera: c, update(t) {
      const a = Math.sin(t * 4.2), b2 = Math.sin(t * 4.2 + 1.6);
      ST(k, { lSh: [-0.5, 0, lerp(0.3, 2.3, (a + 1) / 2)], rSh: [-0.5, 0, -lerp(0.3, 2.3, (b2 + 1) / 2)], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], spine: [0, Math.sin(t * 2.1) * 0.25, 0], head: [0, Math.sin(t * 1.5) * 0.2, 0] }, t); C.mouth(k, t, t > 1);
      coins.update(t); bars.update(t);
      crowd.forEach((p, i) => { const j = Math.abs(Math.sin(t * 5 + i)); p.root.position.y = j * 0.15; ST(p, { lSh: [-0.4, 0, 2.2 + Math.sin(t * 7 + i) * 0.3], rSh: [-0.4, 0, -2.2 - Math.sin(t * 6 + i) * 0.3] }, t); C.mouth(p, t + i, true); });
      const u = t / len; const aa = lerp(-0.5, 0.45, u); const o = C.orbit([0, 0, 0.5], lerp(8.5, 6.4, u), lerp(0.9, 2.6, u), aa, aa, 0, 2.2);
      place(c, o.pos, o.look); return { bloom: 0.5 };
    } };
  }));
  // 2 ---- caravan to Cairo
  SHOTS.push(sh(T(1), T(2), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 14 }); sandy(scene); C.dunes(scene, 0xe0bd78, 20, 6, 16, 70);
    const city = new THREE.Group(); city.position.set(0, 0, -95); for (let i = 0; i < 3; i++) { const p = C.pyramid(34 - i * 8); p.position.set(-52 + i * 40, 0, -34); city.add(p); } const R = C.rng(12); for (let i = 0; i < 28; i++) { const h = C.house(5 + R() * 4, 4 + R() * 5, 5 + R() * 3, [0xe5d3a8, 0xd8c08a, 0xefe2bc][i % 3]); h.position.set(-56 + (i % 10) * 12 + R() * 4, 0, -2 + Math.floor(i / 10) * 9); city.add(h); } for (let i = 0; i < 4; i++) { const m = C.minaret(13 + i * 2); m.position.set(-40 + i * 28, 0, 4); city.add(m); const d = C.domeBuilding(3.5); d.position.set(-26 + i * 28, 0, 8); city.add(d); } scene.add(city);
    const cars = []; for (let i = 0; i < 7; i++) { const c = C.camel({ color: i % 3 ? 0xc79a58 : 0xb4854a }); scene.add(c.root); const r = C.person({ robe: [0x2e6fb5, 0xb04a3a, 0x3a8a5a, 0xe8e0c8][i % 4], turban: 0xf2ede0, skin: 0xa9744a, scale: 0.85 }); c.body.add(r.root); r.root.position.set(0, 0.55, -0.1); r.setPose(C.ridePose({ lHip: [-1.3, 0, 0.35], rHip: [-1.3, 0, -0.35], lKn: [0.5, 0, 0], rKn: [0.5, 0, 0] })); cars.push({ c, r }); }
    const kg = king(0.95); const hz = C.horse({ color: 0xf0ece0, mane: 0xd8d0c0 }); scene.add(hz.root); C.mount(hz, kg);
    const zl = (t) => 10 - t * 3.6; const dust = C.dust(24, (te) => ({ x: 0, y: 0, z: zl(te) + 22 }), { size: 3.4, op: 0.4 }); scene.add(dust); const cm = cam(42);
    return { scene, camera: cm, update(t) {
      const z0 = zl(t); C.gallop(hz, t * 5, 0.5); hz.root.position.set(0, 0, z0); hz.root.rotation.y = Math.PI; kg.setPose(C.ridePose({ spine: [0.05, 0, 0] }));
      cars.forEach((o, i) => { o.c.root.position.set(Math.sin(i * 2.3) * 1.5 - 0.2, 0, z0 + 7 + i * 6); o.c.root.rotation.y = Math.PI; C.camelWalk(o.c, t * 4 + i * 1.3); });
      dust.update(t); const u = t / len;
      const p = u < 0.55 ? [lerp(6, 3, u / 0.55), lerp(1.6, 3, u / 0.55), z0 - 12] : [lerp(3, 0, (u - 0.55) / 0.45), lerp(3, 9, (u - 0.55) / 0.45), z0 + lerp(-12, 20, easeInOut((u - 0.55) / 0.45))];
      const l = u < 0.55 ? [0, 1.7, z0 + 4] : [0, lerp(1.7, 8, (u - 0.55) / 0.45), z0 - 60]; const s = shake(t, 1); place(cm, [p[0] + s[0], p[1] + s[1], p[2]], l); return { bloom: 0.3 };
    } };
  }));
  // 3 ---- Cairo street, coins to the crowd
  SHOTS.push(sh(T(2), T(3), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 12 }); C.sky(scene, 0x3f86dc, 0x86b8ee, 0xfbe3b8); C.land(scene, 0xcfae72, 200); scene.fog = new THREE.Fog(0xfbe3b8, 25, 110);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const h = C.house(7, 7 + (i % 3) * 1.5, 8, [0xe5d3a8, 0xd8c08a, 0xefe2bc][(i + (s > 0)) % 3]); h.position.set(s * 8.5, 0, -i * 9); h.rotation.y = s * -Math.PI / 2; scene.add(h); }
    for (let i = 0; i < 6; i++) { const a = C.archway(5.5, 5.5, 0.9, 0xdccba0); a.position.set(0, 0, -i * 13 - 4); scene.add(a); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { scene.add(C.box(2.6, 1.1, 1.6, C.mat(0x8a5a30), s * 4.6, 0.55, -i * 11 - 6)); const aw = C.box(3, 0.1, 2, C.mat([0xc03a2a, 0x2a6ab0, 0xd8a020][i % 3]), s * 4.6, 2.3, -i * 11 - 6.2); aw.rotation.x = 0.15; scene.add(aw); }
    const folk = []; for (let i = 0; i < 12; i++) { const p = merchant([0xb04a3a, 0x3a6ab0, 0x5aa04a, 0xd0a030, 0x8a4ab0][i % 5]); const s = i % 2 ? 1 : -1; p.root.position.set(s * (2.6 + (i % 3) * 0.7), 0, -4 - Math.floor(i / 2) * 5.5); p.root.rotation.y = s > 0 ? -1.3 : 1.3; scene.add(p.root); folk.push(p); }
    const k = king(); scene.add(k.root); const coins = C.coinBurst(100, { seed: 11, t0: 0.1, span: len, sx: 8, vy: 5, vz: 5, origin: V(0, 2.2, -0.5) }); scene.add(coins); const c = cam(46);
    return { scene, camera: c, update(t) { const z = -t * 2.6; k.root.position.set(0, 0, z); C.walk(k, t * 4.2, 0.9, { lSh: [-0.6, 0, 2.0 + Math.sin(t * 6) * 0.3], rSh: [-0.6, 0, -2.0 - Math.cos(t * 6) * 0.3] }); coins.position.set(0, 0, z); coins.update(t);
      folk.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.root.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.12; ST(p, { lSh: [-0.3, 0, 2 + Math.sin(t * 7 + i) * 0.3], rSh: [-0.3, 0, -2 - Math.sin(t * 6 + i) * 0.3] }, t); C.mouth(p, t + i, true); });
      const u = t / len; place(c, [lerp(-2, 2, u), 1.9, z + 6.5], [0, 1.6, z - 3]); return { bloom: 0.4 }; } };
  }));
  // 4a ---- price crashes
  SHOTS.push(sh(T(3), T(3, 6.3), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 12 }); C.sky(scene, 0x24305a, 0x4a4f86, 0xe8a070, 0x5a4a50); scene.fog = new THREE.Fog(0xe8a070, 40, 140); C.land(scene, 0x4a3a30, 120);
    scene.add(C.box(26, 0.4, 14, C.mat(0x6a5038, { r: 0.5 }), 0, -0.2, 0)); const bars = []; for (let i = 0; i < 5; i++) { const b = C.box(2, 1, 2, C.goldM(), -6 + i * 3, 0.5, 0); scene.add(b); bars.push(b); }
    const ar = new THREE.Group(); ar.add(C.box(0.7, 2, 0.4, C.mat(0xe03030, { e: 0xe03030, ei: 0.6 }), 0, 1, 0)); const hd = C.cone(0.9, 1.1, C.mat(0xe03030, { e: 0xe03030, ei: 0.6 }), 0, -0.4, 0, 3); hd.rotation.x = Math.PI; ar.add(hd); scene.add(ar);
    const ms = []; [-1, 1].forEach((s, i) => { const m = merchant(i ? 0xb04a3a : 0x3a6ab0); m.root.position.set(s * 7.5, 0, 4); m.root.rotation.y = -s * 0.7 + Math.PI * 0; scene.add(m.root); ms.push(m); }); scene.add(C.sparkles(70, 26, 6)); const c = cam(46);
    return { scene, camera: c, update(t) { bars.forEach((b, i) => { const hi = 10 - Math.abs(i - 2) * 0.8 + 1, lo = 1.3 + (i % 3) * 0.25, k = smooth(range(t, 1.4 + i * 0.6, 3.0 + i * 0.6)); const h = lerp(hi, lo, k); b.scale.y = h; b.position.y = h / 2; });
      ar.position.set(lerp(-6, 6, clamp(t / 6)), 12.5 - 3 * Math.sin(t * 3), 1.5); ar.rotation.y = t * 1.5;
      ms.forEach((m, i) => { const s = i ? 1 : -1; ST(m, { lSh: [-0.5, 0, 2.3 * smooth(range(t, 1.6, 2.2))], rSh: [-0.5, 0, -2.3 * smooth(range(t, 1.6, 2.2))], head: [-0.25 * smooth(range(t, 1.6, 2.2)), 0, 0] }, t); m.setMouth(smooth(range(t, 1.6, 2.2)) * 0.9); m.root.rotation.y = -s * 0.6 + Math.PI; });
      const u = t / len; const s = shake(t, 1); place(c, [lerp(-7, 7, u) + s[0], lerp(5, 7.5, u), 26 - u * 3], [lerp(-2, 2, u), 4.4, 0]); return { bloom: 0.5 }; } };
  }));
  // 4b ---- historians argue about how many years
  SHOTS.push(sh(T(3, 6.3), T(4), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); C.sky(scene, 0x24305a, 0x4a4f86, 0xe8a070, 0x5a4a50); scene.fog = new THREE.Fog(0xe8a070, 30, 120); C.land(scene, 0x5a4636, 120);
    scene.add(C.box(8, 0.2, 2.5, C.mat(0x5a3d22), 0, 1.0, 0)); scene.add(C.box(0.2, 1, 0.2, C.mat(0x5a3d22), -3.6, 0.5, 1), C.box(0.2, 1, 0.2, C.mat(0x5a3d22), 3.6, 0.5, 1));
    const a = C.person({ robe: 0x2a7a5a, turban: 0xf2ede0, bigBeard: true, skin: 0xb78254, scale: 1.05 }); a.root.position.set(-2.4, 0, 2.4); a.root.rotation.y = 0.8; scene.add(a.root);
    const b = C.person({ robe: 0x7a2a5a, turban: 0xe8e0c8, skin: 0xa9744a, scale: 1.05 }); b.root.position.set(2.4, 0, 2.4); b.root.rotation.y = -0.8; scene.add(b.root);
    const papers = []; for (let i = 0; i < 8; i++) { const p = C.box(0.6, 0.02, 0.8, C.mat(0xf2e4b8), 0, 0, 0); scene.add(p); papers.push(p); }
    const q = C.label('?', { scale: 3.2, color: '#ffd24a' }); scene.add(q); const q2 = C.label('?', { scale: 2.4, color: '#ffffff' }); scene.add(q2); const c = cam(44);
    return { scene, camera: c, update(t) { ST(a, { lSh: [-1.2 + Math.sin(t * 5) * 0.3, 0, 0.5], lEl: [-0.8, 0, 0], rSh: [0.1, 0, -0.3], head: [0, 0.3 + Math.sin(t * 3) * 0.2, 0] }, t); a.setMouth(Math.max(0, Math.sin(t * 9)) * 0.8); ST(b, { rSh: [-1.2 + Math.sin(t * 5 + 2) * 0.3, 0, -0.5], rEl: [-0.8, 0, 0], head: [0, -0.3 + Math.sin(t * 3 + 1) * 0.2, 0] }, t); b.setMouth(Math.max(0, Math.sin(t * 9 + 2)) * 0.8);
      papers.forEach((p, i) => { const ph = t * 0.7 + i / 8 * 6.283; p.position.set(Math.sin(ph) * 2.2, 3 + Math.sin(t * 1.5 + i) * 0.4 + (i % 3) * 0.4, Math.cos(ph) * 1.0); p.rotation.set(Math.sin(t + i) * 0.5, ph, Math.cos(t * 0.8 + i) * 0.5); });
      q.position.set(0, 4.6 + Math.sin(t * 2) * 0.2, 0); q2.position.set(-2.2, 4.0 + Math.sin(t * 2.7) * 0.2, 0.5);
      const u = t / len; place(c, [lerp(-3, 3, u), lerp(2, 2.6, u), 11], [0, 2.2, 1.5]); return { bloom: 0.3 }; } };
  }));
  // 5 ---- he runs out of money, borrows
  SHOTS.push(sh(T(4), T(5), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 10 }); C.sky(scene, 0x4a5a8a, 0xc89a8a, 0xf09a60, 0xc8955a); C.land(scene, 0xc8955a, 200); scene.fog = new THREE.Fog(0xe0925c, 30, 150); C.dunes(scene, 0xc8955a, 12, 9, 20, 60);
    const k = king(); scene.add(k.root); const lender = C.person({ robe: 0x2a2a3a, turban: 0x6a2a2a, bigBeard: true, hair: 0x666666, skin: 0xa9744a, sash: 0x8a1c1c, scale: 1 }); lender.root.position.set(2.8, 0, -1.2); lender.root.rotation.y = -1.8; scene.add(lender.root);
    const sacks = []; for (let i = 0; i < 4; i++) { const s = C.sack(0xc9a56a, 0.45); s.position.set(-2.2 + i * 0.9, 0, 2.2 + (i % 2) * 0.7); s.scale.y = 0.35; scene.add(s); sacks.push(s); }
    const bag = C.sack(0xd8b070, 0.3); scene.add(bag); const cs = []; for (let i = 0; i < 3; i++) { const c = C.camel(); c.root.position.set(-4 - i * 3, 0, -10 - i * 3); c.root.rotation.y = 0.9; scene.add(c.root); cs.push(c); }
    const coins = C.coinBurst(36, { seed: 5, t0: 2.4, span: 1.0, sx: 3, vy: 3, vz: 2, origin: V(1.2, 1.5, -0.6) }); scene.add(coins); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; const kk = smooth(range(u, 0.05, 0.5)); k.root.position.set(lerp(-3.4, 0.2, kk), 0, 0.4); k.root.rotation.y = lerp(1.2, 1.4, kk); C.walk(k, t * 4, kk < 1 ? 0.7 : 0, { head: [0.28, 0, 0], rSh: [-1.35 * smooth(range(u, 0.5, 0.7)), 0, -0.2] });
      C.pose(lender, { lSh: [-1.3 * smooth(range(u, 0.45, 0.65)), 0, 0.2], head: [0, 0.25, 0] }, t); C.mouth(lender, t, u > 0.3 && u < 0.7); bag.position.set(lerp(2.2, 0.9, smooth(range(u, 0.5, 0.75))), 1.1, -0.7); cs.forEach((cc, i) => C.camelWalk(cc, t * 2 + i)); coins.update(t);
      place(c, [lerp(-1, 2, u), lerp(1.7, 2.3, u), lerp(8, 6, u)], [lerp(0, 1.4, u), 1.6, -0.6]); return { bloom: 0.35 }; } };
  }));
  // 6 ---- his generosity makes Mali famous: globe
  SHOTS.push(sh(T(5), T(6), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 6 }); C.sky(scene, 0x04060e, 0x0a1230, 0x16224a); scene.fog = null;
    const wc = document.createElement('canvas'); wc.width = 1024; wc.height = 512; const g = wc.getContext('2d'); g.fillStyle = '#1a4a7a'; g.fillRect(0, 0, 1024, 512);
    const X = (lo) => (lo + 180) / 360 * 1024, Y = (la) => (90 - la) / 180 * 512; const CONT = [[[-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [41, -2], [40, -15], [35, -25], [27, -34], [18, -34], [12, -17], [9, -2], [9, 4], [-8, 4], [-17, 14]], [[-10, 36], [-9, 43], [-1, 44], [-4, 48], [2, 51], [8, 54], [10, 57], [5, 62], [15, 69], [30, 70], [40, 66], [40, 55], [30, 45], [28, 41], [24, 37], [16, 38], [12, 44], [8, 44], [3, 42], [-6, 36]], [[28, 41], [40, 55], [40, 66], [60, 70], [100, 77], [140, 72], [170, 66], [160, 52], [140, 45], [122, 30], [110, 20], [105, 10], [100, 2], [95, 16], [80, 8], [72, 20], [60, 25], [48, 30], [36, 36]], [[-168, 66], [-140, 70], [-95, 72], [-60, 60], [-55, 48], [-75, 40], [-80, 25], [-97, 18], [-90, 10], [-105, 22], [-125, 40], [-125, 50], [-150, 60]], [[-80, 10], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-68, -54], [-75, -45], [-72, -20], [-81, -5]]];
    g.fillStyle = '#4c9a4c'; CONT.forEach(p => { g.beginPath(); p.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.fill(); });
    const tx = new THREE.CanvasTexture(wc); tx.colorSpace = THREE.SRGBColorSpace; const globe = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 40), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 })); globe.castShadow = true; scene.add(globe);
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(3.2, 40, 24), new THREE.MeshBasicMaterial({ color: 0x6ab0ff, transparent: true, opacity: 0.15, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })));
    const ll = (lo, la, r) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return V(r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b)); };
    const mali = ll(-3, 17, 3.02); const rings = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); r.position.copy(mali); r.lookAt(mali.clone().multiplyScalar(2)); globe.add(r); rings.push(r); }
    const pin = C.sph(0.14, C.goldM(), mali.x * 1.02, mali.y * 1.02, mali.z * 1.02, 16); globe.add(pin); const pg = glowSprite(0xffd24a, 0.8); pg.position.copy(mali); globe.add(pg);
    const arcs = []; for (const d of [[31, 30], [2, 48], [-74, 40], [77, 28], [116, 39]]) { const pts = []; const a = ll(-3, 17, 1), b = ll(d[0], d[1], 1); for (let i = 0; i <= 40; i++) { const f = i / 40; pts.push(a.clone().lerp(b, f).normalize().multiplyScalar(3.08 + Math.sin(f * Math.PI) * 0.8)); } const geo = new THREE.BufferGeometry().setFromPoints(pts); const ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffd24a, toneMapped: false })); geo.setDrawRange(0, 0); globe.add(ln); const dot = C.sph(0.08, C.goldM(), 0, 0, 0, 12); globe.add(dot); arcs.push({ geo, dot, pts }); }
    const st = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 400 }, (_, i) => { const r = C.rng(i + 7); return V((r() - 0.5) * 60, (r() - 0.5) * 60, -10 - r() * 20); })), new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, toneMapped: false })); scene.add(st); const c = cam(40);
    return { scene, camera: c, update(t) { const u = t / len; globe.rotation.y = lerp(0.5, -0.05, easeOut(u)); globe.rotation.x = 0.15; rings.forEach((r, i) => { const k = (t * 0.5 + i / 4) % 1; r.scale.setScalar(0.3 + k * 4); r.material.opacity = 1 - k; }); arcs.forEach((a, i) => { const k = smooth(range(u, 0.15 + i * 0.12, 0.5 + i * 0.12)); const n = Math.floor(k * 40); a.geo.setDrawRange(0, n + 1); a.dot.position.copy(a.pts[Math.min(40, n)]); a.dot.visible = k > 0; });
      place(c, [lerp(-1.5, 0.5, u), lerp(1, 2.4, u), lerp(14, 10.5, u)], [0, 0.2, 0]); return { bloom: 0.6 }; } };
  }));
  // 7 ---- name on the European map
  SHOTS.push(sh(T(6), T(7), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); C.sky(scene, 0x20140c, 0x3a2414, 0x5a3a20); scene.fog = null; scene.add(C.box(40, 1, 40, C.mat(0x4a2c18, { r: 0.6 }), 0, -0.55, 0));
    const mc = document.createElement('canvas'); mc.width = 1024; mc.height = 512; const g = mc.getContext('2d'); g.fillStyle = '#ead6a4'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = 'rgba(120,80,40,.25)'; g.lineWidth = 2; for (let x = 0; x <= 1024; x += 85) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 85) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    const X = (lo) => (lo + 180) / 360 * 1024, Y = (la) => (90 - la) / 180 * 512; g.fillStyle = '#c9a868'; g.strokeStyle = 'rgba(90,50,20,.7)'; g.lineWidth = 4;
    const P = [[[-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [41, -2], [40, -15], [35, -25], [27, -34], [18, -34], [12, -17], [9, -2], [9, 4], [-8, 4], [-17, 14]], [[-10, 36], [-9, 43], [-1, 44], [-4, 48], [2, 51], [8, 54], [10, 57], [5, 62], [15, 69], [30, 70], [40, 66], [40, 55], [30, 45], [28, 41], [24, 37], [16, 38], [12, 44], [8, 44], [3, 42], [-6, 36]], [[28, 41], [40, 55], [40, 66], [60, 70], [100, 77], [140, 72], [170, 66], [160, 52], [140, 45], [122, 30], [110, 20], [105, 10], [100, 2], [95, 16], [80, 8], [72, 20], [60, 25], [48, 30], [36, 36]]];
    P.forEach(p => { g.beginPath(); p.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.fill(); g.stroke(); });
    const t2 = new THREE.CanvasTexture(mc); t2.colorSpace = THREE.SRGBColorSpace; const map = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ map: t2, roughness: 0.9 })); map.rotation.x = -Math.PI / 2; map.receiveShadow = true; scene.add(map);
    const mx = (lo) => lo / 360 * 40, mz = (la) => -(la / 180) * 20; const mp = V(mx(-3), 0, mz(16));
    const cr = new THREE.Group(); cr.add(C.cyl(0.8, 0.65, 0.6, C.goldM(), 0, 0.3, 0, 24)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; cr.add(C.cone(0.15, 0.5, C.goldM(), Math.sin(a) * 0.7, 0.85, Math.cos(a) * 0.7, 8)); } cr.add(C.sph(0.16, C.mat(0xe03040, { e: 0xe03040, ei: 1.2, m: 0.4 }), 0, 0.4, 0.72, 12)); cr.position.copy(mp); scene.add(cr);
    const rg = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xd8a020, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); r.rotation.x = -Math.PI / 2; r.position.copy(mp).setY(0.05); scene.add(r); return r; });
    const lb = C.label('MALI', { scale: 5, color: '#ffd24a' }); scene.add(lb); const lb2 = C.label('EUROPE', { scale: 5, color: '#ffffff' }); lb2.position.set(mx(14), 1.2, mz(52)); scene.add(lb2);
    const quill = new THREE.Group(); const qq = C.cyl(0.05, 0.015, 3, C.mat(0xf2ead6), 0, 1.5, 0, 8); qq.rotation.z = 0.6; quill.add(qq); scene.add(quill); const sp = C.sparkles(70, 8, 9); sp.position.copy(mp); scene.add(sp); const c = cam(44);
    return { scene, camera: c, update(t) { const u = t / len; const k = smooth(range(u, 0.25, 0.5)); cr.scale.setScalar(Math.max(0.001, k)); cr.position.y = 0.2 + easeOut(range(u, 0.25, 0.7)) * 1.4 + Math.sin(t * 2) * 0.08; cr.rotation.y = t * 1.2; rg.forEach((r, i) => { const kk = (t * 0.4 + i * 0.5) % 1; r.scale.setScalar(0.4 + kk * 3.5); r.material.opacity = (1 - kk) * smooth(range(u, 0.2, 0.4)); }); lb.position.copy(mp).add(V(0, 3.2, 0.5)); lb.material.opacity = smooth(range(u, 0.45, 0.6)); sp.update(t);
      const qk = range(u, 0.1, 0.4); quill.position.set(lerp(mp.x - 3, mp.x + 0.6, qk) + Math.sin(qk * 20) * 0.1, 0.2, mp.z + Math.cos(qk * 14) * 0.5); quill.visible = qk < 1;
      const a = lerp(-0.7, 0.3, u); place(c, [mp.x + Math.sin(a) * 10, lerp(12, 8, u), mp.z + Math.cos(a) * 10 + 3], [mp.x + 1.5, 0.6, mp.z - 2]); return { bloom: 0.5 }; } };
  }));
  // 8 ---- what would you do with this wealth
  SHOTS.push(sh(T(7), T(8), ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); sandy(scene); C.dunes(scene, 0xe0bd78, 12, 4, 20, 60);
    for (let i = 0; i < 70; i++) { const b = C.goldBar(1.2); const a = i * 2.4, rr = 0.4 + (i % 7) * 0.4; b.position.set(Math.sin(a) * rr, 0.15 + (7 - (i % 7)) * 0.28, Math.cos(a) * rr); b.rotation.set(i * 0.3, i, i * 0.5); scene.add(b); }
    const k = king(1.15); k.root.position.set(0, 2.2, 0); scene.add(k.root); const rain = C.coinBurst(150, { seed: 21, t0: 0, span: len, sx: 12, vy: -1, vz: 5, origin: V(0, 12, -1.5), g: 6 }); scene.add(rain); scene.add(C.sparkles(70, 14, 7)); const pm = C.palm(7); pm.position.set(-7, 0, -6); scene.add(pm); const c = cam(42);
    return { scene, camera: c, update(t) { const u = t / len; const a = smooth(range(u, 0, 0.5)); C.pose(k, { ...C.sit(), lSh: [-0.6, 0, lerp(0.3, 1.7, a)], rSh: [-0.6, 0, -lerp(0.3, 1.7, a)], head: [-0.1, Math.sin(t * 2) * 0.15, 0] }, t); k.root.position.y = 2.2 - 0.0; C.mouth(k, t, true); rain.update(t);
      place(c, [lerp(3, 0, u), lerp(2.6, 3.6, u), lerp(8.5, 5.8, u)], [0, 3.2, 0]); return { bloom: 0.55 }; } };
  }));
  // 9 ---- CTA
  SHOTS.push(sh(T(8), DUR, ({ makeStage, len }) => {
    const scene = makeStage({ shadowSize: 8 }); sandy(scene, 0x4a7ad0, 0xe0a070, 0xf6c088); C.dunes(scene, 0xe0bd78, 14, 11, 18, 60); const k = king(1.15); k.root.rotation.y = 0.3; scene.add(k.root);
    for (let i = 0; i < 7; i++) { const pm = C.palm(6 + i % 3); pm.position.set(-24 + i * 8, 0, -22 - (i % 2) * 6); scene.add(pm); } const cs = C.camel(); cs.root.position.set(6, 0, -5); cs.root.rotation.y = -1; scene.add(cs.root); const sp = C.sparkles(90, 14, 3); scene.add(sp); const c = cam(42);
    return { scene, camera: c, update(t) { const u = t / len; C.pose(k, { rSh: [-0.3, 0, -2.2 + Math.sin(t * 6) * 0.35], rEl: [-0.3, Math.sin(t * 6) * 0.3, 0], head: [0, Math.sin(t) * 0.2, 0] }, t); C.mouth(k, t, u < 0.5); C.camelWalk(cs, 0); sp.update(t); place(c, [lerp(2, -2.5, u), lerp(1.5, 3, u), lerp(7, 10, u)], [0, 2.0, 0]); return { bloom: 0.5 }; } };
  }));
  return { SHOTS, DURATION: DUR, FADES: [[DUR - 0.9, DUR - 0.3, DUR, DUR + 1]] };
}
