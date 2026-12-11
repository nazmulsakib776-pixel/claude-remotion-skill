import * as THREE from 'three';
import { warmStage, parisAvenue, std, phys, box, cyl, sph, text3d, faller, smoke, dust, cashBundle, coin, coinMat, paperTex, sealTex, building, cobbleTex, lamp, tree } from './world.js';
import { locomotive, carriage, rails, flag, liberty, ocean, liner, skyline, paperSheet, chandelier } from './world2.js';
import { makePerson, standPose, moveAlong, pw, STAND } from './people.js';
import { sparks, glowSprite } from './props.js';
import { rng } from './textures.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, orbit, hands, bounce, PI } from './kit.js';
import { LUSTIG } from './shots_a.js';
import { DEALERS, POISSON } from './shots_b.js';

const COP = { suit: 0x1c2740, hat: 'kepi', hatColor: 0x1c2740, skin: 0xdba68a, hair: 0x2a1a10, tie: 0x1c2740, shoes: 0x0c0c0e, cop: true };
const COPS = [COP, { ...COP, skin: 0xc58c68, hair: 0x181210 }, { ...COP, skin: 0xe3b695, hair: 0x6a4a2a }];
const bag = () => { const g = new THREE.Group(); g.add(box(0.46, 0.3, 0.16, std(0x4a2a18, { roughness: 0.5 }), [0, 0, 0], [0, 0, 0], true)); g.add(box(0.3, 0.05, 0.05, std(0x2a1a0e), [0, 0.18, 0])); g.add(box(0.05, 0.04, 0.17, std(0xd9ab47, { metalness: 1, roughness: 0.3 }), [0.0, 0.05, 0])); return g; };

// ===== 8a: Lustig runs off with the money =====
export function s8a({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 6 });
  parisAvenue(scene, { cars: false });
  const P = makePerson(LUSTIG); scene.add(P.root);
  const bg = bag(); P.j.rWr.add(bg); bg.position.set(0, -0.2, 0.02);
  const notes = faller(46, { area: [3.4, 3, 6], center: [0, 1.6, 0], fall: 0.6, spin: 6, seed: 9, sway: 0.6, size: 1.5 }); scene.add(notes);
  const coins = faller(26, { area: [3, 3, 6], center: [0, 1.6, 0], fall: 0.9, spin: 7, seed: 12, kind: 'coin', size: 1.6, sway: 0.4 }); scene.add(coins);
  const dst = smoke(10, { color: 0xdcc6a0, origin: [0, 0.1, 0], rise: 0.8, drift: [0, 0, -0.6], size: 1.2, life: 1.2, spread: 0.5, seed: 4, opacity: 0.4 }); scene.add(dst);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      moveAlong(P, t, [0.4, -72], [0.4, -62.4], -0.01, 2.06, { run: true, lean: 0.05, extra: { neck: [-0.2, 0, 0], rSh: [-0.5, 0, -0.1], rEl: [-0.5, 0, 0] } });
      P.setMouth(0.4);
      P.root.updateMatrixWorld(true); const z = P.root.position.z;
      scene.userData.follow(V(0, 0, z));
      notes.position.set(0.4, 0, z - 1.5); notes.update(t); coins.position.set(0.4, 0, z - 1.5); coins.update(t * 1.0 + 3);
      dst.position.set(0.4, 0, z - 0.6); dst.update(t);
      const k = range(t, 0, 2.06); const s = shake(t, 1.0, 5);
      place(c, [lerp(-0.9, 1.5, easeInOut(k)) + s[0] * 2, lerp(0.8, 1.35, k) + s[1] * 2, z + 4.3], [0.4, 1.3, z], 0.05 * Math.sin(t * 3));
      return { dof: { focus: c.position.distanceTo(V(0.4, 1.3, z)), aperture: 0.0035, maxblur: 0.012 }, bloom: 0.6 };
    },
  };
}

