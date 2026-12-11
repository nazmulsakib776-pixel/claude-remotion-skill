import * as THREE from 'three';
import { warmStage, parisAvenue, std, phys, box, cyl, sph, text3d, faller, smoke, dust, coinMat, paperTex, cashBundle, coin, building } from './world.js';
import { makePerson, standPose, moveAlong, STAND } from './people.js';
import { sparks, glowSprite } from './props.js';
import { pw } from './people.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, orbit, hands, bounce, PI } from './kit.js';

export const LUSTIG = { suit: 0x4b4d58, skin: 0xe2b496, hair: 0x20150e, shirt: 0xf3f0e8, tie: 0x8c1a26, hat: 'fedora', hatColor: 0x1b1b1d, scale: 1.03 };
export const lustig = () => makePerson(LUSTIG);
const TZ = -175;

function soldBanner() {
  const g = new THREE.Group(); const red = phys(0xc4161c, { roughness: 0.35, clearcoat: 0.6 }); const gold = std(0xe8b844, { metalness: 1, roughness: 0.3 });
  g.add(box(22, 6.4, 0.7, red));
  for (const [w, h, x, y] of [[22.6, 0.5, 0, 3.3], [22.6, 0.5, 0, -3.3], [0.5, 6.4, 11.1, 0], [0.5, 6.4, -11.1, 0]]) g.add(box(w, h, 0.9, gold, [x, y, 0.1]));
  const t = text3d('SOLD', 4.4, 0.9, std(0xfff4dc, { roughness: 0.4 })); t.position.z = 0.7; g.add(t);
  const cab = [cyl(0.12, 0.12, 1, std(0x222222), [0, 0, 0]), cyl(0.12, 0.12, 1, std(0x222222), [0, 0, 0])]; cab.forEach(c => g.add(c));
  g.userData.cab = cab; return g;
}

// ===== 1a: hook, camera flies at the tower, SOLD slams onto it =====
export function s1a({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 6 });
  const av = parisAvenue(scene, {});
  const sold = soldBanner(); sold.position.set(0, 13, TZ + 13.8); scene.add(sold);
  const notes = faller(60, { area: [14, 8, 14], center: [0, 0, 0], fall: 0.4, spin: 4, seed: 4, sway: 1.5 }); scene.add(notes);
  const sp = sparks(160, { speed: 14, spread: 1.4, gravity: -14, life: 1.4, size: 0.9, seed: 3, dir: V(0, 1, 0.4), color: [1, 0.7, 0.2] }); sp.position.set(0, 10, TZ + 14); scene.add(sp);
  const dst = smoke(14, { color: 0xe8d4b0, origin: [0, 10, TZ + 14], rise: 6, drift: [0, 0, 1.5], size: 6, life: 2.6, spread: 9, seed: 5, opacity: 0.55 }); scene.add(dst);
  const c = cam(54);
  return {
    scene, camera: c,
    update(t) {
      const T0 = 1.3;
      const y = 13 + 60 * (1 - easeIn(range(t, 0.2, T0))) + bounce(t, T0, 0.7, 5, 12);
      sold.position.y = y; sold.rotation.z = (t < T0 ? Math.sin(t * 9) * 0.05 * (1 - range(t, 0.2, T0)) : 0) + Math.sin((t - T0) * 6) * 0.03 * Math.exp(-(t - T0) * 2) * (t > T0);
      sold.userData.cab.forEach((cb, i) => { const x = i ? 10.2 : -10.2; const bot = 3.2, top = t < T0 ? 3.2 + 40 : 19.4 - y; cb.scale.y = Math.max(0.01, top - bot); cb.position.set(x, bot + cb.scale.y / 2, 0.0); });
      sp.update(t - T0); dst.update(t - T0 > 0 ? t - T0 : 0);
      const k = easeOut(range(t, 0, 2.8));
      const sh = shake(t, t > T0 ? 3.5 * Math.exp(-(t - T0) * 3.5) : 0.3, 2);
      const p = [lerp(0, 1.5, k) + sh[0] * 6, lerp(1.5, 11, k) + sh[1] * 6, lerp(14, -96, k)];
      place(c, p, [0, lerp(9, 16, k), TZ]);
      notes.position.set(p[0], p[1] - 1, p[2] - 4); notes.update(t);
      return { bloom: 0.5, exposure: 1.0 };
    },
  };
}

