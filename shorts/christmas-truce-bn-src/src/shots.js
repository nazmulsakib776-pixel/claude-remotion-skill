import { s1, s2, s3, s4, s5a, s5b, READY as RA } from './shotsA.js';
import { s6, s7, s8, s9a, s9b, s10a, s10b, s11, s12, s13 } from './shotsB.js';
export const DURATION = 52.11;
export const READY = Promise.all([RA]);
export const FADES = [[51.3, 51.9, 52.2, 52.3]];
const W = 720, H = 1280;
const def = (start, end, f) => ({ start, end, build: ctx => f({ ...ctx, W, H }) });
export const SHOTS = [
  def(0, 3.33, s1), def(3.33, 6.28, s2), def(6.28, 12.57, s3), def(12.57, 16.93, s4), def(16.93, 19.7, s5a), def(19.7, 22.03, s5b),
  def(22.03, 25.8, s6), def(25.8, 28.46, s7), def(28.46, 31.34, s8), def(31.34, 33.9, s9a), def(33.9, 36.3, s9b),
  def(36.3, 38.1, s10a), def(38.1, 39.33, s10b), def(39.33, 45.46, s11), def(45.46, 47.97, s12), def(47.97, 52.2, s13),
];
