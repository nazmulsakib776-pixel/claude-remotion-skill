// Painterly scenery built from SVG paths + gradients.
import React, {useMemo} from 'react';
import {C, Glow, H, Strokes, VG, W, lerp, mix, rnd, useShot, useUid, RG} from './core';
import {Banner} from './figures';

export const Ridge: React.FC<{y: number; amp?: number; seed?: number; top: string; bot: string; x0?: number; x1?: number; step?: number; rough?: number; fq?: number; hi?: string}> = ({y, amp = 60, seed = 1, top, bot, x0 = -300, x1 = W + 300, step = 22, rough = 1, fq = 1, hi}) => {
  const id = useUid();
  const d = useMemo(() => {
    const r = rnd(seed); const ph = [r() * 6, r() * 6, r() * 6];
    let s = `M${x0},${H + 400}`;
    for (let x = x0; x <= x1; x += step) {
      const yy = y + amp * (Math.sin(x * 0.004 * fq + ph[0]) * 0.5 + Math.sin(x * 0.011 * fq + ph[1]) * 0.3 + Math.sin(x * 0.027 * fq + ph[2]) * 0.15 + (r() - 0.5) * 0.12 * rough);
      s += `L${x},${yy.toFixed(1)}`;
    }
    return s + `L${x1},${H + 400}Z`;
  }, [y, amp, seed, x0, x1, step, rough, fq]);
  return <g><defs><VG id={id} stops={[[0, top], [1, bot]]} /></defs><path d={d} fill={`url(#${id})`} />
    {hi && <path d={d} fill="none" stroke={hi} strokeWidth={2} opacity={0.35} />}</g>;
};

export const Peaks: React.FC<{y: number; n?: number; seed?: number; hMin?: number; hMax?: number; lit: string; shade: string; snow?: string; snowS?: string; x0?: number; x1?: number; wMin?: number; wMax?: number}> = ({y, n = 7, seed = 3, hMin = 160, hMax = 300, lit, shade, snow = '#f2f3ee', snowS = '#aeb8c4', x0 = -200, x1 = W + 200, wMin = 140, wMax = 240}) => {
  const items = useMemo(() => {
    const R = rnd(seed);
    return Array.from({length: n}, (_, i) => {
      const px = lerp(x0, x1, (i + 0.2 + R() * 0.6) / n);
      const h = lerp(hMin, hMax, R()), w = lerp(wMin, wMax, R());
      return {px, h, w, jx: (R() - 0.5) * w * 0.5, j: [R(), R(), R(), R()]};
    }).sort((a, b) => a.h - b.h);
  }, [n, seed, hMin, hMax, x0, x1, wMin, wMax]);
  return <g>{items.map((p, i) => {
    const ax = p.px, ay = y - p.h, bl = ax - p.w, br = ax + p.w, mx = ax + p.jx;
    const L = `M${ax},${ay}L${ax - p.w * 0.28},${ay + p.h * (0.3 + p.j[0] * 0.1)}L${ax - p.w * 0.45},${ay + p.h * 0.5}L${ax - p.w * 0.7},${ay + p.h * (0.72 + p.j[1] * 0.08)}L${bl},${y + 4}L${mx},${y + 4}L${mx + p.jx * 0.15},${ay + p.h * 0.45}Z`;
    const R = `M${ax},${ay}L${mx + p.jx * 0.15},${ay + p.h * 0.45}L${mx},${y + 4}L${br},${y + 4}L${ax + p.w * 0.72},${ay + p.h * (0.74 + p.j[2] * 0.06)}L${ax + p.w * 0.42},${ay + p.h * 0.52}L${ax + p.w * 0.25},${ay + p.h * (0.3 + p.j[3] * 0.1)}Z`;
    const sl = ay + p.h * 0.34;
    const capL = `M${ax},${ay}L${ax - p.w * 0.26},${ay + p.h * 0.28}L${ax - p.w * 0.13},${sl - 6}L${ax - p.w * 0.04},${sl + 8}L${ax + p.jx * 0.15},${sl - 4}L${mx + p.jx * 0.15},${ay + p.h * 0.45 - 10}Z`;
    const capR = `M${ax},${ay}L${ax + p.jx * 0.15},${sl - 4}L${ax + p.w * 0.1},${sl + 10}L${ax + p.w * 0.2},${sl - 2}L${ax + p.w * 0.25},${ay + p.h * 0.3}Z`;
    return <g key={i}><path d={L} fill={lit} /><path d={R} fill={shade} /><path d={capL} fill={snow} opacity={0.95} /><path d={capR} fill={snowS} opacity={0.95} /></g>;
  })}</g>;
};

