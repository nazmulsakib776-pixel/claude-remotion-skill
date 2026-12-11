import * as THREE from 'three';
import { warmStage, parisAvenue, std, phys, box, cyl, sph, faller, smoke, dust, cashBundle, coin, coinMat, paperTex, contractTex, sealTex } from './world.js';
import { grandHall, suite, SIT, mousetrap, briefcase, paperSheet, envelope, chandelier } from './world2.js';
import { makePerson, standPose, moveAlong, pw } from './people.js';
import { sparks, glowSprite } from './props.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, orbit, hands, bounce, PI } from './kit.js';
import { LUSTIG } from './shots_a.js';

export const OFFICIAL = { ...LUSTIG, official: true };
export const DEALERS = [
  { suit: 0x5a4430, hat: 'bowler', hatColor: 0x2a2018, skin: 0xd9a07c, hair: 0x3a2a1a, tie: 0x2a4a2a, stout: 1.12 },
  { suit: 0x2c3a30, hat: 'bowler', hatColor: 0x151515, skin: 0xc58c68, hair: 0x181210, tie: 0x8a6a1a },
  { suit: 0x25304a, hat: 'fedora', hatColor: 0x25252a, skin: 0xe3b695, hair: 0xb8b2a6, beard: 0xcfcac0, tie: 0x6a1a1a },
  { suit: 0x4a2a2a, hat: 'bowler', hatColor: 0x20160f, skin: 0xb57e5a, hair: 0x201510, tie: 0x1a3a5a, stout: 1.06 },
  { suit: 0x5b5a58, hat: 'fedora', hatColor: 0x3a3028, skin: 0xe0ae8c, hair: 0xa05a24, beard: 0xa05a24, tie: 0x3a2a5a },
];
export const POISSON = { suit: 0x5d4630, hat: 'bowler', hatColor: 0x2a2018, skin: 0xe6ae8e, hair: 0xb5622a, tie: 0x2a5a3a, stout: 1.2, scale: 0.98 };

function hallLights(scene, hall) {
  hall.userData.chand.forEach(c => { const L = new THREE.PointLight(0xffc88a, 22, 16, 1.6); L.position.copy(c.position).add(V(0, -0.4, 0)); scene.add(L); });
}

// ===== 4a: Lustig, dressed as an official, walks the grand hall =====
export function s4a({ makeStage }) {
  const scene = warmStage(makeStage, 'interior', { shadow: 8 });
  scene.userData.key.intensity = 0.35;
  const hall = grandHall(scene); hallLights(scene, hall);
  const P = makePerson(OFFICIAL); scene.add(P.root);
  const pf = box(0.36, 0.28, 0.05, std(0x3a2214, { roughness: 0.5 })); P.j.lWr.add(pf); pf.position.set(0.03, -0.14, 0.04); pf.rotation.set(0, 0.4, 0);
  const dst = dust(90, { area: [8, 5, 16], center: [0, 3.5, -4], size: 0.1, seed: 5 }); scene.add(dst);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      moveAlong(P, t, [0, 2.5], [0, -2.6], -0.01, 2.81, { extra: { neck: [0.0, 0.0, 0], head: [-0.05, 0, 0], lSh: [0.12, 0, 0.12] } });
      P.root.updateMatrixWorld(true);
      const z = P.root.position.z;
      const k = easeInOut(range(t, 0, 2.81));
      orbit(c, [0, 0, z], lerp(3.2, 4.2, k), lerp(165, 22, k), lerp(0.8, 1.6, k), [0, 1.35, z - 0.4 * (1 - k)]);
      dst.update(t);
      return { dof: { focus: c.position.distanceTo(V(0, 1.4, z)), aperture: 0.003, maxblur: 0.012 }, bloom: 0.85 };
    },
  };
}

