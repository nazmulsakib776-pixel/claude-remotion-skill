// Extra reusable props: grass, sheep, seated king, interior arches, parted sea vision.
import React, {useMemo} from 'react';
import {C, Glow, H, Rays, Strokes, VG, W, clamp, lerp, mix, rnd, useShot, useUid} from './core';
import {Fig, Banner} from './figures';

export const Blades: React.FC<{y: number; n?: number; seed?: number; h?: number; col: string; sway?: number; x0?: number; x1?: number}> = ({y, n = 120, seed = 4, h = 50, col, sway = 1, x0 = -100, x1 = W + 100}) => {
  const {f} = useShot();
  const items = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, () => ({x: lerp(x0, x1, R()), h: h * (0.4 + R() * 0.9), p: R() * 6, w: 2 + R() * 3})); }, [n, seed, h, x0, x1]);
  let d = '';
  items.forEach((b) => { const s = Math.sin(f / 30 + b.p + b.x / 200) * 6 * sway; d += `M${b.x - b.w},${y + 6}Q${b.x + s * 0.4},${y - b.h * 0.6} ${b.x + s},${y - b.h}Q${b.x + b.w + s * 0.4},${y - b.h * 0.5} ${b.x + b.w},${y + 6}Z`; });
  return <g><path d={d} fill={col} /><rect x={x0 - 100} y={y + 4} width={x1 - x0 + 200} height={400} fill={col} /></g>;
};

export const Sheep: React.FC<{x: number; y: number; s?: number; f: number; ph?: number; col?: string; dir?: 1 | -1}> = ({x, y, s = 1, f, ph = 0, col = '#e6dfcb', dir = 1}) => {
  const graze = Math.max(0, Math.sin(f / 36 + ph)) * 7;
  return <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
    <g stroke="#2a211a" strokeWidth={2.4} strokeLinecap="round"><line x1={-9} y1={-8} x2={-9} y2={0} /><line x1={-3} y1={-8} x2={-3} y2={0} /><line x1={6} y1={-8} x2={6} y2={0} /><line x1={11} y1={-8} x2={11} y2={0} /></g>
    <ellipse cx={0} cy={-15} rx={17} ry={11} fill={col} /><circle cx={-8} cy={-20} r={7} fill={col} /><circle cx={7} cy={-21} r={7} fill={col} /><circle cx={0} cy={-11} r={8} fill={mix(col, '#7a6a4a', 0.3)} opacity={0.5} />
    <g transform={`translate(18,${-17 + graze})`}><ellipse cx={3} cy={0} rx={7} ry={5} fill="#2e251c" transform={`rotate(${graze * 4})`} /><circle cx={0} cy={-3} r={0.1} /></g>
  </g>;
};

// Seated king, optional dismissive hand
export const King: React.FC<{x: number; y: number; s?: number; f: number; wave?: number; robe?: string}> = ({x, y, s = 1, f, wave = 0, robe = C.crimson2}) => {
  const a = Math.sin(f / 7) * 8 * wave;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-34,0Q-34,-60 -14,-96L14,-96Q34,-60 34,0Z" fill={robe} />
    <path d="M-34,0Q-34,-60 -14,-96" stroke="#f0c27a" strokeWidth={1.6} fill="none" opacity={0.6} />
    <path d="M-12,-96L0,-60L12,-96" stroke={C.gold} strokeWidth={2.2} fill="none" />
    <path d="M-20,-60L20,-60" stroke={C.gold} strokeWidth={2} opacity={0.6} />
    <circle cx={0} cy={-110} r={11} fill="#1b1410" />
    <path d="M-12,-118L-12,-132L-6,-124L0,-134L6,-124L12,-132L12,-118Z" fill={C.gold} />
    <g transform={`rotate(${a} 14 -86)`}>
      <path d={wave ? 'M14,-86L58,-96L60,-88L16,-76Z' : 'M14,-86L34,-70L30,-64L12,-76Z'} fill={robe} />
      {wave ? <path d="M58,-97L72,-100L74,-93L60,-88Z" fill="#1b1410" /> : null}
    </g>
  </g>;
};

// stone interior arches (nave / hall)
export const Arches: React.FC<{y: number; n?: number; col: string; dark: string; w?: number; h?: number; x0?: number; glowCol?: string}> = ({y, n = 7, col, dark, w = 210, h = 420, x0 = -120, glowCol = '#f4d791'}) => {
  const id = useUid();
  return <g>
    <defs><VG id={id} stops={[[0, glowCol, 0.9], [1, '#c8964a', 0.5]]} /></defs>
    {Array.from({length: n}, (_, i) => {
      const x = x0 + i * w;
      return <g key={i}>
        <path d={`M${x},${y}L${x},${y - h + 90}Q${x + w * 0.5},${y - h - 40} ${x + w},${y - h + 90}L${x + w},${y}L${x + w - 38},${y}L${x + w - 38},${y - h + 100}Q${x + w * 0.5},${y - h + 12} ${x + 38},${y - h + 100}L${x + 38},${y}Z`} fill={col} />
        <path d={`M${x + 38},${y}L${x + 38},${y - h + 100}Q${x + w * 0.5},${y - h + 12} ${x + w - 38},${y - h + 100}L${x + w - 38},${y}Z`} fill={dark} />
        <path d={`M${x + 70},${y - 60}L${x + 70},${y - h * 0.62}Q${x + w * 0.5},${y - h * 0.8} ${x + w - 70},${y - h * 0.62}L${x + w - 70},${y - 60}Z`} fill={`url(#${id})`} opacity={0.85} />
      </g>;
    })}
  </g>;
};

