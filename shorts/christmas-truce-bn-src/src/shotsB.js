import { THREE, PI, groundH, trenchX, FLOOR, guy, putGround, face, trenchGuys, watchPose, base, lookAt, key, addLight, idle, blinkAt, SING, makeSoldier, shake, smooth, range, clamp, lerp, easeOut, easeInOut, V } from './common.js';
import { walk, kick, climb, lerpPose } from './motion.js';
import { ball, ballAt, fir, embers, cross, gift, shovel } from './world.js';
import { glowSprite, sparks } from './props.js';
import { ikArm } from './anim.js';

const _v = new THREE.Vector3();
// ---------------- handshake / gift pairs ----------------
function makePair(scene, seedA, seedB, { hatA, hatB } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const A = makeSoldier({ side: 'brit', seed: seedA, hat: hatA }), B = makeSoldier({ side: 'germ', seed: seedB, hat: hatB });
  g.add(A.root, B.root);
  A.root.rotation.y = PI / 2; B.root.rotation.y = -PI / 2;
  return { g, A, B, seedA, seedB };
}
function placePair(P, cx, cz, rot) { P.g.position.set(cx, groundH(cx, cz) + 0.06, cz); P.g.rotation.y = rot; }
// t0..t1 they walk together, grip from tg; returns hand world targets for gifts
function pairPose(P, t, { t0, t1, tg, d0 = 2.3, d1 = 0.55, amp = 0.8, hold = 1, pat = 0, grip0 = 0.4 }) {
  const e = smooth(range(t, t0, t1)); const d = lerp(d0, d1, e);
  const walking = t < t1 && t >= t0 - 0.0;
  P.A.root.position.set(-d, 0, -0.2); P.B.root.position.set(d, 0, 0.2);
  const ph = (t - t0) * 2 * PI * 0.95;
  P.A.setPose(walking ? walk(ph, amp, { lean: 0.03 }) : idle(t, P.seedA, { lean: 0.03 }));
  P.B.setPose(walking ? walk(ph + 1.3, amp, { lean: 0.03 }) : idle(t, P.seedB, { lean: 0.03 }));
  P.g.updateMatrixWorld(true);
  const gr = smooth(range(t, tg - grip0, tg + 0.1)) * hold;
  const sh = 0.045 * Math.sin(t * 15) * smooth(range(t, tg + 0.15, tg + 0.3));
  const M = P.g.localToWorld(V(0, 1.2 + sh, 0));
  const out = {};
  for (const [S, side, sign] of [[P.A, 'A', -1], [P.B, 'B', 1]]) {
    const S0 = S.j.rSh.getWorldPosition(new THREE.Vector3());
    const fwd = S.root.getWorldDirection(new THREE.Vector3());
    const rest = S0.clone().addScaledVector(fwd, 0.1 + 0.2 * Math.sin(ph + (side === 'B' ? 1.3 : 0)) * (walking ? 1 : 0.2)).add(V(0, -0.55, 0));
    const shakeP = P.g.localToWorld(V(sign * 0.045, 1.2 + sh, 0));
    const tgt = rest.lerp(shakeP, gr);
    const pole = S.root.localToWorld(V(-0.45, 0.8, -0.1));
    ikArm(S, 'r', tgt, pole, fwd);
    out[side] = tgt;
  }
  if (pat > 0) { // A's left hand claps B's shoulder
    P.g.updateMatrixWorld(true);
    const tg2 = P.B.j.rSh.getWorldPosition(new THREE.Vector3()).add(V(0, 0.08, -0.05 * 0));
    const pole = P.A.root.localToWorld(V(0.45, 0.8, -0.1));
    const cur = P.A.j.lSh.getWorldPosition(new THREE.Vector3());
    const lerped = cur.clone().add(V(0, -0.5, 0.1)).lerp(tg2, smooth(pat));
    ikArm(P.A, 'l', lerped, pole, P.A.root.getWorldDirection(new THREE.Vector3()));
  }
  return { ...out, gr };
}
function pairFaces(P, t, talk = 0.3, smile = 0.8) {
  face(P.A, t, P.seedA, { mouth: talk * (0.5 + 0.5 * Math.sin(t * 9)), brow: 0.3, smile });
  face(P.B, t, P.seedB, { mouth: talk * (0.5 + 0.5 * Math.sin(t * 8 + 2)), brow: 0.3, smile });
}

