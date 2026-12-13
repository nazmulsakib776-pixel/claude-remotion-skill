import * as K from '../kit.js';
const { THREE, lerp, ease, easeOut, seg, clamp } = K; const V = K.V;
const sch = (s = 1) => K.person({ robe: 0x2a7a5a, robe2: 0xe8e0c8, belt: 0xd8a020, hat: 'turban', hatColor: 0xf2ede0, beard: 0x2a2a2a, longRobe: true, skin: 0xb78254, scale: s });
const caliphP = (s = 1.05) => K.person({ robe: 0x14141c, robe2: 0x14141c, belt: 0xd8a020, hat: 'turban', hatColor: 0x14141c, jewel: 0xe03040, beard: 0x1a1a1a, longRobe: true, skin: 0xc09060, scale: s });
const guard = (c = 0x8a1c1c) => K.person({ robe: c, robe2: c, hat: 'helmet', hatColor: 0xb0b4bc, longRobe: false, pants: 0x222222, belt: 0xd8a020, skin: 0x9a6a40 });
function spear(g, x, z, h = 3.2) { const s = new THREE.Group(); s.add(K.cyl(0.04, 0.04, h, K.M(0x5a3d22), 0, h / 2, 0, 5), K.cone(0.1, 0.4, K.M(0xc8ccd4, { metal: 0.7 }), 0, h + 0.2, 0, 5)); s.position.set(x, 0, z); g.add(s); return s; }
function hall(torches = true) {
  const g = new THREE.Group();
  g.add(K.box(30, 0.4, 70, K.M(0x7a5a3a, { rough: 0.5 }), 0, -0.2, -22)); g.add(K.box(4.4, 0.08, 60, K.M(0x8a1c1c), 0, 0.04, -20));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { g.add(K.cyl(0.55, 0.65, 9, K.M(0xe8dcc0), s * 7.5, 4.5, -i * 9 + 3, 10)); g.add(K.box(1.6, 0.6, 1.6, K.M(0xc9b88a), s * 7.5, 9.1, -i * 9 + 3)); }
  g.add(K.box(30, 14, 1, K.M(0x5a3a2a), 0, 7, -56)); g.add(K.box(30, 0.6, 70, K.M(0x4a2a1a), 0, 10.2, -22));
  const th = K.throne(0x8a1c1c); th.position.set(0, 0.5, -36); th.scale.setScalar(1.8); g.add(th); g.add(K.box(10, 0.5, 6, K.M(0x6a4a2a), 0, 0.25, -36));
  const R = K.rng(4);
  if (torches) for (const s of [-1, 1]) { const t = K.torch({ i: 40, d: 24 }); t.position.set(s * 6.2, 0.5, -10); g.add(t); }
  return g;
}
export function build({ data }) {
  const shots = []; const HALL = { top: 0x2a1410, bot: 0x4a2a1c, fogColor: 0x3a1c12, fogNear: 22, fogFar: 90, sun: 0xffc090, sunI: 1.8, sunPos: [0, 20, 20], hemiSky: 0xffd0a0, hemiGround: 0x7a4828, hemiI: 1.9 };
  // ---- A hook: scholar pretends madness in front of the caliph
  { const g = hall(); const sc = sch(1.0); g.add(sc.root); const cal = caliphP(); cal.root.position.set(0, 0.95, -36); g.add(cal.root); K.seat(cal); cal.root.position.y = 1.45 - 0.0;
    const gs = []; for (let i = 0; i < 4; i++) { const gd = guard(); gd.root.position.set((i % 2 ? 1 : -1) * 3.4, 0, -33 + Math.floor(i / 2) * 3); gd.root.rotation.y = 0; g.add(gd.root); spear(g, (i % 2 ? 1 : -1) * 3.9, -33 + Math.floor(i / 2) * 3); gs.push(gd); }
    shots.push({ s0: 0, g, env: HALL, update(u, t) { K.walk(sc, 0, 0); const k = t * 5; sc.root.position.set(Math.sin(t * 2.2) * 0.9, Math.abs(Math.sin(k * 0.8)) * 0.25, -22 + Math.cos(t * 1.6) * 0.8); sc.root.rotation.y = Math.sin(t * 3) * 1.2 + Math.PI; sc.root.rotation.y += Math.PI; sc.armL.sh.rotation.z = 2.2 + Math.sin(k) * 0.5; sc.armR.sh.rotation.z = -2.2 + Math.cos(k * 1.1) * 0.5; sc.head.rotation.z = Math.sin(k * 0.7) * 0.5; sc.head.rotation.x = Math.sin(k) * 0.3; sc.torso.rotation.z = Math.sin(k * 0.6) * 0.2; sc.torso.rotation.y = Math.sin(k * 0.4) * 0.6;
        K.walk(cal, 0, 0); K.seat(cal); cal.hips.position.y = 0.5; cal.head.rotation.y = Math.sin(t) * 0.2; cal.armR.sh.rotation.x = -0.9; cal.armR.el.rotation.x = -1; gs.forEach((q, i) => { K.walk(q, 0, 0); q.head.rotation.y = Math.sin(t * 2 + i) * 0.4; }); },
      cam: (u) => { const o = K.orbit([0, 0, -22], lerp(7, 5, u), lerp(1.8, 2.6, u), lerp(0.7, -0.6, u), 1, 1.7); return { ...o, fov: 50 }; } }); cal.root.position.set(0, 1.2, -36.5); }
  // ---- B Nile voyage
  { const g = new THREE.Group(); const water = new THREE.Mesh(new THREE.PlaneGeometry(500, 500, 70, 70), K.M(0x2a7aa8, { rough: 0.3, metal: 0.1 })); water.rotation.x = -Math.PI / 2; g.add(water); const wp = water.geometry.attributes.position; const wz0 = []; for (let i = 0; i < wp.count; i++) wz0.push([wp.getX(i), wp.getY(i)]);
    for (const s of [-1, 1]) { const bank = K.ground(0xc9b070, 300, 2, 0.04, 5 + s); bank.position.set(s * 160, 0, 0); g.add(bank); for (let i = 0; i < 9; i++) { const pm = K.palm(7 + i % 3); pm.position.set(s * (45 + (i % 3) * 7), 0, -i * 14 + 20); g.add(pm); } }
    for (let i = 0; i < 3; i++) { const py = K.pyramid(32 - i * 7); py.position.set(70 + i * 30, 0, -130 - i * 5); g.add(py); }
    const boat = K.felucca(); boat.children[3].scale.set(1, 0.55, 0.6); boat.children[3].position.y = 2.2; g.add(boat); const sc = sch(0.95); sc.root.position.set(0, 0.55, 1.0); boat.add(sc.root);
    const scroll = K.cyl(0.07, 0.07, 0.5, K.M(0xf2ead6), 0, 0, 0, 6); scroll.rotation.x = 1; sc.armR.el.add(scroll); scroll.position.set(0, -0.31, 0.1);
    const sp = K.sparkleField(40, 10, 2, 0xfff0c0);
    shots.push({ s0: 1, g, env: { top: 0x3a6ab0, bot: 0xffc890, fogColor: 0xf2c890, fogNear: 40, fogFar: 300, sun: 0xffd0a0, sunI: 2.6, sunPos: [60, 25, -60], hemiGround: 0x4a7a90 },
      update(u, t) { for (let i = 0; i < wp.count; i++) { const [x, y] = wz0[i]; wp.setZ(i, Math.sin(x * 0.18 + t * 1.5) * 0.25 + Math.cos(y * 0.15 + t) * 0.2); } wp.needsUpdate = true; water.geometry.computeVertexNormals();
        boat.position.set(0, Math.sin(t * 1.5) * 0.12, -t * 3.0); boat.rotation.z = Math.sin(t * 1.2) * 0.05; boat.rotation.x = Math.sin(t * 1.5) * 0.03; K.walk(sc, 0, 0); sc.armR.sh.rotation.x = -0.7; sc.armR.el.rotation.x = -0.9; sc.head.rotation.y = Math.sin(t * 0.7) * 0.3; sc.torso.rotation.z = Math.sin(t * 1.2) * 0.04; },
      cam: (u, t) => { const bz = -t * 3.0; const a = lerp(-0.9, 1.2, u); return { pos: [Math.sin(a) * 13, lerp(3.4, 6.5, u), bz + Math.cos(a) * 13], look: [0, 2.0, bz + 0.5], fov: 46 }; } }); }
  // ---- C Aswan: impossible dam
  { const g = new THREE.Group(); const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 300, 30, 30), K.M(0x2a7aa8, { rough: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.y = -0.4; g.add(water);
    const R = K.rng(17); for (let i = 0; i < 40; i++) { const s = 2 + R() * 5; const side = i % 2 ? 1 : -1; const r = K.mesh(new THREE.DodecahedronGeometry(s, 0), K.M(i % 3 ? 0x7a6a5a : 0x5a4a3c)); r.position.set(side * (9 + R() * 22), s * 0.5, -R() * 60 + 10); r.rotation.set(R() * 3, R() * 3, R() * 3); r.scale.y = 0.8 + R() * 0.8; g.add(r); }
    for (const s of [-1, 1]) { const c = K.box(18, 24, 90, K.M(0x8a7a62), s * 26, 11, -30); g.add(c); }
    const blocks = []; const NB = 12; for (let i = 0; i < NB; i++) { const b = K.box(2.6, 1.6, 3, K.M(i % 2 ? 0xb8a888 : 0xa89878), -15.6 + i * 2.8 * 0 + (i % 6) * 2.9 - 0, 0, 0); b.userData.row = Math.floor(i / 6); b.userData.col = i % 6; blocks.push(b); g.add(b); }
    const sc = sch(1); sc.root.position.set(3.4, 0, 11); sc.root.rotation.y = 3.14 - 0.3; g.add(sc.root);
    const spl = K.burst(40, new THREE.SphereGeometry(0.35, 6, 5), K.M(0x9fd0ee, { opacity: 0.8 }), { seed: 7, t0: 4.2, span: 0.5, sx: 8, vy: 8, vz: 6, origin: V(0, 2, -2), floor: -0.3, scale: 1, life: 2.5 }); g.add(spl);
    const x = K.label('X', { scale: 7, color: '#ff4040' }); x.position.set(0, 7, -2); g.add(x);
    shots.push({ s0: 2, g, env: { top: 0x4a7ab8, bot: 0xf0cfa0, fogColor: 0xe0c090, fogNear: 30, fogFar: 160, sun: 0xffe0b0, sunI: 2.4, sunPos: [-30, 40, 20], hemiGround: 0x8a6a40 },
      update(u, t) { blocks.forEach((b, i) => { const k = ease(seg(t, 0.3 + i * 0.18, 0.9 + i * 0.18)); const fall = ease(seg(t, 4.2 + (i % 6) * 0.1, 5.4 + (i % 6) * 0.1)); b.visible = k > 0; b.scale.setScalar(Math.max(0.01, k)); b.position.set(-7.25 + b.userData.col * 2.9 + fall * (i - 5) * 0.9, 0.8 + b.userData.row * 1.6 - fall * 4 + (1 - k) * 4, -2 + fall * 8); b.rotation.set(fall * (i % 3 - 1) * 1.6, fall * 0.8, fall * (i % 2 ? 1 : -1) * 1.2); });
        K.walk(sc, 0, 0); sc.armR.sh.rotation.x = -0.6; sc.head.rotation.y = -0.4 + Math.sin(t * 2) * 0.1; sc.head.rotation.x = 0.15 + Math.sin(t * 3) * 0.05; sc.armL.sh.rotation.z = 1.5 * ease(seg(t, 4.0, 4.6)) + 0.12; K.upd([spl], t); x.material.opacity = ease(seg(t, 4.4, 4.9)); water.position.y = -0.4 + Math.sin(t * 2) * 0.05; },
      cam: (u) => ({ pos: [lerp(5, -2, u), lerp(3.2, 5.5, u), lerp(16, 21, u)], look: [lerp(2, 0, u), 2.2, -1], fov: 50 }) }); }
  // ---- D the caliph: terrifying
  { const g = hall(); const cal = caliphP(1.15); cal.root.position.set(0, 0, -12); cal.root.rotation.y = Math.PI; g.add(cal.root);
    const gs = []; for (let i = 0; i < 6; i++) { const gd = guard(); gd.root.position.set((i % 2 ? 1 : -1) * 3.2, 0, -4 - Math.floor(i / 2) * 4.5); gd.root.rotation.y = (i % 2 ? -1 : 1) * 1.2 + Math.PI; g.add(gd.root); spear(g, (i % 2 ? 1 : -1) * 3.9, -4 - Math.floor(i / 2) * 4.5); gs.push(gd); }
    shots.push({ s0: 3, g, env: { ...HALL, hemiSky: 0xff6040, hemiI: 1.1, sun: 0xff5030, sunI: 1.4 }, update(u, t) { K.walk(cal, 0, 0); cal.armR.sh.rotation.x = -1.4 + Math.sin(t * 4) * 0.1; cal.armR.sh.rotation.z = -0.2; cal.head.rotation.x = 0.1; cal.head.rotation.y = Math.sin(t * 3) * 0.25; cal.torso.rotation.x = 0.12 + Math.sin(t * 5) * 0.03; cal.root.position.z = -12 + Math.min(1, u * 2) * 3.2; cal.armL.sh.rotation.z = 0.8 + Math.sin(t * 6) * 0.2; gs.forEach((q, i) => K.walk(q, 0, 0)); },
      cam: (u) => ({ pos: [lerp(2.2, 0.2, u), lerp(1.1, 1.6, u), lerp(-5, -8.4, u)], look: [0, 2.2, -12 + u * 3.2], fov: 52 }) }); g.children.forEach(c => c); }
  // ---- E fear: scholar before the caliph, executioner behind
  { const g = hall(false); const sc = sch(1); sc.root.position.set(0, 0, -6); sc.root.rotation.y = Math.PI; g.add(sc.root); const cal = caliphP(1.1); cal.root.position.set(0, 1.2, -36); g.add(cal.root); K.seat(cal);
    const ex = guard(0x111111); ex.root.position.set(-2.4, 0, -4); ex.root.rotation.y = 0.5; g.add(ex.root); const sw = K.box(0.1, 1.6, 0.3, K.M(0xd0d4dc, { metal: 0.8, rough: 0.2 }), 0, -0.9, 0); ex.armR.el.add(sw);
    const l = K.torch({ i: 50, d: 20 }); l.position.set(2.5, 0, -3); g.add(l);
    shots.push({ s0: 4, g, env: { ...HALL, hemiSky: 0xff7050 }, update(u, t) { K.walk(sc, 0, 0); sc.root.position.y = 0; sc.torso.rotation.x = 0.1 + Math.sin(t * 22) * 0.012; sc.head.rotation.x = 0.35; sc.head.position.x = Math.sin(t * 40) * 0.004; sc.armL.sh.rotation.x = -0.9; sc.armR.sh.rotation.x = -0.9; sc.armL.el.rotation.x = -1.5; sc.armR.el.rotation.x = -1.5; K.walk(ex, 0, 0); ex.armR.sh.rotation.x = -2.5 + Math.sin(t * 1.2) * 0.1; ex.armR.sh.rotation.z = -0.3; K.walk(cal, 0, 0); K.seat(cal); cal.hips.position.y = 0.5; },
      cam: (u) => ({ pos: [lerp(1.2, 0.2, u), lerp(2.2, 1.9, u), lerp(-1.2, -2.6, u)], look: [0, 1.9, -6], fov: lerp(48, 38, u) }) }); }
  // ---- F1 feigned madness, courtiers flinch
  { const g = hall(); const sc = sch(1.05); g.add(sc.root); const cal = caliphP(1.1); cal.root.position.set(0, 1.2, -36); g.add(cal.root); K.seat(cal);
    const court = []; for (let i = 0; i < 6; i++) { const p = K.person({ robe: [0x3a6ab0, 0xb04a3a, 0x5aa04a][i % 3], hat: 'turban', hatColor: 0xe8e0c8, longRobe: true, scale: 1 }); p.root.position.set((i % 2 ? 1 : -1) * (3.4 + Math.floor(i / 2) * 1.2), 0, -16 - Math.floor(i / 2) * 3); g.add(p.root); court.push(p); }
    shots.push({ s0: 5, g, env: HALL, update(u, t) { K.walk(sc, t * 3, 0); const k = t * 6; sc.root.position.set(Math.sin(t * 2.4) * 1.2, Math.abs(Math.sin(k * 0.7)) * 0.4, -14 + Math.cos(t * 1.7) * 1); sc.root.rotation.y = t * 3.2; sc.armL.sh.rotation.z = 2.0 + Math.sin(k) * 0.8; sc.armR.sh.rotation.z = -2.0 + Math.cos(k) * 0.8; sc.head.rotation.z = Math.sin(k * 0.8) * 0.7; sc.head.rotation.x = Math.sin(k * 1.1) * 0.4;
        court.forEach((p, i) => { K.walk(p, 0, 0); const rec = Math.abs(Math.sin(t * 1.5 + i)) * 0.4; p.torso.rotation.x = -0.15 * rec; p.head.rotation.y = Math.sin(t * 2 + i) * 0.4; p.armL.sh.rotation.z = 0.9 + rec; p.armR.sh.rotation.z = -0.9 - rec; }); K.walk(cal, 0, 0); K.seat(cal); cal.hips.position.y = 0.5; cal.head.rotation.x = 0.15; },
      cam: (u) => { const o = K.orbit([0, 0, -14], lerp(7, 5, u), lerp(1.8, 2.6, u), lerp(0.8, -0.8, u), 1, 1.7); return { ...o, fov: 52 }; } }); }
  // ---- F2 house arrest at night
  { const g = new THREE.Group(); g.add(K.ground(0x4a4036, 300, 0, 0.1, 1)); const hs = K.house(10, 6, 9, 0x8a7a5a, null); hs.position.set(0, 0, -6); g.add(hs);
    const win = K.box(1.6, 2, 0.12, K.M(0xffc060, { emissive: 0xffa030, ei: 1.5 }), 3, 3.2, -1.46); g.add(win); const wl = new THREE.PointLight(0xffa040, 40, 16); wl.position.set(3, 3.2, 1.5); g.add(wl);
    for (let i = 0; i < 6; i++) { const h2 = K.house(7 + i % 3, 5 + i % 4, 7, 0x6a5e48); h2.position.set((i % 2 ? 16 : -16) - (i % 3) * 4, 0, -8 - i * 9); g.add(h2); }
    const door = K.box(1.9, 3.4, 0.2, K.M(0x4a2c14), 0, 1.7, -1.4); g.add(door); const bar = K.box(2.4, 0.2, 0.2, K.M(0x222222, { metal: 0.6 }), 0, 1.7, -1.25); g.add(bar);
    const gd1 = guard(); gd1.root.position.set(-2.4, 0, 1.4); g.add(gd1.root); const gd2 = guard(); gd2.root.position.set(2.0, 0, 3.0); gd2.root.rotation.y = 0.5; g.add(gd2.root); spear(g, -3.0, 1.4); spear(g, 2.6, 3.0);
    const moon = K.sph(3, K.M(0xfff4d0, { emissive: 0xfff0c0, ei: 1.2 }), -30, 45, -90, 12, 10); g.add(moon); g.add(K.stars(300, 600, 2)); const gl = K.glow(0xfff0c0, 30, 0.35); gl.position.copy(moon.position); g.add(gl);
    shots.push({ s0: 5, off: 4.6, g, env: { top: 0x05081a, bot: 0x1a2038, fogColor: 0x10142a, fogNear: 20, fogFar: 110, sun: 0x8aa8ff, sunI: 0.8, sunPos: [-30, 40, 20], hemiSky: 0x5a70b0, hemiGround: 0x20202a, hemiI: 0.8 }, update(u, t) { K.walk(gd1, 0, 0); K.walk(gd2, 0, 0); gd1.head.rotation.y = Math.sin(t) * 0.3; gd2.head.rotation.y = Math.sin(t * 0.8) * 0.4; door.rotation.y = -1.2 * (1 - ease(seg(u, 0, 0.35))); door.position.x = 0.95 * Math.sin(-door.rotation.y) * 0.0; wl.intensity = 36 + Math.sin(t * 9) * 4; },
      cam: (u) => ({ pos: [lerp(8, 2, u), lerp(3, 2.6, u), lerp(14, 8, u)], look: [lerp(1, 2.4, u), 2.6, -3], fov: 48 }) }); }
  // ---- G camera obscura: light and vision
  { const g = new THREE.Group(); const rm = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), K.M(col, { side: THREE.BackSide }));
    g.add(rm(14, 8, 22, 0x2a2420)); g.children[0].position.set(0, 4, -4);
    const canv = document.createElement('canvas'); canv.width = canv.height = 512; const c = canv.getContext('2d'); c.fillStyle = '#10141c'; c.fillRect(0, 0, 512, 512);
    c.translate(256, 256); c.scale(1, -1); c.translate(-256, -256); c.fillStyle = '#5ac05a'; c.beginPath(); c.arc(256, 200, 90, 0, 7); c.fill(); c.fillStyle = '#7a4a22'; c.fillRect(236, 270, 40, 150); c.fillStyle = '#ffe070'; c.beginPath(); c.arc(420, 100, 40, 0, 7); c.fill(); c.fillStyle = '#58a8e8'; c.fillRect(0, 440, 512, 72);
    const tx = new THREE.CanvasTexture(canv); tx.colorSpace = THREE.SRGBColorSpace; const img = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0 })); img.position.set(0, 3.8, -14.4); g.add(img);
    const wallL = K.box(0.3, 8, 6, K.M(0x3a302a), -6.9, 4, 6.5); g.add(wallL); const hole = K.sph(0.12, K.M(0xffffff, { emissive: 0xffffff, ei: 3 }), -6.7, 4.6, 7, 6, 5); g.add(hole);
    const beamG = new THREE.CylinderGeometry(0.05, 3, 1, 12, 1, true); beamG.translate(0, 0.5, 0); beamG.rotateX(Math.PI / 2); const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(-6.7, 4.6, 7); beam.lookAt(0, 3.8, -14.4); beam.scale.z = 25; g.add(beam);
    const sunL = new THREE.PointLight(0xffe8b0, 20, 30); sunL.position.set(-5, 4.6, 6); g.add(sunL);
    const table = K.box(4, 0.2, 2, K.M(0x5a3d22), 3.5, 1.5, 3); g.add(table, K.box(0.2, 1.5, 0.2, K.M(0x5a3d22), 5.2, 0.75, 3.7), K.box(0.2, 1.5, 0.2, K.M(0x5a3d22), 1.8, 0.75, 3.7));
    const bk = K.book(0x6a2a1a); bk.position.set(3.0, 1.66, 3); g.add(bk); const bk2 = K.book(0x2a4a6a); bk2.position.set(4.2, 1.66, 2.8); bk2.rotation.y = 0.5; g.add(bk2);
    const sc = sch(1); sc.root.position.set(3.5, 0, 5); sc.root.rotation.y = Math.PI; g.add(sc.root); K.seat(sc);
    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 20), K.goldMat()); lens.position.set(-3.5, 4.4, 4); g.add(lens); const gl2 = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); lens.add(gl2);
    shots.push({ s0: 6, g, env: { top: 0x0a0a10, bot: 0x14110d, fog: 0, sun: 0xb0a080, sunI: 0.8, sunPos: [0, 8, 10], hemiSky: 0xa09070, hemiGround: 0x504030, hemiI: 1.3 }, update(u, t) { img.material.opacity = ease(seg(u, 0.1, 0.4)); K.walk(sc, 0, 0); K.seat(sc); sc.hips.position.y = 0.5; sc.head.rotation.y = Math.PI * 0.0 + Math.sin(t) * 0.2 - 0.3; sc.head.rotation.x = 0.2; sc.armR.sh.rotation.x = -1.2; sc.armR.sh.rotation.z = -0.5; sc.armR.el.rotation.x = -1.2; lens.rotation.y = t * 0.8; lens.position.y = 4.4 + Math.sin(t * 2) * 0.1; beam.material.opacity = 0.16 + Math.sin(t * 5) * 0.03; },
      cam: (u) => ({ pos: [lerp(4.5, -2.5, u), lerp(3.0, 3.8, u), lerp(6.2, 4.5, u)], look: [lerp(1, -1, u), 3.2, -8], fov: 56 }) }); }
  // ---- H optics: eye, rays, rainbow prism
  { const g = new THREE.Group(); g.add(K.stars(600, 400, 8));
    const eye = new THREE.Group(); eye.add(K.sph(2.6, K.M(0xf4f0e8, { rough: 0.3 }), 0, 0, 0, 24, 18)); const iris = K.sph(1.3, K.M(0x2a7ac8, { emissive: 0x104a90, ei: 0.7 }), 0, 0, 2.3, 20, 14); iris.scale.z = 0.4; eye.add(iris); const pup = K.sph(0.6, K.M(0x050510), 0, 0, 2.75, 14, 10); pup.scale.z = 0.3; eye.add(pup); g.add(eye);
    const mkBeam = (col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 6), new THREE.MeshBasicMaterial({ color: col })); g.add(m); return m; };
    const setBeam = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    const rays = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const col = new THREE.Color().setHSL(i / 14, 0.9, 0.6); const bm = mkBeam(col.getHex()); const orb = K.sph(0.6, K.M(col.getHex(), { emissive: col.getHex(), ei: 1.6 }), 0, 0, 0, 8, 6); g.add(orb); rays.push({ bm, orb, a }); }
    const prism = K.mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 3), K.M(0xbfe8ff, { opacity: 0.55, rough: 0.1, metal: 0.2 }), 0, -6, 6); prism.rotation.z = Math.PI / 2; g.add(prism); const pl = new THREE.PointLight(0xffffff, 60, 50); pl.position.set(0, 2, 14); g.add(pl);
    const spec = []; for (let i = 0; i < 7; i++) { const col = new THREE.Color().setHSL(i / 7 * 0.8, 0.9, 0.55); const b = K.box(0.18, 0.18, 14, K.M(col.getHex(), { emissive: col.getHex(), ei: 1.5 }), 0, 0, 0); b.position.set(-3 + i * 0.1, -6 - 1 + i * 0.5, 0); b.rotation.x = 0.05 * (i - 3); spec.push(b); g.add(b); }
    const rg = []; for (let i = 0; i < 3; i++) { const r = K.ring(4, 0.06, 0xffd870, 0.8); r.position.z = 3; g.add(r); rg.push(r); }
    shots.push({ s0: 7, g, env: { top: 0x04060e, bot: 0x0e1430, fog: 0, sun: 0xffffff, sunI: 1.6, sunPos: [10, 20, 40], hemiSky: 0x9aa8ff, hemiGround: 0x303050, hemiI: 1.0 }, update(u, t) { eye.rotation.y = Math.sin(t * 0.8) * 0.35; eye.rotation.x = Math.sin(t * 0.6) * 0.2; rays.forEach((r, i) => { const f = seg(u, 0.05 + i * 0.02, 0.4 + i * 0.02); const A = V(Math.cos(r.a + t * 0.4) * 14, Math.sin(r.a + t * 0.4) * 14, 22); const B = V(0, 0, 2.7); setBeam(r.bm, A, A.clone().lerp(B, f)); r.orb.position.copy(A); }); prism.rotation.x = t * 0.6; spec.forEach((b, i) => { b.visible = u > 0.45; b.scale.z = ease(seg(u, 0.45, 0.8)); b.position.z = -7 * b.scale.z + 6; }); rg.forEach((r, i) => { const kk = (t * 0.4 + i / 3) % 1; r.scale.setScalar(0.4 + kk * 3); r.material.opacity = (1 - kk) * 0.8; }); },
      cam: (u) => ({ pos: [lerp(-8, 6, u), lerp(2, 6, u), lerp(24, 16, u)], look: [0, -1, 4], fov: 48 }) }); }
  // ---- I question: caliph's POV
  { const g = hall(); const sc = sch(1.05); sc.root.position.set(0, 0, -10); sc.root.rotation.y = 0; g.add(sc.root); const gs = []; for (let i = 0; i < 4; i++) { const gd = guard(); gd.root.position.set((i % 2 ? 1 : -1) * 3, 0, -12 - Math.floor(i / 2) * 5); gd.root.rotation.y = Math.PI; g.add(gd.root); gs.push(gd); }
    const q = K.label('?', { scale: 12, color: '#ffd24a' }); q.position.set(0, 4.8, -10); g.add(q);
    shots.push({ s0: 8, g, env: { ...HALL, hemiSky: 0xffc890 }, update(u, t) { K.walk(sc, 0, 0); sc.head.rotation.x = 0.15; sc.head.rotation.y = Math.sin(t * 1.4) * 0.3; sc.armL.sh.rotation.x = -0.5; sc.armL.el.rotation.x = -1.2; sc.armL.sh.rotation.z = 0.5; sc.armR.sh.rotation.z = -1.3 + Math.sin(t * 2) * 0.1; sc.armR.sh.rotation.x = -0.3; q.position.y = 4.8 + Math.sin(t * 3) * 0.25; q.material.opacity = ease(seg(u, 0.1, 0.3)); gs.forEach(q2 => K.walk(q2, 0, 0)); },
      cam: (u) => ({ pos: [lerp(1.2, 0, u), lerp(2.4, 2.0, u), lerp(-26, -19, u)], look: [0, 2.4, -10], fov: 44 }) }); }
  // ---- J CTA: scholar in study, waves
  { const g = new THREE.Group(); g.add(K.box(30, 0.4, 30, K.M(0x7a5a3a, { rough: 0.5 }), 0, -0.2, 0)); const room = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 22), K.M(0x5a4a38, { side: THREE.BackSide })); room.position.y = 6; g.add(room);
    for (let i = 0; i < 4; i++) for (let r = 0; r < 4; r++) { const b = K.book([0x6a2a1a, 0x2a4a6a, 0x2a6a3a, 0x8a6a1a][(i + r) % 4]); b.position.set(-8 + i * 1.3, 2 + r * 1.2, -10.4); b.rotation.set(Math.PI / 2, 0, 0); b.scale.set(1.2, 1.2, 1.6); g.add(b); }
    for (let i = 0; i < 5; i++) { const b = K.box(0.9, 3.6, 0.6, K.M([0x6a2a1a, 0x2a4a6a, 0x2a6a3a][i % 3]), -9 + i * 1.0, 1.8, -10); g.add(b); }
    const sc = sch(1.2); sc.root.position.set(0, 0, 0); g.add(sc.root); const lamp = K.torch({ i: 60, d: 20 }); lamp.position.set(3, 0, 1); g.add(lamp); const sp = K.sparkleField(70, 12, 5); sp.position.y = 2; g.add(sp);
    const win = K.box(3, 4, 0.1, K.M(0xffe8b0, { emissive: 0xffe8b0, ei: 1.2 }), 7, 4.5, -10.4); g.add(win);
    shots.push({ s0: 9, g, env: { top: 0x20140c, bot: 0x4a3420, fog: 0, sun: 0xffd9a0, sunI: 1.5, sunPos: [10, 20, 30], hemiSky: 0xffe0b0, hemiGround: 0x6a4a28, hemiI: 1.0 }, update(u, t) { K.walk(sc, 0, 0); sc.armR.sh.rotation.z = -2.3 + Math.sin(t * 6) * 0.3; sc.armR.sh.rotation.x = -0.2; sc.armR.el.rotation.z = Math.sin(t * 6) * 0.3; sc.head.rotation.y = Math.sin(t) * 0.2; sc.torso.rotation.x = Math.max(0, Math.sin(t * 1.5)) * 0.12; sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-2, 3, u), lerp(1.6, 3.2, u), lerp(7, 11, u)], look: [0, 2.0, 0], fov: 44 }) }); }
  return shots;
}