export const Pines: React.FC<{y: number; n?: number; seed?: number; h?: number; col: string; x0?: number; x1?: number; hi?: string; snowy?: boolean}> = ({y, n = 40, seed = 5, h = 90, col, x0 = -200, x1 = W + 200, hi, snowy}) => {
  const d = useMemo(() => {
    const R = rnd(seed); let s = '', t = '';
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, (i + R() * 0.8) / n), hh = h * (0.6 + R() * 0.7), w = hh * 0.28, yy = y + (R() - 0.5) * 16;
      for (let k = 0; k < 3; k++) {
        const ty = yy - hh * (0.28 + k * 0.28) - hh * 0.2, by = yy - hh * k * 0.28, ww = w * (1 - k * 0.22);
        s += `M${x},${ty - hh * 0.18}L${x - ww},${by - hh * 0.08}L${x + ww},${by - hh * 0.08}Z`;
        if (snowy) t += `M${x},${ty - hh * 0.18}L${x - ww * 0.55},${by - hh * 0.1 - hh * 0.12}L${x + ww * 0.55},${by - hh * 0.1 - hh * 0.12}Z`;
      }
      s += `M${x - 1.5},${yy}L${x - 1.5},${yy - hh * 0.12}L${x + 1.5},${yy - hh * 0.12}L${x + 1.5},${yy}Z`;
    }
    return [s, t];
  }, [y, n, seed, h, x0, x1, snowy]);
  return <g><path d={d[0]} fill={col} />{snowy && <path d={d[1]} fill="#e7ebee" opacity={0.75} />}{hi && <path d={d[0]} fill="none" stroke={hi} strokeWidth={0.8} opacity={0.3} />}</g>;
};
export const Oaks: React.FC<{y: number; n?: number; seed?: number; h?: number; col: string; hi: string; x0?: number; x1?: number}> = ({y, n = 10, seed = 8, h = 140, col, hi, x0 = -100, x1 = W + 100}) => {
  const items = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, (_, i) => ({x: lerp(x0, x1, (i + R() * 0.8) / n), h: h * (0.6 + R() * 0.6), p: R() * 6})); }, [n, seed, h, x0, x1]);
  const {f} = useShot();
  return <g>{items.map((t, i) => <g key={i} transform={`translate(${t.x},${y})`}>
    <path d={`M-4,0L-3,${-t.h * 0.5}L3,${-t.h * 0.5}L4,0Z`} fill={C.brown2} />
    {[[0, -0.72, 0.34], [-0.2, -0.6, 0.26], [0.22, -0.6, 0.26], [0.02, -0.9, 0.24]].map(([dx, dy, r], k) => <circle key={k} cx={dx * t.h + Math.sin(f / 50 + t.p) * 1.2} cy={dy * t.h} r={r * t.h} fill={k % 2 ? mix(col, hi, 0.35) : col} />)}
    <circle cx={-t.h * 0.08} cy={-t.h * 0.95} r={t.h * 0.14} fill={hi} opacity={0.4} />
  </g>)}</g>;
};

