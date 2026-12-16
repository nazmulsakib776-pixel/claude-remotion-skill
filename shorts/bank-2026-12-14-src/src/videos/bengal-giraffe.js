import { K, THREE, actor, A, at, labelBN, sparkles, walkers, waterPlane, clouds, birds, sailShip, giraffe, chinaPillar, lantern, easel, floor, BRIGHT, impact } from '../kit2.js';
const { M, box, cyl, sph, lerp, ease, seg, clamp } = K;
export const style = 'cartoon';
const SEA = { top: 0x3a9ae8, bot: 0xd6f1ff, fogColor: 0xd6f1ff, fogNear: 80, fogFar: 300, sun: 0xfff6dd, sunI: 2.0, hemiSky: 0xffffff, hemiGround: 0x7fb0d8, hemiI: 1.25 };
const COURT = { top: 0x4a1a14, bot: 0x8a3a24, fog: 0, hemiSky: 0xfff0d8, hemiGround: 0xb07850, hemiI: 1.4, sun: 0xffe2b0, sunI: 1.4, sunPos: [8, 22, 16] };
const envoy = (c) => actor({ robe: c, robe2: 0xf2ede0, belt: 0xd8a020, hat: 'turban', hatColor: 0xf2ede0, jewel: 0x30e0a0, beard: 0x2a1a10, longRobe: true, skin: 0xb98354 });
const mandarin = (c, hc) => actor({ robe: c, robe2: c, belt: 0xd8a020, hat: 'chinese', skin: 0xe8c49a, beard: hc ? 0x222222 : null, longRobe: true });
const emperor = () => actor({ robe: 0xe8b020, robe2: 0xe8b020, belt: 0xc02a2a, hat: 'emperor', skin: 0xe8c49a, beard: 0x222222, longRobe: true, scale: 1.1 });
function court() { const g = new THREE.Group(); g.add(floor(22, 30, 0xb02a2a, 0, 0, -6), box(5, 0.1, 30, M(0xd8a838), 0, 0.03, -6)); g.add(box(24, 16, 0.4, M(0x8a1c1c), 0, 8, -20)); g.add(box(24, 0.5, 30, M(0x3a1a10), 0, 14, -6));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = chinaPillar(14); p.position.set(s * 8, 0, 4 - i * 7); g.add(p); const l = lantern(0xe03030); l.position.set(s * 6.2, 9.5, 4 - i * 7); g.add(l); const gl = K.glow(0xff9050, 4, 0.4); gl.position.copy(l.position); g.add(gl); }
  const th = K.throne(0xc02a2a); th.scale.setScalar(1.4); th.position.set(0, 0.6, -15); g.add(th, box(6, 0.6, 5, M(0xd8a838), 0, 0.3, -15)); return g; }