// ===== 4b: five scrap dealers come in, awed =====
export function s4b({ makeStage }) {
  const scene = warmStage(makeStage, 'interior', { shadow: 8 });
  scene.userData.key.intensity = 0.35;
  const hall = grandHall(scene); hallLights(scene, hall);
  const X = [-2.0, -0.85, 0.5, 1.7, 0.0], Zs = [0, -1.3, 0.4, -0.6, -2.3];
  const D = DEALERS.map(s => { const p = makePerson(s); scene.add(p.root); return p; });
  const dst = dust(90, { area: [8, 5, 16], center: [0, 3.5, -8], size: 0.1, seed: 6 }); scene.add(dst);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      D.forEach((p, i) => {
        const z0 = -14 + Zs[i], z1 = z0 + 4.7 + (i % 2) * 0.35;
        moveAlong(p, t, [X[i], z0], [X[i], z1], -0.01, 2.65, { phase: i * 1.3, extra: { neck: [-0.2 + Math.sin(t * 2 + i) * 0.05, Math.sin(t * 1.3 + i * 2) * 0.35, 0], head: [-0.08, 0, 0] }, mouth: 0.3 });
      });
      const zf = -14 + Zs[2] + 4.7 * range(t, 0, 2.65);
      const k = range(t, 0, 2.65);
      place(c, [lerp(-0.3, 0.5, k), lerp(0.85, 1.2, k), zf + 4.6], [0, lerp(1.9, 1.55, k), zf - 1.0]);
      dst.update(t);
      return { dof: { focus: 4.4, aperture: 0.0035, maxblur: 0.013 }, bloom: 0.9 };
    },
  };
}

// ---- suite scene shared by 5-7 ----
function suiteScene(makeStage, { avenue = true, shadow = 7 } = {}) {
  const scene = warmStage(makeStage, 'interior', { shadow, mapSize: 2048 });
  scene.userData.follow(V(0, 0, 0));
  if (avenue) parisAvenue(scene, { cars: false, z0: 30 });
  const room = suite(scene);
  const pl = new THREE.PointLight(0xffc888, 14, 14, 1.5); pl.position.set(0, 3.4, 0); scene.add(pl);
  return { scene, room };
}
const seat = (room, i) => room.userData.chairs[i];
function sitPerson(p, ch, lean = 0, o = {}) {
  const dx = Math.sin(ch.a), dz = Math.cos(ch.a);
  p.root.position.set(ch.pos[0] - dx * 0.06 * -1 * -1, 0.0, ch.pos[1] - dz * 0.06 * -1 * -1);
  p.root.position.set(ch.pos[0] + dx * 0.03, 0.02, ch.pos[1] + dz * 0.03);
  p.root.rotation.y = ch.a + Math.PI;
  const pose = { ...SIT, chest: [lean, 0, 0], neck: [-lean * 0.6, o.yaw || 0, 0], head: [0, 0, 0], ...o.pose };
  p.setPose(pose);
}
function tableHands(p, lx = 0.2, rx = -0.2, f = 0.52, y = 0.88) { hands(p, pw(p, lx, y, f), pw(p, rx, y, f)); }

const smokePuff = (x, y, z) => smoke(7, { color: 0xdedad0, origin: [x, y, z], rise: 0.6, drift: [0.05, 0, 0.04], size: 0.4, life: 3.5, spread: 0.12, seed: 3, opacity: 0.38 });