export const Houses: React.FC<{y: number; n?: number; seed?: number; x0?: number; x1?: number; s?: number; wall: string; roof: string; lit?: boolean; smoke?: boolean; haze?: string; hz?: number}> = ({y, n = 6, seed = 2, x0 = 0, x1 = W, s = 1, wall, roof, lit = true, smoke = true, haze, hz = 0}) => {
  const {f} = useShot();
  const items = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, (_, i) => ({x: lerp(x0, x1, (i + 0.1 + R() * 0.7) / n), w: (46 + R() * 40) * s, h: (34 + R() * 20) * s, rh: (24 + R() * 16) * s, dy: (R() - 0.5) * 20 * s, win: R() > 0.35, ch: R() > 0.5, p: R() * 6, tim: R() > 0.4})); }, [n, seed, x0, x1, s]);
  return <g>{items.map((b, i) => {
    const yy = y + b.dy; const w = haze ? mix(wall, haze, hz) : wall; const r = haze ? mix(roof, haze, hz) : roof;
    const fl = 0.75 + 0.25 * Math.sin(f * 0.3 + b.p) * Math.sin(f * 0.11 + b.p * 2);
    return <g key={i}>
      <rect x={b.x - b.w / 2} y={yy - b.h} width={b.w} height={b.h} fill={w} />
      <rect x={b.x + b.w * 0.2} y={yy - b.h} width={b.w * 0.3} height={b.h} fill="#000" opacity={0.12} />
      {b.tim && <path d={`M${b.x - b.w / 2},${yy - b.h * 0.5}H${b.x + b.w / 2}M${b.x - b.w * 0.15},${yy - b.h}V${yy}M${b.x + b.w * 0.2},${yy - b.h}V${yy}`} stroke={C.brown2} strokeWidth={1.6 * s} opacity={0.6} />}
      <path d={`M${b.x - b.w * 0.62},${yy - b.h + 3}L${b.x},${yy - b.h - b.rh}L${b.x + b.w * 0.62},${yy - b.h + 3}Z`} fill={r} />
      <path d={`M${b.x},${yy - b.h - b.rh}L${b.x + b.w * 0.62},${yy - b.h + 3}L${b.x + b.w * 0.1},${yy - b.h + 3}Z`} fill="#000" opacity={0.14} />
      {b.ch && <rect x={b.x + b.w * 0.2} y={yy - b.h - b.rh * 0.9} width={6 * s} height={14 * s} fill={mix(r, '#000', 0.3)} />}
      {b.win && <><rect x={b.x - b.w * 0.28} y={yy - b.h * 0.72} width={9 * s} height={11 * s} fill={lit ? '#f6c46a' : '#1b1a18'} opacity={lit ? fl : 0.8} />
        {lit && <Glow x={b.x - b.w * 0.28 + 4 * s} y={yy - b.h * 0.72 + 5 * s} r={26 * s} k="gw" o={0.5 * fl} />}</>}
      <rect x={b.x + b.w * 0.02} y={yy - 18 * s} width={10 * s} height={18 * s} fill={C.brown2} opacity={0.85} />
      {smoke && b.ch && <g opacity={0.35}>{[0, 1, 2, 3].map((k) => <circle key={k} cx={b.x + b.w * 0.2 + 3 * s + Math.sin(f / 30 + k + b.p) * 4 + k * 5 + ((f * 0.2 + k * 14) % 56) * 0.2} cy={yy - b.h - b.rh - 8 - ((f * 0.5 + k * 14) % 56)} r={(4 + k * 2.4) * s} fill="#cfc7b6" opacity={0.5 - k * 0.1} />)}</g>}
    </g>;
  })}</g>;
};

export const Cathedral: React.FC<{x: number; y: number; s?: number; col: string; shade?: string; glow?: boolean; roof?: string}> = ({x, y, s = 1, col, shade, glow = true}) => {
  const {f} = useShot();
  const sh = shade ?? mix(col, '#000', 0.3);
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={-150} width={240} height={150} fill={col} />
    <path d="M-120,-150L0,-215L120,-150Z" fill={mix(col, '#2a3340', 0.25)} />
    {[-96, 96].map((tx, i) => <g key={i}>
      <rect x={tx - 26} y={-260} width={52} height={260} fill={i ? sh : col} />
      <path d={`M${tx - 30},-258L${tx},-345L${tx + 30},-258Z`} fill={mix(col, '#2a3340', 0.35)} />
      <path d={`M${tx},-345L${tx + 30},-258L${tx + 4},-258Z`} fill="#000" opacity={0.18} />
      <path d={`M${tx - 8},-230L${tx - 8},-200Q${tx},-216 ${tx + 8},-200L${tx + 8},-230Q${tx},-244 ${tx - 8},-230Z`} fill="#161310" />
      <path d={`M${tx - 8},-150L${tx - 8},-120Q${tx},-136 ${tx + 8},-120L${tx + 8},-150Q${tx},-164 ${tx - 8},-150Z`} fill="#161310" />
    </g>)}
    <rect x={-8} y={-300} width={16} height={86} fill={col} /><path d="M-10,-298L0,-380L10,-298Z" fill={mix(col, '#2a3340', 0.3)} />
    <circle cx={0} cy={-122} r={26} fill={sh} /><circle cx={0} cy={-122} r={20} fill={glow ? '#d9a54e' : '#232a33'} opacity={glow ? 0.85 : 0.9} />
    {glow && <g stroke="#6b3a28" strokeWidth={1.6}>{[0, 45, 90, 135].map((a) => <line key={a} x1={-20 * Math.cos(a * Math.PI / 180)} y1={-122 - 20 * Math.sin(a * Math.PI / 180)} x2={20 * Math.cos(a * Math.PI / 180)} y2={-122 + 20 * Math.sin(a * Math.PI / 180)} />)}</g>}
    <path d="M-30,0L-30,-50Q0,-86 30,-50L30,0Z" fill="#14100c" />
    {glow && <path d="M-30,0L-30,-50Q0,-86 30,-50L30,0Z" fill="#f0b25a" opacity={0.28 + 0.1 * Math.sin(f / 9)} />}
    {[-60, 60].map((bx, i) => <path key={i} d={`M${bx * 1.35},0L${bx * 1.35},-90L${bx * 1.0},-110`} stroke={sh} strokeWidth={8} fill="none" />)}
  </g>;
};

