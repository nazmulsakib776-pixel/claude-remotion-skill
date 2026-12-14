import { K, THREE, sparkles, actor, A, at, labelBN, bookshelf, desk, inkwell, scrollPaper, walkers, dust, fire, floor, BRIGHT, lantern, waterPlane } from '../kit2.js';
const { M, box, cyl, sph, lerp, ease, seg, clamp } = K;
export const style = 'cartoon';
const WARM = { top: 0x3a2418, bot: 0x6a4630, fog: 0, hemiSky: 0xfff0d8, hemiGround: 0x9a7048, hemiI: 1.35, sun: 0xffe2b0, sunI: 1.5, sunPos: [10, 22, 16] };
const lubna = () => actor({ female: true, hat: 'hijab', hijab: 0x8a3aa8, robe: 0x2a9a8a, sash: 0xffd24a, trim: 0xffd24a, skin: 0xd9a577, necklace: true, scale: 1 });
const scholar = (c, h) => actor({ robe: c, skin: 0xc99467, hat: 'turban', hatColor: h, beard: 0x2a1a10, longRobe: true });
function hall(len = 40) {
  const g = new THREE.Group(); g.add(floor(14, len, 0x9a2a2a, 0, 0, -len / 2 + 12), floor(8, len, 0xd8a838, 0.02, 0, -len / 2 + 12));
  for (let i = 0; i < len / 6; i++) for (const s of [-1, 1]) { const b = bookshelf(5.6, 6.5, 5, i * 3 + (s > 0 ? 1 : 2)); b.position.set(s * 6.2, 0, 10 - i * 6); b.rotation.y = -s * Math.PI / 2; g.add(b); }
  g.add(box(16, 12, 0.4, M(0xc8a878), 0, 6, 10 - len + 12)); g.add(box(0.4, 12, len, M(0xc8a878), -8, 6, -len / 2 + 12), box(0.4, 12, len, M(0xc8a878), 8, 6, -len / 2 + 12)); g.add(box(16, 0.3, len, M(0x7a4a2a), 0, 9.5, -len / 2 + 12));
  const ls = []; for (let i = 0; i < 6; i++) { const l = lantern(0xffc040); l.position.set(0, 8, 8 - i * 6); g.add(l); const gl = K.glow(0xffd070, 5, 0.5); gl.position.copy(l.position); g.add(gl); ls.push(l); }
  g.userData.update = (t) => ls.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.4 + i) * 0.06; });
  return g;
}
export function build({ data }) {
  const shots = [], S = data.sentences;
  // 1 library walk (hook + dashaam)
  { const g = new THREE.Group(); g.add(hall()); const L = lubna(); g.add(L.root); const bk = K.book(0x2a5ab0); bk.scale.setScalar(1.1); L.armR.el.add(bk); bk.position.set(0, -0.32, 0.1);
    const rd = [scholar(0x3a7ad0, 0xf2ede0), scholar(0xd04a3a, 0xf2ede0)]; rd.forEach((r, i) => { r.root.position.set(-3.4, 0, 2 - i * 9); r.root.rotation.y = Math.PI / 2; g.add(r.root); });
    const d1 = dust(50, 12, 7, 3); g.add(d1);
    shots.push({ s0: 0, g, env: WARM, update(u, t) { const z = lerp(-12, 2, u); L.root.position.set(0.2, 0, z); L.root.rotation.y = 0; K.walk(L, t * 6.5, 0.9); L.blink(t); L.mood('smile'); L.armR.sh.rotation.x = -0.9; L.armR.el.rotation.x = -1.2; rd.forEach((r, i) => { A.hold(r, t, 'both', 0.9); r.head.rotation.x = 0.4; }); d1.rotation.y = t * 0.1; g.children.forEach(c => c.userData.update && c.userData.update(t)); },
      cam: (u) => { const z = lerp(-12, 2, u); return { pos: [1.8, 1.9, z + 6.5], look: [0, 1.6, z], fov: 50 }; } }); }
  // 2 writing desk
  { const g = new THREE.Group(); g.add(floor(16, 16, 0x9a2a2a, 0, 0, 0)); const w = box(16, 12, 0.4, M(0xc8a878), 0, 6, -6); g.add(w); const sh = bookshelf(7, 7, 5, 4); sh.position.set(-3.5, 0, -5.6); g.add(sh); const sh2 = bookshelf(7, 7, 5, 7); sh2.position.set(4, 0, -5.6); g.add(sh2);
    const dk = desk(4, 1.8, 0x6a3e1e); dk.position.set(0, 0, 0.6); g.add(dk); const L = lubna(); L.root.position.set(0, 0, -0.6); L.root.rotation.y = 0; g.add(L.root);
    const sc = scrollPaper(1.4, 0.9); sc.position.set(0, 1.1, 0.7); g.add(sc); const ink = inkwell(); ink.position.set(1.3, 1.07, 0.5); g.add(ink); const lines = []; for (let i = 0; i < 7; i++) { const b = box(1.0, 0.012, 0.03, M(0x1a1a2a), -0.5, 1.12, 0.46 + i * 0.1); b.userData.noOutline = true; g.add(b); lines.push(b); }
    const q = cyl(0.012, 0.018, 0.6, M(0xf2ede0), 0, -0.45, 0.05, 4); q.rotation.x = 0.9; L.armR.el.add(q); q.userData.noOutline = true;
    const cd = fire(0.5, 2); cd.position.set(-1.5, 1.35, 0.4); g.add(cd, cyl(0.07, 0.07, 0.35, M(0xf2ede0), -1.5, 1.2, 0.4, 6)); const stack = []; for (let i = 0; i < 5; i++) { const s = K.book([0xb02a2a, 0x2a5ab0, 0x2a8a4a, 0xd8a020, 0x7a2a8a][i]); s.position.set(-1.5, 1.1 + i * 0.1 - 0.02, 0.4 + 0.5); s.rotation.y = i * 0.2; g.add(s); }
    shots.push({ s0: 2, g, env: WARM, update(u, t) { A.write(L, t); L.root.position.y = 0; lines.forEach((b, i) => { const k = clamp((u * 7 - i) * 1.0); b.scale.x = Math.max(0.001, k); b.position.x = -0.5 + (k - 1) * 0.5 + 0.0; }); cd.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-2.4, 1.4, u), lerp(2.7, 2.4, u), lerp(7, 5, u)], look: [0, 1.5, 0], fov: 44 }) }); }
  // 3 math + poetry
  { const g = new THREE.Group(); g.add(floor(16, 14, 0x9a2a2a, 0, 0, 0)); g.add(box(16, 12, 0.4, M(0x234a3a), 0, 6, -4)); g.add(box(5.6, 4.8, 0.2, M(0x1c2e2a), 0.4, 3.4, -3.7));
    const L = lubna(); L.root.position.set(-1.7, 0, -2.4); L.root.rotation.y = 0.45; g.add(L.root);
    const mat = M(0xf6f0a0, { emissive: 0xf6f0a0, ei: 0.7 }); const tri = [box(2.2, 0.07, 0.05, mat, 1.0, 1.6, -3.55), box(2.4, 0.07, 0.05, mat, 0.5, 2.6, -3.55), box(2.4, 0.07, 0.05, mat, 1.7, 2.6, -3.55)]; tri[1].rotation.z = 1.15; tri[2].rotation.z = -1.15; tri[0].userData.noOutline = tri[1].userData.noOutline = tri[2].userData.noOutline = true; tri.forEach(b => g.add(b));
    const cir = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.04, 6, 40), mat); cir.position.set(1.2, 4.2, -3.55); cir.userData.noOutline = true; g.add(cir);
    const nums = ['৩', '৪', '৫', '২৫', '১৬', '৯'].map((s, i) => { const l = labelBN(s, { scale: 1.1, color: '#ffe36a' }); l.position.set(-1.8 + i * 0.95, 5.3 + (i % 2) * 0.5, -2.5); g.add(l); return l; });
    const stick = cyl(0.02, 0.02, 1.8, M(0xc9a56a), 0, -0.6, 0.1, 4); L.armR.el.add(stick); stick.rotation.x = 0.4;
    const poem = labelBN('✦ কবিতা ✦', { scale: 1.1, color: '#ffb0d0' }); poem.position.set(-1.6, 4.1, -1.2); g.add(poem);
    const d1 = dust(30, 9, 5, 2); g.add(d1);
    shots.push({ s0: 4, g, env: WARM, update(u, t) { A.point(L, t, 1, 'R'); L.root.rotation.y = 0.55; L.armR.sh.rotation.x = -1.4; L.armR.sh.rotation.z = -0.5 + Math.sin(t * 2) * 0.1; L.talk(t); tri.forEach((b, i) => { b.scale.x = Math.max(0.001, ease(seg(u, 0.1 + i * 0.12, 0.3 + i * 0.12))); }); cir.scale.setScalar(Math.max(0.001, ease(seg(u, 0.4, 0.6)))); nums.forEach((l, i) => { l.position.y = 5.3 + (i % 2) * 0.5 + Math.sin(t * 2 + i) * 0.12; l.material.opacity = ease(seg(u, 0.05 * i, 0.05 * i + 0.1)); }); poem.position.y = 4.1 + Math.sin(t * 2) * 0.1; poem.material.opacity = ease(seg(u, 0.55, 0.7)); },
      cam: (u) => ({ pos: [lerp(0.6, -0.2, u), 3.2, 8.4], look: [0, 3.0, -2], fov: 50 }) }); }
  // 4 market
  { const g = new THREE.Group(); g.add(K.ground(0xd8c08a, 300, 0, 0.03, 2, 0)); const st = (x, c) => { const s = new THREE.Group(); s.add(box(3.4, 0.2, 1.8, M(0x6a3e1e), 0, 1.0, 0)); for (const sx of [-1, 1]) s.add(box(0.1, 3, 0.1, M(0x4a2a14), sx * 1.6, 1.5, 0.8)); const aw = box(3.8, 0.12, 2.6, M(c), 0, 3.0, 0.2); aw.rotation.x = 0.18; s.add(aw); for (let i = 0; i < 6; i++) s.add(K.book([0xb02a2a, 0x2a5ab0, 0x2a8a4a, 0xd8a020][i % 4])).position.set(-1.2 + i * 0.5, 1.15, 0); s.position.set(x, 0, -4); return s; };
    g.add(st(-4.2, 0xd04a3a), st(0, 0x3a7ad0), st(4.2, 0xe0a030)); g.add(box(26, 10, 0.4, M(0xe8d4a8), 0, 5, -8));
    const L = lubna(); L.root.position.set(-1.0, 0, -1.0); L.root.rotation.y = -0.5; g.add(L.root); const mer = actor({ robe: 0x2a6a9a, skin: 0xa9744a, hat: 'turban', hatColor: 0xe8d080, beard: 0x2a1a10, longRobe: true, scale: 1.05 }); mer.root.position.set(0.9, 0, -3.1); g.add(mer.root);
    const wk = walkers(7, { x0: -9, x1: 9, z0: 0.5, z1: 3.5, seed: 12, speed: 1.4, mixed: true, fem: 0.4 }); g.add(wk); const cam = K.camel(); cam.root.position.set(-6, 0, 1.4); cam.root.rotation.y = Math.PI / 2; cam.root.scale.setScalar(0.7); g.add(cam.root);
    const coins = K.burst(14, K.coinGeo(), K.goldMat(), { t0: 0.5, span: 2.5, origin: K.V(0.2, 1.7, -2), vy: 4, sx: 3, vz: 1, seed: 4 }); g.add(coins);
    const tag = labelBN('কায়রো • দামেস্ক', { scale: 0.8, color: '#fff' }); tag.position.set(0, 6.5, -2); g.add(tag);
    shots.push({ s0: 5, g, env: BRIGHT, update(u, t) { A.hold(L, t, 'R', 1.0); L.armR.sh.rotation.x = -0.9 - Math.sin(t * 2) * 0.1; L.talk(t); (u > 0.45 ? A.shock(mer, t) : A.talk(mer, t)); if (u > 0.45) { mer.mood('o'); } wk.userData.update(t); const k = t; cam.root.position.x = -9 + k * 1.1; K.camelWalk(cam, t * 4); coins.userData.update(t); },
      cam: (u) => ({ pos: [lerp(-2, 3, u), 2.6, 8.2], look: [0, 1.7, -2], fov: 48 }) }); }
  // 5 caliph
  { const g = new THREE.Group(); g.add(floor(18, 20, 0xb83a3a, 0, 0, 0), box(18, 0.1, 6, M(0xd8a838), 0, 0.02, -4)); g.add(box(20, 12, 0.4, M(0xe8dcc0), 0, 6, -9));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = K.cyl(0.6, 0.7, 9, M(0xf2e8d0), s * 6, 4.5, 2 - i * 5, 10); g.add(c); }
    const th = K.throne(0x7a1a3a); th.scale.setScalar(1.3); th.position.set(0, 0, -6); g.add(th); const C = actor({ robe: 0x1f6a4a, robe2: 0xf2e9d0, belt: 0xd8a020, hat: 'turban', hatColor: 0xf2ede0, jewel: 0xe03040, beard: 0x2a1a10, longRobe: true, skin: 0xc09060, scale: 1.1 }); C.root.position.set(0, 0.3, -6.0); K.seat(C); g.add(C.root);
    const L = lubna(); L.root.position.set(-0.2, 0, 0.5); L.root.rotation.y = Math.PI; g.add(L.root); const bk = K.book(0xb02a2a); bk.scale.setScalar(1.6); bk.position.set(-0.1, 1.05, 0.5); g.add(bk);
    const gd = [-3, 3].map(x => { const a = actor({ robe: 0x7a1a3a, hat: 'helmet', hatColor: 0xc0c0c8, longRobe: false, pants: 0x333333 }); a.root.position.set(x, 0, -3.5); g.add(a.root); return a; });
    const sp = sparkles(40, 6, 5, 0xffd870, 0.4); sp.position.set(0, 1.5, -2); g.add(sp);
    shots.push({ s0: 6, g, env: WARM, update(u, t) { A.bow(L, t, 0.5 + 0.35 * Math.sin(t * 2)); L.armL.sh.rotation.x = -0.9; L.armR.sh.rotation.x = -0.9; L.armL.el.rotation.x = -0.5; L.armR.el.rotation.x = -0.5; L.hips.position.y = 0.95; A.cheer(C, t * 0.5); C.root.position.y = 0.3; K.seat(C); C.hips.position.y = 0.55; C.armL.sh.rotation.z = 1.2; C.armR.sh.rotation.z = -1.2; C.mood('smile'); gd.forEach((a, i) => A.idle(a, t, i)); sp.userData.update(t); bk.position.y = 1.05 + Math.sin(t * 3) * 0.03; },
      cam: (u) => ({ pos: [lerp(-3.5, 3.5, u), 3.4, 7.5], look: [0, 1.7, -3.5], fov: 52 }) }); }
  // 6 flyover + number
  function flyover(variant) { const g = new THREE.Group(); const len = 70; g.add(hall(len)); const bks = []; for (let i = 0; i < 30; i++) { const b = K.book([0xb02a2a, 0x2a5ab0, 0x2a8a4a, 0xd8a020][i % 4]); b.scale.setScalar(1.4); g.add(b); bks.push(b); } const lb = labelBN('৪,০০,০০০ বই', { scale: 2.4, color: '#ffe36a' }); lb.position.set(0, 5.5, -10); g.add(lb); const L = lubna(); L.root.position.set(0, 0, -4); L.root.rotation.y = 0; g.add(L.root);
    return { g, L, lb, bks }; }
  { const { g, L, lb, bks } = flyover(); shots.push({ s0: 7, g, env: WARM, update(u, t) { A.idle(L, t); L.mood('smile'); L.armR.sh.rotation.z = -2.4 + Math.sin(t * 7) * 0.2; bks.forEach((b, i) => { b.position.set(Math.sin(t * 0.8 + i) * 5, 3 + ((t * 1.2 + i * 0.7) % 7), 8 - i * 2.4); b.rotation.set(t + i, t * 0.7, 0); }); lb.position.y = 5.2 + Math.sin(t * 2) * 0.1; g.children[0].userData.update && g.children[0].userData.update(t); },
      cam: (u) => ({ pos: [lerp(0, 0, u), lerp(9, 3.5, u), lerp(12, 4, u)], look: [0, lerp(2, 2.2, u), -12], fov: 58 }) }); }
  { const { g, L, lb, bks } = flyover(); shots.push({ s0: 8, g, env: WARM, update(u, t) { A.idle(L, t); L.mood('smile'); L.armR.sh.rotation.z = -2.4 + Math.sin(t * 7) * 0.2; bks.forEach((b, i) => { b.position.set(Math.sin(t * 0.8 + i) * 5, 3 + ((t * 1.2 + i * 0.7) % 7), 8 - i * 2.4); b.rotation.set(t + i, t * 0.7, 0); }); lb.visible = false; },
      cam: (u) => ({ pos: [lerp(-1, 1, u), 2.4, 6.5], look: [0, 1.5, -4], fov: 46 }) }); }
  return shots;
}
