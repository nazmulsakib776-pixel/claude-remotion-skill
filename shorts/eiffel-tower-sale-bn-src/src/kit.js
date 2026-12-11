import * as THREE from 'three';
export { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { place, V, clamp } from './anim.js';
import { pw, reach } from './people.js';
export const PI = Math.PI;
export const sigmoid = (x) => 1 / (1 + Math.exp(-x));
// camera on an orbit around ctr (az degrees, 0 = +z side)
export function orbit(c, ctr, radius, azDeg, height, look, roll = 0) {
  const a = azDeg * PI / 180;
  place(c, [ctr[0] + Math.sin(a) * radius, height, ctr[2] + Math.cos(a) * radius], look, roll);
}
export const dist = (c, p) => c.position.distanceTo(Array.isArray(p) ? V(...p) : p);
// both hands to world targets (null = leave)
export function hands(p, L, R) {
  p.root.updateMatrixWorld(true);
  const f = pw(p, 0, 0, 1).sub(pw(p, 0, 0, 0));
  if (L) reach(p, 'l', L, pw(p, 0.6, 0.95, -0.2), f);
  if (R) reach(p, 'r', R, pw(p, -0.6, 0.95, -0.2), f);
}
export const bounce = (t, T, amp = 1, k = 6, f = 14) => (t < T ? 0 : amp * Math.exp(-(t - T) * k) * Math.abs(Math.sin((t - T) * f)));