export const Castle: React.FC<{x: number; y: number; s?: number; col: string; roof?: string; flags?: boolean; f?: number}> = ({x, y, s = 1, col, roof = C.crimson2, flags = true, f = 0}) => {
  const sh = mix(col, '#000', 0.28);
  const cren = (x0: number, x1: number, yy: number) => { let d = ''; for (let u = x0; u < x1; u += 14) d += `M${u},${yy}h8v-8h-8Z`; return d; };
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={-80} width={240} height={80} fill={col} /><path d={cren(-120, 120, -80)} fill={col} />
    <rect x={30} y={-80} width={90} height={80} fill={sh} opacity={0.4} />
    <rect x={-40} y={-150} width={80} height={80} fill={col} /><path d={cren(-40, 40, -150)} fill={col} />
    {[-130, 130].map((tx, i) => <g key={i}><rect x={tx - 22} y={-140} width={44} height={140} fill={i ? sh : col} /><path d={`M${tx - 28},-138L${tx},-200L${tx + 28},-138Z`} fill={roof} /></g>)}
    <rect x={-8} y={-210} width={16} height={60} fill={col} /><path d={`M-14,-208L0,-258L14,-208Z`} fill={roof} />
    <path d="M-14,0L-14,-34Q0,-52 14,-34L14,0Z" fill="#100d0a" />
    {[-70, 70, 0].map((wx, i) => <rect key={i} x={wx - 3} y={i === 2 ? -128 : -60} width={6} height={14} fill="#100d0a" opacity={0.85} />)}
    {flags && <><Banner x={0} y={-258} h={34} w={34} col={C.crimson} f={f} emblem="none" /><Banner x={-130} y={-200} h={26} w={28} col={C.gold} f={f + 3} emblem="none" /></>}
  </g>;
};

export const Tent: React.FC<{x: number; y: number; s?: number; col: string; col2?: string; torn?: boolean; f?: number; flag?: string}> = ({x, y, s = 1, col, col2, torn, f = 0, flag}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-70,0L0,-86L70,0Z" fill={col} />
    <path d="M0,-86L70,0L10,0Z" fill="#000" opacity={0.22} />
    {col2 && <path d="M-35,-43L0,-86L35,-43L24,-43L0,-70L-24,-43Z" fill={col2} opacity={0.8} />}
    <path d={torn ? 'M-12,0L-4,-40L2,-18L8,-44L16,0Z' : 'M-12,0L0,-46L12,0Z'} fill="#0e0b08" />
    <line x1={0} y1={-86} x2={0} y2={-110} stroke={C.brown2} strokeWidth={2.4} />
    {flag && <Banner x={0} y={-86} h={26} w={30} col={flag} f={f} emblem="none" />}
  </g>
);