// ===== 5a: the secret meeting; camera orbits the table =====
export function s5a({ makeStage }) {
  const { scene, room } = suiteScene(makeStage);
  const L = makePerson(OFFICIAL); L.root.position.set(0.05, 0, -1.7); scene.add(L.root);
  const dl = DEALERS.map((s, i) => { const p = makePerson(s); scene.add(p.root); return p; });
  const sm = [smokePuff(-1.3, 1.25, 1.0), smokePuff(1.2, 1.25, 1.0)]; sm.forEach(s => scene.add(s));
  const dst = dust(120, { area: [9, 4, 9], center: [0, 2.2, 0], size: 0.07, seed: 3 }); scene.add(dst);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      dl.forEach((p, i) => { const ch = seat(room, i); sitPerson(p, ch, 0.22 + 0.05 * Math.sin(t * 1.5 + i), { yaw: Math.sin(t * 0.8 + i) * 0.12 }); p.setMouth(0); tableHands(p); });
      L.root.rotation.y = 0.0;
      L.setPose(standPose(t, { chest: [0.42, 0, 0], neck: [-0.2, 0, 0], head: [0, 0, 0] })); L.setMouth(0.18 + 0.18 * Math.abs(Math.sin(t * 6)));
      hands(L, V(0.32, 0.9, -0.55), V(-0.32, 0.9, -0.55));
      sm.forEach(s => s.update(t)); dst.update(t);
      const k = easeInOut(range(t, 0, 3.04));
      orbit(c, [0, 0, 0], lerp(4.2, 3.3, k), lerp(-62, 18, k), lerp(1.7, 1.45, k), [0, 1.35, -0.7]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.2, 0)), aperture: 0.0022, maxblur: 0.01 }, bloom: 0.7 };
    },
  };
}

// ===== 5b: finger to lips; then the window and the far tower =====
export function s5b({ makeStage }) {
  const { scene, room } = suiteScene(makeStage);
  const L = makePerson(OFFICIAL); L.root.position.set(0.05, 0, -1.7); scene.add(L.root);
  const dl = DEALERS.map((s, i) => { const p = makePerson(s); scene.add(p.root); return p; });
  const sm = [smokePuff(-1.3, 1.25, 1.0)]; sm.forEach(s => scene.add(s));
  const dst = dust(120, { area: [9, 4, 9], center: [0, 2.2, 0], size: 0.07, seed: 4 }); scene.add(dst);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      dl.forEach((p, i) => { const ch = seat(room, i); sitPerson(p, ch, 0.3 + 0.04 * Math.sin(t * 1.4 + i), { yaw: -Math.sin(t * 0.6 + i) * 0.1 }); p.setMouth(0); tableHands(p); });
      const up = easeInOut(range(t, 0.6, 1.5));
      const hush = easeInOut(range(t, 1.7, 2.1)) * (1 - easeInOut(range(t, 3.2, 3.6)));
      L.setPose(standPose(t, { chest: [lerp(0.4, 0.02, up), 0, 0], neck: [lerp(-0.2, 0.0, up), 0, 0], head: [0, 0, 0] }));
      L.setMouth(t < 1.7 ? 0.18 + 0.18 * Math.abs(Math.sin(t * 6)) : 0);
      L.root.updateMatrixWorld(true);
      const lips = L.j.head.localToWorld(V(0.0, 0.0, 0.135));
            const lrest = pw(L, 0.3, 0.98, 0.1); hands(L, up < 1 ? V(0.32, 0.9, -0.55).lerp(lrest, up) : lrest, hush > 0.01 ? pw(L, -0.3, 0.95, 0.1).lerp(lips, hush) : (up < 1 ? V(-0.32, 0.9, -0.55).lerp(pw(L, -0.3, 0.95, 0.1), up) : pw(L, -0.3, 0.95, 0.1)));
      sm.forEach(s => s.update(t)); dst.update(t);
      const k = easeInOut(range(t, 0, 2.9)); const pan = easeInOut(range(t, 2.9, 3.7));
      const cp = [lerp(0.5, 0.15, k), lerp(1.85, 1.68, k), lerp(1.4, 0.0, k)];
      const look = [lerp(0.05, -0.05, k), 1.62, -1.7];
      const lk = V(...look).lerp(V(2.6, 2.2, -8), pan * 0.8);
      place(c, cp, [lk.x, lk.y, lk.z]);
      return { dof: { focus: lerp(c.position.distanceTo(V(0, 1.62, -1.7)), 60, pan), aperture: 0.004, maxblur: 0.014 }, bloom: 0.7 };
    },
  };
}