// ---- train station (train runs along x, platform on +z side) ----
function station(scene, { trainX = 0 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshStandardMaterial({ map: cobbleTex([300, 210]), roughness: 1, color: 0xc8b8a0 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; gr.position.y = -0.01; g.add(gr);
  const rl = rails(120); rl.position.set(0, 0, 0); g.add(rl);
  g.add(box(120, 1.0, 5.5, std(0xb9ab92, { roughness: 0.9 }), [0, 0.5, 4.6], [0, 0, 0], true)); g.add(box(120, 0.12, 0.5, std(0xe8e0c8), [0, 1.02, 1.95]));
  for (let x = -50; x < 50; x += 14) { const l = lamp(4.6); l.position.set(x, 1.0, 6.6); g.add(l); }
  const tw = parisAvenue(scene, { z0: 200, z1: 190, trees: false, lamps: false, cars: false, tower: true, towerZ: -175, seed: 3 });
  return g;
}

// ===== 8b: the train pulls out =====
export function s8b({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 12 });
  const g = station(scene);
  const train = new THREE.Group(); scene.add(train);
  const loco = locomotive(); loco.position.x = 14; train.add(loco);
  const car1 = carriage(0x3d6a4a); car1.position.x = 4.6 - 0.0; train.add(car1);
  const car2 = carriage(0x6a3d3d); car2.position.x = -3.4; train.add(car2);
  const car3 = carriage(0x3d4a6a); car3.position.x = -11.4; train.add(car3);
  [car1, car2, car3].forEach(cr => { cr.add(box(7.4, 0.12, 0.3, std(0x333333), [0, 1.0, 1.4])); });
  const P = makePerson(LUSTIG); scene.add(P.root);
  const bg = bag(); P.j.rWr.add(bg); bg.position.set(0, -0.2, 0.02);
  const sm = smoke(18, { color: 0xf4eee4, origin: [17.1, 3.8, 0], rise: 3.0, drift: [-1.5, 0, 0.2], size: 2.2, life: 4, spread: 0.8, seed: 3, opacity: 0.8 }); train.add(sm);
  const dst = dust(60, { area: [14, 4, 8], center: [0, 2, 6], size: 0.1, seed: 5 }); scene.add(dst);
  const c = cam(34);
  scene.userData.follow(V(0, 0, 3));
  return {
    scene, camera: c,
    update(t) {
      const x = -4 + 1.2 * t + 1.6 * t * t;
      train.position.set(x, 0, 0);
      const r = 0.85; loco.userData.wheels.forEach(w => { w.rotation.z = -x / (w.children[0].geometry.parameters.radiusTop) ; });
      sm.update(t);
      P.root.position.set(x - 3.4 + 2.6, 1.0, 1.75); P.root.rotation.y = 0.3;
      const wave = Math.sin(t * 9) * 0.35;
      P.setPose(standPose(t, { rSh: [-0.2, 0, -2.4 + wave * 0.5], rEl: [-0.6, 0, 0], lSh: [0.1, 0, 0.9], lEl: [-0.4, 0, 0], neck: [0, -0.2, 0], head: [0, -0.1, 0] }));
      P.setMouth(0.3);
      scene.userData.follow(V(x - 3, 0, 3));
      dst.update(t);
      const px = P.root.position.x;
      place(c, [lerp(-3.5, 1.5, easeInOut(range(t, 0, 1.1))), 1.5, 8.4], [lerp(px - 1.0, px + 3.0, range(t, 0, 1.1)), 2.4, 1.0]);
      return { dof: { focus: c.position.distanceTo(V(px, 2.3, 1.8)), aperture: 0.0028, maxblur: 0.011 }, bloom: 0.55 };
    },
  };
}

// ===== 8c: Austria, the flag =====
export function s8c({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 6 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), std(0x6a8a4a, { roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  const rr = rng(7);
  for (let i = 0; i < 9; i++) {
    const h = 60 + rr() * 80, r = 50 + rr() * 40; const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), std(0x5a6a82, { roughness: 1 })); m.position.set(-180 + i * 48 + rr() * 20, h / 2 - 2, -230 - rr() * 40); scene.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.36, h * 0.36, 7), std(0xf5f5f8, { roughness: 0.9 })); cap.position.set(m.position.x, h * 0.82 - 2, m.position.z); scene.add(cap);
  }
  scene.fog.near = 30; scene.fog.far = 420;
  const mast = cyl(0.07, 0.1, 7, std(0xcfcfd4, { metalness: 0.8, roughness: 0.3 }), [0, 3.5, -2]); scene.add(mast); scene.add(sph(0.14, std(0xd9ab47, { metalness: 1, roughness: 0.3 }), [0, 7.05, -2]));
  const fl = flag(3.4, 2.2); fl.position.set(1.77, 5.8, -2); scene.add(fl);
  for (let i = 0; i < 9; i++) { const tr = tree(i + 4, 1.0); tr.position.set(-26 + i * 7 + rr() * 3, 0, -22 - rr() * 18); scene.add(tr); }
  const train = new THREE.Group(); scene.add(train); const lo = locomotive(); lo.position.x = 14; train.add(lo); const ca = carriage(); ca.position.x = 4.6; train.add(ca); const cb = carriage(0x6a3d3d); cb.position.x = -3.4; train.add(cb);
  const rl = rails(300); rl.position.set(0, 0, -30); scene.add(rl); train.position.z = -30; train.scale.setScalar(1);
  const sm = smoke(12, { color: 0xf4eee4, origin: [17.1, 3.8, 0], rise: 3, drift: [-1.5, 0, 0], size: 2.2, life: 4, spread: 0.8, seed: 3, opacity: 0.75 }); train.add(sm);
  const dst = dust(50, { area: [14, 6, 10], center: [0, 3, 0], size: 0.1, seed: 5 }); scene.add(dst);
  scene.userData.follow(V(0, 0, -2));
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      fl.wave(t, 0.3 + 0.05 * Math.sin(t)); train.position.x = -60 + t * 20; sm.update(t); dst.update(t);
      const k = easeOut(range(t, 0, 1.03));
      place(c, [lerp(-2.6, 0.4, k), lerp(1.2, 3.0, k), lerp(7, 4.8, k)], [1.5, lerp(5.0, 6.0, k), -2]);
      return { dof: { focus: 8, aperture: 0.0018, maxblur: 0.008 }, bloom: 0.8 };
    },
  };
}