export const Ship: React.FC<{x: number; y: number; s?: number; f?: number; hull?: string; sail?: string; dir?: 1 | -1; ph?: number; lateen?: boolean; flag?: string}> = ({x, y, s = 1, f = 0, hull = C.brown2, sail = C.cream, dir = 1, ph = 0, flag}) => {
  const bob = Math.sin(f / 22 + ph) * 3, rot = Math.sin(f / 30 + ph) * 2.2, bl = Math.sin(f / 25 + ph) * 4;
  return <g transform={`translate(${x},${y + bob}) rotate(${rot}) scale(${dir * s},${s})`}>
    <path d="M-70,-18Q-60,12 -10,16L60,14Q78,2 82,-22L74,-18L-62,-18Z" fill={hull} />
    <path d="M-70,-18L82,-22" stroke={C.gold} strokeWidth={2} opacity={0.5} />
    <line x1={4} y1={-18} x2={4} y2={-140} stroke="#2a1d14" strokeWidth={3} />
    <line x1={-36} y1={-18} x2={-40} y2={-90} stroke="#2a1d14" strokeWidth={2.2} />
    <path d={`M8,-136Q${46 + bl},-92 ${42 + bl * 1.2},-34L8,-34Z`} fill={sail} />
    <path d={`M8,-136Q${46 + bl},-92 ${42 + bl * 1.2},-34L22,-34Q24,-92 8,-136Z`} fill="#000" opacity={0.12} />
    <path d={`M0,-136Q-40,-96 -34,-34L0,-34Z`} fill={mix(sail, '#a89a78', 0.4)} />
    <g stroke={C.crimson} strokeWidth={3}><line x1={26 + bl * 0.5} y1={-100} x2={26 + bl * 0.5} y2={-72} /><line x1={16 + bl * 0.4} y1={-90} x2={36 + bl * 0.4} y2={-90} /></g>
    <path d={`M-38,-88Q-62,-70 -58,-40L-40,-40Z`} fill={mix(sail, '#8a7a5a', 0.3)} />
    {flag && <Banner x={4} y={-140} h={0} w={34} col={flag} f={f} emblem="none" />}
  </g>;
};

export const Sea: React.FC<{y0: number; y1?: number; top: string; bot: string; hi?: string; K?: number; amp?: number; sp?: number; foam?: boolean; seed?: number; calm?: number}> = ({y0, y1 = H + 40, top, bot, hi = '#dfe9e6', K = 13, amp = 6, sp = 1, foam = true, seed = 4, calm = 1}) => {
  const {f} = useShot();
  const id = useUid();
  const bands = [];
  for (let k = 0; k < K; k++) {
    const u = k / K, y = y0 + Math.pow(u, 1.55) * (y1 - y0);
    const a = amp * (0.25 + u * 1.5) * calm, wl = 70 + u * 170;
    const ph = f * 0.045 * sp * (0.6 + u) + k * 1.7;
    let d = `M-60,${H + 200}`;
    for (let x = -60; x <= W + 60; x += 30) d += `L${x},${(y + Math.sin(x / wl * 2 + ph) * a + Math.sin(x / (wl * 0.43) - ph * 1.4) * a * 0.35).toFixed(1)}`;
    d += `L${W + 60},${H + 200}Z`;
    const c = mix(top, bot, Math.pow(u, 0.8));
    bands.push(<g key={k}><path d={d} fill={c} />
      <path d={d.replace(/^M-60,\d+/, 'M-60,' + (y + 4)).replace(/L1340,\d+Z$/, '')} fill="none" stroke={hi} strokeWidth={0.8 + u * 1.8} opacity={0.1 + u * 0.22} />
    </g>);
  }
  const R = useMemo(() => { const r = rnd(seed); return Array.from({length: 46}, () => ({x: r() * W, u: r(), w: 10 + r() * 40, p: r() * 6})); }, [seed]);
  return <g>
    <defs><VG id={id} stops={[[0, mix(top, '#fff', 0.1), 0.5], [1, bot, 0]]} /></defs>
    {bands}
    {R.map((s, i) => { const y = y0 + Math.pow(s.u, 1.55) * (y1 - y0) + 10; const o = 0.5 * Math.max(0, Math.sin(f / 16 + s.p)) * (0.3 + s.u);
      return <rect key={i} x={((s.x + f * 0.4 * (0.5 + s.u)) % (W + 80)) - 40} y={y} width={s.w * (0.4 + s.u * 1.2)} height={1.2 + s.u * 1.4} fill={hi} opacity={o} />; })}
    {foam && R.slice(0, 16).map((s, i) => { const y = y0 + (0.45 + s.u * 0.55) * (y1 - y0); const o = 0.55 * Math.max(0, Math.sin(f / 20 + s.p));
      return <path key={i} d={`M${s.x},${y}q${s.w * 0.6},-${6 + s.u * 8} ${s.w * 1.3},0`} stroke="#f4f1e6" strokeWidth={1.5 + s.u * 2} fill="none" opacity={o} strokeLinecap="round" />; })}
  </g>;
};
// shoreline surf: waves rolling in toward beach at y
export const Surf: React.FC<{y: number; col?: string; n?: number; sp?: number; op?: number}> = ({y, col = '#eef0e8', n = 5, sp = 1, op = 0.8}) => {
  const {f} = useShot();
  return <g>{Array.from({length: n}, (_, k) => {
    const u = ((f * 0.006 * sp + k / n) % 1);
    const yy = y - 60 + u * 70; const o = Math.sin(u * Math.PI) * op;
    let d = `M-60,${yy}`;
    for (let x = -60; x <= W + 60; x += 40) d += `L${x},${(yy + Math.sin(x / 90 + k * 2 + f * 0.02) * 5).toFixed(1)}`;
    return <path key={k} d={d} stroke={col} strokeWidth={2 + u * 5} fill="none" opacity={o} strokeLinecap="round" />;
  })}</g>;
};