// ============ 6. handshake orbit ============
export function s6(ctx) {
  const { w, scene, sn, c } = base('dawn', ctx, { shadow: 9, snowOpts: { wind: 0.2, speed: 0.35, count: 700 } });
  const P = makePair(scene, 91, 92, { hatA: 'cap', hatB: 'pickel' }); placePair(P, 0, 0, 0);
  const Q = makePair(scene, 93, 94); placePair(Q, 4.2, -3.4, 0.5);
  const R = makePair(scene, 95, 96, { hatB: 'fcap' }); placePair(R, -3.8, 4.0, -0.7);
  const bg = [0, 1, 2].map(i => { const s = guy(scene, i % 2 ? 'brit' : 'germ', 200 + i); putGround(s, [-3, 3.6, 0.5][i], [-2.8, 3.2, -6.5][i], [1, 3.5, 0.2][i]); return { s, seed: 200 + i }; });
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 9);
      pairPose(P, t, { t0: 21.9, t1: 24.7, tg: 24.8, d0: 2.6, amp: 0.85, pat: range(t, 25.2, 25.5) });
      pairFaces(P, t, 0.35, smooth(range(t, 24.3, 25.0)));
      pairPose(Q, t, { t0: 20, t1: 22, tg: 22.4 }); pairFaces(Q, t, 0.5, 1);
      pairPose(R, t, { t0: 21.6, t1: 24.0, tg: 24.2 }); pairFaces(R, t, 0.5, 1);
      bg.forEach(b => { b.s.setPose(idle(t, b.seed, { cold: 0.1, look: 0.3 })); face(b.s, t, b.seed, { smile: 0.5, mouth: 0.2 }); });
      const k = (t - 22.03) / 3.77; const phi = lerp(-0.75, 0.55, easeInOut(k)); const push = smooth(range(t, 24.5, 25.8));
      const r = lerp(5.4, 4.2, easeInOut(k)) - 1.2 * push; const y = lerp(1.35, 1.25, k);
      const lookY = lerp(1.15, 1.2, k);
      const sh = shake(t, 0.7);
      lookAt(c, [r * Math.sin(phi) + sh[0], y + sh[1], r * Math.cos(phi)], [0, lookY, 0], 0, lerp(42, 33, push));
      sn.tick(t, c);
      return { bloom: 0.7 + 0.3 * push, exposure: 1.05, sat: 1.05, tint: [1.06, 1.0, 0.92] };
    },
  };
}

// ============ 7. gifts ============
export function s7(ctx) {
  const { w, scene, sn, c } = base('dawn', ctx, { shadow: 9, snowOpts: { wind: 0.2, speed: 0.35, count: 600 } });
  const specs = [{ z: -2.6, kind: 'cig', tg: 26.1 }, { z: 0.1, kind: 'choc', tg: 26.9 }, { z: 2.8, kind: 'tin', tg: 27.6 }];
  const pairs = specs.map((s, i) => { const P = makePair(scene, 301 + i * 2, 302 + i * 2, { hatA: i === 1 ? 'wool' : 'cap', hatB: i === 2 ? 'fcap' : 'pickel' }); placePair(P, 0.0, s.z, 0.12 * (i - 1)); const it = gift(s.kind); it.scale.setScalar(1.6); scene.add(it); const gl = glowSprite(0xffe0a0, 0.4); scene.add(gl); return { P, it, gl, ...s }; });
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 9);
      pairs.forEach(o => {
        const h = pairPose(o.P, t, { t0: 24.6, t1: 25.9, tg: o.tg - 0.3, d0: 0.55, d1: 0.55, hold: 1, grip0: 0.5 });
        const ex = smooth(range(t, o.tg, o.tg + 0.35));
        const give = V().lerpVectors(h.A, h.B, ex); give.y += Math.sin(ex * PI) * 0.06;
        o.it.position.copy(give).add(V(0, 0.05, 0)); o.it.rotation.set(0.3, t * 2, 0.2);
        o.gl.position.copy(o.it.position); o.gl.material.opacity = 0.5 * Math.sin(clamp(range(t, o.tg - 0.2, o.tg + 0.8)) * PI);
        pairFaces(o.P, t, 0.4, 0.9);
      });
      const cp = key(t, [[25.8, [-2.9, 0.8, -5.2]], [28.46, [-2.4, 1.0, 5.0]]]);
      const lk = key(t, [[25.8, [0, 1.15, -2.0]], [28.46, [0, 1.1, 2.8]]]);
      lookAt(c, cp, lk, 0, 46);
      sn.tick(t, c);
      return { bloom: 0.7, exposure: 1.05, sat: 1.05, tint: [1.06, 1.0, 0.92] };
    },
  };
}

