// Silhouetted period figures, banners, torches, crowds.
import React, {useMemo} from 'react';
import {C, Glow, lerp, mix, rnd, useShot} from './core';

export type FigP = {
  x: number; y: number; h?: number; c?: string; rim?: string; dir?: 1 | -1; ph?: number;
  kind?: 'child' | 'adult' | 'knight' | 'monk' | 'farmer' | 'noble' | 'peasant';
  item?: 'staff' | 'cross' | 'banner' | 'torch' | 'spear' | 'scythe' | 'bundle' | 'none' | 'hoe';
  pose?: 'walk' | 'stand' | 'slump' | 'up' | 'sit' | 'bow' | 'point';
  bc?: string; f?: number; op?: number; cross?: string; lean?: number;
};

export const Banner: React.FC<{x: number; y: number; h?: number; w?: number; col?: string; f: number; droop?: number; emblem?: 'cross' | 'crescent' | 'none'; pole?: string; ph?: number; col2?: string}> = ({x, y, h = 130, w = 52, col = C.crimson, f, droop = 0, emblem = 'cross', pole = C.brown2, ph = 0, col2}) => {
  const ch = w * 0.7;
  const top = y - h;
  const pts: string[] = [];
  const pts2: string[] = [];
  const N = 8;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const wave = Math.sin(f * 0.16 - u * 4.5 + ph) * (3 + u * 7) * (1 - droop * 0.6);
    const px = x + 2 + u * w * (1 - droop * 0.55);
    const sag = droop * (u * u * ch * 0.9);
    pts.push(`${px.toFixed(1)},${(top + wave + sag).toFixed(1)}`);
    pts2.push(`${px.toFixed(1)},${(top + ch + wave * 1.1 + sag * 1.05).toFixed(1)}`);
  }
  const cx = x + 2 + w * 0.45 * (1 - droop * 0.55), cy = top + ch * 0.5 + droop * ch * 0.25;
  return <g>
    <line x1={x} y1={y} x2={x} y2={top - 6} stroke={pole} strokeWidth={2.6} strokeLinecap="round" />
    <circle cx={x} cy={top - 7} r={2.4} fill={C.gold} />
    <path d={`M${x},${top}L${pts.join('L')}L${pts2.reverse().join('L')}L${x},${top + ch}Z`} fill={col} />
    <path d={`M${x},${top}L${pts.join('L')}`} stroke={mix(col, '#fff3d0', 0.4)} strokeWidth={1} fill="none" opacity={0.6} />
    {col2 && <path d={`M${x},${top + ch * 0.4}L${pts.slice(1).map((p) => p).join('L')}L${[...pts2].reverse().slice(0, 0).join('')}`} fill="none" />}
    {emblem === 'cross' && <g stroke={C.cream} strokeWidth={2.4} opacity={0.85}><line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} /><line x1={cx - 6} y1={cy - 3} x2={cx + 6} y2={cy - 3} /></g>}
    {emblem === 'crescent' && <path d={`M${cx - 3},${cy - 9}A10,10 0 1,0 ${cx + 5},${cy + 8}A8,8 0 1,1 ${cx - 3},${cy - 9}Z`} fill={C.cream} opacity={0.9} />}
  </g>;
};

export const Torch: React.FC<{x: number; y: number; f: number; s?: number; r?: number}> = ({x, y, f, s = 1, r = 70}) => {
  const fl = 0.8 + 0.2 * Math.sin(f * 0.7 + x) + 0.1 * Math.sin(f * 1.9 + x * 2);
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={-6} r={r * fl} k="gw" o={0.85} />
    <path d={`M-4,2Q-7,-8 0,${-22 * fl}Q7,-8 4,2Z`} fill="#f2a443" />
    <path d={`M-2,1Q-3,-5 0,${-13 * fl}Q3,-5 2,1Z`} fill="#fff0b0" />
  </g>;
};