export const Jerusalem: React.FC<{x: number; y: number; s?: number; col: string; dome?: string; f?: number; guards?: boolean; haze?: string; hz?: number}> = ({x, y, s = 1, col, dome = C.gold, f = 0, guards = true, haze, hz = 0}) => {
  const cc = haze ? mix(col, haze, hz) : col; const sh = mix(cc, '#000', 0.22);
  const cren = (x0: number, x1: number, yy: number) => { let d = ''; for (let u = x0; u < x1; u += 12) d += `M${u},${yy}h7v-7h-7Z`; return d; };
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-330} y={-70} width={660} height={70} fill={cc} /><path d={cren(-330, 330, -70)} fill={cc} />
    <rect x={150} y={-70} width={180} height={70} fill={sh} opacity={0.5} />
    {[-300, -170, 180, 300].map((tx, i) => <g key={i}><rect x={tx - 18} y={-110 - (i % 2) * 14} width={36} height={110 + (i % 2) * 14} fill={cc} /><path d={cren(tx - 18, tx + 18, -110 - (i % 2) * 14)} fill={cc} /></g>)}
    <rect x={-120} y={-110} width={240} height={42} fill={sh} /><path d="M-60,-110L-60,-124L60,-124L60,-110Z" fill={cc} />
    {/* Dome of the Rock */}
    <path d="M-62,-124L-62,-150L62,-150L62,-124Z" fill={mix(C.teal2, cc, 0.4)} />
    <path d="M-52,-150Q0,-244 52,-150Z" fill={dome} /><path d="M0,-218Q40,-200 52,-150L0,-150Z" fill="#000" opacity={0.16} />
    <Glow x={-14} y={-188} r={44} k="gg" o={0.5} /><line x1={0} y1={-212} x2={0} y2={-236} stroke={dome} strokeWidth={2.4} />
    <path d={`M0,-236a6,6 0 1,0 4,8a4.6,4.6 0 1,1 -4,-8Z`} fill={dome} />
    {/* second dome */}
    <rect x={-230} y={-150} width={80} height={50} fill={cc} /><path d="M-230,-150Q-190,-206 -150,-150Z" fill={mix(dome, '#8a8a8a', 0.4)} />
    {/* minarets */}
    {[-262, 236, 130].map((mx, i) => <g key={i}><rect x={mx - 6} y={-230 - i * 16} width={12} height={230 + i * 16} fill={cc} /><rect x={mx - 10} y={-196 - i * 16} width={20} height={6} fill={sh} /><path d={`M${mx - 8},${-230 - i * 16}L${mx},${-268 - i * 16}L${mx + 8},${-230 - i * 16}Z`} fill={C.slate2} /></g>)}
    {/* gate */}
    <path d="M-22,0L-22,-40Q0,-62 22,-40L22,0Z" fill="#100d0a" />
    {/* crescent banners on walls */}
    <Banner x={-300} y={-124} h={46} w={36} col={C.teal} f={f} emblem="crescent" ph={1} />
    <Banner x={300} y={-124} h={46} w={36} col={C.crimson2} f={f + 5} emblem="crescent" ph={2} />
    <Banner x={-170} y={-124} h={40} w={32} col={C.teal} f={f + 9} emblem="crescent" ph={3} />
    {guards && [-260, -220, -120, -70, 70, 110, 200, 260].map((gx, i) => <g key={i} transform={`translate(${gx},-70)`} fill="#14110e"><circle cx={0} cy={-34} r={4} /><path d="M-5,-30L5,-30L6,0L-6,0Z" /><line x1={7} y1={0} x2={7} y2={-58} stroke="#14110e" strokeWidth={1.6} /><path d="M7,-64L5,-56L9,-56Z" fill="#aab2b8" /></g>)}
  </g>;
};

