import {Easing} from 'remotion';
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL_S = 117;
export const C = {
  teal: '#063D40', tealDeep: '#021c1e', tealMid: '#0c5a5c',
  gold1: '#fff1b8', gold2: '#f6c445', gold3: '#c98a14',
  dawn1: '#1c2447', dawn2: '#7a4a73', dawn3: '#f08a55', dawn4: '#ffd28a',
  white: '#fff8ea',
};
export const F = {
  serif: '"Noto Serif Bengali", "Noto Serif", serif',
  ui: '"Hind Siliguri", "Noto Serif Bengali", sans-serif',
};
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.83, 0, 0.17, 1),
  soft: Easing.bezier(0.4, 0, 0.2, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
/** eased 0..1 ramp between two times */
export const ramp = (t: number, a: number, b: number, e = ease.soft) => e(clamp01((t - a) / (b - a)));
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