// ============ 8. burial ============
export function s8(ctx) {
  const { w, scene, sn, c } = base('grey', ctx, { shadow: 9, snowOpts: { wind: 0.2, speed: 0.5, count: 1100 } });
  const crosses = [];
  for (let i = 0; i < 7; i++) { const cr = cross(0.9 + (i % 3) * 0.1); const z = -2.4 + i * 0.85 + (i % 2) * 0.1; const x = -0.4 - (i % 2) * 0.15; cr.position.set(x, groundH(x, z) - 0.02, z); cr.rotation.set((i % 3 - 1) * 0.06, PI / 2 + (i % 2) * 0.08, (i % 2 - 0.5) * 0.1); scene.add(cr); crosses.push(cr); }
  const line = [-2.2, -1.3, -0.4, 0.5, 1.4, 2.3].map((z, i) => { const s = guy(scene, i % 2 ? 'germ' : 'brit', 400 + i, i === 1 ? 'fcap' : undefined); putGround(s, 1.9, z, -PI / 2); s.hatMode('hand'); return { s, seed: 400 + i }; });
  const dig = [0, 1].map(i => { const s = guy(scene, i ? 'germ' : 'brit', 420 + i); putGround(s, -2.4, 2.8 + i * 1.1, PI / 2 + 0.4); const sv = shovel(); s.j.rWr.add(sv); sv.position.set(0, -0.07, 0.02); sv.rotation.set(0.3, 0, 0); return { s, seed: 420 + i, sv }; });
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0.5, 0, 0.3), 9);
      const cp = key(t, [[28.46, [-4.9, 0.4, -0.9]], [30.2, [-2.7, 0.75, -0.3]], [31.34, [-1.8, 1.9, -1.4]]]);
      const lk = key(t, [[28.46, [0.4, 0.7, 0.3]], [30.2, [1.9, 1.35, 0.0]], [31.34, [1.9, 1.0, 0.1]]]);
      lookAt(c, cp, lk, 0, 42);
      line.forEach((g, i) => {
        const p = idle(t, g.seed, { cold: 0.3 }); p.chest = [0.18, 0, 0]; p.neck = [0.55, 0, 0]; p.head = [0.2, 0, 0];
        p.rSh = [-0.75, 0, -0.1]; p.rEl = [-1.75, 0, 0.2]; p.lSh = [0.05, 0, 0.1];
        g.s.setPose(p); face(g.s, t, g.seed, { sad: 1, brow: -0.3 });
      });
      dig.forEach((g, i) => { const k = (t * 0.9 + i * 0.5) % 1; const dg = Math.sin(k * PI * 2); const p = idle(t, g.seed, {}); p.chest = [0.25 + 0.2 * dg, 0, 0]; p.rSh = [-0.9 - 0.4 * dg, 0, -0.1]; p.lSh = [-0.8 - 0.4 * dg, 0, 0.15]; p.lEl = [-0.9, 0, 0]; p.rEl = [-0.9, 0, 0]; p.neck = [0.35, 0, 0]; g.s.setPose(p); face(g.s, t, g.seed, { sad: 0.8 }); });
      sn.tick(t, c);
      return { bloom: 0.3, exposure: 1.0, sat: 0.55, tint: [0.96, 0.99, 1.05], vig: 0.45 };
    },
  };
}