// Vision: the sea parting, golden, shimmering (a hope, clearly dreamlike)
export const PartedSea: React.FC = () => {
  const {f} = useShot();
  const id = useUid();
  const hz = 330;
  const wallL = (side: 1 | -1) => {
    const X = (x: number) => (side === 1 ? x : W - x);
    let d = `M${X(-120)},760L${X(330)},760L${X(596)},${hz + 6}L${X(570)},${100 + Math.sin(f / 18) * 8}`;
    for (let u = 0; u <= 10; u++) d += `L${X(lerp(570, -120, u / 10))},${(100 - 50 * (u / 10) + Math.sin(f / 18 + u * 1.3 + side) * 10).toFixed(1)}`;
    return d + 'Z';
  };
  const streaks = useMemo(() => { const R = rnd(11); return Array.from({length: 26}, () => ({u: R(), p: R() * 6, l: 0.2 + R() * 0.5})); }, []);
  return <g>
    <defs>
      <VG id={id + 'a'} stops={[[0, '#1f5a60'], [0.5, '#3f8a86'], [1, '#e8cf84']]} x1={0} y1={0} x2={1} y2={0.4} />
      <VG id={id + 'b'} stops={[[0, '#f6e2a4'], [1, '#c9984a']]} />
      <VG id={id + 'c'} stops={[[0, '#fff1c8'], [1, '#e9a950']]} />
    </defs>
    <rect x={-300} y={-300} width={W + 600} height={hz + 300} fill={`url(#${id}c)`} />
    <Glow x={640} y={hz - 20} r={420} k="gg" o={1} />
    {/* distant promised shore */}
    <path d={`M-100,${hz + 8}L-100,${hz - 6}Q300,${hz - 34} 640,${hz - 12}Q980,${hz - 38} 1380,${hz - 6}L1380,${hz + 8}Z`} fill="#8b7a50" opacity={0.6} />
    {/* sea floor path */}
    <path d={`M330,760L596,${hz + 6}L684,${hz + 6}L950,760Z`} fill={`url(#${id}b)`} />
    {Array.from({length: 22}, (_, i) => { const u = ((i / 22 + f * 0.002) % 1); const y = hz + 8 + u * u * 400; const x1 = lerp(596, 330, u * u), x2 = lerp(684, 950, u * u);
      return <line key={i} x1={x1 + 6} y1={y} x2={x2 - 6} y2={y} stroke="#fff4d0" strokeWidth={0.6 + u * 2} opacity={0.25 + 0.25 * Math.sin(f / 10 + i)} />; })}
    <path d={wallL(1)} fill={`url(#${id}a)`} /><path d={wallL(-1)} fill={`url(#${id}a)`} />
    {[1, -1].map((side) => streaks.map((s, i) => { const X = (x: number) => (side === 1 ? x : W - x); const u = (s.u + f * 0.004 * (0.6 + s.l)) % 1; const x = lerp(-80, 560, u);
      return <line key={side + '_' + i} x1={X(x)} y1={130 + u * 40} x2={X(lerp(x, lerp(330, 596, 0.2), 0.0) + (side === 1 ? 1 : -1) * 20)} y2={Math.min(720, 130 + u * 40 + 260 + (1 - u) * 300)} stroke="#f2e6b0" strokeWidth={1.4} opacity={0.18 + 0.2 * Math.sin(f / 12 + s.p)} />; }))}
    <path d={wallL(1)} fill="none" stroke="#fff0b8" strokeWidth={3} opacity={0.35} /><path d={wallL(-1)} fill="none" stroke="#fff0b8" strokeWidth={3} opacity={0.35} />
    <Rays ox={640} oy={hz - 10} n={11} spread={[200, 340]} len={900} col="#fff0b8" op={0.35} seed={9} w={0.06} />
    {Array.from({length: 46}, (_, i) => { const R = rnd(i * 7 + 1); const x = 100 + R() * 1080, y = 120 + R() * 560; const o = Math.max(0, Math.sin(f / 9 + i * 1.9));
      return <g key={i} opacity={o * 0.9}><line x1={x - 7} y1={y} x2={x + 7} y2={y} stroke="#fff6d6" strokeWidth={1.5} /><line x1={x} y1={y - 7} x2={x} y2={y + 7} stroke="#fff6d6" strokeWidth={1.5} /></g>; })}
  </g>;
};

export const WalkAway: React.FC<{n?: number; f: number}> = ({n = 14, f}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const u = ((i / n) + f * 0.0012) % 1; // 0 near, 1 far
    const y = lerp(720, 372, Math.pow(u, 0.7)); const h = lerp(190, 30, Math.pow(u, 0.7));
    const x = 640 + (((i * 7919) % 13) - 6) * lerp(40, 5, u) * 1.2;
    return <Fig key={i} x={x} y={y} h={h} c="#2a1d14" kind="child" item={i % 3 === 0 ? 'cross' : 'staff'} ph={f * 0.2 + i} dir={i % 2 ? 1 : -1} rim="#ffe6a8" f={f} />;
  }).sort((a, b) => a.props.y - b.props.y)}</g>
);