// ===== 1b: Lustig, envelope of cash, hat tip =====
export function s1b({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 3 });
  const av = parisAvenue(scene, { cars: false });
  const sold = soldBanner(); sold.position.set(0, 13.3, TZ + 13.8); scene.add(sold); sold.userData.cab.forEach((cb, i) => { cb.scale.y = 3.2; cb.position.set(i ? 10.2 : -10.2, 3.2 + 1.6, 0); });
  const P = lustig(); P.root.position.set(0, 0, -92); scene.add(P.root);
  scene.userData.follow(V(0, 0, -92));
  const env = new THREE.Group(); env.add(box(0.24, 0.012, 0.15, std(0xe9ddb8), [0, 0, 0]));
  for (let i = 0; i < 3; i++) { const b = cashBundle(); b.position.set(-0.02 + i * 0.03, 0.03, -0.01 + i * 0.01); b.rotation.set(0, 0.2 * i, 0.3); env.add(b); }
  scene.add(env);
  const coins = faller(40, { area: [3, 4, 3], center: [0, 3, -92], fall: 0.6, spin: 3, seed: 6, kind: 'coin', size: 1.2, sway: 0.4 }); scene.add(coins);
  const dst = dust(80, { area: [8, 5, 8], center: [0, 2.5, -92], size: 0.12, seed: 2 }); scene.add(dst);
  const c = cam(42);
  return {
    scene, camera: c,
    update(t) {
      const az = lerp(-24, 16, easeInOut(range(t, 0, 2.82)));
      P.root.rotation.y = az * 0.012;
      const tip = easeInOut(range(t, 1.5, 1.95)) * (1 - easeInOut(range(t, 2.3, 2.7)));
      const off = easeInOut(range(t, 1.9, 2.5));
      P.setPose(standPose(t, { chest: [0, -0.05, 0], neck: [0.02, az * 0.006, 0], head: [-0.05, 0, 0.05] }));
      P.setMouth(0.12 + 0.08 * Math.sin(t * 3));
      hands(P, tip > 0.01 ? pw(P, 0.09, 1.72, 0.09).lerp(pw(P, 0.24, 0.98, 0.05), 1 - tip) : null, pw(P, -0.18, 1.12, 0.1).lerp(pw(P, -0.12, 1.25, 0.62), off));
      P.root.updateMatrixWorld(true);
      const rw = P.j.rWr.getWorldPosition(V(0, 0, 0));
      env.position.copy(rw).add(V(0, -0.02, 0.02)); env.rotation.set(0.2, P.root.rotation.y, -0.3);
      const s = shake(t, 0.3, 7);
      orbit(c, [0, 0, -92], lerp(3.4, 2.6, easeInOut(range(t, 0, 2.82))), az, lerp(0.7, 1.15, range(t, 0, 2.82)) + s[1], [0, lerp(1.7, 1.75, range(t, 0, 2.8)), -92]);
      coins.update(t); dst.update(t);
      return { dof: { focus: c.position.distanceTo(V(0, 1.5, -92)), aperture: 0.0035, maxblur: 0.012 }, bloom: 0.6 };
    },
  };
}