// ============ 9/10/11 shared: a kick-about ============
const PLAYERS = [
  { side: 'brit', seed: 501, start: [-2.4, -1.0], hat: 'cap' }, { side: 'germ', seed: 502, start: [0.7, 1.7], hat: 'pickel' }, { side: 'brit', seed: 503, start: [2.3, -1.7], hat: 'wool' },
  { side: 'germ', seed: 504, start: [-1.4, 2.2], hat: 'fcap' }, { side: 'brit', seed: 505, start: [-0.1, -2.4], hat: 'cap' }, { side: 'germ', seed: 506, start: [2.9, 1.0], hat: 'pickel' },
];
const SCRIPT = [
  { t: 31.6, k: 0, to: [0.1, 0.9], T: 0.95, lob: 0 }, { t: 32.55, k: 1, to: [2.5, -0.9], T: 1.0, lob: 1 }, { t: 33.6, k: 2, to: [-0.9, 0.4], T: 0.85, lob: 0 },
  { t: 34.5, k: 3, to: [1.2, -1.6], T: 0.9, lob: 0 }, { t: 35.45, k: 4, to: [-0.4, 1.8], T: 0.9, lob: 1 }, { t: 36.4, k: 5, to: [0.2, -0.3], T: 1.0, lob: 0 },
];
function buildMatch() {
  const ev = [{ t: 0, p: [-1.4, groundH(-1.4, -0.6) + 0.14, -0.6], v: [0, 0, 0] }];
  const wps = PLAYERS.map(p => [[0, p.start[0], p.start[1]]]);
  const kicks = [];
  let from = [-1.4, -0.6];
  for (const s of SCRIPT) {
    const b = ballAt(s.t, ev).pos; const f = [b.x, b.z]; const dx = s.to[0] - f[0], dz = s.to[1] - f[1]; const d = Math.hypot(dx, dz); const ux = dx / d, uz = dz / d;
    let v;
    if (s.lob) v = [ux * d / s.T, 0.5 * 9.8 * s.T, uz * d / s.T];
    else { const v0 = d * 0.9 / (1 - Math.exp(-0.9 * s.T)); v = [ux * v0, 0.0, uz * v0]; }
    ev.push({ t: s.t, p: [b.x, b.y, b.z], v });
    wps[s.k].push([s.t, f[0] - ux * 0.5, f[1] - uz * 0.5]);
    kicks.push({ t: s.t, k: s.k, ux, uz });
    from = f;
  }
  // follow-ups: other players drift towards where the ball lands
  PLAYERS.forEach((p, i) => {
    const w = wps[i]; const last = w[w.length - 1];
    w.push([last[0] + 1.2, last[1] + (i % 2 ? 0.7 : -0.7) * 1.0, last[2] + (i % 2 ? -1.0 : 1.2)]);
    w.push([last[0] + 3, last[1] - 0.8 + i * 0.3, last[2] + 0.5 * (i % 3 - 1)]);
    // fix: waypoint format [t,x,z]; the two pushes above need times
    w[w.length - 2] = [last[0] + 1.1, w[w.length - 2][1], w[w.length - 2][2]];
    w[w.length - 1] = [last[0] + 2.6, w[w.length - 1][1], w[w.length - 1][2]];
    w.sort((a, b) => a[0] - b[0]);
  });
  // add approach waypoints so everybody keeps moving
  PLAYERS.forEach((p, i) => { const w = wps[i]; for (const s of SCRIPT) { const to = ballAt(s.t + s.T, ev).pos; if (s.k !== i && i % 2 === (s.k + 1) % 2) w.push([s.t + s.T * 0.8, to.x + (i - 2.5) * 0.45, to.z + (i % 3 - 1) * 0.6]); } w.sort((a, b) => a[0] - b[0]); });
  return { ev, wps, kicks };
}
const posAt = (w, t) => {
  if (t <= w[0][0]) return [w[0][1], w[0][2]];
  for (let i = 0; i < w.length - 1; i++) if (t <= w[i + 1][0]) { const k = smooth((t - w[i][0]) / Math.max(1e-3, w[i + 1][0] - w[i][0])) * 0.5 + 0.5 * ((t - w[i][0]) / Math.max(1e-3, w[i + 1][0] - w[i][0])); return [lerp(w[i][1], w[i + 1][1], k), lerp(w[i][2], w[i + 1][2], k)]; }
  return [w[w.length - 1][1], w[w.length - 1][2]];
};
function match(scene, M, n = 6) {
  const ps = PLAYERS.slice(0, n).map((p, i) => { const s = guy(scene, p.side, p.seed, p.hat); return { s, i, ...p }; });
  const bl = ball(0.14, 'leather'); scene.add(bl);
  return {
    ps, bl,
    at(t) {
      const b = ballAt(t, M.ev); bl.position.copy(b.pos); bl.userData.spin.rotation.set(0.5 * b.roll, 0.3, -b.roll);
      ps.forEach(p => {
        const w = M.wps[p.i]; const [x, z] = posAt(w, t); const [x2, z2] = posAt(w, t + 0.06); const [x0, z0] = posAt(w, t - 0.06);
        const vx = (x2 - x0) / 0.12, vz = (z2 - z0) / 0.12; const sp = Math.hypot(vx, vz);
        let ry = sp > 0.5 ? Math.atan2(vx, vz) : Math.atan2(b.pos.x - x, b.pos.z - z);
        let pose;
        const kk = M.kicks.find(k => k.k === p.i && t > k.t - 0.32 && t < k.t + 0.55);
        if (kk) { ry = Math.atan2(kk.ux, kk.uz); pose = kick(clamp((t - (kk.t - 0.32)) / 0.7), 1); }
        else if (sp > 0.5) pose = walk(t * 2 * PI * (0.9 + clamp(sp / 5) * 1.4) + p.i, clamp(0.7 + sp * 0.25, 0.8, 1.7), { lean: clamp(sp * 0.04, 0, 0.2) });
        else pose = idle(t, p.seed, { look: 0.2 });
        p.s.setPose(pose); p.s.root.position.set(x, groundH(x, z) + 0.06, z); p.s.root.rotation.y = ry;
        face(p.s, t, p.seed, { mouth: 0.3 + 0.2 * Math.sin(t * 6 + p.i), smile: 0.8, brow: 0.2 });
      });
      return b;
    },
  };
}
let _M; const MATCH = () => (_M = _M || buildMatch());

