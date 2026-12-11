import { THREE, PI, makeWorld, snow, groundH, trenchX, FLOOR, guy, putGround, face, trenchGuys, watchPose, base, lookAt, key, addLight, idle, blinkAt, SING, kf, shake, smooth, range, clamp, lerp, easeOut, easeInOut, V } from './common.js';
import { walk, kick, climb, lerpPose } from './motion.js';
import { ball, ballAt, ladder, fir, embers, flareSprite } from './world.js';
import { glowSprite, sparks } from './props.js';
import { ikArm } from './anim.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

let FONT = null;
export const READY = fetch('./node_modules/three/examples/fonts/helvetiker_bold.typeface.json').then(r => r.json()).then(j => { FONT = new FontLoader().parse(j); });

// ============ 1. HOOK: a ball rolls through no-man's-land and is kicked at the lens ============
export function s1(ctx) {
  const { w, scene, sn, c } = base('dusk', ctx, { shadow: 9, snowOpts: { wind: 0.9, speed: 0.6, count: 1000 } });
  w.focus(V(0.5, 0, 0.3), 9);
  const kicker = guy(scene, 'germ', 4, 'pickel'); putGround(kicker, 1.55, 0.1, -PI / 2);
  const crowd = trenchGuys(scene, 'germ', [-5.2, -3.4, -1.9, -0.6, 0.9, 2.4, 4.0, 5.6], { seed0: 7 });
  const bl = ball(0.14, 'leather'); scene.add(bl);
  const ev1 = { t: 0, p: [-1.2, groundH(-1.2, 0) + 0.14, 0], v: [2.45, 0, 0] };
  const camPos = t => key(t, [[0, [-2.5, 0.2, 0.5]], [1.0, [-1.8, 0.28, 0.65]], [2.0, [-2.4, 0.8, 1.6]], [3.33, [-3.2, 1.2, 0.8]]]);
  const KT = 2.06, p2 = ballAt(KT, [ev1]).pos;
  const tgt = V(...camPos(2.74)).add(V(0.12, 0.0, -0.1)), dtt = 2.74 - KT;
  const v2 = tgt.clone().sub(p2).multiplyScalar(1 / dtt); v2.y += 4.9 * dtt;
  const ev = [ev1, { t: KT, p: p2.toArray(), v: v2.toArray() }];
  return {
    scene, camera: c,
    update(t) {
      const b = ballAt(t, ev); bl.position.copy(b.pos); bl.userData.spin.rotation.set(0.4 * b.roll, 0, -b.roll);
      const cp = camPos(t); const sh = shake(t, 0.7);
      const bp = b.pos.clone();
      let look = bp.clone().add(V(0, 0.04, 0));
      look.lerp(V(1.3, 0.85, 0.1), smooth(range(t, 1.35, 2.0)));
      look.lerp(bp, smooth(range(t, 2.2, 2.6)));
      lookAt(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2]], look.toArray(), 0, 38);
      const u = (t - 1.7) / 0.72;
      kicker.setPose(t < 1.7 ? idle(t, 1, { lean: 0.05 }) : kick(clamp(u), 1));
      face(kicker, t, 4, { mouth: 0.1, brow: 0.6 });
      crowd.forEach((g, i) => { g.s.setPose(watchPose(t, g.seed, { look: -0.15 })); face(g.s, t, g.seed, { brow: 0.5 }); });
      sn.tick(t, c);
      const d = c.position.distanceTo(bp);
      return { dof: t < 1.9 ? { focus: d, aperture: 0.0045, maxblur: 0.012 } : null, bloom: 0.5, exposure: 1.1, sat: 0.95, tint: [1.04, 1.0, 0.95] };
    },
  };
}

