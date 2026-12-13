import * as K from '../kit.js';
const { THREE, lerp, ease, easeOut, seg, clamp } = K; const V = K.V;
const HC = [0x6b4226, 0x3a2a1a, 0x8a5a30, 0xb08850, 0x2a2018, 0x7a4a28];
function rider(i, o = {}) {
  const h = K.horse({ color: HC[i % HC.length], mane: 0x1c120b }); const p = K.person({ robe: o.robe ?? [0x2a6a4a, 0x3a5a8a, 0x8a3a2a][i % 3], robe2: 0x2a2a2a, hat: o.hat ?? 'turban', hatColor: o.hatColor ?? 0xe8e0c8, beard: i % 2 ? 0x222222 : null, skin: [0xc99467, 0xa9744a][i % 2], scale: 1, helm: 0 });
  K.mountRider(h, p); return { h, p, root: h.root };
}
const DAWN = { top: 0x4a78c0, bot: 0xf8d49a, fogColor: 0xeed0a0, fogNear: 40, fogFar: 280, sun: 0xffe0b0, sunI: 2.4, sunPos: [-40, 25, 30], hemiGround: 0x7a9a50 };
const NOON = { top: 0x3a80d0, bot: 0xcfe8f0, fogColor: 0xcfe0d0, fogNear: 50, fogFar: 300, sun: 0xfff4e0, sunI: 2.6, sunPos: [30, 55, 25], hemiGround: 0x6a9a48 };
function plain(color = 0x7fa04a) { const g = K.ground(color, 900, 1.6, 0.03, 4, 25); return g; }
function paddies(g) { for (let i = 0; i < 26; i++) { const p = K.box(14, 0.15, 14, K.M(i % 2 ? 0x8ab84a : 0x6f9a3a), -80 + (i % 7) * 26, 0.05, -40 - Math.floor(i / 7) * 22); g.add(p); } }
function bananaTree(h = 4) { const g = new THREE.Group(); g.add(K.cyl(0.2, 0.3, h, K.M(0x7a9a50), 0, h / 2, 0, 6)); for (let i = 0; i < 6; i++) { const l = K.box(0.8, 0.05, 3, K.M(0x3a9a3a), 0, 0, 1.5); const pv = new THREE.Group(); pv.position.y = h; pv.rotation.y = i * 1.05; l.rotation.x = 0.5; pv.add(l); g.add(pv); } return g; }
function hut(c = 0xc9a56a) { const g = new THREE.Group(); g.add(K.box(4, 2.6, 4, K.M(c), 0, 1.3, 0)); const r = K.cone(3.6, 2.4, K.M(0x9a7a3a), 0, 3.8, 0, 4); r.rotation.y = Math.PI / 4; g.add(r); g.add(K.box(0.9, 1.6, 0.1, K.M(0x4a2c14), 0, 0.8, 2.02)); return g; }
export function build({ data }) {
  const shots = [];
  // ---- A: 18 horsemen charge
  { const g = new THREE.Group(); g.add(plain()); paddies(g); const rs = []; const lead = rider(0, { robe: 0x1f6a4a }); rs.push(lead); for (let i = 1; i < 18; i++) rs.push(rider(i)); rs.forEach(r => g.add(r.root));
    const fl = K.flag(3.6, 0x1f8a5a, 2, 1.3); lead.p.root.add(fl); fl.position.set(0.4, 0.2, 0); fl.scale.setScalar(0.5);
    const dust = K.dustTrail(30, (te) => ({ x: 0, y: 0, z: -te * 11 + 10 }), { size: 4, op: 0.5, dt: 0.07 }); g.add(dust); const lab = K.label('18', { scale: 12, color: '#ffd24a' }); g.add(lab);
    shots.push({ s0: 0, g, env: DAWN, update(u, t) { rs.forEach((r, i) => { const row = Math.floor((i + 1) / 2), side = i === 0 ? 0 : (i % 2 ? -1 : 1); const z = -t * 0 + 26 - Math.min(1, t / 0.1) * 0 - ease(seg(t, 0, 4.2)) * 0 ; r.root.position.set(side * (2.6 + row * 0.4) * (row ? 1 : 0), 0, 3 - t * 11 + 6 + row * 3.2 - (i === 0 ? 3 : 0)); r.root.rotation.y = Math.PI; K.gallop(r.h, t * 10 + i * 0.7, 1); }); dust.userData.update(t); fl.userData.wave(t); lab.position.set(0, 7, rs[0].root.position.z - 6); lab.material.opacity = ease(seg(u, 0.35, 0.5)); },
      cam: (u, t) => { const zl = 6 - t * 11; return { pos: [lerp(-5, 5, u), lerp(1.6, 3.2, u), zl - lerp(22, 7, u)], look: [0, 1.8, zl + 3], fov: 52 }; } }); }
  // ---- B: outrunning the army: long gallop, army far behind
  { const g = new THREE.Group(); g.add(plain(0x8aa854)); paddies(g); const rs = []; for (let i = 0; i < 18; i++) rs.push(rider(i + 2)); rs.forEach(r => g.add(r.root));
    const army = []; for (let i = 0; i < 60; i++) { const d = K.mesh(new THREE.ConeGeometry(0.5, 1.6, 4), K.M(0x2a2a2a), 0, 0.8, 0); g.add(d); army.push(d); }
    const dust = K.dustTrail(28, (te) => ({ x: 0, y: 0, z: -te * 13 + 10 }), { size: 4.5, op: 0.45, dt: 0.07 }); g.add(dust);
    for (let i = 0; i < 14; i++) { const t = bananaTree(4 + i % 2); t.position.set((i % 2 ? 1 : -1) * (9 + (i % 4) * 3), 0, -i * 22); g.add(t); }
    shots.push({ s0: 1, g, env: NOON, update(u, t) { rs.forEach((r, i) => { const row = Math.floor(i / 2); const side = i % 2 ? -1 : 1; r.root.position.set(side * (2 + (row % 3) * 1.2) * (row ? 1 : 0.5), 0, 10 - t * 13 + row * 3.5); r.root.rotation.y = Math.PI; K.gallop(r.h, t * 10 + i * 0.7, 1); }); army.forEach((d, i) => { const a = i % 12, b = Math.floor(i / 12); d.position.set((a - 5.5) * 3.2, 0.8, 10 - t * 13 + 70 + b * 6 - u * 0 + Math.sin(t * 4 + i) * 0.3); }); dust.userData.update(t); },
      cam: (u, t) => { const z = 10 - t * 13; return u < 0.6 ? { pos: [lerp(11, 7, u / 0.6), 2.4, z + 4 + lerp(8, -2, u / 0.6)], look: [0, 1.8, z + 8], fov: 50 } : { pos: [lerp(7, -2, (u - 0.6) / 0.4), lerp(2.4, 30, ease((u - 0.6) / 0.4)), z + lerp(2, 60, ease((u - 0.6) / 0.4))], look: [0, 0, z + lerp(8, 20, (u - 0.6) / 0.4)], fov: 52 }; } }); }
  // ---- C: gate of Nadia; mistaken for horse traders
  { const g = new THREE.Group(); g.add(plain(0x7a9a50)); const road = K.box(7, 0.08, 120, K.M(0xb09a6a), 0, 0.06, -30); g.add(road);
    for (const s of [-1, 1]) { g.add(K.box(14, 8, 3, K.M(0xb8a070), s * 11.5, 4, -22)); g.add(K.box(2.5, 12, 3.5, K.M(0xa89060), s * 4.8, 6, -22)); }
    g.add(K.box(9, 3, 3.5, K.M(0xa89060), 0, 9.5, -22)); const ar = K.arch(7, 6, 3.5, 0xa89060); ar.position.set(0, 0, -22); g.add(ar);
    for (let i = 0; i < 7; i++) { const h = hut(); h.position.set((i % 2 ? 1 : -1) * (9 + (i % 3) * 5), 0, -34 - i * 7); g.add(h); } for (let i = 0; i < 6; i++) { const b = bananaTree(); b.position.set((i % 2 ? 1 : -1) * 6, 0, -5 - i * 3); g.add(b); }
    const rs = []; for (let i = 0; i < 6; i++) { const r = rider(i + 5); g.add(r.root); rs.push(r); }
    const folk = K.crowd(10, { seed: 6, colors: [0xe8e0c8, 0x6a9a50, 0xd0a030, 0xb04a3a] }); folk.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.root.position.set(s * (3.8 + (i % 3) * 0.7), 0, -4 - Math.floor(i / 2) * 3.2); p.root.rotation.y = s * -1.3; g.add(p.root); });
    shots.push({ s0: 2, g, env: NOON, update(u, t) { rs.forEach((r, i) => { r.root.position.set((i % 2 ? 0.9 : -0.9), 0, 14 - t * 3.4 - Math.floor(i / 2) * 3.8); r.root.rotation.y = Math.PI; K.trot(r.h, t * 4.5 + i); }); folk.forEach((p, i) => { K.resetPose(p); const s = i % 2 ? 1 : -1; p.armR.sh.rotation.x = -0.4; p.head.rotation.y = s * -0.3 + Math.sin(t * 2 + i) * 0.1; p.hips.position.y = 0.95; if (i % 3 === 0) p.armR.sh.rotation.z = -2 + Math.sin(t * 5 + i) * 0.4; }); },
      cam: (u, t) => ({ pos: [lerp(-5, 3, u), lerp(2, 2.8, u), 4 - t * 0.2], look: [0, 2.2, -16], fov: 52 }) }); }
  // ---- D: king eats; flees by back door
  { const g = new THREE.Group(); const rm = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 24), K.M(0xd8c090, { side: THREE.BackSide })); rm.position.y = 6; g.add(rm); g.add(K.box(22, 0.4, 24, K.M(0x8a6a4a, { rough: 0.5 }), 0, -0.2, 0)); g.add(K.box(8, 0.06, 18, K.M(0x9a2a2a), 0, 0.05, 0));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(K.cyl(0.5, 0.6, 12, K.M(0xefe4c8), s * 8, 6, -8 + i * 5, 10));
    const table = K.box(6, 0.2, 2.4, K.M(0x5a3d22), 0, 1.3, -6); g.add(table, K.box(0.3, 1.3, 0.3, K.M(0x5a3d22), -2.7, 0.65, -6), K.box(0.3, 1.3, 0.3, K.M(0x5a3d22), 2.7, 0.65, -6));
    for (let i = 0; i < 5; i++) g.add(K.cyl(0.35, 0.3, 0.15, K.M([0xd8a020, 0xe8e0c8, 0xb04a3a][i % 3], { metal: 0.4 }), -2 + i, 1.5, -6, 10)); g.add(K.sph(0.5, K.M(0xb06a2a), 0, 1.7, -6.1, 8, 6));
    const king = K.person({ robe: 0xb04a8a, robe2: 0xd8a020, belt: 0xd8a020, hat: 'crown', jewel: 0x30c0ff, longRobe: true, beard: 0x2a2a2a, skin: 0xe0b080, scale: 1.1 }); g.add(king.root);
    const back = K.box(3, 6, 0.3, K.M(0x1a1a1a), 0, 3, -11.8); g.add(back); const glow = K.glow(0xfff0c0, 8, 0.9); glow.position.set(0, 3, -11.5); g.add(glow);
    const attackers = []; for (let i = 0; i < 4; i++) { const r = rider(i); r.root.scale.setScalar(0.6); g.add(r.root); attackers.push(r); }
    const dustB = K.dustTrail(14, (te) => ({ x: 0, y: 0, z: 14 - te * 12 }), { size: 3, op: 0.5 }); g.add(dustB);
    shots.push({ s0: 3, g, env: { top: 0x6a5a40, bot: 0xd8c090, fog: 0, sun: 0xfff0d0, sunI: 1.8, sunPos: [10, 30, 30], hemiSky: 0xfff0d0, hemiGround: 0x8a6a40, hemiI: 1.5 }, update(u, t) { const flee = seg(t, 3.3, 3.5); K.walk(king, 0, 0);
        if (t < 3.3) { K.seat(king); king.hips.position.y = 0.6; king.root.position.set(0, 0, -4.4); king.root.rotation.y = 0; king.armR.sh.rotation.x = -1.4 + Math.sin(t * 5) * 0.3; king.armR.el.rotation.x = -1.2; king.head.rotation.x = 0.15; } else { const k = (t - 3.3); king.root.position.set(Math.sin(k * 1.5) * 0.6, 0, -4.4 - Math.max(0, k) * 4.2); king.root.rotation.y = Math.PI; K.walk(king, k * 10, 1.2); K.armsUp(king, 0.7); if (king.root.position.z < -11) king.root.visible = false; }
        const ent = t - 2.2; attackers.forEach((r, i) => { r.root.position.set((i % 2 ? 1.6 : -1.6) * (i > 1 ? 1.3 : 0.5), 0, 16 - Math.max(0, ent) * 13 + i * 3); r.root.rotation.y = Math.PI; r.root.visible = ent > -0.5; K.gallop(r.h, t * 10 + i, 1); if (r.root.position.z < -2) r.root.visible = false; });
        dustB.userData.update(t); },
      cam: (u, t) => ({ pos: [lerp(-5, 2, u), lerp(3, 3.4, u), lerp(6, 3, u)], look: [0, 2.2, -6], fov: 54 }) }); }
  // ---- E: main army arrives; Nadia taken
  { const g = new THREE.Group(); g.add(plain(0x7a9a50)); const road = K.box(9, 0.08, 200, K.M(0xb09a6a), 0, 0.06, -20); g.add(road);
    const town = new THREE.Group(); town.position.set(0, 0, -60); for (let i = 0; i < 14; i++) { const h = hut(); h.position.set((i % 4 - 1.5) * 10, 0, -Math.floor(i / 4) * 9); town.add(h); } for (const s of [-1, 1]) town.add(K.box(18, 7, 3, K.M(0xb8a070), s * 14, 3.5, 14)); town.add(K.box(10, 3, 3, K.M(0xa89060), 0, 8.5, 14)); const ar = K.arch(8, 6, 3, 0xa89060); ar.position.set(0, 0, 14); town.add(ar); g.add(town);
    const fl = K.flag(9, 0x1f8a5a, 4, 2.6); fl.position.set(0, 10, 14); town.add(fl);
    const army = []; for (let i = 0; i < 22; i++) { const r = rider(i + 3); r.root.scale.setScalar(1); g.add(r.root); army.push(r); }
    const dust = K.dustTrail(20, (te) => ({ x: 0, y: 0, z: 40 - te * 12 }), { size: 6, op: 0.4, dt: 0.1 }); g.add(dust);
    shots.push({ s0: 4, g, env: DAWN, update(u, t) { army.forEach((r, i) => { const col = i % 4, row = Math.floor(i / 4); r.root.position.set((col - 1.5) * 3.2, 0, 22 - t * 11.5 + row * 5.5); r.root.rotation.y = Math.PI; K.gallop(r.h, t * 10 + i * 0.6, 1); }); dust.userData.update(t); fl.userData.wave(t); fl.scale.setScalar(ease(seg(u, 0.5, 0.8))); },
      cam: (u, t) => ({ pos: [lerp(-8, 5, u), lerp(2.2, 14, ease(u)), 20 - t * 11.5 + lerp(10, 18, u)], look: [0, 3, -10 - t * 5], fov: 54 }) }); }
  // ---- F: 18 or 17 — counting ghost riders
  { const g = new THREE.Group(); g.add(plain(0x6a8a48)); const rs = []; for (let i = 0; i < 18; i++) { const r = rider(i); g.add(r.root); rs.push(r); }
    const l18 = K.label('18', { scale: 12, color: '#ffd24a' }), l17 = K.label('17', { scale: 12, color: '#ffffff' }); g.add(l18, l17); const q = K.label('?', { scale: 10, color: '#ffffff' }); g.add(q);
    shots.push({ s0: 5, g, env: { ...NOON, top: 0x2a4a7a, bot: 0xd0b890 }, update(u, t) { const flick = (Math.floor(t * 1.2) % 2) === 1;
        rs.forEach((r, i) => { const row = Math.floor(i / 6), col = i % 6; r.root.position.set((col - 2.5) * 3.0, 0, -row * 5.4); r.root.rotation.y = Math.PI + 0.0; K.trot(r.h, t * 4 + i * 0.4); r.root.visible = !(i === 17 && flick); r.p.root.visible = true; });
        l18.position.set(-3.4, 7, 6); l17.position.set(3.4, 7, 6); l18.material.opacity = flick ? 0.35 : 1; l17.material.opacity = flick ? 1 : 0.35; l18.scale.setScalar(1); l17.scale.setScalar(1); q.position.set(0, 11, 6 + Math.sin(t * 2)); },
      cam: (u) => ({ pos: [lerp(-12, 10, u), lerp(7, 5, u), lerp(20, 14, u)], look: [0, 3, -5], fov: 50 }) }); }
  // ---- G: speed was the weapon — close galloping + speed lines
  { const g = new THREE.Group(); g.add(plain(0x8aa854)); const r = rider(0, { robe: 0x1f6a4a }); g.add(r.root); const lines = []; const R = K.rng(4); for (let i = 0; i < 60; i++) { const l = K.box(0.06, 0.06, 6 + R() * 8, K.M(0xffffff, { emissive: 0xffffff, ei: 1, opacity: 0.55 }), 0, 0, 0); l.userData.x = (R() - 0.5) * 18; l.userData.y = R() * 6; l.userData.off = R() * 30; g.add(l); lines.push(l); }
    const dust = K.dustTrail(20, (te) => ({ x: 0, y: 0, z: -te * 22 }), { size: 4, op: 0.5, dt: 0.05 }); g.add(dust);
    shots.push({ s0: 6, g, env: { ...DAWN, fogNear: 25, fogFar: 140 }, update(u, t) { r.root.position.set(0, 0, 0); r.root.rotation.y = Math.PI; K.gallop(r.h, t * 13, 1.1); lines.forEach(l => { const z = ((l.userData.off - t * 60) % 60 + 60) % 60 - 30; l.position.set(l.userData.x, l.userData.y, z); }); dust.userData.update(t); },
      cam: (u, t) => ({ pos: [lerp(5.5, 3.2, u), lerp(1.5, 2.2, u), lerp(-5.5, -4, u)], look: [0, 1.9, 0], fov: lerp(60, 70, u), roll: 0.05 }) }); }
  // ---- H: Gaur falls; Muslim rule foundation; flags rise
  { const g = new THREE.Group(); g.add(plain(0x8aa050)); const city = new THREE.Group(); city.position.set(0, 0, -30); g.add(city);
    const R = K.rng(9); for (let i = 0; i < 30; i++) { const h = K.house(6 + R() * 4, 4 + R() * 5, 6 + R() * 3, [0xe5d3a8, 0xd8c08a, 0xefe2bc][i % 3], R() > 0.6 ? 0x9a4a30 : null); h.position.set((i % 8 - 3.5) * 11 + R() * 3, 0, -Math.floor(i / 8) * 11 + 18); city.add(h); }
    const mq = new THREE.Group(); mq.add(K.box(14, 8, 10, K.M(0xefe4c8), 0, 4, 0)); const d1 = K.dome(4.2, K.M(0x2f8a60), 0xefe4c8); d1.position.set(0, 8, 0); mq.add(d1); for (const s of [-1, 1]) { const m = K.minaret(16); m.position.set(s * 9, 0, 3); mq.add(m); } mq.position.set(0, 0, 0); city.add(mq);
    const flags = []; for (let i = 0; i < 6; i++) { const f = K.flag(12, 0x1f8a5a, 3.2, 2); f.position.set(-22 + i * 9, 0, 22); g.add(f); city.add(f); flags.push(f); f.position.set(-22 + i * 9, 0, 24); f.userData.h = f.children[1]; }
    const riders = []; for (let i = 0; i < 6; i++) { const r = rider(i); g.add(r.root); riders.push(r); }
    const sp = K.sparkleField(100, 60, 3, 0xffe0a0); sp.position.y = 10; g.add(sp);
    shots.push({ s0: 7, g, env: { ...DAWN, sunI: 3 }, update(u, t) { flags.forEach((f, i) => { f.userData.wave(t + i); const k = ease(seg(u, 0.05 + i * 0.08, 0.35 + i * 0.08)); f.children[1].position.y = lerp(1, 12 - 1, k) - 0.05; f.children[1].position.y = 1 + (12 - 1.9) * k; }); riders.forEach((r, i) => { r.root.position.set((i % 2 ? 1 : -1) * (2.4 + (i % 3) * 0.8), 0, 22 - t * 6 - Math.floor(i / 2) * 5); r.root.rotation.y = Math.PI; K.trot(r.h, t * 5 + i); }); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-16, 12, u), lerp(8, 22, ease(u)), lerp(34, 26, u)], look: [0, 8, -26], fov: 48 }) }); }
  // ---- I: question: lone rider at dawn
  { const g = new THREE.Group(); g.add(plain(0x7a9a50)); const r = rider(0, { robe: 0x1f6a4a }); r.root.position.set(0, 0, 0); r.root.rotation.y = Math.PI - 0.3; g.add(r.root);
    const q = K.label('?', { scale: 12, color: '#ffd24a' }); q.position.set(0, 4.8, -2); g.add(q); const sun = K.glow(0xffe0a0, 90, 0.9); sun.position.set(-30, 18, -140); g.add(sun); for (let i = 0; i < 8; i++) { const b = bananaTree(); b.position.set(-12 + i * 3.5, 0, -14 - (i % 2) * 6); g.add(b); }
    shots.push({ s0: 8, g, env: { ...DAWN, bot: 0xffc880 }, update(u, t) { K.trot(r.h, 0); r.h.body.position.y = 1.25 + Math.sin(t * 2) * 0.03; r.h.head.rotation.x = 1.1 + Math.sin(t * 1.5) * 0.1; q.position.y = 4.8 + Math.sin(t * 2.5) * 0.2; r.p.head.rotation.y = Math.sin(t) * 0.3; },
      cam: (u) => ({ pos: [lerp(-2, 2, u), lerp(1.8, 2.4, u), lerp(7.5, 5.2, u)], look: [0, 2.2, 0], fov: 48 }) }); }
  // ---- J: CTA, rider gallops to horizon
  { const g = new THREE.Group(); g.add(plain(0x7a9a50)); const r = rider(0, { robe: 0x1f6a4a }); g.add(r.root); const sun = K.glow(0xffe0a0, 110, 0.9); sun.position.set(0, 20, -160); g.add(sun);
    const dust = K.dustTrail(24, (te) => ({ x: 0, y: 0, z: -te * 8 }), { size: 3.0, op: 0.28, dt: 0.1 }); g.add(dust); const sp = K.sparkleField(80, 50, 8, 0xffe0a0); sp.position.y = 8; g.add(sp);
    shots.push({ s0: 9, g, env: DAWN, update(u, t) { const z = -t * 8; r.root.position.set(0, 0, z); r.root.rotation.y = Math.PI; K.gallop(r.h, t * 9, 1); dust.userData.update(t); sp.userData.update(t); },
      cam: (u, t) => ({ pos: [lerp(5, -3, u), lerp(2.2, 4, u), -t * 4 + 10], look: [0, 2, -t * 8 - 5], fov: 46 }) }); }
  return shots;
}