// ---- police station ----
function policeStation(scene, { z = -84 } = {}) {
  const g = new THREE.Group(); g.position.set(0, 0, z); scene.add(g);
  const b = building(17, 17, 14, 4); g.add(b);
  g.add(box(3.4, 4.2, 0.2, std(0x5a3a1e, { roughness: 0.55 }), [0, 2.1, 7.05], [0, 0, 0], true)); for (const dx of [-0.8, 0.8]) g.add(box(1.3, 3.4, 0.08, std(0x6b4624, { roughness: 0.5 }), [dx, 2.0, 7.17])); g.add(sph(0.08, std(0xd9ab47, { metalness: 1, roughness: 0.3 }), [-0.2, 2.0, 7.26], [1, 1, 1], 10)); g.add(sph(0.08, std(0xd9ab47, { metalness: 1, roughness: 0.3 }), [0.2, 2.0, 7.26], [1, 1, 1], 10)); g.add(box(3.8, 0.35, 0.5, std(0xcbbd9a), [0, 4.4, 7.1]));
  for (let i = 0; i < 4; i++) g.add(box(7 - i * 0.4, 0.25, 1.0, std(0xb0a28a, { roughness: 0.95 }), [0, 0.12 + i * 0.25 - 0.0, 7.5 + (3 - i) * 0.9], [0, 0, 0], true));
  const sign = box(5.8, 1.3, 0.3, std(0x16286a, { roughness: 0.5 }), [0, 5.6, 7.2]); g.add(sign);
  const tx = text3d('POLICE', 0.9, 0.18, std(0xf6f2e4, { roughness: 0.4 })); tx.position.set(0, 5.6, 7.42); g.add(tx);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), new THREE.MeshStandardMaterial({ color: 0x4a86ff, emissive: 0x2a66ff, emissiveIntensity: 3 })); lamp.position.set(-3.3, 4.6, 7.4); g.add(lamp);
  g.add(cyl(0.05, 0.05, 1.0, std(0x222222), [-3.3, 4.0, 7.3])); const lg = glowSprite(0x5a9aff, 3.2); lg.position.set(-3.3, 4.6, 7.6); g.add(lg);
  const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), lamp.material); l2.position.set(3.3, 4.6, 7.4); g.add(l2); const lg2 = glowSprite(0x5a9aff, 3.2); lg2.position.set(3.3, 4.6, 7.6); g.add(lg2);
  g.userData.front = z + 7.1;
  return g;
}

// ===== 9: Poisson, ashamed, walks away from the police station =====
export function s9({ makeStage }) {
  const scene = warmStage(makeStage, 'grey', { shadow: 6 });
  parisAvenue(scene, { cars: false, z1: -150 });
  const ps = policeStation(scene, { z: -84 });
  const P = makePerson(POISSON); scene.add(P.root);
  const dst = dust(90, { area: [14, 6, 14], center: [0, 3, -70], size: 0.1, seed: 8, color: 0xdde4ee, drift: -0.5 }); scene.add(dst);
  const zs = -72.5;
  const c = cam(36);
  scene.userData.follow(V(0, 0, -72));
  return {
    scene, camera: c,
    update(t) {
      let pz, yaw, pose, mouth = 0;
      if (t < 1.4) { P.root.position.set(0.4, 0, lerp(-66.2, zs, t / 1.4)); P.root.rotation.y = PI; moveAlong(P, t, [0.4, -66.2], [0.4, zs], -0.01, 1.4, { amp: 0.4, keepYaw: true, extra: { head: [0.1, 0, 0] } }); P.root.rotation.y = PI; }
      else if (t < 2.5) {
        const k = easeInOut(range(t, 1.4, 2.0));
        P.root.position.set(0.4, 0, zs); P.root.rotation.y = PI;
        P.setPose(standPose(t, { chest: [0.22 * k, 0, 0], neck: [0.45 * k, 0, 0], head: [0.12, 0.0, 0.0], lSh: [0.1, 0, 0.05], rSh: [0.1, 0, -0.05], pelvis: [0, 0, 0] }));
      } else {
        const k = easeInOut(range(t, 2.5, 3.0));
        const yawv = lerp(PI, 0, k);
        const walkK = range(t, 2.85, 3.82);
        P.root.rotation.y = yawv;
        if (walkK > 0) { moveAlong(P, t, [0.4, zs], [0.4, zs + 3.4], 2.85, 3.82, { amp: 0.34, keepYaw: true, extra: { chest: [0.2, 0, 0], neck: [0.4, 0, 0] } }); P.root.rotation.y = 0; }
        else { P.root.position.set(0.4, 0, zs); P.setPose(standPose(t, { chest: [0.22, 0, 0], neck: [0.45, 0, 0], head: [0.12, 0, 0] })); }
      }
      P.setMouth(0.0);
      dst.update(t);
      const pzNow = P.root.position.z;
      if (t < 1.4) {
        place(c, [lerp(2.4, 1.9, t / 1.4), 1.7, pzNow + 4.6], [0.3, 1.9, pzNow - 3.5]);
      } else if (t < 2.6) {
        const k = easeInOut(range(t, 1.4, 2.6));
        orbit(c, [0.4, 0, zs], lerp(4.6, 2.5, k), lerp(8, 150, k), lerp(1.7, 1.4, k), [0.4, lerp(1.8, 1.45, k), zs]);
      } else {
        const k = range(t, 2.6, 3.82);
        orbit(c, [0.4, 0, zs], lerp(2.5, 3.3, k), 150, lerp(1.4, 1.5, k), [0.4, 1.4, lerp(zs, pzNow, 0.8)]);
      }
      return { dof: { focus: c.position.distanceTo(P.root.position.clone().add(V(0, 1.45, 0))), aperture: 0.0033, maxblur: 0.012 }, bloom: 0.4, exposure: 0.95 };
    },
  };
}

