import * as THREE from 'three';
import { makeHuman, torsoR, TORSO_SZ, TORSO_SX, torsoShell } from './human.js';
import { materials } from './materials.js';
import { clamp, lerp, ikArm, V } from './anim.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const mesh = (g, m, p = [0, 0, 0], r = [0, 0, 0]) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = true; x.receiveShadow = true; return x; };
const zFront = (yc) => torsoR(yc + 0.2) * TORSO_SZ;

// ---------- a dressed person ----------
// spec: suit, skin, hair, beard (false = clean shaven), shirt, tie, hat ('fedora'|'bowler'|'kepi'|'cloche'|'none'),
//       hatColor, shoes, dress, cop, scale, stout
export function makePerson(spec = {}) {
  const B = materials();
  const s = { suit: 0x2b2b31, skin: 0xd99b7a, hair: 0x2a1a10, beard: undefined, shirt: 0xf2efe6, tie: 0x7a1520, hat: 'fedora', hatColor: 0x1c1c1e, shoes: 0x15110f, dress: false, cop: false, scale: 1, stout: 1, ...spec };
  const M = { ...B };
  M.cloth = B.cloth.clone(); M.cloth.color.set(s.suit); M.cloth.bumpScale = 0.5;
  M.skin = B.skin.clone(); M.skin.color.set(s.skin);
  M.hair = B.hair.clone(); M.hair.color.set(s.hair);
  M.beard = B.beard.clone(); M.beard.color.set(s.beard === false ? s.skin : (s.beard ?? s.hair));
  if (s.beard === false) { M.beard.bumpMap = null; M.beard.roughness = 0.55; }
  const shoes = std(s.shoes, { roughness: 0.3, metalness: 0.15 });
  const h = makeHuman('suit', { M, shoes });
  const j = h.j;
  const white = std(s.shirt, { roughness: 0.7 });
  const accent = std(s.tie, { roughness: 0.5 });
  const dark = M.cloth.clone(); dark.color.multiplyScalar(0.7);
  const gold = std(0xd4a640, { metalness: 1, roughness: 0.3 });
  const hatM = std(s.hatColor, { roughness: 0.95 });

  if (s.cop) {
    // tunic belt + buttons + collar
    const belt = new THREE.Mesh(new THREE.TorusGeometry(torsoR(0.0) + 0.03, 0.017, 8, 40), std(0xf0f0ea, { roughness: 0.5 }));
    belt.rotation.x = Math.PI / 2; belt.scale.set(TORSO_SX, TORSO_SZ, 1); belt.position.y = 0.05; j.spine.add(belt);
    for (let i = 0; i < 5; i++) { const ys = -0.06 + i * 0.085; const b = mesh(new THREE.SphereGeometry(0.008, 10, 8), gold, [0.012, ys, torsoR(ys) * TORSO_SZ + 0.03]); if (ys > 0.2) { b.position.y = ys - 0.2; b.position.z = torsoR(ys) * TORSO_SZ + 0.012; j.chest.add(b); } else j.spine.add(b); }
    const col = mesh(new THREE.CylinderGeometry(0.062, 0.07, 0.03, 20), dark, [0, 0.03, 0]); j.neck.add(col);
    const jk = new THREE.Mesh(torsoShell(-0.3, 0.2, y => 0.022 + Math.max(0, -y) * 0.11), M.cloth); jk.castShadow = true; j.spine.add(jk);
    const baton = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), std(0xf0f0ea, { roughness: 0.4 }), [0, -0.12, 0.03], [Math.PI / 2 - 0.5, 0, 0]);
    j.rWr.add(baton); h.baton = baton;
  } else if (!s.dress) {
    // jacket skirt, shirt, tie, lapels
    const jk = new THREE.Mesh(torsoShell(-0.3, 0.2, y => 0.02 + Math.max(0, -y) * 0.1), M.cloth); jk.castShadow = true; j.spine.add(jk);
    const yc = 0.26; const zf = zFront(yc);
    const sh = mesh(new THREE.BoxGeometry(0.085, 0.24, 0.012), white, [0, yc, zf + 0.012]); j.chest.add(sh);
    const tie = mesh(new THREE.BoxGeometry(0.024, 0.2, 0.012), accent, [0, yc - 0.015, zf + 0.021]); j.chest.add(tie);
    const knot = mesh(new THREE.BoxGeometry(0.03, 0.026, 0.016), accent, [0, yc + 0.095, zf + 0.021]); j.chest.add(knot);
    for (const sd of [-1, 1]) {
      const lap = mesh(new THREE.BoxGeometry(0.05, 0.27, 0.012), M.cloth, [sd * 0.068, yc - 0.01, zf + 0.012], [0, 0, -sd * 0.2]); j.chest.add(lap);
      const col = mesh(new THREE.BoxGeometry(0.05, 0.03, 0.04), white, [sd * 0.035, yc + 0.125, zf - 0.01], [0, 0, -sd * 0.3]); j.chest.add(col);
    }
    if (s.official) {
      const sash = new THREE.Group(); sash.position.set(0, yc - 0.02, zf + 0.03); sash.rotation.z = -0.62; j.chest.add(sash);
      [0x1f3f9e, 0xf4f4f0, 0xd7261e].forEach((c, k) => sash.add(mesh(new THREE.BoxGeometry(0.026, 0.62, 0.012), std(c, { roughness: 0.4 }), [(k - 1) * 0.026, 0, 0])));
      j.chest.add(mesh(new THREE.SphereGeometry(0.014, 12, 8), std(0xd7261e, { roughness: 0.3 }), [0.072, yc + 0.02, zf + 0.03]));
      j.chest.add(mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 14), gold, [0.072, yc + 0.02, zf + 0.034]));
    }
    for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.0085, 10, 8), dark, [0.0, 0.02 + i * 0.07, zFront(i * 0.07 - 0.18) + 0.006]); b.position.y = -0.0 + i * 0.07 - 0.03; b.position.z = zFront(b.position.y) + 0.01; j.spine.add(b); }
    const ps = mesh(new THREE.BoxGeometry(0.03, 0.016, 0.01), white, [0.075, 0.2, zFront(0.2) + 0.006]); j.chest.add(ps);
    const wc = mesh(new THREE.BoxGeometry(0.05, 0.015, 0.006), gold, [0.0, 0.08, zFront(0.08) + 0.004]); j.chest.add(wc);
  } else {
    const sk = mesh(new THREE.CylinderGeometry(0.14, 0.3, 0.8, 28, 1, true), M.cloth, [0, -0.45, 0]); sk.material = M.cloth.clone(); sk.material.side = THREE.DoubleSide; j.pelvis.add(sk);
    const bl = mesh(new THREE.BoxGeometry(0.2, 0.05, 0.12), accent, [0, 0.0, 0.0]); j.spine.add(bl);
    const jk = new THREE.Mesh(torsoShell(-0.12, 0.2, 0.014), M.cloth); j.spine.add(jk);
  }

  // hats (head local; skull centre y~0.095)
  const hd = j.head;
  if (s.hat === 'fedora') {
    hd.add(mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.11, 32), hatM, [0, 0.2, 0]));
    hd.add(mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.008, 44), hatM, [0, 0.148, 0.0], [-0.06, 0, 0]));
    hd.add(mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.026, 32), std(0x2a2a2c), [0, 0.168, 0]));
    const dent = mesh(new THREE.BoxGeometry(0.05, 0.02, 0.18), hatM, [0, 0.262, 0]); hd.add(dent);
  } else if (s.hat === 'bowler') {
    const dome = mesh(new THREE.SphereGeometry(0.116, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), hatM, [0, 0.15, 0], [0, 0, 0]); dome.scale.set(1, 1.0, 1.08); hd.add(dome);
    hd.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 40), hatM, [0, 0.148, 0.0]));
    hd.add(mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.018, 32), std(0x111111), [0, 0.158, 0]));
  } else if (s.hat === 'kepi') {
    hd.add(mesh(new THREE.CylinderGeometry(0.1, 0.108, 0.085, 32), hatM, [0, 0.185, 0]));
    hd.add(mesh(new THREE.CylinderGeometry(0.118, 0.106, 0.016, 32), hatM, [0, 0.235, -0.008], [-0.18, 0, 0]));
    hd.add(mesh(new THREE.CylinderGeometry(0.109, 0.109, 0.02, 32), std(0xb02025), [0, 0.15, 0]));
    const vis = mesh(new THREE.BoxGeometry(0.15, 0.008, 0.075), std(0x0c0c0e, { roughness: 0.3 }), [0, 0.145, 0.108], [0.22, 0, 0]); hd.add(vis);
    hd.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), gold, [0, 0.185, 0.108]));
  } else if (s.hat === 'cloche') {
    const dome = mesh(new THREE.SphereGeometry(0.12, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hatM, [0, 0.14, -0.005]); dome.scale.set(1, 1.05, 1.1); hd.add(dome);
  }
  const ret = {
    root: new THREE.Group(), h, j, spec: s,
    setPose: (p) => h.setPose(p), setMouth: (v) => h.setMouth(v),
  };
  ret.root = h.root;
  h.root.scale.set(s.scale * s.stout, s.scale, s.scale * s.stout);
  return ret;
}

