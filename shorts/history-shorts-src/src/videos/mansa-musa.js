import * as K from '../kit.js';
const { THREE, lerp, ease, easeOut, seg, clamp } = K;
const V = K.V;
const WARM = { top: 0x3a6fb0, bot: 0xf2c88a, fogColor: 0xe8b878, fogNear: 30, fogFar: 220, sun: 0xffd9a0, sunI: 2.4, sunPos: [-30, 30, 40], hemiGround: 0xb88a50 };

function mansa(scale = 1) { return K.person({ robe: 0xd89a1a, robe2: 0xf2e9d0, belt: 0x8a1c1c, hat: 'crown', jewel: 0xe03040, longRobe: true, skin: 0x6e4126, beard: 0x1d1410, scale }); }
function caravan(g, n, cam) { const items = []; for (let i = 0; i < n; i++) { const c = K.camel({ color: i % 3 ? 0xc79a58 : 0xb4854a }); g.add(c.root); const r = K.person({ robe: [0x2e6fb5, 0xb04a3a, 0x3a8a5a, 0xe8e0c8][i % 4], hat: 'turban', hatColor: 0xf2ede0, longRobe: true, scale: 0.9 }); K.seat(r); c.body.add(r.root); r.root.position.set(0, 0.55, -0.1); r.root.scale.multiplyScalar(0.8); r.skirt && (r.skirt.visible = true); items.push({ c, r }); } return items; }

