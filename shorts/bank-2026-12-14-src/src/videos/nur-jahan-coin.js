import { K, THREE, actor, A, labelBN, sparkles, walkers, bigCoin, coinMesh, floor, BRIGHT, impact, tiger, dust, clouds } from '../kit2.js';
const { M, box, cyl, sph, lerp, ease, seg, clamp } = K;
export const style = 'cartoon';
const HALL = { top: 0x3a1a20, bot: 0x7a3a30, fog: 0, hemiSky: 0xfff0d8, hemiGround: 0xb08060, hemiI: 1.4, sun: 0xffe2b0, sunI: 1.5, sunPos: [8, 22, 16] };
const GOLD = { top: 0x2a1a10, bot: 0x6a4a1a, fog: 0, hemiSky: 0xfff0c0, hemiGround: 0xc09040, hemiI: 1.6, sun: 0xfff0c0, sunI: 1.6, sunPos: [6, 18, 14] };
const queen = () => actor({ female: true, hat: 'tiara', hairColor: 0x1d1410, robe: 0xc02a6a, robe2: 0xc02a6a, sash: 0xffd24a, skin: 0xe0b080, necklace: true, scale: 1.02 });
const king = () => actor({ robe: 0x1f6a4a, robe2: 0xf2e9d0, belt: 0xd8a020, hat: 'crown', jewel: 0xe03040, beard: 0x2a1a10, longRobe: true, skin: 0xc09060, scale: 1.08 });
const amir = (c) => actor({ robe: c, robe2: 0xf2ede0, belt: 0xd8a020, hat: 'turban', hatColor: 0xf2ede0, beard: 0x2a1a10, longRobe: true, skin: 0xb98354 });
function durbar() { const g = new THREE.Group(); g.add(floor(22, 24, 0xb83a3a, 0, 0, -3), box(6, 0.1, 22, M(0xd8a838), 0, 0.03, -3)); g.add(box(24, 14, 0.4, M(0xf2e8d0), 0, 7, -14)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = K.arch(3.2, 6, 0.8, 0xf2e8d0); a.position.set(s * 8, 0, 3 - i * 6); a.rotation.y = s * Math.PI / 2; g.add(a); }
  const th = K.throne(0x7a1a3a); th.scale.setScalar(1.3); th.position.set(0, 0.4, -10); g.add(th, box(7, 0.5, 4.4, M(0xd8a838), 0, 0.25, -10)); return g; }