// ===== 10a: train compartment, Lustig reads the quiet papers =====
export function s10a({ makeStage }) {
  const scene = warmStage(makeStage, 'sea', { shadow: 3 });
  scene.fog = null;
  scene.userData.key.position.set(-3, 4, 6); // sun through window lights the compartment
  const g = new THREE.Group(); scene.add(g);
  const wood = std(0x5a3a22, { roughness: 0.6 }), vel = std(0x1f4a3a, { roughness: 0.9 }), brass = std(0xc79a3a, { metalness: 1, roughness: 0.3 });
  g.add(box(4.2, 0.1, 2.6, std(0x3a2a1c, { roughness: 0.9 }), [0, 0, 0]));
  g.add(box(4.2, 0.1, 2.6, std(0xe8dcc0, { roughness: 0.9 }), [0, 2.55, 0]));
  g.add(box(0.1, 2.5, 2.6, wood, [-2.1, 1.25, 0], [0, 0, 0], true)); g.add(box(0.1, 2.5, 2.6, wood, [2.1, 1.25, 0], [0, 0, 0], true));
  g.add(box(4.2, 2.5, 0.1, wood, [0, 1.25, 1.3], [0, 0, 0], true));
  // window wall at z=-1.3
  const wy0 = 0.9, wy1 = 2.1;
  g.add(box(4.2, wy0, 0.1, wood, [0, wy0 / 2, -1.3], [0, 0, 0], true)); g.add(box(4.2, 2.5 - wy1, 0.1, wood, [0, (2.5 + wy1) / 2, -1.3], [0, 0, 0], true));
  g.add(box(1.0, wy1 - wy0, 0.1, wood, [-1.6, (wy0 + wy1) / 2, -1.3], [0, 0, 0], true)); g.add(box(1.0, wy1 - wy0, 0.1, wood, [1.6, (wy0 + wy1) / 2, -1.3], [0, 0, 0], true));
  g.add(box(0.06, wy1 - wy0, 0.12, brass, [0, (wy0 + wy1) / 2, -1.28]));
  for (const x of [-1.1, 1.1]) g.add(box(0.05, wy1 - wy0, 0.14, brass, [x, (wy0 + wy1) / 2, -1.27])); g.add(box(2.2, 0.05, 0.14, brass, [0, wy0, -1.27])); g.add(box(2.2, 0.05, 0.14, brass, [0, wy1, -1.27]));
  // benches
  for (const sx of [-1, 1]) { g.add(box(0.6, 0.18, 2.3, vel, [sx * 1.6, 0.33, 0], [0, 0, 0], true)); g.add(box(0.14, 0.9, 2.3, vel, [sx * 1.9, 0.9, 0], [0, 0, sx * -0.12], true)); g.add(box(0.5, 0.25, 2.1, wood, [sx * 1.6, 0.12, 0])); }
  const lampg = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc070, emissiveIntensity: 3 })); lampg.position.set(0, 2.3, 0); g.add(lampg); g.add(cyl(0.2, 0.05, 0.2, brass, [0, 2.45, 0]));
  const pl = new THREE.PointLight(0xffc888, 6, 7, 1.6); pl.position.set(0, 2.1, 0); scene.add(pl);
  g.add(box(1.1, 0.7, 0.04, new THREE.MeshStandardMaterial({ color: 0x8aa0b0, metalness: 1, roughness: 0.05 }), [0, 1.55, 1.24])); g.add(box(1.0, 0.1, 0.5, std(0x5a3a22), [-1.2, 2.0, 1.0]));
  // outside scenery (moves past the window)
  const out = new THREE.Group(); scene.add(out);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 80), std(0x4a6a3a, { roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -0.6, -42); out.add(gr);
  const rr = rng(21); const hills = [];
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(30 + rr() * 25, 16, 10), std(0x58708a, { roughness: 1 })); m.scale.y = 0.55; m.position.set(-120 + i * 32, -8, -110 - rr() * 30); out.add(m); }
  const sun = glowSprite(0xffc070, 90); sun.position.set(40, 18, -150); out.add(sun);
  const poles = []; for (let i = 0; i < 16; i++) { const p = new THREE.Group(); p.add(cyl(0.12, 0.14, 7, std(0x3a2a1c), [0, 3, 0])); p.add(box(2.2, 0.15, 0.15, std(0x3a2a1c), [0, 6.2, 0])); poles.push(p); out.add(p); }
  const trees = []; for (let i = 0; i < 24; i++) { const tr = tree(i, 1.5); tr.position.z = -9 - rr() * 22; tr.userData.x = -100 + i * 9; trees.push(tr); out.add(tr); }
  const P = makePerson(LUSTIG); P.root.position.set(-1.5, 0.03, 0.1); P.root.rotation.y = PI / 2; scene.add(P.root);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.64), new THREE.MeshStandardMaterial({ map: paperTex(31, true), side: THREE.DoubleSide, roughness: 0.9 })); scene.add(paper);
  const c = cam(50);
  return {
    scene, camera: c,
    update(t) {
      const sp = 22;
      poles.forEach((p, i) => { p.position.set(((-100 + i * 14 + t * sp) % 224) - 112, -0.6, -6); });
      trees.forEach(tr => { tr.position.x = (((tr.userData.x + t * sp * 0.8) + 112) % 224) - 112 + 0; });
      const lower = easeInOut(range(t, 1.95, 2.45));
      P.setPose({ ...standPose(t, { chest: [-0.05, 0, 0], neck: [0.05, 0, 0] }), drop: -0.43, lHip: [-1.5, 0, 0.1], rHip: [-1.5, 0, -0.1], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lAn: [0, 0, 0], rAn: [0, 0, 0] });
      P.setMouth(lower > 0.5 ? 0.2 : 0);
      const pp = lerp(1.28, 1.0, lower);
      hands(P, pw(P, 0.2, pp - 0.0, 0.36), pw(P, -0.2, pp, 0.36));
      const sway = Math.sin(t * 7) * 0.006; paper.position.copy(pw(P, 0, pp + 0.12 - lower * 0.02, 0.42)); paper.rotation.set(-0.1 + lower * 0.3, P.root.rotation.y + sway * 5, 0);
      const k = easeInOut(range(t, 0, 2.55)); const s = shake(t, 0.5, 2);
      place(c, [lerp(1.9, 1.25, k) + s[0], lerp(1.45, 1.4, k) + s[1], lerp(0.35, 0.15, k)], [-1.45, lerp(1.25, 1.5, k), 0.1]);
      return { dof: { focus: c.position.distanceTo(V(-1.45, 1.3, 0.1)), aperture: 0.004, maxblur: 0.013 }, bloom: 0.7 };
    },
  };
}