// ============ 2. war: flight through a trench, flare, shell, 3D "1914" ============
export function s2(ctx) {
  const { w, scene, sn, c } = base('night', ctx, { shadow: 16, snowOpts: { wind: 1.2, speed: 1.0, count: 1500 } });
  const zs = [-14.5, -12.4, -10.1, -8.2, -6.0, -4.1, -2.0, 0.3];
  const crowd = trenchGuys(scene, 'brit', zs, { seed0: 20 });
  const flare = flareSprite(5); flare.position.set(-3, 15, -4); scene.add(flare);
  const fl = addLight(scene, 0xfff0c8, 900, 0, 2); fl.position.copy(flare.position);
  const shellL = addLight(scene, 0xff8a40, 0, 60, 1.6); shellL.position.set(2, 3, -10);
  const shellS = glowSprite(0xffa050, 9); shellS.position.set(2, 2, -10); scene.add(shellS);
  const shellS2 = glowSprite(0xffe8c0, 3); shellS2.position.set(2, 2, -10); scene.add(shellS2);
  const spk = sparks(70, { speed: 7, spread: 1.4, gravity: -9, life: 1.2, color: [1, 0.6, 0.2], size: 0.14, seed: 5, dir: V(0, 1, 0) }); spk.position.set(2, 0.2, -10); scene.add(spk);
  const hor = []; for (let i = 0; i < 4; i++) { const s = glowSprite(0xff9a50, 14); s.position.set(i % 2 ? -50 : 50, 3, -30 + i * 20); scene.add(s); hor.push(s); }
  let txt = null; console.warn('s2 font', !!FONT);
  if (FONT) {
    const g = new TextGeometry('1914', { font: FONT, size: 0.95, depth: 0.4, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 2 });
    g.computeBoundingBox(); g.translate(-(g.boundingBox.max.x + g.boundingBox.min.x) / 2, 0, -0.2);
    txt = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xb9bdc6, roughness: 0.55, metalness: 0.25 })); txt.castShadow = true;
    scene.add(txt);
  }
  const camPos = t => {
    if (t < 4.5) { const z = lerp(-17.5, -4.2, easeInOut(range(t, 3.33, 4.5))); return [trenchX('brit', z) + 0.05, FLOOR + 1.35, z]; }
    return key(t, [[4.5, [trenchX('brit', -4.2) + 0.05, FLOOR + 1.35, -4.2]], [5.15, [-9.6, 1.1, -3.9]], [6.28, [-8.4, 1.35, -1.9]]]);
  };
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(-4, 0, -4), 16);
      const cp = camPos(t); const sh = shake(t, 1.0 + 6 * Math.exp(-Math.max(0, t - 3.95) * 5) * (t > 3.95 ? 1 : 0));
      const flyL = key(t, [[3.33, [trenchX('brit', -17) + 0.5, FLOOR + 1.4, -13.5]], [4.5, [trenchX('brit', -4) + 0.6, FLOOR + 1.4, -1.5]]]);
      let look;
      if (t < 4.5) { const z = camPos(t)[2]; look = [trenchX('brit', z + 3) + 0.55, FLOOR + 1.3, z + 3]; }
      else look = key(t, [[4.5, [trenchX('brit', -1) + 0.55, FLOOR + 1.3, -1.0]], [5.2, [-3.0, 1.0, -1.0]], [6.28, [-0.6, 0.8, 0.0]]]);
      lookAt(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2] + sh[2]], look, 0, key(t, [[3.33, 62], [4.5, 55], [5.5, 46], [6.28, 50]]));
      crowd.forEach((g, i) => { g.s.setPose(watchPose(t, g.seed, { cold: 0.8, look: 0.2 })); face(g.s, t, g.seed, { brow: 0.3, sad: 0.4 }); });
      const fo = clamp(range(t, 3.33, 3.6)); const fk = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7);
      flare.position.y = 15 - (t - 3.33) * 1.1; fl.position.copy(flare.position); fl.intensity = 700 * fk * fo; flare.userData.set(fk * fo);
      const sd = t - 3.92; const sf = sd < 0 ? 0 : Math.exp(-sd * 5);
      shellL.intensity = 1500 * sf; shellS.material.opacity = sf; shellS2.material.opacity = sf * 1.5; shellS.visible = shellS2.visible = sd >= 0; spk.update(sd);
      hor.forEach((s, i) => { const k = Math.max(0, Math.sin(t * 5 + i * 2.1)); s.material.opacity = k * k * 0.6; });
      if (txt) { const r = easeOut(range(t, 4.3, 5.5)); txt.position.set(-0.5, groundH(-0.5, 0) - 1.4 * (1 - r), 0); txt.rotation.set(0, -PI / 2, (1 - r) * 0.2); txt.visible = r > 0.001; }
      sn.tick(t, c);
      return { bloom: 0.6, exposure: 1.2, sat: 0.9, tint: [0.96, 1.0, 1.08], vig: 0.4 };
    },
  };
}