// ---------- gaits ----------
export const STAND = {
  lSh: [0.05, 0, 0.12], rSh: [0.05, 0, -0.12], lEl: [-0.22, 0, 0], rEl: [-0.22, 0, 0],
  lHip: [0, 0, 0.05], rHip: [0, 0, -0.05], lAn: [0, 0, -0.05], rAn: [0, 0, 0.05],
};
export function standPose(t, extra = {}) {
  const p = { ...STAND, ...extra };
  const id = Math.sin(t * 1.6) * 0.012;
  p.chest = [id + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0];
  return p;
}
export function walkPose(ph, o = {}) {
  const a = o.amp ?? 0.5, arm = o.arm ?? 0.45;
  const s = Math.sin(ph), c = Math.cos(ph);
  const kn = (x) => 0.1 + 0.95 * Math.max(0, x);
  return {
    lHip: [-a * s, 0, 0.05], rHip: [a * s, 0, -0.05],
    lKn: [kn(c) * a * 1.6, 0, 0], rKn: [kn(-c) * a * 1.6, 0, 0],
    lAn: [a * 0.3 * s - 0.05, 0, 0], rAn: [-a * 0.3 * s - 0.05, 0, 0],
    lSh: [arm * s, 0, 0.1], rSh: [-arm * s, 0, -0.1], lEl: [-0.3 - 0.2 * Math.max(0, s), 0, 0], rEl: [-0.3 - 0.2 * Math.max(0, -s), 0, 0],
    chest: [0.04 + (o.lean || 0), 0.12 * s, 0], pelvis: [0, -0.1 * s, 0.02 * s], head: [0, 0.0, 0], neck: [-(o.lean || 0) * 0.6, 0, 0],
    drop: -0.88 * (1 - Math.cos(a * Math.abs(s))) + 0.012 * Math.abs(c) * 0,
    ...o.extra,
  };
}
export function runPose(ph, o = {}) {
  const a = 0.85;
  const s = Math.sin(ph), c = Math.cos(ph);
  const kn = (x) => 0.25 + 1.6 * Math.max(0, x);
  return {
    lHip: [-a * s, 0, 0.04], rHip: [a * s, 0, -0.04],
    lKn: [kn(c) * 0.95, 0, 0], rKn: [kn(-c) * 0.95, 0, 0],
    lAn: [0.3 * s, 0, 0], rAn: [-0.3 * s, 0, 0],
    lSh: [0.95 * s, 0, 0.12], rSh: [-0.95 * s, 0, -0.12], lEl: [-1.35, 0, 0], rEl: [-1.35, 0, 0],
    chest: [0.28 + (o.lean || 0), 0.22 * s, 0], pelvis: [0, -0.18 * s, 0], neck: [-0.15, 0, 0],
    drop: -0.72 * (1 - Math.cos(a * Math.abs(s))) - 0.02 + 0.06 * Math.abs(c) * 0.0,
    ...o.extra,
  };
}
// walk or run a straight line; speed is derived from the line so feet do not slide
export function moveAlong(p, t, from, to, t0, t1, o = {}) {
  const k = clamp((t - t0) / (t1 - t0), 0, 1);
  const dx = to[0] - from[0], dz = to[1] - from[1];
  const D = Math.hypot(dx, dz), v = D / (t1 - t0);
  const a = o.run ? 0.85 : (o.amp ?? 0.5);
  const freq = v / (3.52 * Math.sin(a));
  const ph = Math.PI * 2 * freq * (t - t0) + (o.phase || 0);
  const moving = t > t0 && t < t1;
  const ease = o.ease ? o.ease(k) : k;
  p.root.position.set(from[0] + dx * ease, o.y || 0, from[1] + dz * ease);
  if (!o.keepYaw) p.root.rotation.y = Math.atan2(dx, dz);
  p.setPose(moving ? (o.run ? runPose(ph, o) : walkPose(ph, { ...o, amp: a })) : standPose(t, o.extra));
  p.setMouth(o.mouth || 0);
}

// hand to a world point (IK)
export function reach(p, side, target, pole, hint) {
  ikArm(p.h, side, target, pole, hint || V(0, 0, 1));
}
// local (person space) point -> world
export function pw(p, x, y, z) { p.root.updateMatrixWorld(true); return p.root.localToWorld(V(x, y, z)); }