export const Fig: React.FC<FigP> = ({x, y, h = 100, c = C.ink, rim = '#e9b972', dir = 1, ph = 0, kind = 'adult', item = 'none', pose = 'walk', bc = C.crimson, f = 0, op = 1, cross = C.cream, lean = 0}) => {
  const s = h / 100;
  const child = kind === 'child';
  const sw = pose === 'walk' ? Math.sin(ph) : 0;
  const bob = pose === 'walk' ? Math.abs(Math.cos(ph)) * -1.8 : pose === 'stand' ? Math.sin(ph) * 0.5 : 0;
  const dark = mix(c, '#000000', 0.25);
  const wide = kind === 'knight' ? 1.25 : kind === 'noble' ? 1.1 : kind === 'monk' ? 1.1 : 1;
  const hem = child ? 28 : 24;
  const sh = 78, hr = child ? 8.6 : 7.4, hy = child ? -90 : -90;
  const slump = pose === 'slump' ? 14 : pose === 'bow' ? 24 : lean;
  const body = `M${-9 * wide},${-sh}Q0,${-sh - 6} ${9 * wide},${-sh}L${(child ? 13 : 12) * wide + sw * 1.5},${-hem}Q0,${-hem + 5} ${-(child ? 13 : 12) * wide + sw * 1.5},${-hem}Z`;
  const showLegs = pose !== 'sit';
  const sit = pose === 'sit';
  return <g transform={`translate(${x},${y}) scale(${dir * s},${s})`} opacity={op}>
    {showLegs && <g stroke={dark} strokeWidth={5} strokeLinecap="round">
      <line x1={-3} y1={-hem - 2} x2={-4 - sw * 9} y2={-Math.max(0, -Math.sin(ph)) * 4 + bob * 0} />
      <line x1={3} y1={-hem - 2} x2={4 + sw * 9} y2={-Math.max(0, Math.sin(ph)) * 4} />
    </g>}
    <g transform={`translate(0,${bob}) rotate(${slump} 0 ${-hem})`}>
      {sit ? <>
        <path d="M-17,0Q-15,-34 0,-46Q15,-34 17,0Z" fill={c} />
        <path d="M-17,0Q-15,-34 0,-46" fill="none" stroke={rim} strokeWidth={1.4} opacity={0.5} />
        <circle cx={0} cy={-54} r={hr} fill={c} />
        <path d={`M-9,-52Q0,-68 9,-52Q4,-50 0,-48Q-4,-50 -9,-52Z`} fill={dark} opacity={0.9} />
      </> : <>
        {/* cloak / tunic with lit rim */}
        <path d={body} fill={rim} opacity={0.55} transform="translate(-1.4,-0.6)" />
        <path d={body} fill={c} />
        {kind === 'knight' && <>
          <path d={`M-14,${-sh}Q0,${-sh - 8} 14,${-sh}L12,${-sh + 10}L-12,${-sh + 10}Z`} fill={mix(c, '#7d8894', 0.3)} />
          <path d={`M${-12 * wide},-46L${12 * wide},-46L${12 * wide},-40L${-12 * wide},-40Z`} fill={dark} opacity={0.7} />
          <path d={`M-4,${-hem}L-4,-60M-9,-70L9,-70`} stroke={bc} strokeWidth={0} />
          <rect x={-3} y={-76} width={6} height={44} fill={bc} opacity={0.75} />
          <line x1={-12} y1={-44} x2={22} y2={-6} stroke="#9aa3ab" strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
        </>}
        {kind === 'monk' && <path d={`M-10,-48L10,-48`} stroke={C.cream} strokeWidth={2} opacity={0.5} />}
        {kind === 'noble' && <path d={`M-10,${-sh + 4}L0,-40L10,${-sh + 4}`} stroke={C.gold} strokeWidth={1.6} fill="none" opacity={0.8} />}
        {(item === 'staff' || item === 'cross' || child) && kind !== 'knight' && item !== 'banner' && item !== 'torch' && kind !== 'noble' && <g stroke={cross} strokeWidth={1.8} opacity={0.5}><line x1={0} y1={-70} x2={0} y2={-56} /><line x1={-5} y1={-65} x2={5} y2={-65} /></g>}
        {/* head */}
        <circle cx={0} cy={hy + (pose === 'bow' ? 4 : 0)} r={hr} fill={c} />
        {kind === 'knight'
          ? <><path d={`M-8,${hy + 2}L-8,${hy - 8}Q0,${hy - 14} 8,${hy - 8}L8,${hy + 2}Z`} fill={mix(c, '#8d98a2', 0.35)} /><rect x={-7} y={hy - 2} width={14} height={2} fill="#050403" /><path d={`M0,${hy - 12}Q-10,${hy - 20} -14,${hy - 6}`} stroke={bc} strokeWidth={3} fill="none" /></>
          : <path d={`M-9,${hy + 3}Q-8,${hy - 12} 0,${hy - 10}Q9,${hy - 12} 9,${hy + 3}Q4,${hy - 2} 0,${hy - 1}Q-4,${hy - 2} -9,${hy + 3}Z`} fill={dark} />}
        {kind === 'peasant' && <path d={`M-12,${hy - 5}L12,${hy - 5}L7,${hy - 11}L-7,${hy - 11}Z`} fill={mix(c, C.ochre2, 0.4)} />}
        {/* arms and items */}
        {pose === 'up' && <g stroke={c} strokeWidth={4} strokeLinecap="round"><line x1={-7} y1={-74} x2={-16 + Math.sin(f / 9 + x) * 2} y2={-112} /><line x1={7} y1={-74} x2={16 + Math.sin(f / 8 + x) * 2} y2={-112} /></g>}
        {pose === 'point' && <line x1={6} y1={-74} x2={30} y2={-84} stroke={c} strokeWidth={4} strokeLinecap="round" />}
        {(pose === 'walk' || pose === 'stand' || pose === 'slump') && item !== 'none' && <line x1={5} y1={-72} x2={13} y2={-58} stroke={c} strokeWidth={4} strokeLinecap="round" />}
        {item === 'staff' && <line x1={13} y1={4} x2={13 + sw * 2} y2={-112} stroke="#3a2a1c" strokeWidth={2.4} strokeLinecap="round" />}
        {item === 'cross' && <g stroke="#2e2017" strokeWidth={2.6} strokeLinecap="round"><line x1={13} y1={-40} x2={13} y2={-108} /><line x1={6} y1={-98} x2={20} y2={-98} /></g>}
        {item === 'spear' && <g><line x1={13} y1={4} x2={13} y2={-150} stroke="#3a2a1c" strokeWidth={2.4} /><path d="M13,-166L9,-150L17,-150Z" fill="#aab2b8" /></g>}
        {item === 'scythe' && <g stroke="#3a2a1c" strokeWidth={2.4} strokeLinecap="round" fill="none"><line x1={14} y1={2} x2={14} y2={-118} /><path d="M14,-118Q34,-124 40,-100" stroke="#9aa3ab" strokeWidth={2.8} /></g>}
        {item === 'hoe' && <g stroke="#3a2a1c" strokeWidth={2.4} strokeLinecap="round" fill="none"><line x1={14} y1={2} x2={14} y2={-100} /><path d="M14,-100L30,-94" stroke="#7d8894" strokeWidth={3.6} /></g>}
        {item === 'bundle' && <ellipse cx={-6} cy={-86} rx={12} ry={8} fill={mix(c, C.ochre2, 0.5)} transform="rotate(-18 -6 -86)" />}
        {item === 'torch' && <g><line x1={13} y1={-30} x2={14} y2={-92} stroke="#3a2a1c" strokeWidth={2.6} /></g>}
        {item === 'banner' && <line x1={13} y1={4} x2={13} y2={-150} stroke="#3a2a1c" strokeWidth={2.6} />}
      </>}
    </g>
    {item === 'torch' && <Torch x={14} y={-96} f={f + x} s={1 / 1} r={90} />}
    {item === 'banner' && <g><Banner x={13} y={-100} h={50} w={46} col={bc} f={f} ph={x} emblem="cross" /></g>}
  </g>;
};

