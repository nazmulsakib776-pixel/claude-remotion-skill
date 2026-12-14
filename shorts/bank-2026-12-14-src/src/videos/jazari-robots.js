import { K, THREE, actor, A, at, labelBN, sparkles, waterPlane, clouds, gear, robot, flute, drum, drumstick, floor, BRIGHT, impact, fire, easel, scrollPaper, desk } from '../kit2.js';
const { M, box, cyl, sph, cone, lerp, ease, seg, clamp } = K;
export const style = 'cartoon';
const PAL = { top: 0x3a9ae8, bot: 0xfff0d0, fogColor: 0xfff0d0, fogNear: 60, fogFar: 260, sun: 0xfff2d0, sunI: 2.0, hemiSky: 0xffffff, hemiGround: 0xc0a070, hemiI: 1.3 };
const WS = { top: 0x2a1a24, bot: 0x6a4a3a, fog: 0, hemiSky: 0xfff0d8, hemiGround: 0x9a7048, hemiI: 1.4, sun: 0xffe2b0, sunI: 1.4, sunPos: [8, 20, 14] };
function pond(w = 22, d = 16) { const g = new THREE.Group(); g.add(floor(40, 30, 0xe8d8b0, 0, 0, 0)); const wp = waterPlane(w, d, 0x2a9ad8, 0.05, 0.06); g.add(wp); for (const [x, z, sx, sz] of [[0, d / 2 + 0.4, w + 1.6, 0.8], [0, -d / 2 - 0.4, w + 1.6, 0.8], [w / 2 + 0.4, 0, 0.8, d], [-w / 2 - 0.4, 0, 0.8, d]]) g.add(box(sx, 0.3, sz, M(0xf2ead6), x, 0.05, z)); g.userData.wp = wp; return g; }
function boat() {
  const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.1, 7, 8, 1), M(0xd8a838, { metal: 0.4 })); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.4); hull.position.y = 0.3; g.add(hull); const bow = cone(1.0, 2.0, M(0xd8a838, { metal: 0.4 }), 0, 0.4, 4.2, 8); bow.rotation.x = Math.PI / 2; bow.scale.set(1, 1, 0.4); g.add(bow); g.add(box(3.2, 0.15, 6.4, M(0x7a3a1a), 0, 0.82, 0));
  for (const z of [-3.3, 3.3]) g.add(box(3.4, 0.7, 0.15, M(0xc02a2a), 0, 1.1, z));
  const cols = [0xc9a24a, 0x6aa0d8, 0xc9a24a, 0x6aa0d8]; const R = cols.map((c, i) => { const r = robot({ color: c, seated: true }); r.root.position.set(i % 2 ? 0.8 : -0.8, 0.8, -2.4 + i * 1.6); r.root.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; r.root.scale.setScalar(0.95); g.add(r.root); return r; });
  const fl = flute(); R[0].armR.el.add(fl); fl.position.set(0, -0.45, 0.12); fl.rotation.set(0, 0, 0.3); const dr = drum(0.4); dr.position.set(0.2, 0.7, 0.4); R[1].torso.add(dr); dr.position.set(0, 0.25, 0.5); const sticks = [drumstick(), drumstick()]; R[1].armL.el.add(sticks[0]); R[1].armR.el.add(sticks[1]); sticks.forEach(s => { s.position.set(0, -0.45, 0.1); s.rotation.x = 1.2; });
  const cym = [0, 1].map(k => { const c = cyl(0.18, 0.18, 0.02, M(0xffd24a, { metal: 0.6 }), 0, -0.46, 0.1, 12); c.rotation.x = Math.PI / 2; (k ? R[3].armR : R[3].armL).el.add(c); return c; });
  const notes = []; for (let i = 0; i < 5; i++) { const n = labelBN(['♪', '♫', '♪', '♬', '♫'][i], { scale: 0.9, color: '#ffffff' }); n.position.set(0, 3, 0); g.add(n); notes.push(n); }
  g.userData.update = (t) => {
    for (const r of R) r.torso.children.forEach(c => c.userData && c.userData.spin && (c.rotation.z = t * 3));
    const bt = Math.sin(t * 7);
    R[0].armL.sh.rotation.x = -1.35; R[0].armR.sh.rotation.x = -1.35; R[0].armL.el.rotation.x = -1.5; R[0].armR.el.rotation.x = -1.4; R[0].head.rotation.z = Math.sin(t * 3) * 0.12; R[0].head.rotation.x = Math.sin(t * 7) * 0.05;
    R[1].armL.sh.rotation.x = -1.0 + (bt > 0 ? 0.6 * bt : 0); R[1].armR.sh.rotation.x = -1.0 + (bt < 0 ? -0.6 * bt : 0); R[1].armL.el.rotation.x = -0.6; R[1].armR.el.rotation.x = -0.6; R[1].head.rotation.z = Math.sin(t * 3.5) * 0.1;
    const cl = Math.abs(Math.sin(t * 3.5)); R[3].armL.sh.rotation.x = -1.0; R[3].armR.sh.rotation.x = -1.0; R[3].armL.sh.rotation.z = 0.1 + cl * 0.4; R[3].armR.sh.rotation.z = -0.1 - cl * 0.4; R[3].armL.el.rotation.x = -0.5; R[3].armR.el.rotation.x = -0.5; R[3].head.rotation.z = Math.sin(t * 4) * 0.15;
    R[2].armL.sh.rotation.x = -0.6 + Math.sin(t * 5) * 0.5; R[2].armR.sh.rotation.x = -0.6 - Math.sin(t * 5) * 0.5; R[2].armL.el.rotation.x = -0.7; R[2].armR.el.rotation.x = -0.7; R[2].head.rotation.z = Math.sin(t * 5) * 0.15;
    R.forEach((r, i) => { r.hips.position.y = 0.65 + Math.abs(Math.sin(t * 7 + i)) * 0.03; });
    notes.forEach((n, i) => { const a = ((t * 0.7 + i * 0.2) % 1); n.position.set(Math.sin(i * 2.1 + t) * 1.5, 2.6 + a * 3.5, -2 + i * 1.2); n.material.opacity = Math.sin(a * Math.PI); });
  };
  g.userData.R = R; return g;
}
function guest(c, fem) { return actor({ robe: c, skin: [0xc99467, 0xa9744a][c & 1], hat: fem ? 'hijab' : 'turban', hatColor: 0xf2ede0, hijab: c, female: !!fem, beard: fem ? null : 0x2a1a10, longRobe: true }); }
function elephantClock() {
  const g = new THREE.Group(); const e = K.elephant(); e.root.scale.setScalar(1.0); g.add(e.root); const T = new THREE.Group(); T.position.set(0, 3.1, -0.1); e.root.add(T); T.scale.setScalar(0.62);
  T.add(box(3.4, 0.5, 3.4, K.goldMat(), 0, 0, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.add(cyl(0.18, 0.18, 3.4, M(0xc02a2a), sx * 1.4, 1.9, sz * 1.4, 8)); T.add(box(3.6, 0.35, 3.6, K.goldMat(), 0, 3.7, 0)); const dm = K.dome(2.0, M(0x2a9a8a)); dm.position.set(0, 3.9, 0); T.add(dm);
  const bird = new THREE.Group(); bird.position.set(0, 6.9, 0); bird.add(sph(0.35, M(0xffd24a), 0, 0, 0, 8, 6), cone(0.12, 0.3, M(0xff8a2a), 0, 0.02, 0.4, 5)); const wing = [box(0.6, 0.06, 0.3, M(0xe8b030), 0.5, 0, 0), box(0.6, 0.06, 0.3, M(0xe8b030), -0.5, 0, 0)]; bird.add(...wing); bird.children[1].rotation.x = Math.PI / 2; T.add(bird);
  const dial = new THREE.Group(); dial.position.set(0, 2.0, 1.76); const face = cyl(0.8, 0.8, 0.1, M(0xf2ead6), 0, 0, 0, 20); face.rotation.x = Math.PI / 2; dial.add(face); const hand = box(0.08, 0.7, 0.05, M(0x222222), 0, 0.3, 0.08); dial.add(hand); T.add(dial);
  const statue = actor({ robe: 0x2a6ac0, skin: 0xc99467, hat: 'turban', hatColor: 0xe8e0c8, beard: 0x2a1a10, longRobe: true, scale: 0.9 }); statue.root.position.set(0, 0.3, 0.2); T.add(statue.root);
  const ball = sph(0.28, K.goldMat(), 0, 0, 0, 10, 8); g.add(ball); const rail = box(0.2, 0.12, 4.5, M(0x6a3e1e), 0, 0, 0); g.add(rail); rail.position.set(2.6, 5.0, 1.0); rail.rotation.x = 0.35;
  const rider = robot({ color: 0xc9a24a, seated: true }); rider.root.scale.setScalar(0.5); rider.root.position.set(0, 3.1, 1.6); e.root.add(rider.root);
  g.userData = { e, T, bird, wing, dial, hand, statue, ball, rider };
  g.userData.update = (t, ph = 0) => { bird.rotation.y = Math.sin(t * 2) * 0.8; bird.position.y = 6.9 + Math.abs(Math.sin(t * 6)) * 0.15; wing[0].rotation.z = Math.sin(t * 14) * 0.7; wing[1].rotation.z = -Math.sin(t * 14) * 0.7; hand.rotation.z = -t * 1.2; hand.position.set(Math.sin(t * 1.2) * 0.3, Math.cos(t * 1.2) * 0.3, 0.08); K.elephantWalk(e, 0); A.wave(statue, t); statue.root.position.y = 0.3; e.root.children.forEach(c => 0); };
  return g;
}
export function build({ data }) {
  const shots = [];
  // 1 boat on palace pond
  { const g = new THREE.Group(); const p = pond(); g.add(p); const b = boat(); b.position.set(0, 0, 0); b.rotation.y = 0.5; g.add(b); const cl = clouds(6, 5, 30, 140); g.add(cl); for (let i = 0; i < 4; i++) { const pm = K.palm(7); pm.position.set(-14 + i * 9, 0, -12); g.add(pm); } g.add(box(30, 10, 0.6, M(0xf0e4c8), 0, 5, -14)); const mi = K.minaret(12); mi.position.set(-12, 0, -15); g.add(mi); const mi2 = K.minaret(12); mi2.position.set(12, 0, -15); g.add(mi2);
    shots.push({ s0: 0, g, env: PAL, update(u, t) { p.userData.wp.userData.update(t); b.userData.update(t); b.position.y = Math.sin(t * 1.6) * 0.08; cl.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-9, 7, u), lerp(7, 5, u), 14], look: [0, 1.6, 0], fov: 50 }) }); }
  // 2 al-Jazari at workbench, gears
  { const g = new THREE.Group(); g.add(floor(20, 16, 0x8a5a3a, 0, 0, 0)); g.add(box(20, 12, 0.4, M(0xc8a878), 0, 6, -5)); const J = actor({ robe: 0x2a6ac0, robe2: 0xf2e9d0, skin: 0xb98354, hat: 'turban', hatColor: 0xf2ede0, beard: 0x2a1a10, longRobe: true, scale: 1.1 }); J.root.position.set(0, 0, -1.2); g.add(J.root); const dk = desk(5, 1.8, 0x6a3e1e); dk.position.set(0, 0, 0.3); g.add(dk);
    const gears = [[-2.2, 3.6, 1.2, 12, 0xc9a24a], [-0.5, 4.2, 0.8, 8, 0xb0b4bc], [1.4, 3.8, 1.5, 14, 0xd8a838], [3.0, 4.8, 0.7, 7, 0xb0b4bc]].map(([x, y, r, n, c]) => { const q = gear(r, n, c); q.position.set(x - 0.3, y, -4.4); g.add(q); return q; });
    const mini = robot({ color: 0xc9a24a }); mini.root.scale.setScalar(0.55); mini.root.position.set(1.4, 1.07, 0.3); g.add(mini.root); const bp = [0, 1, 2].map(i => { const q = gear(0.25, 6, 0xffd24a, 0.1); q.position.set(-2 + i * 0.7, 1.2, 0.4); g.add(q); return q; });
    const sp = sparkles(40, 8, 2, 0xffe070, 0.3); sp.position.set(0, 2, -2); g.add(sp);
    shots.push({ s0: 1, g, env: WS, update(u, t) { A.point(J, t, -1, 'R'); J.talk(t); J.root.rotation.y = 0; J.armR.sh.rotation.x = -0.9 - Math.sin(t * 3) * 0.2; J.armR.sh.rotation.z = -0.2; gears.forEach((q, i) => { q.rotation.z = t * (i % 2 ? -1 : 1) * 1.2 / (1 + i * 0.4); }); bp.forEach((q, i) => q.rotation.z = t * 2); mini.armR.sh.rotation.x = -1.2 + Math.sin(t * 4) * 0.4; mini.head.rotation.y = Math.sin(t * 2) * 0.4; sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-3, 3, u), 3.2, 8.5], look: [0, 2.6, -2], fov: 52 }) }); }
  // 3 boat close-up: robots playing
  { const g = new THREE.Group(); const p = pond(); g.add(p); const b = boat(); b.rotation.y = Math.PI / 2; g.add(b); const cl = clouds(5, 8, 30, 140); g.add(cl); g.add(box(30, 10, 0.6, M(0xf0e4c8), 0, 5, -14));
    shots.push({ s0: 2, g, env: PAL, update(u, t) { p.userData.wp.userData.update(t); b.userData.update(t); b.position.y = Math.sin(t * 1.6) * 0.08; cl.userData.update(t); },
      cam: (u) => ({ pos: [lerp(6, 8, u), lerp(3.2, 4.4, u), lerp(5, 3, u)], look: [0, 1.8, 0], fov: 52 }) }); }
  // 4 feast guests amazed (pond + boat behind)
  { const g = new THREE.Group(); const p = pond(24, 14); g.add(p); const b = boat(); b.position.set(0, 0, -2); b.rotation.y = Math.PI / 2; b.scale.setScalar(0.85); g.add(b);
    const G = [guest(0xd04a3a), guest(0x7a2aa8, true), guest(0x3a7ad0), guest(0xe06a9a, true), guest(0x2a9a5a)]; G.forEach((q, i) => { q.root.position.set(-6 + i * 3, 0, 5.5); q.root.rotation.y = Math.PI; g.add(q.root); }); const tb = box(14, 0.15, 1.4, M(0x6a3e1e), 0, 1.0, 4.4); g.add(tb); for (let i = 0; i < 6; i++) { const pl = K.sack(0xd8a040, 0.25); pl.position.set(-5.5 + i * 2.2, 1.08, 4.4); g.add(pl); }
    g.add(box(40, 10, 0.5, M(0xf0e4c8), 0, 5, -12));
    shots.push({ s0: 3, g, env: PAL, update(u, t) { p.userData.wp.userData.update(t); b.userData.update(t); G.forEach((q, i) => { if (i % 2) A.clap(q, t, i); else { A.shock(q, t, i); q.armR.sh.rotation.x = -0.4; } K.seat(q); q.hips.position.y = 0.6; q.root.position.y = 0; q.torso.rotation.x = 0; }); },
      cam: (u) => ({ pos: [lerp(-3, 3, u), 3.8, 12.5], look: [0, 2.0, 0], fov: 55 }) }); }
  // 5 elephant clock (+ ball drop)
  { const g = new THREE.Group(); g.add(floor(40, 30, 0xe8d8b0, 0, 0, 0)); g.add(box(40, 14, 0.5, M(0xf0e4c8), 0, 7, -9)); for (const x of [-9, 9]) { const m = K.minaret(14); m.position.set(x, 0, -8); g.add(m); } const ec = elephantClock(); ec.rotation.y = 0.5; g.add(ec); const nt = []; for (let i = 0; i < 4; i++) { const n = labelBN('♪', { scale: 1.1, color: '#ffffff' }); g.add(n); nt.push(n); } const ring = K.ring(1.2, 0.2, 0xffe070, 1); ring.position.set(0, 7, 2); g.add(ring);
    shots.push({ s0: 4, g, env: PAL, update(u, t) { ec.userData.update(t); ec.userData.ball.position.set(0, 9.2 - t * 0.35, 1.2); ec.userData.ball.position.y = Math.max(4.5, 9.2 - (t % 4) * 1.7); const ph = (t * 1.0) % 1; nt.forEach((n, i) => { const a = (t * 0.8 + i * 0.25) % 1; n.position.set(Math.sin(i * 2 + t) * 2, 8 + a * 3, 1); n.material.opacity = Math.sin(a * Math.PI); }); ec.userData.rider.armR.sh.rotation.x = -1; },
      cam: (u) => ({ pos: [lerp(-7, 7, u), 5.5, 15], look: [0, 4.8, 0], fov: 52 }) }); }
  // 6 bell ball falls, statue waves (close-up)
  { const g = new THREE.Group(); g.add(floor(40, 30, 0xe8d8b0, 0, 0, 0)); g.add(box(40, 14, 0.5, M(0xf0e4c8), 0, 7, -9)); const ec = elephantClock(); ec.rotation.y = -0.4; g.add(ec); const im = impact(0xffe070, 3); im.position.set(0, 4.6, 1.3); g.add(im); const sp = sparkles(40, 8, 3, 0xffe070, 0.35); sp.position.set(0, 6, 0); g.add(sp);
    shots.push({ s0: 4, off: 5.0, g, env: PAL, update(u, t) { ec.userData.update(t * 1.5); const k = (t % 2.0) / 2.0; ec.userData.ball.position.set(0.2, 9.6 - k * k * 5.1, 1.4); im.userData.show(seg(k, 0.82, 1.0)); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(2, -2, u), 6.2, 11], look: [0, 6.2, 0], fov: 48 }) }); }
  // 7 ghost of modern robot
  { const g = new THREE.Group(); g.add(floor(30, 24, 0x2a3a5a, 0, 0, 0)); const old = robot({ color: 0xc9a24a }); old.root.position.set(-1.4, 0, 0); old.root.scale.setScalar(1.15); g.add(old.root); const nw = robot({ color: 0x9fd8ff }); nw.root.position.set(1.7, 0, -0.5); nw.root.scale.setScalar(1.45); g.add(nw.root); const ring = K.ring(3.4, 0.1, 0x5adfff, 0.8); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring); const sp = sparkles(80, 12, 2, 0x7adfff, 0.35); sp.position.set(0, 1, 0); g.add(sp); g.add(box(40, 20, 0.5, M(0x1a2a4a), 0, 8, -6));
    for (let i = 0; i < 6; i++) { const q = gear(0.5 + (i % 3) * 0.25, 8, 0x5a7aa8); q.position.set(-5 + i * 2.2, 4 + (i % 2) * 2, -5.5); q.userData.i = i; g.add(q); }
    shots.push({ s0: 5, g, env: { top: 0x0a1a3a, bot: 0x2a4a7a, fog: 0, hemiSky: 0xbfd8ff, hemiGround: 0x4a5a8a, hemiI: 1.5, sun: 0xaad0ff, sunI: 1.3, sunPos: [6, 18, 12] }, update(u, t) { [old, nw].forEach((r, i) => { r.armL.sh.rotation.z = 0.15; r.armR.sh.rotation.z = -0.15 - (i ? Math.sin(t * 3) * 0.5 : 0); r.armR.sh.rotation.z = i ? -2.3 + Math.sin(t * 6) * 0.2 : -0.15; r.head.rotation.y = Math.sin(t * 1.5 + i) * 0.3; r.hips.position.y = 1.0 + Math.sin(t * 3 + i) * 0.02; r.torso.children.forEach(c => c.userData && c.userData.spin && (c.rotation.z = t * 3)); }); g.children.forEach(c => { if (c.userData.i != null) c.rotation.z = t * 0.6 * (c.userData.i % 2 ? -1 : 1); }); ring.scale.setScalar(1 + Math.sin(t * 2) * 0.06); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-5, 5, u), 2.8, 10], look: [0, 2.0, 0], fov: 52 }) }); }
  // 8 CTA
  { const g = new THREE.Group(); const p = pond(); g.add(p); const b = boat(); b.rotation.y = 0.5; g.add(b); const cl = clouds(6, 2, 30, 140); g.add(cl); g.add(box(40, 10, 0.6, M(0xf0e4c8), 0, 5, -14));
    shots.push({ s0: 7, g, env: PAL, update(u, t) { p.userData.wp.userData.update(t); b.userData.update(t); cl.userData.update(t); }, cam: (u) => ({ pos: [lerp(8, -6, u), 5.5, 13], look: [0, 1.6, 0], fov: 52 }) }); }
  return shots;
}