export const Throne: React.FC<{x: number; y: number; s?: number; col?: string; empty?: boolean; f?: number}> = ({x, y, s = 1, col = C.crimson2, empty = true}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-56,0L-56,-70L-64,-70L-64,-190Q0,-230 64,-190L64,-70L56,-70L56,0Z" fill={C.brown2} />
    <path d="M-44,-76L-44,-180Q0,-208 44,-180L44,-76Z" fill={col} />
    <rect x={-60} y={-80} width={120} height={14} fill={C.brown} /><rect x={-70} y={-110} width={14} height={34} fill={C.brown2} /><rect x={56} y={-110} width={14} height={34} fill={C.brown2} />
    <path d="M-44,-180Q0,-208 44,-180" stroke={C.gold} strokeWidth={2.4} fill="none" opacity={0.8} />
    <path d="M-80,0L80,0L96,18L-96,18Z" fill="#1d1510" />
    {empty && <g opacity={0.9}><path d="M-12,-92L-10,-104L-5,-96L0,-108L5,-96L10,-104L12,-92Z" fill={C.gold} /></g>}
  </g>
);

export const SiegeTower: React.FC<{x: number; y: number; s?: number; col?: string; f?: number}> = ({x, y, s = 1, col = C.brown, f = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-34,0L-28,-180L28,-180L34,0Z" fill={col} />
    <path d="M-34,0L-28,-180L-10,-180L-14,0Z" fill="#fff" opacity={0.08} />
    {[-130, -80, -34].map((yy, i) => <rect key={i} x={-26 + i * 2} y={yy} width={52 - i * 4} height={4} fill={C.brown2} />)}
    {[-150, -100, -52].map((yy, i) => <rect key={i} x={-7} y={yy} width={14} height={20} fill="#0e0b08" />)}
    <path d="M-38,-180h76v-10h-76Z" fill={C.brown2} /><path d="M-28,-190L-28,-200L-18,-200L-18,-190M-4,-190L-4,-200L6,-200L6,-190M20,-190L20,-200L30,-200L30,-190Z" fill={C.brown2} />
    <circle cx={-22} cy={6} r={12} fill="#1c130c" /><circle cx={22} cy={6} r={12} fill="#1c130c" />
    <Banner x={0} y={-190} h={30} w={32} col={C.crimson} f={f} emblem="cross" />
  </g>
);

export const Candle: React.FC<{x: number; y: number; s?: number; f: number; glow?: number}> = ({x, y, s = 1, f, glow = 1}) => {
  const fl = 0.85 + 0.15 * Math.sin(f * 0.6) + 0.08 * Math.sin(f * 1.7);
  const lean = Math.sin(f * 0.21) * 2.2;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <Glow x={0} y={-96} r={260 * fl * glow} k="gw" o={0.65} />
    <ellipse cx={0} cy={2} rx={34} ry={6} fill="#241a12" />
    <path d="M-12,0L-11,-80L11,-80L12,0Z" fill="#e9dcb8" /><path d="M2,0L3,-80L11,-80L12,0Z" fill="#b8a77c" />
    <path d="M-10,-80Q0,-72 10,-80" fill="#f7efd8" />
    <line x1={0} y1={-80} x2={0} y2={-88} stroke="#2a1d14" strokeWidth={1.6} />
    <path d={`M-8,-88Q${-9 + lean},-100 ${lean},${-122 * fl - 4}Q${9 + lean},-100 8,-88Q0,-82 -8,-88Z`} fill="#f2a443" />
    <path d={`M-4,-88Q${-4 + lean * 0.8},-98 ${lean * 0.8},${-110 * fl}Q${4 + lean * 0.8},-98 4,-88Q0,-84 -4,-88Z`} fill="#fff3c0" />
  </g>;
};