// ===== 6a: the trap on the table, it snaps =====
export function s6a({ makeStage }) {
  const { scene, room } = suiteScene(makeStage);
  const dl = DEALERS.map((s, i) => { const p = makePerson(s); scene.add(p.root); return p; });
  const tr = mousetrap(1.5); tr.position.set(0.0, 0.86, 0.0); tr.rotation.y = 0.35; scene.add(tr);
  const flash = glowSprite(0xffe0a0, 0.6); flash.position.set(0.12, 0.98, 0.0); scene.add(flash);
  const sp = sparks(60, { speed: 1.2, spread: 1.5, gravity: -3, life: 0.6, size: 0.05, seed: 9, dir: V(0, 1, 0), color: [1, 0.8, 0.4] }); sp.position.set(0.12, 0.95, 0.0); scene.add(sp);
  const gl = new THREE.PointLight(0xffc860, 0.4, 3, 2); gl.position.set(0.1, 1.2, 0.2); scene.add(gl);
  const c = cam(34);
  const T = 1.15;
  return {
    scene, camera: c,
    update(t) {
      const hv = t < T ? 2.55 : 0.0 + Math.exp(-(t - T) * 30) * 0.5 * Math.abs(Math.sin((t - T) * 40)) + Math.max(0, 1 - (t - T) * 50) * (2.55 * 0);
      const a = t < T ? 2.55 : Math.max(0, 2.55 * (1 - Math.min(1, (t - T) / 0.045))) + 0.18 * Math.exp(-(t - T) * 22) * Math.abs(Math.sin((t - T) * 30));
      tr.userData.hinge.rotation.z = a;
      const bait = tr.userData.bait; const hop = t > T ? 0.05 * Math.exp(-(t - T) * 8) * Math.abs(Math.sin((t - T) * 16)) : 0; bait.position.y = 0.05 + hop; bait.rotation.z = t > T ? (t - T) * 3 : 0;
      const f = t > T ? Math.exp(-(t - T) * 9) : 0; flash.scale.setScalar(0.1 + f * 0.8); flash.material.opacity = f; sp.update(t - T); gl.intensity = 0.4 + f * 16;
      dl.forEach((p, i) => {
        const ch = seat(room, i); sitPerson(p, ch, 0.4 + 0.1 * easeInOut(range(t, 0, T)), { yaw: 0 });
        p.setMouth(0.1);
        if (i === 1 || i === 3) {
          const tgt = V(0.1, 0.9, 0.0); const base = pw(p, i === 1 ? -0.2 : 0.2, 0.9, 0.52);
          const reach = easeInOut(range(t, 0.2, T)) * (1 - easeIn(range(t, T, T + 0.25)));
          hands(p, i === 3 ? base.lerp(tgt.clone().add(V(0.12, 0.0, -0.02)), reach) : pw(p, 0.2, 0.9, 0.52), i === 1 ? base.lerp(tgt.clone().add(V(-0.12, 0, 0.0)), reach) : pw(p, -0.2, 0.9, 0.52));
        } else tableHands(p);
      });
      const k = easeInOut(range(t, 0, 2.1)); const s = shake(t, t > T ? 2.2 * Math.exp(-(t - T) * 5) : 0.1, 3);
      place(c, [lerp(0.95, 0.62, k) + s[0] * 0.6, lerp(1.3, 1.12, k) + s[1] * 0.6, lerp(0.95, 0.62, k)], [0.06, 0.9, 0.0]);
      return { dof: { focus: c.position.distanceTo(V(0.1, 0.9, 0.0)), aperture: 0.012, maxblur: 0.014 }, bloom: 0.6 };
    },
  };
}