// ===== 10b: back in Paris, same swagger =====
export function s10b({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 8 });
  const g = station(scene);
  const train = new THREE.Group(); train.position.x = -4; scene.add(train);
  const loco = locomotive(); loco.position.x = 14; train.add(loco); const ca = carriage(0x3d6a4a); ca.position.x = 4.6; train.add(ca); const cb = carriage(0x6a3d3d); cb.position.x = -3.4; train.add(cb); const cc = carriage(0x3d4a6a); cc.position.x = -11.4; train.add(cc);
  const sm = smoke(18, { color: 0xf4eee4, origin: [17.1, 3.8, 0], rise: 3, drift: [-0.6, 0, 0.3], size: 2.2, life: 4, spread: 0.8, seed: 3, opacity: 0.8 }); train.add(sm);
  const steam = smoke(14, { color: 0xf4eee4, origin: [0, 0.3, 1.6], rise: 1.5, drift: [0.2, 0, 0.2], size: 1.8, life: 3, spread: 5, seed: 8, opacity: 0.45 }); train.add(steam);
  const P = makePerson(LUSTIG); scene.add(P.root);
  const bg = bag(); P.j.rWr.add(bg); bg.position.set(0, -0.2, 0.02);
  const dst = dust(70, { area: [12, 4, 10], center: [0, 2, 5], size: 0.1, seed: 4 }); scene.add(dst);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      sm.update(t); steam.update(t); dst.update(t);
      moveAlong(P, t, [-9, 5.6], [-1.8, 5.6], -0.01, 3.44, { amp: 0.52, keepYaw: true, y: 1.0, extra: { chest: [-0.03, 0.0, 0], head: [-0.08, 0, 0], rSh: [0.0, 0, -0.1], rEl: [-0.15, 0, 0] } });
      P.root.rotation.y = PI / 2 - 0.55; P.setMouth(0.2);
      scene.userData.follow(P.root.position);
      const px = P.root.position.x; const k = easeInOut(range(t, 0, 3.44));
      place(c, [px + lerp(3.4, 3.8, k), lerp(1.4, 1.8, k), lerp(10.4, 9.2, k)], [px - 1.0, 3.7, 5.6]);
      return { dof: { focus: c.position.distanceTo(V(px, 2.4, 5.6)), aperture: 0.0034, maxblur: 0.012 }, bloom: 0.65 };
    },
  };
}