// A crowd (scattered) or column (marching) generator.
export type Spec = {kind?: FigP['kind']; item?: FigP['item']; w?: number; pose?: FigP['pose']};
export const Crowd: React.FC<{n: number; seed?: number; x0: number; x1: number; yA: number; yB: number; hA: number; hB: number; mixes?: Spec[]; col?: string; far?: string; amt?: number; vx?: number; dir?: 1 | -1; rim?: string; bc?: string; pose?: FigP['pose']; walk?: boolean; jitter?: number}> = ({n, seed = 1, x0, x1, yA, yB, hA, hB, mixes = [{kind: 'child', item: 'staff', w: 1}], col = C.ink, far = '#6b5d52', amt = 0.5, vx = 0, dir = 1, rim, bc, pose, walk = true, jitter = 0}) => {
  const {f} = useShot();
  const list = useMemo(() => {
    const R = rnd(seed);
    const tot = mixes.reduce((a, m) => a + (m.w ?? 1), 0);
    const arr = Array.from({length: n}, () => {
      const u = R();
      let q = R() * tot, m = mixes[0];
      for (const mm of mixes) { q -= mm.w ?? 1; if (q <= 0) { m = mm; break; } }
      return {u, x: lerp(x0, x1, R()), p: R() * 6, sp: 0.8 + R() * 0.4, m, tw: R()};
    });
    return arr.sort((a, b) => a.u - b.u);
  }, [n, seed, x0, x1, mixes.length]);
  return <g>{list.map((p, i) => {
    const y = lerp(yA, yB, p.u);
    const h = lerp(hA, hB, p.u) * (p.m.kind === 'child' ? 0.78 : 1);
    const cc = mix(col, far, (1 - p.u) * amt + p.tw * 0.08);
    const xx = p.x + vx * f * p.sp * (h / 100) * (walk ? 1 : 0) + (jitter ? Math.sin(f / 12 + p.p) * jitter : 0);
    return <Fig key={i} x={xx} y={y} h={h} c={cc} dir={dir} ph={f * 0.2 * p.sp + p.p} kind={p.m.kind ?? 'child'} item={p.m.item ?? 'none'} pose={p.m.pose ?? pose ?? (walk ? 'walk' : 'stand')} rim={rim} bc={bc} f={f} />;
  })}</g>;
};
