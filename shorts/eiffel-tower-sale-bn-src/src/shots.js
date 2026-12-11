import { PRELOAD } from './world.js';
import * as A from './shots_a.js';
import * as B from './shots_b.js';
import * as C from './shots_c.js';
export { PRELOAD };
export const DURATION = 67.32;
export const CAPTIONS = [];
export const FADES = [];
export const SHOTS = [
  { start: 0.0, end: 2.8, build: A.s1a },
  { start: 2.8, end: 5.62, build: A.s1b },
  { start: 5.62, end: 8.2, build: A.s2a },
  { start: 8.2, end: 11.08, build: A.s2b },
  { start: 11.08, end: 13.37, build: A.s3a },
  { start: 13.37, end: 16.7, build: A.s3b },
  { start: 16.7, end: 19.51, build: B.s4a },
  { start: 19.51, end: 22.16, build: B.s4b },
  { start: 22.16, end: 25.2, build: B.s5a },
  { start: 25.2, end: 28.9, build: B.s5b },
  { start: 28.9, end: 31.0, build: B.s6a },
  { start: 31.0, end: 33.77, build: B.s6b },
  { start: 33.77, end: 36.6, build: B.s7a },
  { start: 36.6, end: 39.84, build: B.s7b },
  { start: 39.84, end: 41.9, build: C.s8a },
  { start: 41.9, end: 43.0, build: C.s8b },
  { start: 43.0, end: 44.03, build: C.s8c },
  { start: 44.03, end: 47.85, build: C.s9 },
  { start: 47.85, end: 50.4, build: C.s10a },
  { start: 50.4, end: 53.84, build: C.s10b },
  { start: 53.84, end: 55.7, build: C.s11a },
  { start: 55.7, end: 57.3, build: C.s11b },
  { start: 57.3, end: 58.48, build: C.s11c },
  { start: 58.48, end: 63.42, build: C.s12 },
  { start: 63.42, end: 100, build: C.s13 },
];