// ============ 3. Christmas Eve: listening from the British trench ============
export function s3(ctx) {
  const { w, scene, sn, c } = base('night', ctx, { shadow: 10, snowOpts: { wind: 0.5, speed: 0.6, count: 1100 } });
  const zs = [-3.6, -1.9, 0, 1.9, 3.7];
  const crowd = trenchGuys(scene, 'brit', zs, { seed0: 31, hats: { 2: 'cap' } });
  const hero = crowd[2];
  // distant glow of German trench
  const lights = [];
  for (let i = 0; i < 11; i++) { const z = -8 + i * 1.6 + (i % 3) * 0.2; const s = glowSprite(i % 2 ? 0xffb050 : 0xffd080, 0.55 + (i % 3) * 0.18); const x = trenchX('germ', z) - 1.0; s.position.set(x, groundH(x, z) + 0.9 + (i % 4) * 0.12, z); scene.add(s); lights.push(s); }
  const trees = [-2.4, 1.0, 4.2].map(z => { const f = fir(1.25, 8); const x = trenchX('germ', z) - 1.4; f.position.set(x, groundH(x, z) + 0.4, z); scene.add(f); return f; });
  const em = embers(scene, { center: [6.5, 0, 0], size: [3, 6, 14], count: 100, color: [1.0, 0.65, 0.3], rise: 0.35, px: ctx.H * 1.4 });
  const em2 = embers(scene, { center: [-2, 0, 0], size: [10, 4, 14], count: 50, color: [0.7, 0.85, 1.0], rise: 0.15, px: ctx.H * 1.4 });
  const hx = hero.base.x, hz = hero.base.z;
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(-7, 0, 0), 10);
      const cp = key(t, [[6.28, [-9.6, 0.95, -4.6]], [8.3, [-9.4, 1.0, -0.8]], [8.9, [-6.0, 1.05, -0.9]], [10.1, [-6.35, 1.08, -0.45]], [12.57, [-8.5, 2.1, 1.0]]]);
      const lk = key(t, [[6.28, [-6.5, 1.0, -1.0]], [8.3, [3, 1.0, 0.6]], [8.9, [hx, 1.08, hz]], [10.1, [hx, 1.08, hz + 0.03]], [10.6, [4.5, 1.2, 0.3]], [12.57, [8, 0.9, 0]]]);
      const sh = shake(t, 0.8);
      lookAt(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2]], lk, 0, key(t, [[6.28, 48], [8.3, 44], [9.3, 30], [10.1, 28], [12.57, 46]]));
      crowd.forEach((g, i) => {
        const aw = clamp(range(t, 6.7 + i * 0.35, 8.0 + i * 0.35));
        const p = watchPose(t, g.seed, { cold: 0.4, look: 0, lean: 0.06 + 0.1 * aw });
        p.neck = [0.0 - 0.06 * aw, (i === 2 ? 0.2 : 0.05) * aw, 0.15 * aw]; p.head = [0.0, 0.0, 0.1 * aw];
        g.s.setPose(p);
        face(g.s, t, g.seed, { mouth: 0.15 * aw + (i === 2 ? 0.12 : 0), brow: 1.1 * aw, sad: 0.0 });
      });
      trees.forEach(f => f.userData.flicker(t, 1));
      lights.forEach((s, i) => { s.material.opacity = (0.65 + 0.35 * Math.sin(t * 3 + i * 1.7)) * clamp(range(t, 6.3 + i * 0.1, 7.4 + i * 0.1)); });
      em.tick(t); em2.tick(t); sn.tick(t, c);
      const d = c.position.distanceTo(V(hx, 1.08, hz));
      return { dof: t > 8.6 && t < 10.6 ? { focus: d, aperture: 0.0022, maxblur: 0.008 } : null, bloom: 0.75, exposure: 1.2, sat: 0.95, tint: [0.98, 1.0, 1.06], vig: 0.4 };
    },
  };
}