// ===== 11a: a dealer tells the police; they burst out =====
export function s11a({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 6 });
  parisAvenue(scene, { cars: false, z1: -150 });
  const ps = policeStation(scene, { z: -84 });
  const D = makePerson(DEALERS[4]); scene.add(D.root);
  const cops = COPS.slice(0, 3).map(s => { const p = makePerson(s); scene.add(p.root); return p; });
  const dst = smoke(8, { color: 0xdcc6a0, origin: [0, 0.1, -72], rise: 0.6, drift: [0, 0, 0.4], size: 1.4, life: 1.2, spread: 3, seed: 4, opacity: 0.4 }); scene.add(dst);
  const c = cam(38);
  scene.userData.follow(V(0, 0, -74));
  return {
    scene, camera: c,
    update(t) {
      moveAlong(D, t, [1.4, -70.4], [0.9, -75.2], -0.01, 1.05, { run: true, keepYaw: false });
      if (t > 1.05) { D.root.position.set(0.9, 0, -75.2); D.setPose(standPose(t, { rSh: [-1.6, 0, -0.3], rEl: [-0.2, 0, 0], head: [0, 0.8, 0], neck: [0, 0.5, 0], chest: [0.15, 0.4, 0] })); D.root.rotation.y = 0.8; }
      D.setMouth(0.7);
      const starts = [0.75, 0.9, 1.05];
      cops.forEach((p, i) => { const x0 = -1.2 + i * 1.3; moveAlong(p, t, [x0, -77.2], [x0 + (i - 1) * 0.5, -70.6], starts[i], 1.86 + (i * 0.0), { run: true }); if (t < starts[i]) { p.root.position.set(x0, 0, -80); } p.setMouth(0.6); });
      dst.update(t);
      const k = range(t, 0, 1.86);
      place(c, [lerp(5.6, 3.2, easeInOut(k)), lerp(1.0, 1.4, k), lerp(-66.5, -67.8, k)], [0, 1.4, -74.5]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.4, -74)), aperture: 0.0025, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}

// ===== 11b: the chase =====
export function s11b({ makeStage }) {
  const scene = warmStage(makeStage, 'golden', { shadow: 6 });
  parisAvenue(scene, { cars: false });
  const P = makePerson(LUSTIG); scene.add(P.root); const bg = bag(); P.j.rWr.add(bg); bg.position.set(0, -0.2, 0.02);
  const cops = COPS.map(s => { const p = makePerson(s); scene.add(p.root); return p; });
  const notes = faller(40, { area: [4, 3, 6], center: [0, 1.6, 0], fall: 0.6, spin: 6, seed: 9, sway: 0.6, size: 1.5 }); scene.add(notes);
  const dst = smoke(10, { color: 0xdcc6a0, origin: [0, 0.1, 0], rise: 0.8, drift: [0, 0, -0.6], size: 1.3, life: 1.2, spread: 2, seed: 4, opacity: 0.45 }); scene.add(dst);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const L = 1.6;
      moveAlong(P, t, [0.2, -70], [0.2, -62.5], -0.01, L, { run: true, lean: 0.06 }); P.setMouth(0.5);
      const offs = [[-0.9, 3.0], [0.9, 3.5], [0.1, 4.3]];
      cops.forEach((p, i) => { moveAlong(p, t, [0.2 + offs[i][0], -70 - offs[i][1]], [0.2 + offs[i][0] * 1.1, -62.5 - offs[i][1] + 0.4], -0.01, L, { run: true, phase: i * 0.9, lean: 0.05 }); p.setMouth(0.7); });
      const z = P.root.position.z; scene.userData.follow(V(0, 0, z));
      notes.position.set(0.2, 0, z - 1.5); notes.update(t); dst.position.set(0.2, 0, z - 0.4); dst.update(t);
      const s = shake(t, 1.2, 8);
      place(c, [lerp(1.4, -0.8, range(t, 0, L)) + s[0] * 2, 0.75 + s[1] * 2, z + 3.9], [0.2, 1.25, z - 1.3], 0.07);
      return { dof: { focus: c.position.distanceTo(V(0.2, 1.3, z)), aperture: 0.0035, maxblur: 0.012 }, bloom: 0.55 };
    },
  };
}

