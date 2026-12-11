// Pure simulation (no three.js): molasses front, height field, crowd paths.
export const TANK = { x: 0, z: -34, R: 7, H: 13 };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export const zf0 = S => S <= 0 ? -26 : -26 + 49 * (1 - Math.exp(-S / 3.5)) + 0.4 * S;
export const zfDot = S => S <= 0 ? 0 : 14 * Math.exp(-S / 3.5) + 0.4;
export function frontTime(z) { let a = 0, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (zf0(m) < z) a = m; else b = m; } return (a + b) / 2; }

export const out = { h: 0, head: 0 };
export function H(x, z, S) {
  out.h = 0; out.head = 0;
  if (S <= 0) return 0;
  const zfx = zf0(S) + 1.0 * Math.sin(x * 0.9 + 1.0) + 1.3 * Math.cos(x * 0.37 + S * 0.2) * Math.min(1, S / 2);
  const u = zfx - z;
  let h = 0, head = 0;
  const Hh = 6.2 * Math.exp(-S / 6.5) + 0.2, Hb = 1.0 + 1.1 * Math.exp(-S / 9);
  const dist = clamp((z + 26) / 55);
  if (u > 0) {
    head = Hh * Math.exp(-(((u - 2.6) / 2.4) ** 2)) * sstep(0, 0.9, u) * (1 - 0.3 * dist);
    h = Hb * (1 - 0.45 * dist) * Math.pow(sstep(0, 1.6, u), 0.7) + head;
  }
  h *= 1 - sstep(14, 17, Math.abs(x));
  // slumping mass of the tank
  const Lm = 11.5 * Math.exp(-S / 1.3);
  const rm = Math.min(14.5, (TANK.R - 0.15) * Math.sqrt(11.5 / Math.max(Lm, 0.9)));
  const d = Math.hypot(x - TANK.x, z - TANK.z);
  const m = Lm * (1 - sstep(rm - 1.6, rm, d));
  if (m > h) { h = m; head = Math.max(head, m * 0.3); }
  out.h = h; out.head = head;
  return h;
}

// ---- crowd ----
// [z at S=-8, x, dir, walkSpeed, runSpeed, alarmDelay, style]
const RAW = [
  [0.5, 0.8, 1, 1.3, 6.0, 0.5, 0], // hero (scripted separately)
  [-12, -2.5, 1, 1.5, 3.6, 0.3, 1], [-9, 2.5, -1, 1.2, 4.4, 0.4, 2], [-6, -3.5, 1, 1.4, 3.4, 0.6, 3],
  [-1, 3.0, -1, 1.5, 5.2, 0.5, 4], [4, -1.5, 1, 1.3, 2.6, 0.5, 5], [8, 2, -1, 1.2, 3.0, 0.8, 6],
  [14, -3, 1, 1.4, 3.8, 0.4, 7], [20, 1.5, -1, 1.3, 4.2, 0.6, 8], [26, -2, 1, 1.5, 6.0, 0.5, 9],
  [34, 3, -1, 1.2, 6.0, 0.7, 10], [-14, 4.2, 1, 1.3, 3.2, 0.5, 11], [0, -4.2, -1, 1.1, 5.0, 0.6, 12],
  [12, 4.0, 1, 1.4, 4.8, 0.9, 13], [-7, 0.0, -1, 1.3, 4.5, 0.4, 14], [18, -4, -1, 1.2, 4.6, 0.5, 15],
];
export const N_PEOPLE = RAW.length;
const TIRE = { 0: [0.4, 4.2], 8: [0.3, 4.0], 15: [0.3, 3.2], 13: [0.5, 6.0] };
const SIM0 = -8, SIM1 = 26, DT = 1 / 30;
export const crowd = [];
export function simulate() {
  for (let i = 0; i < RAW.length; i++) {
    const [z0, x0, dir0, walk, run, delay, style] = RAW[i];
    const rows = [];
    let z = z0, x = x0, phase = i * 1.7, yaw = dir0 > 0 ? 0 : Math.PI, bur = -1;
    const rand = mulberry(100 + i);
    for (let S = SIM0; S <= SIM1; S += DT) {
      if (false) {
      } else {
        const alarm = 0.2 + delay;
        const h = H(x, z, S);
        if (S < alarm) { z += dir0 * walk * DT; x += (Math.sin(S + i) * 0.1) * DT; }
        else {
          const tire = TIRE[i] ? 1 - sstep(TIRE[i][0], TIRE[i][1], S) * 0.97 : 1;
          const sp = run * tire * (1 - sstep(0.15, 1.3, h)) * (0.9 + 0.1 * Math.sin(S * 3 + i));
          z += sp * DT; x += 0.25 * Math.sin(S * 1.3 + i * 2) * DT * (1 - sstep(0.2, 1, h));
          if (h > 0.2) z += zfDot(S) * 0.22 * clamp(h / 1.5) * DT;
        }
        x = clamp(x, -5, 5);
        if (bur < 0 && H(x, z, S) > 1.75) bur = S;
      }
      const hh = H(x, z, S);
      const alarm = 0.2 + delay;
      let mode = S < alarm ? 0 : 1;
      if (S >= alarm && hh > 0.25) mode = 2;
      if (hh > 1.8 && i !== 0) mode = 3;
      
      const prevZ = rows.length ? rows[rows.length - 1].z : z, prevX = rows.length ? rows[rows.length - 1].x : x;
      const dx = x - prevX, dz = z - prevZ;
      if (Math.hypot(dx, dz) > 1e-4 && mode !== 3) yaw = Math.atan2(dx, dz) * 0.7 + (S >= alarm ? 0 : 0) + (mode === 1 || mode === 2 ? 0 : 0.3 * 0) ;
      if (S >= alarm && S < alarm + 0.35 && i !== 0) yaw = Math.atan2(0, -1) * 0 + Math.PI * (1 - clamp((S - alarm) / 0.35)) * (dir0 < 0 ? 1 : 0); // turn to flee
      phase += (mode === 0 ? walk * 4.2 : mode === 1 ? run * 2.1 : 3.0) * DT;
      rows.push({ x, z, yaw, mode, phase, h: hh });
    }
    crowd.push({ rows, style, bur, i });
  }
}
export function personAt(i, S) {
  const rows = crowd[i].rows; const f = clamp((S - SIM0) / DT, 0, rows.length - 1.001);
  const a = rows[Math.floor(f)], b = rows[Math.floor(f) + 1], k = f - Math.floor(f);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw, mode: a.mode, phase: a.phase + (b.phase - a.phase) * k, h: a.h + (b.h - a.h) * k };
}
simulate();
