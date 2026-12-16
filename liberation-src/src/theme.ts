export const W = 1080, H = 1920, FPS = 30, TOTAL_S = 100;
export const C = {
  bg: '#0a0907', ink: '#13110d', land: '#1b1812', land2: '#26211a', paper: '#e4d3ab', ash: '#8b7f68',
  gold: '#d9ad57', green: '#2f9e72', deepGreen: '#006a4e', red: '#c4352b', flagRed: '#f42a41', blood: '#8e1f19',
  water: '#10161a', steel: '#5c6b72',
};
export const F = {serif: "'Noto Serif Bengali', serif", ui: "'Hind Siliguri', sans-serif"};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const eo3 = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const eio = (x: number) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