// ===== 2a: 1925, newsstand, street life, 3D year numerals =====
export function s2a({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 6 });
  const av = parisAvenue(scene, { cars: false });
  const X0 = 0, Z0 = -70;
  const kiosk = new THREE.Group(); const green = std(0x2f5a45, { roughness: 0.5 });
  kiosk.add(box(2.4, 2.4, 1.5, green, [0, 1.2, 0], [0, 0, 0], true)); kiosk.add(box(2.8, 0.2, 1.9, std(0x222a2e), [0, 2.55, 0], [0, 0, 0], true));
  kiosk.add(box(2.2, 0.9, 0.1, std(0xefe2b8), [0, 2.9, 0.7]));
  for (let i = 0; i < 4; i++) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshStandardMaterial({ map: paperTex(i + 1, true), side: THREE.DoubleSide, roughness: 0.9 })); pm.position.set(-0.8 + i * 0.55, 1.5, 0.78); pm.rotation.x = -0.12; kiosk.add(pm); }
  kiosk.add(box(2.4, 0.08, 0.5, std(0x4a3a28), [0, 1.0, 0.95]));
  for (let i = 0; i < 3; i++) kiosk.add(box(0.5, 0.12 + i * 0.03, 0.7, std(0xe8dec4), [-0.7 + i * 0.7, 1.08, 0.95]));
  kiosk.position.set(X0 - 1.4, 0, Z0); kiosk.rotation.y = 0.35; scene.add(kiosk);
  const V1 = makePerson({ suit: 0x4a3a2c, hat: 'bowler', hatColor: 0x3b2f26, skin: 0xd7a07f, hair: 0x6a5a48, tie: 0x3a4a2a, scale: 1.0, stout: 1.08 });
  V1.root.position.set(X0 + 0.4, 0, Z0 + 2.3); V1.root.rotation.y = -0.35; scene.add(V1.root);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.6), new THREE.MeshStandardMaterial({ map: paperTex(9, true), side: THREE.DoubleSide, roughness: 0.9 })); scene.add(paper);
  const W = [];
  const mk = (spec, from, to, t0, t1, o = {}) => { const p = makePerson(spec); scene.add(p.root); W.push({ p, from, to, t0, t1, o }); };
  mk({ suit: 0x2a3550, hat: 'fedora', hatColor: 0x2a2a2c, skin: 0xe0b090, hair: 0x2a1a10 }, [-8, Z0 + 5], [6, Z0 + 5], -2, 9, {});
  mk({ suit: 0x8a3b4a, dress: true, hat: 'cloche', hatColor: 0x3a2a3a, skin: 0xe6b9a0, hair: 0x2a1a10, beard: false, shoes: 0x2a1a14 }, [7, Z0 + 3.4], [-6, Z0 + 3.4], -2, 9, {});
  mk({ suit: 0x544a3a, hat: 'bowler', hatColor: 0x2c2620, skin: 0xcf9a78, hair: 0x4a3a2a }, [-6, Z0 + 7.5], [8, Z0 + 7.5], -1, 8, {});
  const yr = text3d('1925', 1.05, 0.4, new THREE.MeshStandardMaterial({ color: 0xf2c24a, metalness: 1, roughness: 0.22, emissive: 0x5a3606, emissiveIntensity: 0.5 })); scene.add(yr);
  const dst = dust(70, { area: [10, 5, 10], center: [0, 2.5, Z0 + 2], size: 0.1, seed: 5 }); scene.add(dst);
  scene.userData.follow(V(0, 0, Z0 + 2));
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      for (const w of W) moveAlong(w.p, t, w.from, w.to, w.t0, w.t1, w.o);
      const talk = 0.35 + 0.35 * Math.abs(Math.sin(t * 7));
      V1.setPose(standPose(t, { rSh: [-2.6, 0, -0.2], rEl: [-0.35, 0, 0], neck: [-0.05, 0, 0], head: [-0.1, 0.3, 0], chest: [-0.05, 0, 0] })); V1.setMouth(talk);
      V1.root.updateMatrixWorld(true); const hw = V1.j.rWr.getWorldPosition(V(0, 0, 0));
      paper.position.copy(hw).add(V(0.0, 0.3, 0.12)); paper.rotation.set(-0.15, V1.root.rotation.y + 0.2, 0.05);
      const k = easeOut(range(t, 0.15, 0.9));
      yr.position.set(0.3, 3.6 + Math.sin(t * 1.4) * 0.06, Z0 + 2.5); yr.scale.setScalar(0.01 + 0.99 * k); yr.rotation.y = 0.25 - t * 0.12;
      dst.update(t);
      const p = [lerp(-5.5, 2.2, easeInOut(range(t, 0, 2.58))), 1.45, Z0 + 11.5];
      place(c, [p[0], p[1] + shake(t, 0.5)[1], p[2]], [lerp(-1.4, 0.4, range(t, 0, 2.6)), 2.2, Z0 + 1.5]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.5, Z0 + 2.2)), aperture: 0.0022, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}

