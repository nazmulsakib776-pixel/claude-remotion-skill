import * as THREE from 'three';
import { makeWorld, snow, groundH, trenchX, FLOOR } from './world.js';
import { makeSoldier } from './soldier.js';
import { idle, blinkAt, SING } from './motion.js';
import { cam, place, kf, shake, smooth, range, clamp, lerp, easeOut, easeInOut, V } from './anim.js';
export { THREE, makeWorld, snow, groundH, trenchX, FLOOR, makeSoldier, idle, blinkAt, SING, cam, place, kf, shake, smooth, range, clamp, lerp, easeOut, easeInOut, V };
export const PI = Math.PI;

export function guy(scene, side, seed, hat) { const s = makeSoldier({ side, seed, hat }); scene.add(s.root); return s; }
export function putGround(s, x, z, ry, dy = 0) { s.root.position.set(x, groundH(x, z) + 0.06 + dy, z); s.root.rotation.y = ry; }
export function face(s, t, seed, { mouth = 0, brow = 0, smile = 0, sad = 0 } = {}) { s.face(mouth, brow, smile, sad); s.blink(blinkAt(t, seed)); }

// soldiers lined up in a trench on the fire step, facing the enemy
export function trenchGuys(scene, side, zs, { step = true, hats = {}, seed0 = 1 } = {}) {
  const dir = side === 'brit' ? 1 : -1;
  return zs.map((z, i) => {
    const s = guy(scene, side, seed0 + i * 3 + (side === 'brit' ? 0 : 50), hats[i]);
    const x = trenchX(side, z) + dir * (step ? 0.66 : 0.1);
    s.root.position.set(x, FLOOR + (step ? 0.5 : 0) + 0.06, z); s.root.rotation.y = dir > 0 ? PI / 2 : -PI / 2;
    return { s, z, seed: seed0 + i, base: s.root.position.clone() };
  });
}
// leaning on the parapet, looking over
export function watchPose(t, seed, { cold = 0.3, look = 0, lean = 0.12 } = {}) {
  const p = idle(t, seed, { cold, look, lean });
  p.lSh = [-0.8, 0, 0.18]; p.rSh = [-0.8, 0, -0.18]; p.lEl = [-1.05, 0, 0]; p.rEl = [-1.05, 0, 0];
  return p;
}

// build a world + snow + camera, returns pieces for a shot
export function base(mood, ctx, { shadow = 14, snowOpts = {}, ...wopts } = {}) {
  const w = makeWorld(mood, { shadow, ...wopts });
  const sn = snow(w.scene, { size: 0.055, ...snowOpts });
  sn.material.uniforms.uPx.value = ctx.H * 0.5;
  const c = cam(40);
  return { w, scene: w.scene, sn, c };
}
export function lookAt(c, pos, look, roll = 0, fov) {
  if (fov) { c.fov = fov; }
  place(c, pos, look, roll);
}
export const key = (t, keys, ease = smooth) => kf(t, keys, ease);
export function addLight(scene, color, intensity, dist = 8, decay = 2) { const l = new THREE.PointLight(color, intensity, dist, decay); scene.add(l); return l; }
