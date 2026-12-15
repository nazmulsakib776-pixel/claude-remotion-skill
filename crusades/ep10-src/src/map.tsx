// Animated parchment map of Europe / Mediterranean (no labels).
import React, {useMemo} from 'react';
import {C, H, Strokes, VG, RG, W, clamp, lerp, mix, rnd, useShot, useUid} from './core';
import {Ship} from './scenery';

export const P = (lon: number, lat: number): [number, number] => [(lon + 12) / 52 * W, (60 - lat) / 31 * H];
const poly = (pts: [number, number][]) => 'M' + pts.map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z';

const EURASIA: [number, number][] = [[-9.3, 43], [-8, 43.7], [-4, 43.4], [-1.8, 43.4], [-1.2, 44.6], [-1.2, 46.2], [-2.5, 47.3], [-4.7, 48.4], [-3, 48.8], [-1.6, 48.7], [-1.6, 49.6], [0.2, 49.5], [1.5, 50.1], [1.8, 50.9], [3.5, 51.5], [4.5, 52.5], [5, 53.4], [8.5, 53.7], [8.5, 55], [8.2, 56.8], [10.6, 57.7], [10.5, 56], [9.8, 54.8], [11, 54], [14, 54], [18, 54.7], [21, 55.2], [21, 57], [24, 57.3], [24, 59.4], [28, 59.5], [30, 60.5], [41, 60.5], [41, 36.7], [36.2, 36.8], [32, 36.1], [29, 36.5], [27.5, 37], [26.5, 38.5], [26.2, 39.5], [26, 40.3], [24.5, 40.9], [23.5, 40.2], [22.8, 39.2], [24, 38.1], [23.2, 36.5], [21.7, 36.8], [21.2, 38.2], [20.2, 39.5], [19.4, 40.5], [19.5, 41.8], [18.5, 42.5], [16.5, 43.5], [14.5, 45.2], [13.6, 45.7], [12.3, 45.3], [12.5, 44.2], [13.6, 43.5], [14.2, 42.2], [16, 41.9], [18.5, 40.1], [17, 40.4], [16.7, 39.6], [17.1, 38.9], [16, 37.9], [15.7, 38.3], [15.7, 40], [14.8, 40.6], [13.8, 41.2], [12.3, 41.7], [10.5, 42.9], [8.7, 44.4], [7.2, 43.7], [5.4, 43.3], [4, 43.5], [3.1, 42.5], [0.9, 41], [-0.3, 39.5], [-0.7, 37.6], [-2.2, 36.8], [-5.4, 36.1], [-6.3, 36.6], [-8.8, 37], [-9.5, 38.7], [-8.8, 41.5]];
const AFRICA: [number, number][] = [[-12, 35.4], [-6, 35.8], [-2, 35.2], [3, 36.8], [10, 37.2], [11, 35], [10.2, 33.8], [15, 32.3], [20, 32.2], [20.5, 33], [23, 32.7], [25, 31.7], [29, 30.9], [31, 31.5], [32.4, 31.2], [34.2, 31.3], [35, 32.8], [35.8, 34.5], [36, 36], [41, 36.5], [41, 27], [-12, 27]];
const ISLANDS: [number, number][][] = [
  [[-5.7, 50.1], [-3, 50.6], [1.4, 51.1], [1.7, 52.8], [0, 53.6], [-1.3, 55], [-2, 56], [-2.5, 58.5], [-5, 58.6], [-6, 56.5], [-5, 55], [-3, 54.6], [-3.2, 53.4], [-4.5, 53.2], [-5, 52], [-3.2, 51.5], [-5.2, 51.7]],
  [[-10, 51.7], [-6, 52.2], [-6, 54.4], [-8, 55.3], [-10, 54]],
  [[12.4, 38.1], [15.6, 38.2], [15.1, 36.7], [12.5, 37.6]], [[8.3, 41], [9.7, 41], [9.5, 39.2], [8.5, 39]], [[8.6, 42.9], [9.5, 42.7], [9.3, 41.4], [8.6, 41.6]],
  [[11, 58], [12.5, 56], [14.5, 56], [16.5, 57], [17, 58.5], [18.5, 60.5], [11, 60.5]],
  [[32.5, 34.6], [34.5, 35.4], [34, 34.7]], [[23.5, 35.3], [26, 35.3], [25, 34.9]],
];
const BLACKSEA: [number, number][] = [[28, 41.2], [31, 41.1], [35, 42], [38, 41], [41, 41.5], [41, 44.5], [37, 45.2], [34, 46], [31, 46.5], [29.5, 45.4], [28.8, 43.5]];