// ===== 2b: skyward cost, camera rises up the tower beside a growing column of gold =====
export function s2b({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 3 });
  const av = parisAvenue(scene, { cars: false, lamps: false });
  const tex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#f0c040'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#8a5a10'; x.fillRect(0, 0, 64, 5); x.fillStyle = '#ffe58a'; x.fillRect(0, 6, 64, 8); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const colM = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.9, roughness: 0.3, emissive: 0x6a4208, emissiveIntensity: 0.5 });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1, 28), colM); scene.add(col);
  const sp = sparks(120, { speed: 8, spread: 2, gravity: -3, life: 3, size: 0.7, seed: 8, dir: V(0, 1, 0), color: [1, 0.75, 0.3] }); scene.add(sp);
  const notes = faller(80, { area: [60, 110, 30], center: [-10, 55, TZ + 4], fall: -9, spin: 3, seed: 3, sway: 2, size: 4 }); scene.add(notes);
  const c = cam(56);
  return {
    scene, camera: c,
    update(t) {
      const h = Math.max(0.01, easeOut(range(t, 0.1, 2.7)) * 98);
      col.scale.y = h; col.position.set(-9, h / 2, TZ + 27); colM.map.repeat.set(1, h / 1.4);
      sp.position.set(-9, h, TZ + 27); sp.update(t);
      notes.update(t);
      const k = easeInOut(range(t, 0, 2.88));
      const s = shake(t, 0.5, 4);
      place(c, [lerp(9, -1, k) + s[0] * 4, lerp(2, 72, k), lerp(TZ + 62, TZ + 44, k)], [lerp(-5, -4, k), lerp(14, 96, k), TZ + 10]);
      return { bloom: 0.55 };
    },
  };
}

// ===== 3a: crowd reads the bad news =====
export function s3a({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 3 });
  const av = parisAvenue(scene, { cars: false });
  const Z = -100;
  const specs = [
    { suit: 0x3a3a44, hat: 'bowler', hatColor: 0x201c18, skin: 0xe0b090, hair: 0x30251a, x: -1.6, z: 0.2, ry: 0.35 },
    { suit: 0x5a4636, hat: 'fedora', hatColor: 0x3a2e24, skin: 0xcc9372, hair: 0x7a6a50, x: 0.1, z: -0.5, ry: 0.0 },
    { suit: 0x2a3a3a, hat: 'cloche', dress: true, hatColor: 0x5a2a3a, skin: 0xe8c0a8, hair: 0x2a1a10, beard: false, x: 1.7, z: 0.1, ry: -0.3 },
    { suit: 0x6a6a60, hat: 'bowler', hatColor: 0x222222, skin: 0xd8a688, hair: 0x887766, x: -0.8, z: -1.9, ry: 0.15, stout: 1.1 },
    { suit: 0x3a3030, hat: 'fedora', hatColor: 0x151515, skin: 0xb98562, hair: 0x1a1210, x: 0.9, z: -2.0, ry: -0.2 },
  ];
  const ppl = specs.map(s => { const p = makePerson(s); p.root.position.set(s.x, 0, Z + s.z); p.root.rotation.y = s.ry; scene.add(p.root); return p; });
  const papers = specs.map((s, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), new THREE.MeshStandardMaterial({ map: paperTex(20 + i, true), side: THREE.DoubleSide, roughness: 0.9 })); scene.add(m); return m; });
  scene.userData.follow(V(0, 0, Z));
  const dst = dust(60, { area: [8, 4, 8], center: [0, 2, Z], size: 0.1, seed: 8 }); scene.add(dst);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      ppl.forEach((p, i) => {
        const s = specs[i]; const ph = i * 1.7;
        const worry = easeInOut(range(t, 0.2 + i * 0.12, 0.9 + i * 0.12));
        const shake1 = Math.sin(t * 5 + ph) * 0.05 * worry;
        const lookUp = easeInOut(range(t, 1.3, 1.9));
        if (i === 2 || i === 4) {
          p.setPose(standPose(t, { neck: [0.18 * (1 - lookUp) - 0.15 * lookUp, shake1 * 2, 0], head: [0.1, 0, 0], chest: [0.05, 0, 0] }));
          hands(p, pw(p, 0.05, 1.5, 0.2), null);
        } else {
          p.setPose(standPose(t, { neck: [0.22 * (1 - lookUp) - 0.1 * lookUp, shake1 * 3, 0], head: [0.15, 0, 0], chest: [0.06, 0, 0] }));
          const rise = lerp(0, 0.08, Math.sin(t * 3 + ph) * 0.5 + 0.5);
          hands(p, pw(p, 0.26, 1.28 + rise, 0.34), pw(p, -0.26, 1.28 + rise, 0.34));
        }
        p.setMouth(worry * 0.25 + 0.1 * Math.sin(t * 4 + ph));
        p.root.updateMatrixWorld(true);
        const pm = papers[i]; pm.visible = !(i === 2 || i === 4);
        if (pm.visible) { pm.position.copy(pw(p, 0, 1.28 + 0.04, 0.4)); pm.rotation.set(-0.25, p.root.rotation.y, 0); }
      });
      dst.update(t);
      const k = easeInOut(range(t, 0, 2.29));
      orbit(c, [0, 0, Z - 0.4], lerp(7.0, 4.6, k), lerp(-28, 14, k), lerp(1.0, 1.55, k), [0, lerp(1.3, 1.5, k), Z - 0.4]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.4, Z - 0.4)), aperture: 0.003, maxblur: 0.012 }, bloom: 0.45 };
    },
  };
}