// ===== 6b: faces lit gold by greed, a pan around the table =====
export function s6b({ makeStage }) {
  const { scene, room } = suiteScene(makeStage);
  const dl = DEALERS.map((s, i) => { const p = makePerson(s); scene.add(p.root); return p; });
  const L = makePerson(OFFICIAL); L.root.position.set(0.05, 0, -1.9); scene.add(L.root);
  const tr = mousetrap(1.9); tr.position.set(0.0, 0.86, 0.0); tr.userData.hinge.rotation.z = 0; scene.add(tr);
  const gold = new THREE.PointLight(0xffc040, 9, 6, 1.6); gold.position.set(0, 1.5, 0); scene.add(gold);
  const gl = glowSprite(0xffc860, 1.3); gl.position.set(0, 1.0, 0); scene.add(gl);
  const coins = faller(70, { area: [2.4, 3, 2.4], center: [0, 2.2, 0], fall: 0.9, spin: 6, seed: 5, kind: 'coin', size: 1.4, sway: 0.2 }); scene.add(coins);
  const dst = dust(80, { area: [4, 2, 4], center: [0, 1.2, 0], size: 0.06, seed: 6, color: 0xffd070 }); scene.add(dst);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      dl.forEach((p, i) => { const ch = seat(room, i); sitPerson(p, ch, 0.34 + 0.05 * Math.sin(t * 3 + i), { yaw: 0 }); p.setMouth(0.35 + 0.15 * Math.sin(t * 2 + i)); const rb = Math.sin(t * 8 + i) * 0.015; hands(p, pw(p, 0.05 + rb, 1.02, 0.5), pw(p, -0.05 - rb, 1.02, 0.5)); });
      L.setPose(standPose(t, { chest: [0.06, 0, 0] })); L.setMouth(0.2);
      gold.intensity = 8 + 2 * Math.sin(t * 5); gl.material.opacity = 0.5 + 0.2 * Math.sin(t * 4);
      coins.update(t); dst.update(t);
      const yaw = lerp(-1.95, 1.95, easeInOut(range(t, 0, 2.77)));
      const p = [0.0, 1.12, 0.06];
      c.position.set(...p); c.up.set(0, 1, 0);
      c.lookAt(p[0] + Math.sin(yaw) * 5, 1.3, p[2] + Math.cos(yaw) * 5);
      return { dof: { focus: 1.7, aperture: 0.004, maxblur: 0.014 }, bloom: 1.1, exposure: 1.0 };
    },
  };
}

// ===== 7a: Poisson signs, the case of cash opens =====
export function s7a({ makeStage }) {
  const { scene, room } = suiteScene(makeStage);
  const P = makePerson(POISSON); P.root.position.set(-0.25, 0, 1.75); P.root.rotation.y = PI; scene.add(P.root);
  const L = makePerson(OFFICIAL); L.root.position.set(0.25, 0, -1.55); scene.add(L.root);
  const doc = paperSheet(0.34, 0.46); doc.position.set(-0.2, 0.862, 0.95); doc.rotation.z = 0.15; scene.add(doc);
  const bc = briefcase(); bc.position.set(0.75, 0.855, 0.35); bc.rotation.y = -0.5; scene.add(bc);
  const pen = cyl(0.008, 0.008, 0.16, std(0x111111, { metalness: 0.6, roughness: 0.3 }), [0, 0, 0], [0, 0, 0], 8); scene.add(pen);
  const glow = glowSprite(0xaee08a, 0.6); glow.position.set(0.75, 1.05, 0.35); scene.add(glow);
  const gl = new THREE.PointLight(0xb8e090, 0, 3, 2); gl.position.set(0.75, 1.1, 0.35); scene.add(gl);
  const sp = sparks(80, { speed: 1.0, spread: 1.3, gravity: -0.5, life: 1.4, size: 0.05, seed: 13, dir: V(0, 1, 0), color: [0.7, 1, 0.5] }); sp.position.set(0.75, 1.0, 0.35); scene.add(sp);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const lid = easeOut(range(t, 0.6, 1.4)); bc.userData.lid.rotation.x = -lid * 1.9;
      glow.material.opacity = lid * 0.7; gl.intensity = lid * 9; sp.update(t - 1.0);
      P.setPose(standPose(t, { chest: [0.52, 0, 0], neck: [-0.28, 0, 0], head: [0, 0, 0] })); P.setMouth(0.05);
      const wr = V(-0.14 + Math.sin(t * 7) * 0.03, 0.88, 0.95 + Math.sin(t * 5.5) * 0.02);
      hands(P, V(-0.36, 0.88, 0.85), wr);
      pen.position.copy(wr).add(V(0.02, 0.06, 0.0)); pen.rotation.set(0, 0, -0.6);
      L.setPose(standPose(t, { chest: [0.02, 0, 0], neck: [0, 0.0, 0], head: [-0.05, 0, 0.04] })); L.setMouth(0.1 + 0.05 * Math.sin(t * 2));
      hands(L, pw(L, 0.14, 0.98, -0.12), pw(L, -0.14, 0.98, -0.12));
      const k = easeInOut(range(t, 0, 2.83));
      orbit(c, [0, 0, 0.6], lerp(3.0, 2.4, k), lerp(64, 116, k), lerp(1.55, 1.3, k), [0.15, 0.95, 0.55]);
      return { dof: { focus: c.position.distanceTo(V(0.1, 0.9, 0.6)), aperture: 0.0035, maxblur: 0.013 }, bloom: 0.8 };
    },
  };
}