export function s9a(ctx) {
  const { w, scene, sn, c } = base('grey', ctx, { shadow: 9, snowOpts: { wind: 0.2, speed: 0.5, count: 900 } });
  const m = match(scene, MATCH());
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 9);
      const b = m.at(t);
      const cx = key(t, [[31.34, [-4.3, 1.1, 5.6]], [33.9, [2.0, 1.3, 5.2]]]);
      const lk = [b.pos.x * 0.6, 0.75, b.pos.z * 0.6];
      lookAt(c, cx, lk, 0, 44);
      sn.tick(t, c);
      return { bloom: 0.3, exposure: 1.02, sat: 0.9, tint: [1.0, 1.0, 1.02], vig: 0.35 };
    },
  };
}
export function s9b(ctx) {
  const { w, scene, sn, c } = base('grey', ctx, { shadow: 9, snowOpts: { wind: 0.2, speed: 0.5, count: 900 } });
  const m = match(scene, MATCH());
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 9);
      const b = m.at(t);
      const ang = lerp(0.2, 2.2, easeInOut((t - 33.9) / 2.4));
      const cx = [Math.sin(ang) * 4.6 - 0.2, 0.5, Math.cos(ang) * 4.6];
      lookAt(c, cx, [b.pos.x * 0.7, 0.55, b.pos.z * 0.7], 0, 40);
      sn.tick(t, c);
      return { bloom: 0.3, exposure: 1.02, sat: 0.9, tint: [1.0, 1.0, 1.02], vig: 0.4 };
    },
  };
}

// ============ 10a. rubber ball keepy-uppy ============
export function s10a(ctx) {
  const { w, scene, sn, c } = base('grey', ctx, { shadow: 7, snowOpts: { wind: 0.2, speed: 0.5, count: 900 } });
  const X0 = 0.6, Z0 = -5.5;
  const J = guy(scene, 'brit', 601, 'cap'); putGround(J, X0, Z0, PI / 2);
  const watchers = [[X0 - 0.2, Z0 - 1.5, 0], [X0 + 1.6, Z0 - 2.0, 0], [X0 + 2.2, Z0 - 0.3, 0]].map((p, i) => { const s = guy(scene, i % 2 ? 'brit' : 'germ', 610 + i); putGround(s, p[0], p[1], Math.atan2(X0 + 0.3 - p[0], Z0 - p[1])); return { s, seed: 610 + i }; });
  const bl = ball(0.1, 'rubber'); scene.add(bl);
  const ev = [{ t: 0, p: [X0 + 0.4, groundH(X0 + 0.4, Z0) + 0.1, Z0], v: [0, 0, 0] }];
  const kicks = [36.35];
  let tk = 36.35;
  for (let i = 0; i < 4; i++) { const b = ballAt(tk, ev).pos; ev.push({ t: tk, p: [b.x, Math.max(b.y, 0.35), b.z], v: [(X0 + 0.38 - b.x) * 0.5, 3.1, (Z0 - b.z) * 0.5 + 0.0] }); tk += 0.64; kicks.push(tk); }
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(X0, 0, Z0), 7);
      const b = ballAt(t, ev); bl.position.copy(b.pos); bl.userData.spin.rotation.set(t * 3, 0, 1);
      const k = kicks.find(k => t > k - 0.22 && t < k + 0.3);
      let pose;
      if (k) { const u = clamp((t - (k - 0.22)) / 0.52); const bump = Math.sin(u * PI); pose = idle(t, 601); pose.rHip = [-0.85 * bump, 0, -0.05]; pose.rKn = [1.35 * bump, 0, 0]; pose.rAn = [0.3 * bump, 0, 0]; pose.lKn = [0.1, 0, 0]; pose.lSh = [0.2, 0, 0.7]; pose.rSh = [0.2, 0, -0.7]; pose.chest = [-0.1 * bump, 0, 0]; }
      else { pose = idle(t, 601); pose.lSh = [0.2, 0, 0.6]; pose.rSh = [0.2, 0, -0.6]; }
      pose.head = [-0.35, 0, 0]; pose.neck = [-0.1, 0, 0];
      J.setPose(pose); face(J, t, 601, { mouth: 0.35, smile: 1, brow: 0.5 });
      watchers.forEach(o => { const p = idle(t, o.seed, { look: 0 }); p.lSh = [0.3, 0, 0.3]; p.head = [-0.3 + 0.05 * Math.sin(t * 12 + o.seed), 0, 0]; p.chest = [-0.05, 0, 0]; o.s.setPose(p); face(o.s, t, o.seed, { mouth: 0.7 * Math.abs(Math.sin(t * 7 + o.seed)), smile: 1, brow: 0.6 }); });
      const ang = lerp(-0.7, 0.35, smooth((t - 36.3) / 1.8));
      const cp = [X0 + 0.3 + Math.sin(ang) * 3.0, 0.7, Z0 + Math.cos(ang) * 3.0];
      lookAt(c, cp, [X0 + 0.3, 0.8, Z0], 0, 44);
      sn.tick(t, c);
      return { bloom: 0.3, exposure: 1.02, sat: 0.95, tint: [1.0, 1.0, 1.02] };
    },
  };
}