export function build({ data }) {
  const shots = [];
  // ---------- A: gold flung from the king ----------
  { const g = new THREE.Group(); g.add(K.ground(0xe0b872, 500, 1.2, 0.03, 3, 40));
    const dais = K.cyl(3.2, 3.6, 0.6, K.M(0x8a1c1c), 0, 0.3, 0, 10); g.add(dais); g.add(K.cyl(3.0, 3.0, 0.06, K.goldMat(), 0, 0.62, 0, 10));
    const p = mansa(1.15); p.root.position.set(0, 0.62, 0); g.add(p.root); g.add(K.blob(1.2, 0.35));
    const pile = new THREE.Group(); for (let i = 0; i < 26; i++) { const b = K.goldBar(1.2); b.position.set(Math.sin(i * 2.4) * 1.7, 0.75 + (i % 3) * 0.2, Math.cos(i * 2.4) * 1.7 - 0.3); b.rotation.y = i; pile.add(b); } g.add(pile);
    const coinMat = K.goldMat();
    const coins = K.burst(130, K.coinGeo(), coinMat, { seed: 3, t0: 0.5, span: 4.2, sx: 12, vy: 9, vz: 9, origin: V(0, 3, 0.8), floor: 0.05, life: 99, scale: 1.3 });
    const bars = K.burst(28, new THREE.BoxGeometry(0.5, 0.22, 0.26), coinMat, { seed: 8, t0: 0.6, span: 4, sx: 14, vy: 8, vz: 8, origin: V(0, 3, 0.8), floor: 0.12, scale: 1.4 });
    g.add(coins, bars); const cs = K.camel(); cs.root.position.set(-9, 0, -6); cs.root.rotation.y = 1; g.add(cs.root); const cs2 = K.camel(); cs2.root.position.set(10, 0, -9); cs2.root.rotation.y = -1.2; g.add(cs2.root);
    for (let i = 0; i < 5; i++) { const pm = K.palm(7 + i % 2); pm.position.set(-18 + i * 9, 0, -22 - (i % 2) * 6); g.add(pm); }
    g.add(K.sparkleField(60, 14, 4));
    shots.push({ s0: 0, g, env: WARM, update(u, t) { K.walk(p, 0, 0); const a = Math.sin(t * 4.2); p.armL.sh.rotation.z = lerp(0.3, 2.3, (a + 1) / 2); p.armR.sh.rotation.z = lerp(-0.3, -2.3, (Math.sin(t * 4.2 + 1.6) + 1) / 2); p.armL.sh.rotation.x = -0.4; p.armR.sh.rotation.x = -0.4; p.torso.rotation.y = Math.sin(t * 2.1) * 0.25; p.head.rotation.y = Math.sin(t * 1.5) * 0.2; p.root.position.y = 0.62; K.upd([coins, bars], t); cs.body.position.y = 1.55; K.camelWalk(cs, t * 0.6); },
      cam: (u) => { const o = K.orbit([0, 0, 0.5], lerp(11, 7.5, u), lerp(1.8, 3.2, u), lerp(-0.6, 0.5, u), 0, 1, 2.4); return { ...o, fov: 46 }; } }); }
  // ---------- B: caravan crosses desert toward Cairo ----------
  { const g = new THREE.Group(); g.add(K.ground(0xdfb46e, 900, 3, 0.012, 5, 30));
    const city = new THREE.Group(); city.position.set(0, 0, -170);
    for (let i = 0; i < 3; i++) { const py = K.pyramid(34 - i * 8); py.position.set(-52 + i * 38, 0, -40 - i * 4); city.add(py); }
    const r = K.rng(12); for (let i = 0; i < 30; i++) { const h = K.house(5 + r() * 4, 4 + r() * 5, 5 + r() * 3, [0xe5d3a8, 0xd8c08a, 0xefe2bc][i % 3]); h.position.set(-60 + (i % 10) * 12 + r() * 4, 0, -4 + Math.floor(i / 10) * 9); city.add(h); }
    for (let i = 0; i < 4; i++) { const m = K.minaret(13 + i * 2); m.position.set(-40 + i * 28, 0, 4); city.add(m); const dm = K.dome(4, K.M(0x3a8a8a), 0xe8dcc0); dm.position.set(-26 + i * 28, 4, 6); city.add(dm); }
    g.add(city);
    const cars = caravan(g, 8); const lead = mansa(1); const horseL = K.horse({ color: 0xf0ece0, mane: 0xd8d0c0 }); g.add(horseL.root); K.mountRider(horseL, lead);
    const zl = (t) => 14 - t * 3.4;
    const dust = K.dustTrail(24, (te) => ({ x: 0, y: 0, z: zl(te) + 20 }), { size: 3.4, op: 0.45 }); g.add(dust);
    const lab = K.label('1324', { scale: 8, color: '#ffd24a' }); g.add(lab);
    shots.push({ s0: 1, g, env: { ...WARM, fogFar: 420 }, update(u, t) {
      const z0 = zl(t); K.gallop(horseL, t * 5, 0.5); horseL.root.position.set(0, 0, z0); horseL.root.rotation.y = Math.PI;
      cars.forEach((o, i) => { o.c.root.position.set(Math.sin(i * 2.3) * 1.6 - 0.3, 0, z0 + 7 + i * 6.2); o.c.root.rotation.y = Math.PI; K.camelWalk(o.c, t * 4 + i * 1.3); });
      dust.userData.update(t); lab.material.opacity = 1 - seg(u, 0.14, 0.26); lab.position.set(2, 7, z0 - 4); },
      cam: (u, t) => { const z0 = zl(t); return u < 0.55 ? { pos: [lerp(7, 3.5, u / 0.55), lerp(1.8, 3.2, u / 0.55), z0 - 13], look: [0, 1.8, z0 + 4], fov: 44 } : { pos: [lerp(3.5, 0, (u - 0.55) / 0.45), lerp(3.2, 9, (u - 0.55) / 0.45), z0 + lerp(-13, 22, ease((u - 0.55) / 0.45))], look: [0, lerp(1.8, 8, (u - 0.55) / 0.45), z0 - 60], fov: 46 }; } }); }
  // ---------- C: Cairo street, he scatters gifts ----------
  { const g = new THREE.Group(); g.add(K.ground(0xc9a66a, 300, 0, 0.1, 1));
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const h = K.house(6, 7 + (i % 3) * 1.5, 8, [0xe5d3a8, 0xd8c08a, 0xefe2bc][(i + (s > 0)) % 3]); h.position.set(s * 8.5, 0, -i * 9); h.rotation.y = s * -Math.PI / 2; g.add(h); }
    for (let i = 0; i < 6; i++) { const a = K.arch(5, 5.5, 0.8, 0xdccba0); a.position.set(0, 0, -i * 13 - 4); g.add(a); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const st = K.box(2.6, 1.1, 1.6, K.M(0x8a5a30), s * 4.6, 0.55, -i * 11 - 6); g.add(st); g.add(K.cyl(0.05, 0.05, 2.3, K.M(0x5a3d22), s * 4.6 + 1.2, 2.2, -i * 11 - 6.6, 4)); const aw = K.box(3.0, 0.1, 2.0, K.M([0xc03a2a, 0x2a6ab0, 0xd8a020][i % 3]), s * 4.6, 2.3, -i * 11 - 6.2); aw.rotation.x = 0.15; g.add(aw); }
    const people = K.crowd(14, { seed: 4 }); people.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.root.position.set(s * (2 + (i % 3) * 0.8), 0, -6 - Math.floor(i / 2) * 6.5); p.root.rotation.y = s > 0 ? -1.2 : 1.2; g.add(p.root); });
    const king = mansa(1); g.add(king.root);
    const coins = K.burst(110, K.coinGeo(), K.goldMat(), { seed: 11, t0: 0.2, span: 3.6, sx: 10, vy: 6, vz: 6, origin: V(0, 2.6, -1), floor: 0.05, scale: 1.2, life: 99 }); g.add(coins);
    shots.push({ s0: 2, g, env: { ...WARM, fogNear: 20, fogFar: 120 }, update(u, t) {
      const z = -t * 2.6; king.root.position.set(0, 0, z); K.walk(king, t * 4.2, 0.9); K.armsUp(king, 0.8 + Math.sin(t * 6) * 0.2); king.armL.sh.rotation.x = -0.5; coins.position.set(0, 0, z + 1); K.upd([coins], t);
      people.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.root.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.18; K.resetPose(p); p.hips.position.y = 0.95; K.armsUp(p, 0.6 + 0.4 * Math.sin(t * 7 + i)); p.root.rotation.y = s > 0 ? -1.2 : 1.2; }); },
      cam: (u, t) => ({ pos: [lerp(-2.6, 2.4, u), 2.2, -t * 2.6 + 6.5], look: [0, 1.7, -t * 2.6 - 3], fov: 52 }) }); }
  // ---------- D1/D2: gold price collapses ----------
  { const g = new THREE.Group(); g.add(K.ground(0x2a2018, 300, 0, 0.1, 1));
    const floor = K.box(40, 0.4, 14, K.M(0x3a2c1c, { rough: 0.5 }), 0, -0.2, 0); g.add(floor);
    const N = 5, bars = []; for (let i = 0; i < N; i++) { const b = K.box(2.2, 1, 2.2, K.goldMat(), -6 + i * 3, 0.5, 0); g.add(b); bars.push(b); }
    const arrow = K.arrowDown(0xe03030, 1.5); g.add(arrow);
    const q = K.label('?', { scale: 10, color: '#ffffff' }); q.position.set(0, 9, 2); q.material.opacity = 0; g.add(q);
    const m1 = K.person({ robe: 0x3a6ab0, hat: 'turban', hatColor: 0xe8e0c8, longRobe: true, beard: 0x333333 }); m1.root.position.set(-9, 0, 5); m1.root.rotation.y = 0.5; g.add(m1.root);
    const m2 = K.person({ robe: 0xb04a3a, hat: 'turban', hatColor: 0xe8e0c8, longRobe: true }); m2.root.position.set(9, 0, 5); m2.root.rotation.y = -0.5; g.add(m2.root);
    const sp = K.sparkleField(80, 30, 6);  g.add(sp);
    shots.push({ s0: 3, g, env: { top: 0x1a1428, bot: 0x3a2a40, fogColor: 0x2a1c30, fogNear: 40, fogFar: 160, sun: 0xffe0a0, sunI: 2.2, sunPos: [10, 30, 30], hemiSky: 0xaa88cc, hemiGround: 0x4a3020, hemiI: 1.1 },
      update(u, t) {
        const T = t; bars.forEach((b, i) => { const hi = 10 - Math.abs(i - 2) * 0.8 + 1, lo = 1.4 + (i % 3) * 0.25; const k = ease(seg(T, 2.2 + i * 0.7, 4.0 + i * 0.7)); const h = lerp(hi, lo, k); b.scale.y = h; b.position.y = h / 2; });
        arrow.position.set(lerp(-6, 6, clamp(T / 8)), 12 - 3 * Math.sin(T * 3), 1.5); arrow.rotation.y = T * 1.5;
        q.material.opacity = ease(seg(T, 6.2, 7)); q.position.y = 9 + Math.sin(T * 2) * 0.4;
        K.walk(m1, 0, 0); m1.armR.sh.rotation.x = -1.2; m1.armL.sh.rotation.z = 1.2; K.walk(m2, 0, 0); m2.armL.sh.rotation.x = -1.2 - Math.sin(T * 3) * 0.2; m2.head.rotation.x = 0.2;
        sp.userData.update(T); },
      cam: (u, t) => ({ pos: [lerp(-8, 8, u), lerp(6, 8, u), 30 - u * 4], look: [lerp(-2, 2, u), 4.5, 0], fov: 52 }) }); }
  shots.push({ ...shots[shots.length - 1], s0: 3, off: 6.0, g: (() => { const g2 = new THREE.Group(); return g2; })(), env: {}, cam: () => ({}) }); // replaced below
  shots.pop();
  // ---------- E: poor return, moneylender ----------
  { const g = new THREE.Group(); g.add(K.ground(0xc8955a, 500, 1.5, 0.03, 7, 30));
    const king = mansa(1); g.add(king.root); const lender = K.person({ robe: 0x2a2a3a, robe2: 0x2a2a3a, hat: 'turban', hatColor: 0x6a2a2a, longRobe: true, beard: 0x555555, belt: 0x8a1c1c }); lender.root.position.set(3.2, 0, -2); lender.root.rotation.y = -1.9; g.add(lender.root);
    const sacks = []; for (let i = 0; i < 4; i++) { const s = K.sack(0xc9a56a, 0.5); s.position.set(-2.2 + i * 0.9, 0, 2.6 + (i % 2) * 0.8); s.scale.y = 0.4; g.add(s); sacks.push(s); }
    const cs = []; for (let i = 0; i < 3; i++) { const c = K.camel(); c.root.position.set(-4 - i * 3, 0, -12 - i * 4); c.root.rotation.y = 0.9; g.add(c.root); cs.push(c); }
    const bag = K.sack(0xd8b070, 0.3); g.add(bag); const rich = K.sack(0xd8b070, 0.45); rich.position.set(3.2, 0.9, -1.2);
    const coins = K.burst(40, K.coinGeo(), K.goldMat(), { seed: 5, t0: 2.5, span: 1.2, sx: 3, vy: 3, vz: 2, origin: V(1.2, 1.6, -1), floor: 0.05, scale: 1.2 }); g.add(coins);
    for (let i = 0; i < 4; i++) { const pm = K.palm(7); pm.position.set(-20 + i * 14, 0, -25); g.add(pm); }
    shots.push({ s0: 4, g, env: { top: 0x42506a, bot: 0xe89a60, fogColor: 0xd88a58, fogNear: 25, fogFar: 200, sun: 0xff9a50, sunI: 2.0, sunPos: [-40, 12, 30], hemiGround: 0x906038 },
      update(u, t) { const k = ease(seg(u, 0.1, 0.55)); const x = lerp(-3.5, 0.4, k); king.root.position.set(x, 0, 0.5); king.root.rotation.y = lerp(1.2, 1.4, k); K.walk(king, k < 1 ? t * 4 : 0, k < 1 ? 0.7 : 0); king.head.rotation.x = 0.25; K.reach(king, ease(seg(u, 0.55, 0.7)), 'R', 1.4);
        K.walk(lender, 0, 0); K.reach(lender, ease(seg(u, 0.5, 0.65)), 'L', 1.3); lender.head.rotation.y = 0.3; bag.position.set(lerp(2.0, 1.0, ease(seg(u, 0.55, 0.75))), 1.1, -0.7); bag.scale.setScalar(1 - ease(seg(u, 0.7, 0.8)) * 0.0);
        cs.forEach((c, i) => K.camelWalk(c, t * 2 + i)); K.upd([coins], t); },
      cam: (u) => ({ pos: [lerp(-1, 2, u), lerp(1.8, 2.4, u), lerp(8, 6, u)], look: [lerp(0, 1.6, u), 1.7, -0.6], fov: 48 }) }); }
  // ---------- F: globe, fame spreads ----------
  { const g = new THREE.Group(); const mali = [-3, 17], cairo = [31, 30];
    const wc = K.worldCanvas('#1a4a7a', '#4a8a4a', {});
    const globe = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 40), new THREE.MeshStandardMaterial({ map: wc.tex, roughness: 0.9 })); g.add(globe);
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(6.35, 40, 24), new THREE.MeshBasicMaterial({ color: 0x6ab0ff, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(atmo);
    const pin = new THREE.Group(); pin.position.copy(K.lonlat(mali[0], mali[1], 6)); pin.lookAt(0, 0, 0); pin.rotateX(Math.PI); globe.add(pin); pin.add(K.cone(0.18, 0.9, K.goldMat(), 0, 0.5, 0, 6)); pin.children[0].rotation.x = Math.PI; pin.children[0].position.y = 0.45; pin.add(K.sph(0.28, K.goldMat(), 0, 0.95, 0, 8, 6));
    const rings = []; for (let i = 0; i < 4; i++) { const r = K.ring(1, 0.08, 0xffd24a, 1); r.position.copy(K.lonlat(mali[0], mali[1], 6.05)); r.lookAt(r.position.clone().multiplyScalar(2)); globe.add(r); rings.push(r); }
    const arcs = []; for (const dst of [[31, 30], [2, 48], [-74, 40], [77, 28], [116, 39]]) { const pts = []; const a = K.lonlat(mali[0], mali[1], 1), b = K.lonlat(dst[0], dst[1], 1); for (let i = 0; i <= 40; i++) { const f = i / 40; const p = a.clone().lerp(b, f).normalize().multiplyScalar(6.1 + Math.sin(f * Math.PI) * 1.4); pts.push(p); } const geo = new THREE.BufferGeometry().setFromPoints(pts); const ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffd24a })); geo.setDrawRange(0, 0); globe.add(ln); const dot = K.sph(0.16, K.goldMat(), 0, 0, 0, 6, 5); globe.add(dot); arcs.push({ ln, geo, dot, pts }); }
    g.add(K.stars(500, 500, 3));
    shots.push({ s0: 5, g, env: { top: 0x04060e, bot: 0x0a1226, fog: 0, sun: 0xffffff, sunI: 2.3, sunPos: [30, 20, 40], hemiSky: 0x7090c0, hemiGround: 0x202838, hemiI: 0.9 },
      update(u, t) { globe.rotation.y = -K.lonlat(mali[0], mali[1], 1).x * 0 + lerp(0.5, -0.05, easeOut(u)); globe.rotation.x = 0.15;
        rings.forEach((r, i) => { const k = ((t * 0.5 + i / 4) % 1); r.scale.setScalar(0.3 + k * 4); r.material.opacity = 1 - k; });
        arcs.forEach((a, i) => { const k = ease(seg(u, 0.15 + i * 0.12, 0.45 + i * 0.12)); const n = Math.floor(k * 40); a.geo.setDrawRange(0, n + 1); a.dot.position.copy(a.pts[Math.min(40, n)]); a.dot.visible = k > 0; }); },
      cam: (u) => ({ pos: [lerp(-3, 1, u), lerp(2, 4, u), lerp(34, 28, u)], look: [0, 0.2, 0], fov: 40 }) }); }
  // ---------- G: old map, Mali appears on European map ----------
  { const g = new THREE.Group(); g.add(K.box(60, 1, 60, K.M(0x4a2c18, { rough: 0.6 }), 0, -0.6, 0));
    const wc = K.worldCanvas('#e8d3a0', '#c9a868', { edge: 'rgba(90,50,20,.6)', after: (c, X, Y) => { c.strokeStyle = 'rgba(120,80,40,.25)'; c.lineWidth = 2; for (let lo = -180; lo <= 180; lo += 30) { c.beginPath(); c.moveTo(X(lo), 0); c.lineTo(X(lo), 1024); c.stroke(); } for (let la = -60; la <= 80; la += 30) { c.beginPath(); c.moveTo(0, Y(la)); c.lineTo(2048, Y(la)); c.stroke(); } } });
    const map = new THREE.Mesh(new THREE.PlaneGeometry(48, 24, 1, 1), new THREE.MeshStandardMaterial({ map: wc.tex, roughness: 0.9 })); map.rotation.x = -Math.PI / 2; g.add(map);
    const mx = (lon) => (lon / 360) * 48, mz = (lat) => -(lat / 180) * 24;
    const maliPos = V(mx(-3), 0, mz(16)); const rg = K.ring(1, 0.12, 0xd8a020, 1); rg.rotation.x = -Math.PI / 2; rg.position.copy(maliPos).setY(0.05); g.add(rg);
    const rg2 = K.ring(1, 0.12, 0xd8a020, 1); rg2.rotation.x = -Math.PI / 2; rg2.position.copy(maliPos).setY(0.05); g.add(rg2);
    const crown = new THREE.Group(); crown.add(K.cyl(0.9, 0.7, 0.7, K.goldMat(), 0, 0.35, 0, 10)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; crown.add(K.cone(0.18, 0.6, K.goldMat(), Math.sin(a) * 0.8, 0.95, Math.cos(a) * 0.8, 4)); } crown.add(K.sph(0.2, K.M(0xe03040, { emissive: 0xe03040, ei: 0.8 }), 0, 0.4, 0.85, 6, 5)); crown.position.copy(maliPos); g.add(crown);
    const lab = K.label('MALI', { scale: 7, color: '#ffd24a' }); lab.position.copy(maliPos).add(V(0, 3.4, 1)); g.add(lab);
    const lab2 = K.label('EUROPE', { scale: 7, color: '#ffffff' }); lab2.position.copy(V(mx(14), 1.2, mz(52))); g.add(lab2);
    const sp = K.sparkleField(70, 10, 9); sp.position.copy(maliPos); g.add(sp);
    const quillG = new THREE.Group(); const q = K.cyl(0.08, 0.02, 4, K.M(0xf2ead6), 0, 2, 0, 5); q.rotation.z = 0.6; quillG.add(q); g.add(quillG);
    shots.push({ s0: 6, g, env: { top: 0x20140c, bot: 0x5a3a20, fogColor: 0x3a2412, fogNear: 50, fogFar: 200, sun: 0xffe0b0, sunI: 2.4, sunPos: [10, 40, 20], hemiSky: 0xffe8c0, hemiGround: 0x6a4a28, hemiI: 1.0 },
      update(u, t) { const k = ease(seg(u, 0.25, 0.55)); crown.scale.setScalar(Math.max(0.001, k)); crown.position.y = 0.2 + easeOut(seg(u, 0.25, 0.7)) * 1.8 + Math.sin(t * 2) * 0.1; crown.rotation.y = t * 1.2;
        [rg, rg2].forEach((r, i) => { const kk = ((t * 0.4 + i * 0.5) % 1); r.scale.setScalar(0.4 + kk * 3.5); r.material.opacity = (1 - kk) * ease(seg(u, 0.2, 0.4)); }); lab.material.opacity = ease(seg(u, 0.45, 0.6)); lab2.material.opacity = 1; sp.userData.update(t);
        const qk = seg(u, 0.1, 0.4); quillG.position.set(lerp(maliPos.x - 3, maliPos.x + 0.6, qk) + Math.sin(qk * 20) * 0.1, 0.2, maliPos.z + Math.cos(qk * 14) * 0.5); quillG.visible = qk < 1; },
      cam: (u) => { const a = lerp(-0.7, 0.3, u); return { pos: [maliPos.x + Math.sin(a) * 14, lerp(14, 9, u), maliPos.z + Math.cos(a) * 14 + 4], look: [maliPos.x + 2, 0.6, maliPos.z - 3], fov: 46 }; } }); }
  // ---------- H: seated on gold, coins raining ----------
  { const g = new THREE.Group(); g.add(K.ground(0xe0b872, 400, 1, 0.03, 4, 30));
    const mound = new THREE.Group(); for (let i = 0; i < 70; i++) { const b = K.goldBar(1.3); const a = i * 2.4, rr = 0.5 + (i % 7) * 0.45; b.position.set(Math.sin(a) * rr, 0.2 + (7 - (i % 7)) * 0.3, Math.cos(a) * rr); b.rotation.set(i * 0.3, i, i * 0.5); mound.add(b); } g.add(mound);
    const king = mansa(1.2); king.root.position.set(0, 2.3, 0); g.add(king.root);
    const rain = K.burst(160, K.coinGeo(), K.goldMat(), { seed: 21, t0: 0, span: 3.6, sx: 14, vy: -1, vz: 6, origin: V(0, 14, -2), floor: 0.05, scale: 1.2, g: 6 }); g.add(rain);
    g.add(K.sparkleField(80, 16, 7)); const pm = K.palm(8); pm.position.set(-9, 0, -8); g.add(pm); const pm2 = K.palm(7); pm2.position.set(10, 0, -12); g.add(pm2);
    shots.push({ s0: 7, g, env: WARM, update(u, t) { K.walk(king, 0, 0); K.seat(king); king.hips.position.y = 0.55; king.armL.sh.rotation.z = lerp(0.4, 1.7, ease(seg(u, 0, 0.5))); king.armR.sh.rotation.z = -lerp(0.4, 1.7, ease(seg(u, 0, 0.5))); king.armL.sh.rotation.x = -0.6; king.armR.sh.rotation.x = -0.6; king.head.rotation.x = -0.1; king.head.rotation.y = Math.sin(t * 2) * 0.15; K.upd([rain], t); },
      cam: (u) => ({ pos: [lerp(3, 0, u), lerp(2.8, 3.6, u), lerp(9.5, 6.2, u)], look: [0, 3.4, 0], fov: 44 }) }); }
  // ---------- I: CTA ----------
  { const g = new THREE.Group(); g.add(K.ground(0xe0b872, 400, 1.2, 0.03, 9, 30));
    const king = mansa(1.2); g.add(king.root); king.root.rotation.y = 0.3;
    for (let i = 0; i < 8; i++) { const pm = K.palm(7 + i % 3); pm.position.set(-30 + i * 9, 0, -30 - (i % 2) * 8); g.add(pm); }
    const cs = K.camel(); cs.root.position.set(8, 0, -6); cs.root.rotation.y = -1; g.add(cs.root);
    const sp = K.sparkleField(90, 16, 3); g.add(sp); const dm = K.dome(6, K.M(0xd8a020, { metal: 0.5, emissive: 0x5a3a00 }), 0xe8dcc0); dm.position.set(-14, 0, -22); g.add(dm);
    shots.push({ s0: 8, g, env: WARM, update(u, t) { K.walk(king, 0, 0); K.armsUp(king, 0.75, 'R'); king.armR.sh.rotation.z = -2.2 + Math.sin(t * 6) * 0.35; king.armR.el.rotation.z = Math.sin(t * 6) * 0.3; king.head.rotation.y = Math.sin(t) * 0.2; K.camelWalk(cs, 0); sp.userData.update(t); },
      cam: (u) => ({ pos: [lerp(2, -3, u), lerp(1.6, 3.4, u), lerp(7.5, 11, u)], look: [0, 2, 0], fov: 44 }) }); }
  return shots;
}