export const CITIES = {
  vendome: [1.07, 47.8], stdenis: [2.35, 48.85], cologne: [6.96, 50.94], mainz: [8.27, 50], speyer: [8.4, 49.3], basel: [7.6, 47.56], splugen: [9.33, 46.5], milan: [9.2, 45.5], genoa: [8.93, 44.4],
  rome: [12.5, 41.9], jerusalem: [35.2, 31.8], damietta: [31.8, 31.4], brindisi: [17.9, 40.6], marseille: [5.4, 43.3], paris: [2.35, 48.85], acre: [35.1, 32.9], cyprus: [33, 35],
} as Record<string, [number, number]>;
export const pt = (k: string): [number, number] => P(...CITIES[k]);

export const catmull = (pts: [number, number][], seg = 14): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)) as [number, number]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
export const along = (pts: [number, number][], u: number) => {
  const n = pts.length - 1; const q = clamp(u) * n; const i = Math.min(n - 1, Math.floor(q)); const r = q - i;
  return {x: lerp(pts[i][0], pts[i + 1][0], r), y: lerp(pts[i][1], pts[i + 1][1], r), a: Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])};
};

export const Route: React.FC<{pts: [number, number][]; u: number; col?: string; w?: number; marker?: boolean; dashed?: boolean; seg?: number}> = ({pts, u, col = '#ffd27a', w = 4, marker = true}) => {
  const {f} = useShot();
  const k = Math.max(2, Math.round(clamp(u) * (pts.length - 1)) + 1);
  const vis = pts.slice(0, k);
  const d = 'M' + vis.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
  const m = along(pts, u);
  const pulse = (f % 40) / 40;
  return <g>
    <path d={d} stroke={col} strokeWidth={w * 4.5} fill="none" opacity={0.18} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={col} strokeWidth={w * 2} fill="none" opacity={0.35} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke="#fff3cf" strokeWidth={w * 0.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {marker && u > 0 && <g>
      <circle cx={m.x} cy={m.y} r={10 + pulse * 34} fill="none" stroke={col} strokeWidth={2} opacity={(1 - pulse) * 0.8} />
      <circle cx={m.x} cy={m.y} r={26} fill={col} opacity={0.3} />
      <circle cx={m.x} cy={m.y} r={7} fill="#fff6d8" /><circle cx={m.x} cy={m.y} r={4} fill={C.crimson} />
    </g>}
  </g>;
};

export const CityDot: React.FC<{p: [number, number]; col?: string; r?: number; on?: number; kind?: 'dot' | 'church' | 'castle'}> = ({p, col = C.crimson2, r = 5, on = 1, kind = 'dot'}) => (
  <g transform={`translate(${p[0]},${p[1]})`} opacity={on}>
    <circle r={r * 3.2} fill={C.gold} opacity={0.3 * on} />
    {kind === 'church' ? <path d="M-6,0L-6,-10L-2,-10L-2,-18L0,-24L2,-18L2,-10L6,-10L6,0Z" fill={col} /> : kind === 'castle' ? <path d="M-8,0L-8,-12L-5,-12L-5,-9L-2,-9L-2,-12L2,-12L2,-9L5,-9L5,-12L8,-12L8,0Z" fill={col} /> : <circle r={r} fill={col} />}
  </g>
);

export const EuropeMap: React.FC<{sea?: boolean; seed?: number; ships?: boolean; tone?: number}> = ({ships = true, tone = 0}) => {
  const {f} = useShot();
  const id = useUid();
  const dLand = useMemo(() => [poly(EURASIA), poly(AFRICA), ...ISLANDS.map(poly)].join(' '), []);
  const dBlack = useMemo(() => poly(BLACKSEA), []);
  const hills = useMemo(() => {
    const R = rnd(21); let d = '';
    const range = (a: [number, number], b: [number, number], n: number, sz: number) => {
      for (let i = 0; i < n; i++) { const t = i / (n - 1); const [x, y] = P(lerp(a[0], b[0], t) + (R() - 0.5) * 0.8, lerp(a[1], b[1], t) + (R() - 0.5) * 0.9); const s = sz * (0.7 + R() * 0.7); d += `M${x - s},${y + s * 0.6}L${x},${y - s}L${x + s},${y + s * 0.6}`; }
    };
    range([5.5, 44.5], [13.5, 47], 28, 9); range([-1.8, 42.8], [3, 42.6], 12, 7); range([14, 49.3], [23, 49], 14, 7); range([15, 44], [20, 40], 12, 6); range([8, 46.3], [12.5, 46.3], 10, 8);
    return d;
  }, []);
  const rivers = useMemo(() => {
    const mk = (a: [number, number][]) => 'M' + catmull(a.map(([lo, la]) => P(lo, la)), 6).map((p) => p.join(',')).join('L');
    return [mk([[8.2, 47.5], [7.6, 47.56], [7.8, 49], [8.4, 49.5], [8.3, 50], [7.2, 50.5], [6.96, 50.94], [6.5, 51.8], [5, 52]]), mk([[10, 47.8], [12, 48.2], [16, 48.2], [20, 47.5], [24, 44], [29.6, 45.2]]), mk([[3, 44.8], [2.35, 47], [1.1, 47.4], [-1.5, 47.2]]), mk([[2.35, 48.85], [3.5, 49.5], [1.1, 49.4], [0.2, 49.5]]), mk([[4.8, 46], [4.8, 44], [4.6, 43.4]]), mk([[10, 45.1], [12.2, 45.1]])];
  }, []);
  const seaCol = mix('#4f6f6d', '#3d5a63', tone);
  return <g>
    <defs>
      <RG id={id + 's'} cx={0.5} cy={0.5} r={0.7} stops={[[0, '#cfc29a'], [0.7, '#b9a878'], [1, '#8f7c4e']]} />
      <VG id={id + 'l'} stops={[[0, '#e9dcb4'], [1, '#cfb97f']]} />
      <pattern id={id + 'w'} width={26} height={14} patternUnits="userSpaceOnUse"><path d="M0,8q6.5,-7 13,0t13,0" stroke="#e6e0c8" strokeWidth={0.9} fill="none" opacity={0.35} /></pattern>
    </defs>
    <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={`url(#${id}s)`} />
    <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={seaCol} opacity={0.62} />
    <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={`url(#${id}w)`} />
    <path d={dLand} fill="#2a1f12" opacity={0.28} transform="translate(5,6)" />
    <path d={dLand} fill={`url(#${id}l)`} stroke="#5a4426" strokeWidth={2.4} strokeLinejoin="round" />
    <path d={dLand} fill="none" stroke="#e9dcb4" strokeWidth={9} opacity={0.18} />
    <Strokes seed={5} n={70} x0={0} x1={W} y0={0} y1={H} cols={['#a98e55', '#c8b078', '#9a7f48', '#8c9a6a']} op={0.1} w={80} h={18} />
    <path d={dBlack} fill={seaCol} opacity={0.75} stroke="#5a4426" strokeWidth={2} />
    <path d={hills} stroke="#6b5230" strokeWidth={1.4} fill="none" opacity={0.7} />
    <path d={hills} stroke="#f2e8c8" strokeWidth={0.8} fill="none" opacity={0.35} transform="translate(1.4,-1)" />
    {rivers.map((d, i) => <path key={i} d={d} stroke="#5d7f84" strokeWidth={2.4} fill="none" opacity={0.85} strokeLinecap="round" />)}
    {ships && [[-3, 38.5, 1], [14, 34.5, -1], [27, 34, 1], [3, 40, -1]].map(([lo, la, d], i) => { const [x, y] = P(lo, la); return <Ship key={i} x={x + Math.sin(f / 90 + i) * 14} y={y} s={0.22} f={f} ph={i} dir={d as 1 | -1} hull="#3a2a1c" sail="#e9dcb4" />; })}
    {/* decorative compass star */}
    <g transform={`translate(110,${H - 110})`} opacity={0.5} stroke="#5a4426" fill="none"><circle r={40} strokeWidth={1.4} /><circle r={30} strokeWidth={0.8} />{[0, 45, 90, 135].map((a) => <line key={a} x1={-52} y1={0} x2={52} y2={0} strokeWidth={1.4} transform={`rotate(${a})`} />)}<path d="M0,-52L6,0L0,52L-6,0Z" fill="#8a3a33" stroke="none" opacity={0.7} /></g>
  </g>;
};

// frame border (ornamental) for map shots
export const MapBorder: React.FC = () => (
  <g fill="none" stroke="#3f2f1a" opacity={0.85}><rect x={18} y={18} width={W - 36} height={H - 36} strokeWidth={3} /><rect x={30} y={30} width={W - 60} height={H - 60} strokeWidth={1} /></g>
);