// ============ 10b. straw bundle, slow motion ============
export function s10b(ctx) {
  const { w, scene, sn, c } = base('grey', ctx, { shadow: 7, snowOpts: { wind: 0.2, speed: 0.4, count: 900 } });
  const Z0 = 5.5;
  const A = guy(scene, 'germ', 701, 'pickel'), B = guy(scene, 'brit', 702, 'cap'); putGround(A, -1.8, Z0, PI / 2); putGround(B, 1.8, Z0 + 0.3, -PI / 2);
  const bl = ball(0.15, 'straw'); scene.add(bl);
  const KT = 38.28;
  const p0 = [-1.25, groundH(-1.25, Z0) + 0.15, Z0 + 0.1], p1 = [1.2, 0.3, Z0 + 0.3];
  const dtt = 0.8; const v = [(p1[0] - p0[0]) / dtt, 0.5 * 9.8 * dtt * 0.6, (p1[2] - p0[2]) / dtt];
  const ev = [{ t: 0, p: p0, v: [0, 0, 0] }, { t: KT, p: p0, v }];
  const spk = sparks(40, { speed: 1.6, spread: 1.6, gravity: -3.5, life: 0.8, color: [1, 0.8, 0.35], size: 0.06, seed: 3, dir: V(0.3, 1, 0) }); scene.add(spk);
  const warp = t => { const a = 38.1, rate = 0.5; return t < a ? t : a + (t - a) * rate; };
  return {
    scene, camera: c,
    update(tr) {
      const t = warp(tr);
      w.focus(V(0, 0, Z0), 7);
      const b = ballAt(t, ev); bl.position.copy(b.pos); bl.userData.spin.rotation.set(t * 8, t * 5, 0);
      spk.position.set(p0[0], p0[1], p0[2]); spk.update(t - KT);
      const ku = clamp((t - (KT - 0.32)) / 0.7);
      A.setPose(t < KT - 0.32 ? idle(t, 701, { lean: 0.05 }) : kick(ku, 1)); B.setPose(idle(t, 702, { look: 0.3 }));
      const rc = clamp(range(t, KT + 0.3, KT + 0.8)); const pb = B.j.rSh; // B watches, reaches to trap
      face(A, t, 701, { mouth: 0.4, smile: 1 }); face(B, t, 702, { mouth: 0.5, smile: 1, brow: 0.6 });
      const cp = key(tr, [[38.1, [-0.4, 0.45, Z0 + 4.2]], [39.33, [0.9, 0.55, Z0 + 3.6]]]);
      lookAt(c, cp, [b.pos.x * 0.7, 0.65, Z0 + 0.15], 0, 44);
      sn.tick(tr, c);
      return { bloom: 0.35, exposure: 1.02, sat: 0.95, tint: [1.0, 1.0, 1.02] };
    },
  };
}