// ============ 4. German candle trees ============
export function s4(ctx) {
  const { w, scene, sn, c } = base('night', ctx, { shadow: 10, snowOpts: { wind: 0.4, speed: 0.5, count: 1100 } });
  const tz = [-3.0, -0.9, 1.1, 3.2];
  const trees = tz.map((z, i) => { const f = fir(1.0 + (i % 2) * 0.25, 9); const x = trenchX('germ', z) - 1.32; f.position.set(x, groundH(x, z) + 0.36, z); scene.add(f); return f; });
  const lights = tz.map((z, i) => { const l = addLight(scene, 0xffa650, 7, 7, 1.8); const x = trenchX('germ', z) - 1.5; l.position.set(x, groundH(x, z) + 1.1, z); return l; });
  const crowd = trenchGuys(scene, 'germ', [-4.1, -2.0, 0.1, 2.2, 4.3], { seed0: 40, hats: { 0: 'pickel', 1: 'fcap', 2: 'pickel', 3: 'fcap', 4: 'pickel' } });
  const em = embers(scene, { center: [6.3, 0, 0], size: [3, 5, 12], count: 110, color: [1.0, 0.65, 0.3], rise: 0.4, px: ctx.H * 1.4 });
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(6.5, 0, 0), 10);
      const cp = key(t, [[12.57, [3.7, 0.6, -4.4]], [14.8, [4.3, 0.75, 0.2]], [16.93, [4.0, 1.5, 3.4]]]);
      const lk = key(t, [[12.57, [8, 1.0, -2.3]], [14.8, [8, 1.0, 0.9]], [16.93, [8, 1.35, 1.2]]]);
      const sh = shake(t, 0.6);
      lookAt(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2]], lk, 0, 42);
      crowd.forEach((g, i) => {
        const p = watchPose(t, g.seed, { cold: 0.2, lean: 0.05 }); const s = SING(t, g.seed);
        p.neck = [-0.05, -0.15 + 0.1 * Math.sin(t * 1.5 + i), 0.0]; p.head = [-0.08, 0, 0.06 * Math.sin(t * 2 + i)];
        if (i === 2) { const wv = smooth(range(t, 15.55, 15.9)); p.rSh = [-2.7 * wv - 0.8 * (1 - wv), 0, -0.2 - 0.5 * wv]; p.rEl = [-0.4 - 0.5 * Math.sin(t * 9) * wv, 0, 0]; }
        g.s.setPose(p); face(g.s, t, g.seed, { mouth: s, brow: 0.2, smile: 0.5 });
      });
      trees.forEach((f, i) => f.userData.flicker(t, 1));
      lights.forEach((l, i) => l.intensity = 7 * (0.85 + 0.15 * Math.sin(t * 8 + i * 2)));
      em.tick(t); sn.tick(t, c);
      return { bloom: 0.9, exposure: 1.2, sat: 1.0, tint: [1.0, 0.99, 1.04], vig: 0.4 };
    },
  };
}

// ============ 5a. dawn: climbing out of the trench ============
export function s5a(ctx) {
  const { w, scene, sn, c } = base('dawn', ctx, { shadow: 8, snowOpts: { wind: 0.3, speed: 0.4, count: 700 } });
  const tx = trenchX('brit', 0), lx = tx + 1.12;
  const lad = ladder(2.2); lad.position.set(lx - 0.1, FLOOR, 0); lad.rotation.set(0, PI / 2, 0); lad.rotation.order = 'YXZ';
  const lg = new THREE.Group(); lg.position.set(lx - 0.3, FLOOR, 0); lg.add(lad); lad.position.set(0, 0, 0); lad.rotation.set(0, PI / 2, 0); lg.rotation.z = -0.3; scene.add(lg);
  const climber = guy(scene, 'brit', 61, 'cap');
  const waiters = [-1.3, 1.4].map((z, i) => { const s = guy(scene, 'brit', 70 + i, i ? 'wool' : 'cap'); s.root.position.set(tx + 0.1, FLOOR + 0.06, z); s.root.rotation.y = PI / 2 + (i ? 0.5 : -0.5); return { s, z, seed: 70 + i }; });
  const rf = rifle_(scene);
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(tx + 1, 0, 0), 8);
      const k = (t - 17.3) / 2.2, ph = k * 6.0 * 1.0; const hgt = clamp(k) * 2.55;
      // ladder: top at ~ y=FLOOR+2.2, leaning toward +x with angle 0.3
      climber.root.position.set(lx - 0.3 - 0.52 + Math.sin(0.3) * hgt * 0.0, FLOOR + 0.02 + hgt, 0);
      climber.root.position.x = lx - 0.62 + hgt * 0.29 * 0.99 * 0.0 + hgt * Math.tan(0.3) * 0.99 - 0.0;
      climber.root.rotation.y = PI / 2;
      const over = smooth(range(t, 19.0, 19.7));
      const cp = key(t, [[16.93, [tx - 0.9, FLOOR + 0.35, -1.5]], [18.5, [tx - 1.5, FLOOR + 1.1, -2.2]], [19.7, [tx - 2.6, 1.2, -2.0]]]);
      const lk = key(t, [[16.93, [lx - 0.2, FLOOR + 0.9, 0.1]], [18.5, [lx + 0.1, FLOOR + 2.0, 0]], [19.7, [lx + 1.0, 0.9, 0.2]]]);
      lookAt(c, cp, lk, 0, 46);
      const p = climb(ph); const thr = smooth(range(t, 19.2, 19.7));
      p.rSh = [lerp(p.rSh[0], -0.4, thr), 0, lerp(p.rSh[2], -0.3, thr)]; p.rEl = [lerp(p.rEl[0], -0.5, thr), 0, 0];
      climber.setPose(t < 19.0 ? p : lerpPose(p, idle(t, 3, { lean: 0.2 }), over));
      face(climber, t, 61, { mouth: 0.1, brow: 0.3 });
      climber.root.position.y += over * 0.0;
      if (t > 19.0) { const o = over; climber.root.position.x = lerp(climber.root.position.x, lx + 0.5, o); climber.root.position.y = lerp(climber.root.position.y, groundH(lx + 0.5, 0) + 0.06, o); }
      waiters.forEach((g, i) => { const p2 = idle(t, g.seed, { cold: 0.2, look: 0.3 }); p2.rSh = [-0.4, 0, -0.1]; g.s.setPose(p2); face(g.s, t, g.seed, { brow: 0.2 }); });
      // rifle thrown down
      const rt = t - 19.15;
      if (rt < 0) rf.position.set(lx + 0.45, 1.55 + 0.0, -0.25), rf.rotation.set(0, 0, 0);
      else { const fall = Math.min(rt, 0.5); const gy = groundH(lx + 0.9, -0.5) + 0.05; rf.position.set(lx + 0.45 + 1.0 * fall * 1.6, Math.max(gy, 1.55 - 4.9 * fall * fall * 1.2 + 1.2 * fall), -0.25 - 0.4 * fall); rf.rotation.set(0.4 * fall, 0.6 * fall, 1.4 * fall); }
      sn.tick(t, c);
      return { bloom: 0.5, exposure: 1.0, sat: 1.0, tint: [1.05, 1.0, 0.94] };
    },
  };
}
import { rifle } from './soldier.js';
function rifle_(scene) { const r = rifle(); scene.add(r); return r; }

