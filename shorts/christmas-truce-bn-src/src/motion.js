import { lerpPose } from './human.js';
import { clamp, smooth } from './anim.js';
export { lerpPose };
const S = Math.sin, C = Math.cos;

// standing, breathing, glancing. cold = shiver amount, look = head yaw offset
export function idle(t, seed = 0, { cold = 0, look = 0, lean = 0 } = {}) {
  const s = seed * 7.3, b = S(t * 1.8 + s) * 0.012, sh = cold * S(t * 41 + s) * 0.012;
  const yaw = S(t * 0.37 + s * 2) * 0.22 + look;
  return {
    chest: [0.04 + b + sh + lean, S(t * 0.5 + s) * 0.05, 0], spine: [lean * 0.5, 0, S(t * 0.4 + s) * 0.02],
    neck: [0.03, yaw * 0.5, 0], head: [0.0, yaw * 0.5, 0],
    lSh: [0.1 + sh, 0, 0.12 + b], rSh: [0.1 - sh, 0, -0.12 - b], lEl: [-0.3 - cold * 0.5, 0, 0], rEl: [-0.3 - cold * 0.5, 0, 0],
    lHip: [0, 0, 0.05], rHip: [0, 0, -0.05], lAn: [0, 0, -0.05], rAn: [0, 0, 0.05], sway: S(t * 0.6 + s) * 0.015,
  };
}

// walking / running: ph is phase in radians (advance by 2*pi*freq*t); amp 1 = walk, ~1.7 = run
export function walk(ph, amp = 1, { lean = 0, arms = 1, bob = 1 } = {}) {
  const s = S(ph), c = C(ph);
  const run = clamp((amp - 1.0) / 0.8);
  const lH = -0.5 * amp * s, rH = 0.5 * amp * s;
  const lK = amp * (0.12 + (0.8 + run * 0.5) * Math.max(0, c)), rK = amp * (0.12 + (0.8 + run * 0.5) * Math.max(0, -c));
  return {
    pelvis: [0, 0.06 * amp * s, 0], spine: [lean + run * 0.15, -0.1 * amp * s, 0], chest: [0.04 + lean * 0.5, -0.12 * amp * s, 0],
    neck: [0.0, 0, 0], head: [-0.02, 0.1 * amp * s, 0],
    lHip: [lH, 0, 0.05], rHip: [rH, 0, -0.05], lKn: [lK, 0, 0], rKn: [rK, 0, 0],
    lAn: [-(lH + lK) * 0.55, 0, -0.04], rAn: [-(rH + rK) * 0.55, 0, 0.04],
    lSh: [(0.45 * amp * s) * arms, 0, 0.1], rSh: [(-0.45 * amp * s) * arms, 0, -0.1],
    lEl: [-0.35 - run * 0.9 - 0.25 * Math.max(0, -s) * arms, 0, 0], rEl: [-0.35 - run * 0.9 - 0.25 * Math.max(0, s) * arms, 0, 0],
    drop: -0.035 * amp * bob * (1 - (0.5 + 0.5 * C(2 * ph))) - 0.01 - run * 0.04,
  };
}

// right-foot kick, u in 0..1 (windup .0-.38, swing .38-.52, follow .52-1)
export function kick(u, side = 1) {
  const wind = smooth(clamp(u / 0.38)), swing = smooth(clamp((u - 0.38) / 0.14)), rec = smooth(clamp((u - 0.55) / 0.45));
  const hip = (0.7 * wind - 1.7 * swing) * (1 - rec) , kn = (1.3 * wind - 1.15 * swing + 0.15) * (1 - rec) + 0.12 * rec;
  const lean = 0.05 + 0.2 * swing * (1 - rec);
  const kickK = side > 0 ? 'r' : 'l', plant = side > 0 ? 'l' : 'r';
  const p = {
    spine: [lean, 0, 0], chest: [0.05 - 0.2 * swing * (1 - rec), 0, 0],
    lSh: [0.2, 0, 0.5 - 0.3 * swing], rSh: [0.2, 0, -0.5 + 0.3 * swing], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0],
    drop: -0.05 * wind * (1 - rec),
  };
  p[kickK + 'Hip'] = [hip, 0, 0]; p[kickK + 'Kn'] = [kn, 0, 0]; p[kickK + 'An'] = [0.2 * swing, 0, 0];
  p[plant + 'Hip'] = [0.1 * wind * (1 - rec), 0, 0]; p[plant + 'Kn'] = [0.25 * wind * (1 - rec), 0, 0];
  return p;
}

// climbing a ladder facing +Z. t advances rungs.
export function climb(ph) {
  const s = S(ph), c = C(ph);
  return {
    spine: [0.12, 0, 0], chest: [0.1, 0, 0], neck: [-0.25, 0, 0],
    lSh: [-2.5 + 0.5 * s, 0, 0.18], rSh: [-2.5 - 0.5 * s, 0, -0.18], lEl: [-0.45 - 0.35 * Math.max(0, -s), 0, 0], rEl: [-0.45 - 0.35 * Math.max(0, s), 0, 0],
    lHip: [-0.95 * Math.max(0, s) - 0.1, 0, 0.1], rHip: [-0.95 * Math.max(0, -s) - 0.1, 0, -0.1], lKn: [1.2 * Math.max(0, s) + 0.2, 0, 0], rKn: [1.2 * Math.max(0, -s) + 0.2, 0, 0],
    lAn: [-0.3, 0, 0], rAn: [-0.3, 0, 0],
  };
}

export const SING = (t, seed = 0) => 0.45 + 0.4 * S(t * 7.5 + seed) * S(t * 2.3 + seed * 2);
export const blinkAt = (t, seed = 0) => { const k = (t * 0.33 + seed * 0.37) % 1; return k > 0.965 ? 1 - Math.abs((k - 0.9825) / 0.0175) : 0; };