export function build({ data }) {
  const shots = [];
  // 1 coin
  { const g = new THREE.Group(); const cn = coinMesh(3, bigCoin('নূর জাহান')); cn.position.set(0, 4, 0); g.add(cn); const im = impact(0xffe070, 9); im.position.set(0, 4, 1); g.add(im); const sp = sparkles(120, 14, 4, 0xffe070, 0.5); sp.position.set(0, 3, 0); g.add(sp); const pile = []; for (let i = 0; i < 24; i++) { const c = coinMesh(0.55); c.position.set((i % 6 - 2.5) * 1.1, 0.2 + Math.floor(i / 6) * 0.18, 5 + Math.floor(i / 6) * 0.3); c.children[0].rotation.x = Math.PI / 2 + (i % 3) * 0.1; g.add(c); }
    shots.push({ s0: 0, g, env: GOLD, update(u, t) { cn.rotation.y = Math.sin(t * 1.2) * 0.7 + t * 0.2; cn.position.y = 4 + Math.sin(t * 2) * 0.2; im.userData.show(seg(u, 0.05, 0.3) * 0.99); sp.userData.update(t); }, cam: (u) => ({ pos: [0, 4, lerp(14, 9, u)], look: [0, 4, 0], fov: 50 }) }); }
  // 2 seal the farman
  { const g = new THREE.Group(); g.add(durbar()); const Q = queen(); Q.root.position.set(0, 0, -4); g.add(Q.root); const dk = box(2.6, 0.14, 1.4, M(0x6a3e1e), 0, 1.0, -3); g.add(dk, box(0.14, 1, 0.14, M(0x4a2a14), -1.1, 0.5, -3), box(0.14, 1, 0.14, M(0x4a2a14), 1.1, 0.5, -3)); const sc = K.scroll ? null : null; const paper = box(1.2, 0.02, 0.8, M(0xf5ecd0), 0, 1.09, -3); g.add(paper); const seal = cyl(0.16, 0.18, 0.4, K.goldMat(), 0, 0, 0, 8); Q.armR.el.add(seal); seal.position.set(0, -0.45, 0.1); const im = impact(0xffe070, 3); im.position.set(0, 1.3, -2.6); g.add(im);
    const att = [amir(0x3a7ad0), amir(0x2a9a5a)]; att.forEach((a, i) => { a.root.position.set(i ? 3.6 : -3.6, 0, -4); a.root.rotation.y = i ? -1.2 : 1.2; g.add(a.root); });
    shots.push({ s0: 1, g, env: HALL, update(u, t) { A.idle(Q, t); const k = (t * 0.7) % 1; Q.armR.sh.rotation.x = -0.6 - Math.sin(Math.min(k, 0.5) * Math.PI) * 0.7; Q.armR.el.rotation.x = -0.6; Q.mood('smile'); im.userData.show(clamp((k - 0.45) / 0.25) * 0.99); att.forEach((a, i) => A.bow(a, t, 0.5)); },
      cam: (u) => ({ pos: [lerp(-3, 3, u), 3.2, 8], look: [0, 1.8, -3.5], fov: 50 }) }); }
  // 3 amirs bow
  { const g = new THREE.Group(); g.add(durbar()); const Q = queen(); Q.root.position.set(0, 0.5, -10); K.seat(Q); Q.hips.position.y = 0.55; g.add(Q.root); const am = []; for (let i = 0; i < 6; i++) { const a = amir([0x3a7ad0, 0x2a9a5a, 0xd08a2a, 0x8a3ab0, 0x2aa0a0, 0xc03a3a][i]); a.root.position.set((i % 3 - 1) * 2.6, 0, -2 + Math.floor(i / 3) * 2.8); a.root.rotation.y = Math.PI; g.add(a.root); am.push(a); }
    shots.push({ s0: 2, g, env: HALL, update(u, t) { K.seat(Q); Q.hips.position.y = 0.55; Q.root.position.y = 0.5; A.idle(Q, t); K.seat(Q); Q.hips.position.y = 0.55; Q.mood('smile'); Q.armR.sh.rotation.x = -0.5; am.forEach((a, i) => { A.bow(a, t, ease(seg(u, 0.05 * i, 0.05 * i + 0.25))); }); },
      cam: (u) => ({ pos: [lerp(-4, 4, u), 3.6, 5], look: [0, 2, -8], fov: 55 }) }); }
  // 4 hunt
  { const g = new THREE.Group(); g.add(K.ground(0x8aa858, 400, 0.4, 0.04, 3, 20)); for (let i = 0; i < 14; i++) { const tr = K.tree(5 + (i % 3), 0x2f7a35); tr.position.set((i % 2 ? 1 : -1) * (15 + (i % 5) * 3), 0, -18 + i * 5 - 10); g.add(tr); }
    const el = K.elephant(); g.add(el.root); const how = box(1.8, 0.9, 1.8, K.goldMat(), 0, 1.45, 0); el.body.add(how); const Q = queen(); Q.root.scale.setScalar(0.8); Q.root.position.set(0, 1.55, 0); K.seat(Q); Q.hips.position.y = 0.55; el.body.add(Q.root);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 5, 12, Math.PI), M(0x6a3e1e)); Q.armL.el.add(bow); bow.position.set(0, -0.4, 0.2); bow.rotation.y = Math.PI / 2;
    const tg = tiger(); g.add(tg.root); const dt = K.dustTrail(16, (te) => ({ x: 0, y: 0, z: 10 + te * 4 }), { size: 3, op: 0.5, dt: 0.07 }); g.add(dt); const im = impact(0xffe070, 3); g.add(im);
    shots.push({ s0: 3, g, env: BRIGHT, update(u, t) { K.elephantWalk(el, t * 3); el.root.position.set(-3, 0, 10 - t * 1.2); el.root.rotation.y = Math.PI; tg.root.position.set(9, 0, 10 - t * 1.2 - 8); tg.root.rotation.y = Math.PI; tg.run(t * 12); A.idle(Q, t); K.seat(Q); Q.hips.position.y = 0.55; Q.armL.sh.rotation.x = -1.4; Q.armR.sh.rotation.x = -1.3; Q.armR.el.rotation.x = -1.4; Q.head.rotation.y = 0.0; const hit = clamp((t - 3.2) / 0.3); im.position.set(tg.root.position.x, 1.4, tg.root.position.z); im.userData.show(hit > 0 && t > 3.2 ? clamp((t - 3.2) / 0.8) * 0.99 : 0); },
      cam: (u, t) => ({ pos: [lerp(-9, -3, u), 3.8, 10 - t * 1.2 + 14], look: [2.5, 2.0, 2 - t * 1.2], fov: 56 }) }); }
  // 5 Jahangir smiles
  { const g = new THREE.Group(); g.add(durbar()); const Q = queen(), Kg = king(); Q.root.position.set(-1.3, 0, -3); Kg.root.position.set(1.3, 0, -3); g.add(Q.root, Kg.root); const am = [amir(0x3a7ad0), amir(0x2a9a5a), amir(0xc03a3a)].map((a, i) => { a.root.position.set(-3.5 + i * 3.5, 0, 0); a.root.rotation.y = Math.PI; g.add(a.root); return a; }); const sp = sparkles(40, 8, 2, 0xffe070, 0.35); sp.position.set(0, 2, -2); g.add(sp);
    shots.push({ s0: 4, g, env: HALL, update(u, t) { A.idle(Q, t); Q.mood('smile'); Q.armL.sh.rotation.x = -0.5; A.laugh(Kg, t * 0.35); Kg.mood('smile'); am.forEach((a, i) => { A.shock(a, t, i, 0.6); a.torso.rotation.x = 0.35; a.head.rotation.x = 0.5; }); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-2, 2, u), 3, 7.5], look: [0, 2, -3], fov: 50 }) }); }
  // 6 coins fill screen
  { const g = new THREE.Group(); const cs = []; for (let i = 0; i < 40; i++) { const c = coinMesh(0.9, bigCoin('নূর জাহান')); g.add(c); cs.push(c); } const sp = sparkles(80, 12, 2, 0xffe070, 0.5); sp.position.set(0, 3, 0); g.add(sp);
    shots.push({ s0: 5, g, env: GOLD, update(u, t) { cs.forEach((c, i) => { const k = ((t * 0.5 + i * 0.37) % 1); c.position.set(Math.sin(i * 2.3) * 3.5, 9 - k * 12, -3 + (i % 5)); c.rotation.set(t * 2 + i, t * 3, 0); }); sp.userData.update(t); }, cam: (u) => ({ pos: [0, 3, 10], look: [0, 3, 0], fov: 50 }) }); }
  // 7 CTA
  { const g = new THREE.Group(); g.add(durbar()); const Q = queen(); Q.root.position.set(0, 0, -3); g.add(Q.root); const sp = sparkles(60, 10, 3, 0xffe070, 0.4); sp.position.set(0, 2, -2); g.add(sp);
    shots.push({ s0: 6, g, env: HALL, update(u, t) { A.wave(Q, t); sp.userData.update(t); }, cam: (u) => ({ pos: [0, 2.4, lerp(8, 6, u)], look: [0, 1.9, -3], fov: 48 }) }); }
  return shots;
}