// ===== 7b: the bribe changes hands =====
export function s7b({ makeStage }) {
  const { scene, room } = suiteScene(makeStage);
  [1, 2, 3].forEach(i => { room.userData.chairs[i].obj.visible = false; });
  const P = makePerson(POISSON); P.root.position.set(-0.42, 0, 1.35); P.root.rotation.y = PI / 2; scene.add(P.root);
  const L = makePerson(OFFICIAL); L.root.position.set(0.42, 0, 1.35); L.root.rotation.y = -PI / 2; scene.add(L.root);
  const env = envelope(); scene.add(env);
  const gl = glowSprite(0xffe0a0, 0.5); scene.add(gl);
  const c = cam(44);
  return {
    scene, camera: c,
    update(t) {
      const hand = range(t, 1.2, 1.9), tuck = range(t, 2.0, 2.8);
      const e0 = V(-0.2, 1.1, 1.55), e1 = V(0.02, 1.13, 1.55), e2 = V(0.2, 1.28, 1.5), e3 = V(0.22, 1.4, 1.3);
      const ep = t < 1.9 ? e0.clone().lerp(e1, easeInOut(hand)) : e1.clone().lerp(e2, easeInOut(range(t, 1.9, 2.5))).lerp(e3, easeInOut(range(t, 2.5, 3.1)));
      env.position.copy(ep); env.rotation.set(0, 0.1, t < 1.9 ? 0.1 : 0.3);
      gl.position.copy(ep); gl.material.opacity = 0.2 + 0.1 * Math.sin(t * 6);
      P.setPose(standPose(t, { chest: [0.12, 0, 0], neck: [0.0, 0.0, 0], head: [0.0, 0.0, 0] })); P.setMouth(0.05);
      L.setPose(standPose(t, { chest: [0.03, 0, 0], neck: [0, 0, 0], head: [-0.05, 0, 0.04] })); L.setMouth(0.14);
      hands(P, pw(P, 0.2, 0.95, 0.1), ep.clone().add(V(0, -0.04, 0.12)).lerp(pw(P, -0.22, 1.0, 0.25), easeInOut(range(t, 2.1, 2.9))));
      const toward = easeInOut(range(t, 1.5, 1.95)) * (1 - easeInOut(range(t, 2.0, 2.6)));
      hands(L, ep.clone().add(V(0, -0.03, 0.14)).lerp(pw(L, 0.3, 1.0, 0.1), 1 - Math.min(1, range(t, 1.3, 1.9) * 1.0 + (t > 1.9 ? 1 : 0))).lerp(ep.clone().add(V(0, -0.03, 0.14)), t > 1.9 ? 1 : 0), pw(L, -0.14, 0.98, 0.1));
      const k = easeInOut(range(t, 0, 3.2));
      place(c, [lerp(-0.3, 0.2, k), lerp(1.5, 1.4, k), lerp(4.6, 3.9, k)], [0.0, 1.2, 1.4]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.2, 1.48)), aperture: 0.0055, maxblur: 0.016 }, bloom: 0.6 };
    },
  };
}