// ============ 11. the legend grows: ghost goalposts and referee ============
function ghostify(root, mat) { root.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = false; } }); }
function goal(mat) {
  const g = new THREE.Group();
  const cyl = (r, h, pos, rot) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), mat); m.position.set(...pos); m.rotation.set(...rot); g.add(m); };
  cyl(0.07, 2.44, [-3.66, 1.22, 0], [0, 0, 0]); cyl(0.07, 2.44, [3.66, 1.22, 0], [0, 0, 0]); cyl(0.07, 7.32, [0, 2.44, 0], [0, 0, PI / 2]);
  const pts = [];
  for (let x = -3.66; x <= 3.67; x += 0.5) pts.push(x, 2.44, -0.1, x, 0, -1.6);
  for (let y = 0; y <= 2.44; y += 0.4) pts.push(-3.66, y, 0, -3.66, y, -1.6, 3.66, y, 0, 3.66, y, -1.6, -3.66, y, -1.6, 3.66, y, -1.6);
  for (let z = 0; z >= -1.6; z -= 0.4) pts.push(-3.66, 2.44, z, 3.66, 2.44, z);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const ln = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  g.add(ln); g.userData.net = ln;
  return g;
}
export function s11(ctx) {
  const { w, scene, sn, c } = base('grey', ctx, { shadow: 12, snowOpts: { wind: 0.2, speed: 0.5, count: 1300 } });
  const M = MATCH(); const m = match(scene, M, 4);
  const gm = new THREE.MeshBasicMaterial({ color: 0xffe3a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const G1 = goal(gm), G2 = goal(gm); G1.position.set(0, groundH(0, -9), -9); G2.position.set(0, groundH(0, 9), 9); G2.rotation.y = PI;
  const ref = makeSoldier({ side: 'germ', seed: 801, hat: 'fcap' }); ghostify(ref.root, gm);
  const refG = new THREE.Group(); refG.add(ref.root); scene.add(G1, G2, refG);
  const dust = embers(scene, { center: [0, 0, 0], size: [10, 5, 22], count: 220, color: [1.0, 0.85, 0.5], rise: 0.9, px: ctx.H * 1.4 });
  const ghosts = [G1, G2, refG];
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 16);
      // keep the solid game going: replay the script clock modulo its length
      m.at(31.6 + ((t - 39.33) % 5.5));
      const fadeIn = smooth(range(t, 40.2, 41.6)), refIn = smooth(range(t, 41.15, 42.1));
      const grow = 1 + 0.55 * easeOut(range(t, 43.05, 44.0)); const fl = 0.75 + 0.25 * Math.sin(t * 31) * Math.sin(t * 13);
      const dis = smooth(range(t, 44.3, 45.4));
      const glitch = range(t, 44.0, 45.4) * (Math.sin(t * 57) > 0.2 ? 1 : 0);
      gm.opacity = (fadeIn * 0.55) * fl * (1 - dis) * (1 - 0.5 * glitch);
      G1.scale.setScalar(grow); G2.scale.setScalar(grow);
      ref.root.position.set(0, 0, 0);
      refG.position.set(2.4, groundH(2.4, 0.5) + 0.06, 0.5); refG.scale.setScalar(grow * (0.7 + 0.3 * refIn));
      const wph = (t - 41.15) * 2 * PI * 1.0; const p = walk(wph, 0.9); p.rSh = [-2.7, 0, -0.45]; p.rEl = [-0.5, 0, 0]; ref.setPose(p); ref.face(0.5, 0.2, 0.2, 0);
      refG.rotation.y = -0.6 + Math.sin(t) * 0.3;
      ghosts.forEach(g => { g.visible = gm.opacity > 0.002; G1.userData.net.material.opacity = 0.45 * fl; });
      refG.visible = refIn > 0.01 && dis < 0.999;
      dust.visible = t > 44.0; dust.position.set(0, 0, 0); dust.tick(t - 44);
      const k = range(t, 39.33, 45.46); const e = easeInOut(k);
      const cp = [lerp(-3.6, 0, e), lerp(0.9, 10.5, e), lerp(4.4, 19, e)];
      lookAt(c, cp, [lerp(0.4, 0, e), lerp(0.9, 0.2, e), lerp(0, -3, e)], 0, lerp(42, 48, e));
      sn.tick(t, c);
      return { bloom: 0.6, exposure: 1.0, sat: lerp(0.85, 0.6, e), tint: [1.0, 1.0, 1.03], vig: 0.45 };
    },
  };
}