export function build({ data }) {
  const shots = [];
  // 1 Bengal port, giraffe on deck
  { const g = new THREE.Group(); const w = waterPlane(200, 160, 0x2a8ad8, 0.22); g.add(w); const q = box(16, 0.8, 5, M(0x8a6a3a), -9, 0.2, 5); g.add(q); const sh = sailShip({ flag: 0x1f9a4a, emblem: 0xd8a020 }); sh.position.set(2, 0.2, 0); sh.rotation.y = Math.PI / 2 + 0.25; g.add(sh);
    const gf = giraffe(); gf.root.scale.setScalar(0.62); gf.root.position.set(0, 1.0, 0.2); sh.add(gf.root); gf.root.rotation.y = 0;
    for (let i = 0; i < 3; i++) { const p = K.palm(7); p.position.set(-14 + i * 3, 0, 8 - i); g.add(p); }
    const sail = [0, 1, 2].map(i => { const a = actor({ robe: [0xd04a3a, 0x3a7ad0, 0xe0a030][i], skin: 0xa9744a, hat: 'cap', hatColor: 0xf2ede0, scale: 0.9 }); a.root.position.set(-10 + i * 1.8, 0.6, 5.5); a.root.rotation.y = 1.1; g.add(a.root); return a; });
    const cl = clouds(7, 3, 36, 160), bd = birds(7, 4, 16); g.add(cl, bd);
    const tag = labelBN('বাংলা', { scale: 1.5, color: '#ffe36a' }); tag.position.set(-3.5, 9, 5); g.add(tag);
    shots.push({ s0: 0, g, env: SEA, update(u, t) { w.userData.update(t); sh.userData.update(t); sh.position.y = 0.2 + Math.sin(t * 1.6) * 0.18; sh.rotation.z = Math.sin(t * 1.4) * 0.03; gf.walk(0, 0); gf.neck.rotation.x = -0.25 + Math.sin(t * 1.5) * 0.08; gf.head.rotation.z = Math.sin(t * 2) * 0.12; sail.forEach((a, i) => (i === 1 ? A.wave(a, t + i) : A.cheer(a, t * 0.6, i))); cl.userData.update(t); bd.userData.update(t); tag.position.y = 9 + Math.sin(t * 2) * 0.15; },
      cam: (u) => ({ pos: [lerp(-4, 4, u), lerp(6, 5, u), 25], look: [lerp(-4, -1, u), 3.6, 0], fov: 50 }) }); }
  // 2 voyage
  { const g = new THREE.Group(); const w = waterPlane(260, 200, 0x2a8ad8, 0.4); g.add(w); const sh = sailShip({ flag: 0x1f9a4a, emblem: 0xd8a020 }); sh.rotation.y = Math.PI; g.add(sh); const gf = giraffe(); gf.root.scale.setScalar(0.62); gf.root.position.set(0, 1.0, -1.5); sh.add(gf.root); gf.root.rotation.y = 0;
    const sl = actor({ robe: 0xd04a3a, skin: 0xa9744a, hat: 'cap', hatColor: 0xf2ede0 }); sl.root.position.set(0, 0.95, 1.7); sl.root.rotation.y = Math.PI; sh.add(sl.root); const leaf = sph(0.3, M(0x3aa040), 0, 0, 0, 6, 5); leaf.userData.noOutline = false; sl.armR.el.add(leaf); leaf.position.set(0, -0.36, 0.1);
    const sl2 = actor({ robe: 0x3a7ad0, skin: 0xc99467, hat: 'cap', hatColor: 0xf2ede0 }); sl2.root.position.set(-1.2, 0.95, 2.6); sh.add(sl2.root); sl2.root.rotation.y = 2.6;
    const cl = clouds(8, 6, 32, 200), bd = birds(8, 2, 14); g.add(cl, bd); const wake = K.dustTrail(14, (te) => ({ x: 0, y: 0, z: 6 + te * 3 }), { color: 0xffffff, size: 3.4, op: 0.5, dt: 0.1 }); g.add(wake);
    shots.push({ s0: 1, g, env: SEA, update(u, t) { w.userData.update(t); sh.userData.update(t); sh.position.y = 0.2 + Math.sin(t * 1.8) * 0.22; sh.rotation.z = Math.sin(t * 1.5) * 0.05; sh.rotation.x = Math.sin(t * 1.2) * 0.02; gf.walk(0, 0); gf.head.rotation.x = 0.55 + Math.sin(t * 4) * 0.12; gf.neck.rotation.x = -0.1 + Math.sin(t * 1.4) * 0.1; A.hold(sl, t, 'R', 1.2); sl.armR.sh.rotation.x = -1.4 + Math.sin(t * 3) * 0.1; sl.talk(t); A.shock(sl2, t, 0, 0.8); cl.userData.update(t); bd.userData.update(t); wake.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-8, -4, u), 4.0, lerp(11, 9, u)], look: [0, 4.0, 0], fov: 54 }) }); }
  // 3 Chinese court entry
  { const g = new THREE.Group(); g.add(court()); const gf = giraffe(); gf.root.scale.setScalar(0.72); g.add(gf.root); const ev = [envoy(0x1f9a4a), envoy(0x7a2a9a)]; ev.forEach(e => g.add(e.root)); const em = emperor(); em.root.position.set(0, 1.3, -15.2); K.seat(em); em.hips.position.y = 0.55; g.add(em.root);
    const mans = []; for (let i = 0; i < 6; i++) { const m = mandarin([0xc02a2a, 0x2a5ab0][i % 2], true); m.root.position.set((i % 2 ? 1 : -1) * 5.2, 0, -2 - Math.floor(i / 2) * 3.2); m.root.rotation.y = (i % 2 ? -1 : 1) * Math.PI / 2; g.add(m.root); mans.push(m); }
    const sp = sparkles(40, 12, 4, 0xffd870, 0.35); sp.position.set(0, 2, -4); g.add(sp);
    shots.push({ s0: 2, g, env: COURT, update(u, t) { const z = lerp(14, -6, u); gf.root.position.set(0, 0, z); gf.root.rotation.y = Math.PI; gf.walk(t * 4, 1); gf.head.rotation.x = 0.4; ev.forEach((e, i) => { e.root.position.set(i ? 1.9 : -1.9, 0, z + 3.2); e.root.rotation.y = Math.PI; K.walk(e, t * 4, 0.8); e.mood('smile'); }); A.idle(em, t); K.seat(em); em.hips.position.y = 0.55; em.mood('o'); mans.forEach((m, i) => { A.shock(m, t, i, 0.5 + 0.5 * seg(u, 0.4, 0.8)); }); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(5, 2.5, u), lerp(3.6, 5.0, u), lerp(20, 14, u)], look: [0, 3.8, lerp(6, -8, u)], fov: 56 }) }); }
  // 4 courtiers amazed + whisper "ছি-লিন!"
  { const g = new THREE.Group(); g.add(court()); const gf = giraffe(); gf.root.scale.setScalar(0.72); gf.root.position.set(0, 0, -5); gf.root.rotation.y = Math.PI; g.add(gf.root);
    const mans = []; for (let i = 0; i < 4; i++) { const m = mandarin([0xc02a2a, 0x2a5ab0, 0x2a8a4a, 0x7a2a9a][i], true); m.root.position.set(-4.4 + i * 2.9, 0, 0.5 - (i % 2) * 1.2); m.root.rotation.y = Math.PI; g.add(m.root); mans.push(m); }
    const b = labelBN('ছি-লিন!', { scale: 1.4, bubble: '#ffffff', color: '#c02a2a' }); b.position.set(0.2, 6.2, 1.5); g.add(b); const b2 = labelBN('✦ শুভ প্রাণী ✦', { scale: 1.1, color: '#ffe36a' }); b2.position.set(-1.5, 8.6, -3); g.add(b2);
    const sp = sparkles(60, 14, 6, 0xffd870, 0.45); sp.position.set(0, 3, -3); g.add(sp);
    shots.push({ s0: 3, g, env: COURT, update(u, t) { gf.walk(0, 0); gf.head.rotation.x = 0.4 + Math.sin(t * 2) * 0.1; gf.neck.rotation.z = Math.sin(t * 1.5) * 0.05; mans.forEach((m, i) => { if (i === 1 && u > 0.35) { A.talk(m, t, 1); m.root.rotation.y = Math.PI - 0.5; } else A.shock(m, t, i); }); b.material.opacity = ease(seg(u, 0.38, 0.46)); b.position.y = 6.2 + Math.sin(t * 3) * 0.1; b2.material.opacity = ease(seg(u, 0.7, 0.8)); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-4, 4, u), 3.8, 14.5], look: [0, 3.6, -2], fov: 58 }) }); }
  // 5 emperor rises, painter
  { const g = new THREE.Group(); g.add(court()); const em = emperor(); em.root.position.set(0, 0.0, -6); g.add(em.root); const gf = giraffe(); gf.root.scale.setScalar(0.68); gf.root.position.set(4.2, 0, -5); gf.root.rotation.y = -2.2; g.add(gf.root); const ez = easel(); ez.position.set(-3.5, 0, -4); ez.rotation.y = 0.5; ez.scale.setScalar(1.2); g.add(ez); const pt = actor({ robe: 0x2a8a9a, hat: 'chinese', skin: 0xe8c49a, longRobe: true }); pt.root.position.set(-1.8, 0, -3.5); pt.root.rotation.y = 0.9; g.add(pt.root); const brush = cyl(0.02, 0.03, 0.8, M(0x4a2c14), 0, -0.45, 0.1, 4); pt.armR.el.add(brush); brush.rotation.x = 0.5;
    const paint = []; for (let i = 0; i < 6; i++) { const p = box(0.18 + i * 0.03, 0.22, 0.02, M([0xe8b23a, 0x8a4a1a, 0x3aa050, 0x7ad0f0, 0xe8b23a, 0x8a4a1a][i]), -3.9 + (i % 3) * 0.3, 1.5 + Math.floor(i / 3) * 0.7 + i * 0.12, -4.28); p.userData.noOutline = true; g.add(p); paint.push(p); }
    shots.push({ s0: 5, g, env: COURT, update(u, t) { A.cheer(em, t * 0.4); em.root.position.y = 0; em.mood('smile'); em.armL.sh.rotation.z = 1.5; em.armR.sh.rotation.z = -1.5; A.write(pt, t); pt.armR.sh.rotation.x = -1.3; gf.walk(0, 0); gf.head.rotation.x = 0.5 + Math.sin(t * 2) * 0.08; paint.forEach((p, i) => { p.visible = u > 0.12 + i * 0.12; }); },
      cam: (u) => ({ pos: [lerp(4, -2, u), 3.8, 12.5], look: [0, 3.2, -5], fov: 58 }) }); }
  // 6 painting appears
  { const g = new THREE.Group(); g.add(box(16, 20, 0.3, M(0xd8c090), 0, 8, -3)); const fr = box(7.4, 9.4, 0.4, M(0x8a1c1c), 0, 5.5, -2.8); g.add(fr); const cv = box(6.6, 8.6, 0.3, M(0xf5ecd0), 0, 5.5, -2.55); g.add(cv);
    const pg = giraffe(); pg.root.scale.setScalar(0.85); pg.root.position.set(0, 1.5, -2.2); pg.root.rotation.y = 0; pg.root.scale.z = 0.18; g.add(pg.root); const sp = sparkles(100, 12, 9, 0xffd870, 0.5); sp.position.set(0, 3, 0); g.add(sp); const fl = impact(0xffe070, 9); fl.position.set(0, 5.5, -1.5); g.add(fl);
    shots.push({ s0: 6, g, env: { ...COURT, hemiI: 1.6 }, update(u, t) { pg.walk(0, 0); pg.root.rotation.y = 0; sp.userData.update(t); fl.userData.show(seg(u, 0.1, 0.5)); pg.root.scale.y = 0.85 * ease(seg(u, 0.12, 0.45)); pg.root.scale.x = 0.85 * ease(seg(u, 0.12, 0.45)); },
      cam: (u) => ({ pos: [0, 5.5, lerp(14, 11, u)], look: [0, 5.2, 0], fov: 50 }) }); }
  // 7 CTA backdrop
  { const g = new THREE.Group(); g.add(court()); const gf = giraffe(); gf.root.scale.setScalar(0.72); gf.root.position.set(0, 0, -3); gf.root.rotation.y = Math.PI; g.add(gf.root); const em = emperor(); em.root.position.set(-3, 0, -2); g.add(em.root); const ev = envoy(0x1f9a4a); ev.root.position.set(3, 0, -2); g.add(ev.root); const sp = sparkles(60, 14, 3, 0xffd870, 0.45); sp.position.set(0, 3, -2); g.add(sp);
    shots.push({ s0: 8, g, env: COURT, update(u, t) { gf.walk(0, 0); gf.head.rotation.x = 0.5 + Math.sin(t * 2) * 0.1; A.cheer(em, t * 0.5); A.wave(ev, t); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-2, 2, u), 3.8, 14.5], look: [0, 3.6, -2], fov: 58 }) }); }
  return shots;
}
