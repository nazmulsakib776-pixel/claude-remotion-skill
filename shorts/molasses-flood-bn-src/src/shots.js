import * as THREE from 'three';
import { zf0, personAt, clamp, sstep, frontTime } from './sim.js';
export const DURATION = 57.55;
const lin = t => t;
const sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function kf(t, keys, ease = sm) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, v0] = keys[i], [t1, v1] = keys[i + 1]; if (t <= t1) { const k = ease((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k); } }
  return keys[keys.length - 1][1];
}
const burstS = T => kf(T, [[9.18, -1.8], [11.0, 0], [12.7, 0.5], [14.85, 1.9]], lin);

// each shot: { t0,t1, preset, mode, S(T), cam(T,S) -> {pos,look,fov,roll}, shake(T), bloom, exposure, leak, orb }
export const SHOTS = [
  { t0: 0, t1: 3.3, preset: 'flood', S: T => lerp(3.6, 5.0, T / 3.3),
    cam: (T, S) => { const zf = zf0(S); return { pos: [2.1 + Math.sin(T) * .2, lerp(.9, 1.5, T / 3.3), zf + lerp(12, 8.5, T / 3.3)], look: [0, 3.3, zf - 1], fov: 66 }; }, shake: () => .5, bloom: .5 },
  { t0: 3.3, t1: 5.0, preset: 'flood', S: T => lerp(5.0, 5.55, (T - 3.3) / 1.7),
    cam: (T, S) => { const zf = zf0(S), k = (T - 3.3) / 1.7; return { pos: [lerp(-1.2, .3, k), lerp(.35, .55, k), zf + lerp(5.6, 3.8, k)], look: [lerp(0, .5, k), lerp(2.0, 2.8, k), zf - .5], fov: 52, roll: lerp(-.05, .03, k) }; }, shake: () => .4, bloom: .6 },
  { t0: 5.0, t1: 9.18, preset: 'overcast', S: T => lerp(-5.5, -1.8, (T - 5) / 4.18),
    cam: T => ({ pos: kf(T, [[5, [15, 17, 36]], [7, [7, 8, 24]], [9.18, [2.8, 1.9, 7]]]), look: kf(T, [[5, [0, 2, -4]], [9.18, [0, 5.5, -32]]]), fov: 52 }), shake: () => .25 },
  { t0: 9.18, t1: 11.0, preset: 'tense', S: burstS, leak: true,
    cam: T => { const k = (T - 9.18) / 1.82; return { pos: [lerp(-3.4, -2.2, k), lerp(1.1, 1.6, k), lerp(-9, -16.5, k)], look: [0, lerp(6, 8, k), -34], fov: lerp(58, 52, k) }; }, shake: T => .2 + (T - 9.18) * .5, tank: true },
  { t0: 11.0, t1: 12.7, preset: 'tense', S: burstS, flash: [11.0, 11.35],
    cam: T => { const k = (T - 11) / 1.7; return { pos: [lerp(5, -4, k), lerp(2.2, 3.4, k), lerp(-11, -13, k)], look: [0, lerp(5, 5.5, k), -31], fov: 60 }; }, shake: T => 1.6 * Math.exp(-(T - 11) * 1.1), bloom: .6, exposure: 1.05 },
  { t0: 12.7, t1: 14.85, preset: 'tense', S: burstS,
    cam: T => { const k = (T - 12.7) / 2.15; return { pos: [lerp(5.6, 4.5, k), lerp(.8, 8, k), lerp(-12, -9, k)], look: [0, lerp(5, 9, k), -31], fov: 64, roll: lerp(.0, -.06, k) }; }, shake: T => .6 * Math.exp(-(T - 12.7) * .6) },
  { t0: 14.85, t1: 17.69, preset: 'flood', S: T => lerp(1.9, 3.2, (T - 14.85) / 2.84),
    cam: T => { const k = (T - 14.85) / 2.84; return { pos: [lerp(-2, 12, k), lerp(34, 25, k), lerp(-10, -12, k)], look: [0, 0, lerp(-27, -22, k)], fov: 50 }; }, shake: () => .3 },
  { t0: 17.69, t1: 22.99, preset: 'flood', S: T => lerp(3.0, 6.4, (T - 17.69) / 5.3),
    cam: (T, S) => { const zf = zf0(S), k = (T - 17.69) / 5.3, q = sm((k - .42) / .5); return { pos: [lerp(-3, -4.1, q), lerp(16, 1.5, q), zf + lerp(-6, 8, q)], look: [0, lerp(1.5, 3.4, q), zf + lerp(5, -2, q)], fov: lerp(50, 62, q) }; }, shake: () => .35, bloom: .5 },
  { t0: 22.99, t1: 26.2, preset: 'flood', S: T => lerp(4.8, 7.0, (T - 22.99) / 3.21),
    cam: (T, S) => { const zf = zf0(S); return { pos: [4.4, lerp(1.0, 1.6, (T - 22.99) / 3.2), zf + 3.6], look: [-1.5, 2.6, zf - 4.5], fov: 74, roll: .05 }; }, shake: () => .9, bloom: .5 },
  { t0: 26.2, t1: 28.96, preset: 'flood', S: T => lerp(5.0, 8.2, (T - 26.2) / 2.76),
    cam: T => { const k = (T - 26.2) / 2.76; return { pos: [lerp(-4.3, -3.8, k), lerp(1.5, 3.8, k), lerp(8.2, 27, k)], look: [lerp(3.5, 5, k), lerp(4, 5.4, k), 19], fov: 58 }; }, shake: () => .35 },
  { t0: 28.96, t1: 33.29, preset: 'flood', S: T => lerp(7.7, 10.6, (T - 28.96) / 4.33),
    cam: (T, S) => { const h = personAt(0, S), k = (T - 28.96) / 4.33, q = sm((k - .55) / .45); return { pos: [h.x + lerp(1.7, 3.0, q), lerp(.5, 4.2, q), h.z + lerp(2.6, 7, q)], look: [h.x, lerp(.55, 0.8, q), h.z - lerp(0, 1.5, q)], fov: lerp(46, 52, q) }; }, shake: () => .25 },
  { t0: 33.29, t1: 37.17, preset: 'grief', S: T => lerp(10.6, 14.5, (T - 33.29) / 3.88),
    cam: T => { const k = (T - 33.29) / 3.88; return { pos: [lerp(-1, -2.2, k), lerp(23, 6.5, k), lerp(14, 11, k)], look: [-1.5, 0.5, lerp(21, 18, k)], fov: 52 }; }, shake: () => .12, bloom: .4 },
  { t0: 37.17, t1: 40.76, preset: 'grief', S: T => lerp(14.5, 18, (T - 37.17) / 3.59), orb: { t0: 37.9, dt: .125, y0: 1.5, v: .5, cx: 0, cz: 15, sx: 1, spread: 6.5, line: .9, size: 1 },
    cam: T => { const k = (T - 37.17) / 3.59; return { pos: [lerp(-2.5, 2, k), lerp(2.6, 4.2, k), lerp(-2, 7, k)], look: [0, lerp(2.2, 5, k), lerp(22, 24, k)], fov: 54 }; }, shake: () => .1, bloom: .9, exposure: .95 },
  { t0: 40.76, t1: 46.43, preset: 'tense', S: () => -60, leak: true, dip: .22,
    cam: T => { const k = (T - 40.76) / 5.67; const a = sm(clamp(k / .62)), b = sm((k - .62) / .38);
      return { pos: [lerp(lerp(-6, 6, a), .6, b), lerp(lerp(3.4, 3.0, a), 3.9, b), lerp(-21.5, -24.4, b)], look: [lerp(lerp(-3, 3, a), .3, b), lerp(5.6, 3.6, b), -27.5], fov: lerp(52, 38, b) }; }, shake: () => .3, bloom: .3, tank: true },
  { t0: 46.43, t1: 52.1, preset: 'summer', mode: 'modern', S: () => -80, dip: .2, motes: true,
    cam: T => { const k = (T - 46.43) / 5.67; return { pos: [lerp(-3.2, 2.2, k), lerp(1.5, 2.8, k), lerp(46, 6, k)], look: [lerp(0, -1, k), lerp(3.2, 4, k), lerp(14, -20, k)], fov: 56 }; }, shake: () => .12, bloom: .9, exposure: 1.0 },
  { t0: 52.1, t1: 57.55, preset: 'dusk', mode: 'modern', S: () => -80, dip: .2, motes: true, orb: { t0: 52.7, dt: .17, y0: .5, v: 1.1, cx: 0, cz: 4, sx: 1, spread: 5, line: .6, size: 1.3 },
    cam: T => ({ pos: kf(T, [[52.1, [-1.6, .9, 11]], [54.5, [-2.4, 1.2, 9]], [55.6, [0, 3, 11]], [57.55, [0, 8.5, 15]]]), look: kf(T, [[52.1, [-6.2, .75, 5]], [54.5, [-6.2, .8, 5]], [55.6, [0, 7, -4]], [57.55, [0, 16, -8]]]), fov: 56 }), shake: () => .08, bloom: 1.1, exposure: 1.0 },
];
export const FADE_OUT = [56.55, 57.55];
export function shotAt(T) { let s = SHOTS.find(s => T >= s.t0 && T < s.t1); return s || SHOTS[SHOTS.length - 1]; }