// ===== 3b: Lustig sees gold =====
export function s3b({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 3 });
  const av = parisAvenue(scene, { cars: false });
  const P = lustig(); const Z = -92; P.root.position.set(0.4, 0, Z); scene.add(P.root);
  scene.userData.follow(V(0, 0, Z));
  const coins = faller(90, { area: [4.5, 5, 4.5], center: [0.4, 3.2, Z], fall: 1.4, spin: 5, seed: 12, kind: 'coin', size: 1.6, sway: 0.5 }); scene.add(coins);
  const sp = sparks(120, { speed: 2.6, spread: 2.0, gravity: -1.5, life: 2.4, size: 0.12, seed: 4, dir: V(0, 1, 0.3), color: [1, 0.78, 0.3] }); sp.position.set(0.4, 1.6, Z + 0.5); scene.add(sp);
  const glow = glowSprite(0xffc860, 3.2); glow.position.set(0.4, 1.8, Z - 3); scene.add(glow);
  const dst = dust(60, { area: [6, 4, 6], center: [0.4, 2, Z], size: 0.1, seed: 3 }); scene.add(dst);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const rub = Math.sin(t * 9) * 0.015;
      const k = range(t, 0, 3.33);
      P.root.rotation.y = lerp(0.2, -0.15, k);
      P.setPose(standPose(t, { chest: [-0.05, 0, 0], neck: [-0.06, 0, 0], head: [-0.08, 0, 0.03] }));
      P.setMouth(0.28 + 0.1 * Math.sin(t * 2));
      hands(P, pw(P, 0.04 + rub, 1.18, 0.34), pw(P, -0.04 - rub, 1.16, 0.33));
      sp.update(t - 2.3);
      glow.material.opacity = 0.25 + 0.2 * Math.sin(t * 3);
      coins.update(t); dst.update(t);
      const e = easeInOut(k);
      orbit(c, [0.4, 0, Z], lerp(3.6, 2.1, e), lerp(30, -22, e), lerp(1.2, 1.5, e), [0.4, lerp(1.4, 1.58, e), Z]);
      return { dof: { focus: c.position.distanceTo(V(0.4, 1.55, Z)), aperture: 0.0045, maxblur: 0.014 }, bloom: 0.75 };
    },
  };
}