// ===== 11c: Lustig sails for America =====
export function s11c({ makeStage }) {
  const scene = warmStage(makeStage, 'sea', { shadow: 6 });
  scene.userData.follow(V(0, 0, 0));
  const sea = ocean(900, 100); scene.add(sea);
  const deck = new THREE.Group(); scene.add(deck);
  deck.add(box(8, 0.3, 14, std(0x9b7a4e, { roughness: 0.9 }), [0, -0.15, 0], [0, 0, 0], true)); deck.add(box(8.4, 4, 14.4, std(0x1a1d26, { roughness: 0.5 }), [0, -2.3, 0]));
  for (let x = -4; x <= 4; x += 0.8) deck.add(cyl(0.04, 0.04, 1.1, std(0xf0ece0), [x, 0.55, -6.9], [0, 0, 0], 8)); deck.add(box(8, 0.08, 0.1, std(0x5a3a22), [0, 1.1, -6.9]));
  for (let z = -6.9; z <= 6.9; z += 0.8) { deck.add(cyl(0.04, 0.04, 1.1, std(0xf0ece0), [-4, 0.55, z], [0, 0, 0], 8)); deck.add(cyl(0.04, 0.04, 1.1, std(0xf0ece0), [4, 0.55, z], [0, 0, 0], 8)); } deck.add(box(0.1, 0.08, 14, std(0x5a3a22), [-4, 1.1, 0])); deck.add(box(0.1, 0.08, 14, std(0x5a3a22), [4, 1.1, 0]));
  deck.add(cyl(1.4, 1.7, 7, std(0x181818), [-2.6, 3.5, 4.5], [0, 0, 0], 20, true)); deck.add(cyl(1.42, 1.72, 1.1, std(0xb2231f), [-2.6, 5.2, 4.5], [0, 0, 0], 20));
  const sm = smoke(14, { color: 0x555555, origin: [-2.6, 7.2, 4.5], rise: 3, drift: [0, 0.2, 2.5], size: 3, life: 5, spread: 0.8, seed: 3, opacity: 0.55 }); scene.add(sm);
  const L = liberty(); L.scale.setScalar(1.5); L.position.set(-60, -1, -170); L.rotation.y = 0.6; scene.add(L);
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(28, 36, 4, 8), std(0x5a6a50, { roughness: 1 })); isl.position.set(-60, -1.5, -170); scene.add(isl);
  const P = makePerson(LUSTIG); P.root.position.set(1.3, 0, -6.0); P.root.rotation.y = PI + 0.5; scene.add(P.root);
  const bgs = bag(); bgs.position.set(2.2, 0.15, -5.4); scene.add(bgs);
  const sun = glowSprite(0xffb070, 110); sun.position.set(-40, 20, -330); scene.add(sun);
  const c = cam(40);
  const birds = []; { const r = rng(5); for (let i = 0; i < 6; i++) { const b = new THREE.Group(); b.add(box(0.7, 0.03, 0.18, std(0xf4f4f4), [0.35, 0, 0])); b.add(box(0.7, 0.03, 0.18, std(0xf4f4f4), [-0.35, 0, 0])); b.userData = { a: r() * 6, r: 20 + r() * 20, y: 8 + r() * 8 }; scene.add(b); birds.push(b); } }
  return {
    scene, camera: c,
    update(t) {
      sea.wave(t, t * 8, 0); sea.position.z = 0;
      sm.update(t);
      birds.forEach((b, i) => { const d = b.userData; b.position.set(-8 + Math.cos(t * 0.6 + d.a) * d.r * 0.6, d.y + Math.sin(t * 0.9 + i) * 1.2, -20 + Math.sin(t * 0.6 + d.a) * d.r * 0.4); b.rotation.y = -(t * 0.6 + d.a) + PI / 2; const fl = Math.sin(t * 9 + i) * 0.5; b.children[0].rotation.z = fl; b.children[1].rotation.z = -fl; });
      const wave = Math.sin(t * 8) * 0.4;
      P.setPose(standPose(t, { rSh: [-0.2, 0, -2.6 + wave * 0.5], rEl: [-0.5, 0, 0], neck: [0, 0.5, 0], head: [0.0, 0.1, 0], chest: [0, 0.15, 0] })); P.setMouth(0.4);
      const k = easeInOut(range(t, 0, 1.18));
      orbit(c, [1.3, 0, -6.0], lerp(3.0, 2.2, k), lerp(-18, 48, k), lerp(0.9, 1.4, k), [lerp(-10, -26, k), lerp(6, 14, k), -60]);
      c.lookAt(lerp(-6, -20, k), lerp(4.5, 9, k), -60);
      return { dof: { focus: 4, aperture: 0.002, maxblur: 0.008 }, bloom: 0.9 };
    },
  };
}