// ============ 5b. dawn: crane over the field, both sides walk out ============
export function s5b(ctx) {
  const { w, scene, sn, c } = base('dawn', ctx, { shadow: 12, snowOpts: { wind: 0.3, speed: 0.4, count: 900 } });
  const mk = (side, n) => Array.from({ length: n }, (_, i) => {
    const s = guy(scene, side, side === 'brit' ? 80 + i : 120 + i); const z = -2.2 + i * 0.85 + (i % 2) * 0.2; const x0 = (side === 'brit' ? -1 : 1) * (5.4 - (i % 3) * 0.3); const x1 = (side === 'brit' ? -1 : 1) * (0.9 + (i % 2) * 0.35);
    return { s, side, z: z + (side === 'brit' ? 0 : 0.35), x0, x1, seed: i * 3 + (side === 'brit' ? 1 : 2), ry: side === 'brit' ? PI / 2 : -PI / 2, delay: i * 0.06 };
  });
  const group = [...mk('brit', 6), ...mk('germ', 6)];
  return {
    scene, camera: c,
    update(t) {
      w.focus(V(0, 0, 0), 12);
      const k = t - 19.7;
      const cp = key(t, [[19.7, [-10.2, 4.6, 1.8]], [22.03, [-7.0, 3.0, 1.6]]]);
      const lk = key(t, [[19.7, [0, 0.4, 0.1]], [22.03, [0.5, 1.0, 0.1]]]);
      lookAt(c, cp, lk, 0, 48);
      group.forEach(g => {
        const tt = clamp((k - g.delay) / 2.1); const e = smooth(tt) * 0.4 + tt * 0.6;
        const x = lerp(g.x0, g.x1, e); const z = g.z;
        const moving = tt < 1;
        const ph = (k - g.delay) * 2 * PI * 1.1 + g.seed;
        g.s.setPose(moving ? walk(ph, 1.05, { lean: 0.05 }) : idle(t, g.seed, { cold: 0.2 }));
        g.s.root.position.set(x, groundH(x, z) + 0.06, z); g.s.root.rotation.y = g.ry + (g.z > 0 ? -0.15 : 0.15) * (g.side === 'brit' ? 1 : -1) * 0.5;
        face(g.s, t, g.seed, { mouth: 0.05, brow: 0.3, smile: 0.2 });
      });
      sn.tick(t, c);
      return { bloom: 0.5, exposure: 1.05, sat: 1.05, tint: [1.05, 1.0, 0.93] };
    },
  };
}