// ============ 12. back to the trenches; the guns start again ============
export function s12(ctx) {
  const { w, scene, sn, c } = base('dim', ctx, { shadow: 12, snowOpts: { wind: 0.7, speed: 0.8, count: 1300 } });
  const group = [];
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 'germ' : 'brit'; const s = guy(scene, side, 900 + i); const sg = side === 'brit' ? -1 : 1;
    group.push({ s, side, sg, z: -3.0 + (i >> 1) * 1.0 + (i % 2) * 0.4, x0: sg * (1.2 + (i % 3) * 0.7), x1: sg * (7.3 + (i % 2) * 0.2), seed: 900 + i, d: (i >> 1) * 0.1 });
  }
  const flash = glowSprite(0xffb070, 9); flash.position.set(-11, 2, -34); scene.add(flash);
  const flash2 = glowSprite(0xffe0b0, 2.5); flash2.position.set(-11, 2, -34); scene.add(flash2);
  const fl = addLight(scene, 0xffb070, 0, 90, 1.2); fl.position.set(-4, 4, -10);
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 12);
      const k = t - 45.46;
      group.forEach(g => {
        const e = clamp((k - g.d) / 2.4); const x = lerp(g.x0, g.x1, easeInOut(e) * 0.5 + e * 0.5);
        const ph = (k - g.d) * 2 * PI * 0.9 + g.seed;
        const p = walk(ph, 0.75, { lean: 0.12, arms: 0.5 }); p.neck = [0.45, 0, 0]; p.head = [0.2, 0, 0]; p.chest = [0.2, 0, 0];
        g.s.setPose(e < 1 ? p : idle(t, g.seed, { lean: 0.15 }));
        const gx = x; g.s.root.position.set(gx, groundH(gx, g.z) + 0.06, g.z); g.s.root.rotation.y = g.sg > 0 ? PI / 2 : -PI / 2;
        face(g.s, t, g.seed, { sad: 1, brow: -0.2 });
      });
      const sd = t - 47.26; const f = sd < 0 ? 0 : Math.exp(-sd * 4.5);
      flash.material.opacity = f; flash2.material.opacity = f; flash.visible = flash2.visible = sd >= 0; fl.intensity = 1200 * f;
      const sh = shake(t, 0.6 + (sd > 0 ? 14 * Math.exp(-sd * 5) : 0));
      const cp = key(t, [[45.46, [0.4, 3.0, 10.5]], [47.97, [0.4, 2.2, 9.3]]]);
      lookAt(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2]], [0, 1.0, 0], 0, 50);
      sn.tick(t, c);
      return { bloom: 0.5 + 0.7 * f, exposure: 1.0 + 0.12 * f, sat: 0.75, tint: [1.02, 0.98, 1.05], vig: 0.5 };
    },
  };
}

// ============ 13. the ball in the snow ============
export function s13(ctx) {
  const { w, scene, sn, c } = base('dusk', ctx, { shadow: 12, snowOpts: { wind: 0.6, speed: 0.6, count: 1500 } });
  const bx = -0.3, bz = 1.0;
  const bl = ball(0.14, 'leather'); bl.position.set(bx, groundH(bx, bz) + 0.13, bz); bl.userData.spin.rotation.set(0.6, 0.8, 0.2); scene.add(bl);
  const tree = fir(0.8, 7); tree.position.set(0.55, groundH(0.55, 0.7) - 0.02, 0.7); scene.add(tree);
  const tl = addLight(scene, 0xffa650, 5, 6, 1.8); tl.position.set(0.5, groundH(0.5, 0.7) + 0.7, 0.8);
  const far = [-6, -3, 0, 3, 6].map((z, i) => { const f = fir(1.1, 8); const x = trenchX('germ', z) - 1.4; f.position.set(x, groundH(x, z) + 0.36, z); scene.add(f); return f; });
  const em = embers(scene, { center: [0.5, 0, 0.7], size: [1.5, 3, 1.5], count: 40, color: [1.0, 0.7, 0.35], rise: 0.3, px: ctx.H * 1.4 });
  const em2 = embers(scene, { center: [6.6, 0, 0], size: [3, 5, 14], count: 80, color: [1.0, 0.7, 0.35], rise: 0.3, px: ctx.H * 1.4 });
  const lan = [-6, -2, 2, 6].map(z => { const s = glowSprite(0xffd9a0, 0.5); const x = trenchX('brit', z) + 1.3; s.position.set(x, groundH(x, z) + 0.6, z); scene.add(s); return s; });
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0.5), 12);
      const k = (t - 47.97) / 4.14; const e = easeInOut(clamp(k));
      const cp = [lerp(-1.1, -1.5, e), lerp(0.2, 8.2, e), lerp(2.0, 13.5, e)];
      const lk = [lerp(-0.2, 0, e), lerp(0.2, 0.3, e), lerp(1.0, -2.0, e)];
      const sh = shake(t, 0.5);
      lookAt(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2]], lk, 0, lerp(38, 46, e));
      tree.userData.flicker(t, 1); far.forEach(f => f.userData.flicker(t, 1)); tl.intensity = 5 * (0.85 + 0.15 * Math.sin(t * 8));
      lan.forEach((s, i) => s.material.opacity = 0.7 + 0.3 * Math.sin(t * 4 + i));
      em.tick(t); em2.tick(t); sn.tick(t, c);
      const d = c.position.distanceTo(bl.position);
      return { dof: k < 0.35 ? { focus: d, aperture: 0.0035 * (1 - k / 0.35), maxblur: 0.012 } : null, bloom: 0.8, exposure: 1.05, sat: 0.95, tint: [1.0, 0.99, 1.03], vig: 0.4 };
    },
  };
}