// ===== 12: the contract in the dusk sky, the seal lands =====
export function s12({ makeStage }) {
  const scene = warmStage(makeStage, 'sunset', { shadow: 6 });
  const av = parisAvenue(scene, { cars: false });
  const tw = av.userData.tower; tw.userData.bulbs.material.opacity = 0.0;
  const doc = paperSheet(1.2, 1.7); doc.rotation.x = 0; doc.position.set(0, 2.6, -96); scene.add(doc);
  const base = Float32Array.from(doc.geometry.attributes.position.array);
  const seal = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: sealTex(), transparent: true, depthWrite: false, toneMapped: false })); seal.position.set(0.25, -0.5, 0.012); doc.add(seal); seal.scale.setScalar(0.01);
  const stamp = new THREE.Group(); stamp.add(cyl(0.2, 0.2, 0.12, std(0xb2161c, { roughness: 0.4 }), [0, 0, 0], [PI / 2, 0, 0], 24, true)); stamp.add(cyl(0.07, 0.09, 0.4, std(0x3a2214, { roughness: 0.5 }), [0, 0, -0.26], [PI / 2, 0, 0], 16)); stamp.add(sph(0.1, std(0x3a2214, { roughness: 0.5 }), [0, 0, -0.5], [1, 1, 1], 12)); scene.add(stamp);
  const sp = sparks(120, { speed: 2.2, spread: 1.6, gravity: -2.6, life: 1.2, size: 0.09, seed: 6, dir: V(0, 0, 1), color: [1, 0.2, 0.15] }); scene.add(sp);
  const coins = faller(40, { area: [10, 8, 10], center: [0, 4, -94], fall: 0.4, spin: 3, seed: 3, kind: 'coin', size: 3, sway: 1 }); scene.add(coins);
  const dst = dust(80, { area: [14, 8, 14], center: [0, 4, -95], size: 0.12, seed: 9, color: 0xffcf90 }); scene.add(dst);
  const c = cam(40);
  const TS = 4.0;
  return {
    scene, camera: c,
    update(t) {
      const p = doc.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; p.setZ(i, Math.sin(x * 4 + t * 2.4 + y * 1.5) * 0.04 + Math.sin(y * 3 - t * 1.7) * 0.03); }
      p.needsUpdate = true; doc.geometry.computeVertexNormals();
      doc.position.set(0, 2.6 + Math.sin(t * 1.1) * 0.06, -96); doc.rotation.set(Math.sin(t * 0.9) * 0.03, Math.sin(t * 0.5) * 0.08, Math.sin(t * 0.7) * 0.02);
      const sy = t < TS - 0.2 ? 2.4 : lerp(2.4, 0, 1); const down = easeIn(range(t, 3.2, TS)); const up = easeOut(range(t, TS + 0.15, TS + 0.7));
      stamp.position.set(0.25, 2.6 - 0.5 + 0.0, -95.9 + 0.0); stamp.position.z = -95.9 + lerp(1.4, 0.02, down) * (1 - up) + up * 1.0; stamp.position.y = 2.6 + Math.sin(t * 1.1) * 0.06 - 0.5; stamp.visible = t > 3.2 && t < TS + 0.8;
      const sealK = t >= TS ? easeOut(range(t, TS, TS + 0.25)) : 0; seal.scale.setScalar(0.01 + 0.99 * sealK); seal.material.opacity = sealK;
      sp.position.set(0.25, 2.1, -95.85); sp.update(t - TS);
      tw.userData.bulbs.material.opacity = range(t, 0.5, 4.5) * 0.9 * (0.85 + 0.15 * Math.sin(t * 17));
      coins.update(t); dst.update(t);
      const k = easeInOut(range(t, 0, 4.94));
      orbit(c, [0, 0, -96], lerp(5.2, 4.2, k), lerp(-30, 22, k), lerp(2.5, 2.9, k), [0, 2.8, -96]);
      return { dof: { focus: c.position.distanceTo(V(0, 2.6, -96)), aperture: 0.0035, maxblur: 0.012 }, bloom: 0.8 };
    },
  };
}

// ===== 13: the tower still stands, sunset =====
export function s13({ makeStage }) {
  const scene = warmStage(makeStage, 'sunset', { shadow: 6 });
  const av = parisAvenue(scene, { cars: false });
  const tw = av.userData.tower; tw.userData.bulbs.material.opacity = 1.0; tw.userData.bulbs.material.size = 2.4;
  const sun = glowSprite(0xffb060, 160); sun.position.set(-20, 40, -380); scene.add(sun);
  const birds = []; { const r = rng(5); for (let i = 0; i < 12; i++) { const b = new THREE.Group(); b.add(box(0.9, 0.04, 0.25, std(0x15151a), [0.45, 0, 0])); b.add(box(0.9, 0.04, 0.25, std(0x15151a), [-0.45, 0, 0])); b.userData = { a: r() * 6, r: 25 + r() * 25, y: 45 + r() * 25 }; scene.add(b); birds.push(b); } }
  const coins = faller(60, { area: [30, 40, 30], center: [0, 22, -150], fall: 0.35, spin: 2, seed: 3, kind: 'coin', size: 6, sway: 3 }); scene.add(coins);
  const c = cam(46);
  return {
    scene, camera: c,
    update(t) {
      tw.userData.bulbs.material.opacity = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.1);
      birds.forEach((b, i) => { const d = b.userData; b.position.set(Math.cos(t * 0.35 + d.a) * d.r, d.y + Math.sin(t * 0.7 + i) * 1.5, -170 + Math.sin(t * 0.35 + d.a) * d.r * 0.5); b.rotation.y = -(t * 0.35 + d.a) + PI / 2; const f = Math.sin(t * 8 + i * 1.7) * 0.5; b.children[0].rotation.z = f; b.children[1].rotation.z = -f; });
      coins.update(t);
      const k = easeInOut(range(t, 0, 3.9));
      place(c, [lerp(0, 3, k), lerp(2.2, 42, k), lerp(8, 70, k)], [0, lerp(14, 52, k), -175]);
      return { bloom: 1.0, exposure: 1.05 };
    },
  };
}
