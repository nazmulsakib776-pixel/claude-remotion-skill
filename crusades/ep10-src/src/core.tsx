// Core: constants, palette, helpers, shot/camera system, film overlay, particles & light FX.
import React, {createContext, useContext, useId, useMemo} from 'react';
import {AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const W = 1280;
export const H = 720;
export const FPS = 30;
export const TOTAL_SEC = 278;
export const TOTAL = TOTAL_SEC * FPS;

export const C = {
  ink: '#16120e', night: '#15181f', slate: '#3a4452', slate2: '#566271', slate3: '#7d8894',
  teal: '#1e4a52', teal2: '#2f6a6c', teal3: '#5b8e8a', parch: '#e6d6ae', parch2: '#d3bd8a',
  ochre: '#b9873a', ochre2: '#8a5c24', brown: '#4a3220', brown2: '#2e2017', crimson: '#8a3a33',
  crimson2: '#5e2523', gold: '#e2b155', gold2: '#f3d896', cream: '#efe4c8', green: '#59623a',
  green2: '#3c4a2c', snow: '#dfe3e6', dusk: '#6a4a52', fog: '#b9b3a2',
};

export const rnd = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sstep = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const prog = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const h2r = (h: string) => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return h2r7(h); };
const h2r7 = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const A = h2r(a), B = h2r(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('');
};

// ---------- shot + camera ----------
export type Cam = {dx?: number; dy?: number; s0?: number; s1?: number; ox?: number; oy?: number; rot?: number};
type SC = {f: number; n: number; t: number; cam: Cam};
const Ctx = createContext<SC>({f: 0, n: 1, t: 0, cam: {}});
export const useShot = () => useContext(Ctx);

export const Shot: React.FC<{a: number; b: number; first?: boolean; last?: boolean; cam?: Cam; children: React.ReactNode}> = ({a, b, first, last, cam = {}, children}) => {
  const A = Math.round(a * FPS), B = Math.round(b * FPS);
  const from = A - (first ? 0 : 6);
  const to = B + (last ? 0 : 6);
  return (
    <Sequence from={from} durationInFrames={to - from} layout="none">
      <ShotInner n={B - A} fadeIn={!first} cam={cam}>{children}</ShotInner>
    </Sequence>
  );
};
const ShotInner: React.FC<{n: number; fadeIn: boolean; cam: Cam; children: React.ReactNode}> = ({n, fadeIn, cam, children}) => {
  const f = useCurrentFrame();
  const lf = fadeIn ? f - 6 : f; // nominal shot time (non-first shots start 6 frames early for the dissolve)
  const raw = clamp(lf / n);
  const t = lerp(raw, sstep(raw), 0.45);
  const op = fadeIn ? clamp(f / 12) : 1;
  const wob = Math.sin(f / 47) * 0.16;
  return (
    <Ctx.Provider value={{f: lf, n, t, cam}}>
      <AbsoluteFill style={{opacity: op, left: -30, top: -30, right: -30, bottom: -30, background: '#000'}}>
        <div style={{position: 'absolute', left: 30, top: 30, width: W, height: H, transform: `rotate(${wob + (cam.rot ?? 0) * (raw - 0.5)}deg) scale(1.025)`}}>{children}</div>
      </AbsoluteFill>
    </Ctx.Provider>
  );
};

// parallax layer: k = depth multiplier (bg ~0.3, mid 1, fg 1.8)
export const L: React.FC<{k?: number; children: React.ReactNode; fixed?: boolean; blend?: string; op?: number}> = ({k = 1, children, fixed, blend, op}) => {
  const {t, cam} = useShot();
  const {dx = 90, dy = 0, s0 = 1.03, s1 = 1.1, ox = W / 2, oy = H / 2} = cam;
  const p = t - 0.5;
  const sc = 1 + (lerp(s0, s1, t) - 1) * k;
  return (
    <div style={{position: 'absolute', inset: 0, mixBlendMode: blend as any, opacity: op,
      transform: fixed ? undefined : `translate(${(-dx * k * p).toFixed(2)}px,${(-dy * k * p).toFixed(2)}px) scale(${sc.toFixed(4)})`,
      transformOrigin: `${ox}px ${oy}px`}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
    </div>
  );
};

export const useUid = () => 'u' + useId().replace(/[^a-zA-Z0-9]/g, '');

// ---------- gradients ----------
export const VG: React.FC<{id: string; stops: [number, string, number?][]; x1?: number; y1?: number; x2?: number; y2?: number}> = ({id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1}) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>
);
export const RG: React.FC<{id: string; stops: [number, string, number?][]; cx?: number; cy?: number; r?: number}> = ({id, stops, cx = 0.5, cy = 0.5, r = 0.5}) => (
  <radialGradient id={id} cx={cx} cy={cy} r={r}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</radialGradient>
);
// global defs (glows)
export const GlobalDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <RG id="gw" stops={[[0, '#ffd48a', 0.95], [0.25, '#f0a550', 0.5], [1, '#c8662a', 0]]} />
      <RG id="gg" stops={[[0, '#fff2c0', 1], [0.3, '#f3cf7a', 0.55], [1, '#d99a3a', 0]]} />
      <RG id="gc" stops={[[0, '#f4f7fa', 0.9], [0.4, '#b9c6d2', 0.4], [1, '#8294a6', 0]]} />
      <RG id="gr" stops={[[0, '#e9795a', 0.8], [1, '#8a2a24', 0]]} />
      <filter id="paint" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <RG id="gk" stops={[[0, '#000', 0.55], [1, '#000', 0]]} />
    </defs>
  </svg>
);
export const Glow: React.FC<{x: number; y: number; r: number; k?: 'gw' | 'gg' | 'gc' | 'gr' | 'gk'; o?: number}> = ({x, y, r, k = 'gw', o = 1}) => (
  <circle cx={x} cy={y} r={r} fill={`url(#${k})`} opacity={o} />
);

// ---------- film overlay ----------
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const g = Math.floor(f / 2) % 4;
  const ox = ((f * 97) % 640) - 320, oy = ((f * 53) % 360) - 180;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('paper.png')})`, backgroundSize: 'cover', mixBlendMode: 'multiply', opacity: 0.42}} />
      <AbsoluteFill style={{backgroundColor: '#caa56a', mixBlendMode: 'soft-light', opacity: 0.35}} />
      <div style={{position: 'absolute', left: ox - 320, top: oy - 180, width: W + 640, height: H + 360, backgroundImage: `url(${staticFile(`grain${g}.png`)})`, backgroundSize: '1280px 720px', mixBlendMode: 'overlay', opacity: 0.2}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(14,9,5,0.38) 82%, rgba(8,5,3,0.7) 100%)'}} />
      <div style={{position: 'absolute', right: 22, bottom: 16, fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', fontSize: 17, letterSpacing: 1.2, color: 'rgba(240,228,200,0.82)', textShadow: '0 1px 3px rgba(0,0,0,0.75)'}}>by NS</div>
    </AbsoluteFill>
  );
};

// light leak transition centred on a frame
export const Leak: React.FC<{at: number; w?: number; hue?: 'warm' | 'pale'; x?: number}> = ({at, w = 18, hue = 'warm', x = 0.5}) => {
  const f = useCurrentFrame();
  const o = Math.max(0, 1 - Math.abs(f - at * FPS) / w);
  if (o <= 0) return null;
  const c = hue === 'warm' ? '255,176,88' : '255,236,196';
  return <AbsoluteFill style={{opacity: o * 0.8, mixBlendMode: 'screen', background: `radial-gradient(ellipse at ${x * 100}% 40%, rgba(${c},0.95) 0%, rgba(${c},0.45) 35%, rgba(${c},0) 75%)`}} />;
};

// ---------- particles / fx ----------
export const Dust: React.FC<{n?: number; seed?: number; col?: string; op?: number; vx?: number; vy?: number; r?: number; y0?: number; y1?: number}> = ({n = 50, seed = 1, col = '#fff1cf', op = 0.5, vx = 0.25, vy = -0.1, r = 1.8, y0 = 0, y1 = H}) => {
  const {f} = useShot();
  const pts = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, () => ({x: R() * W, y: y0 + R() * (y1 - y0), r: 0.4 + R() * r, s: 0.4 + R() * 1.2, p: R() * 6})); }, [n, seed, y0, y1]);
  return <g>{pts.map((p, i) => {
    const x = (((p.x + f * vx * p.s * 3 + Math.sin(f / 40 + p.p) * 14) % (W + 80)) + W + 80) % (W + 80) - 40;
    const y = (((p.y + f * vy * p.s * 3) % H) + H) % H;
    return <circle key={i} cx={x} cy={y} r={p.r} fill={col} opacity={op * (0.45 + 0.55 * Math.sin(f / 18 + p.p) ** 2)} />;
  })}</g>;
};
export const Snow: React.FC<{n?: number; seed?: number; wind?: number; speed?: number; op?: number; size?: number; streak?: boolean}> = ({n = 160, seed = 3, wind = 4, speed = 3, op = 0.85, size = 2.4, streak}) => {
  const {f} = useShot();
  const pts = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, () => ({x: R() * W, y: R() * H, r: 0.6 + R() * size, s: 0.5 + R() * 1.1, p: R() * 6})); }, [n, seed, size]);
  return <g>{pts.map((p, i) => {
    const x = (((p.x + f * wind * p.s + Math.sin(f / 22 + p.p) * 12) % (W + 100)) + W + 100) % (W + 100) - 50;
    const y = (((p.y + f * speed * p.s) % (H + 40)) + H + 40) % (H + 40) - 20;
    return streak ? <line key={i} x1={x} y1={y} x2={x - wind * p.s * 3.2} y2={y - speed * p.s * 2.2} stroke="#f2f5f7" strokeWidth={p.r * 0.9} opacity={op * 0.7} strokeLinecap="round" />
      : <circle key={i} cx={x} cy={y} r={p.r} fill="#f2f5f7" opacity={op * (0.5 + p.s * 0.3)} />;
  })}</g>;
};
export const Rays: React.FC<{ox: number; oy: number; n?: number; spread?: [number, number]; len?: number; col?: string; op?: number; seed?: number; w?: number}> = ({ox, oy, n = 9, spread = [20, 160], len = 1400, col = '#ffe0a0', op = 0.3, seed = 5, w = 0.05}) => {
  const {f} = useShot();
  const id = useUid();
  const rays = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, () => ({a: lerp(spread[0], spread[1], R()), w: w * (0.5 + R()), p: R() * 6, s: 0.01 + R() * 0.02})); }, [n, seed, spread[0], spread[1], w]);
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><RG id={id} cx={ox / W} cy={oy / H} r={0.9} stops={[[0, col, 1], [0.5, col, 0.4], [1, col, 0]]} /></defs>
      {rays.map((r, i) => {
        const a = ((r.a + Math.sin(f * r.s + r.p) * 3) * Math.PI) / 180;
        const a1 = a - r.w, a2 = a + r.w;
        return <path key={i} d={`M${ox},${oy}L${ox + Math.cos(a1) * len},${oy + Math.sin(a1) * len}L${ox + Math.cos(a2) * len},${oy + Math.sin(a2) * len}Z`} fill={`url(#${id})`} opacity={op * (0.55 + 0.45 * Math.sin(f / 45 + r.p))} />;
      })}
    </g>
  );
};
export const Mist: React.FC<{y: number; h?: number; col?: string; op?: number; n?: number; seed?: number; sp?: number}> = ({y, h = 80, col = '#d9d1bd', op = 0.3, n = 5, seed = 7, sp = 0.3}) => {
  const {f} = useShot();
  const id = useUid();
  const R = useMemo(() => { const r = rnd(seed); return Array.from({length: n}, () => ({x: r() * W, y: r() * h, w: 300 + r() * 400, s: 0.5 + r()})); }, [n, seed, h]);
  return <g><defs><RG id={id} stops={[[0, col, op], [1, col, 0]]} /></defs>
    {R.map((m, i) => <ellipse key={i} cx={(((m.x + f * sp * m.s) % (W + 800)) + W + 800) % (W + 800) - 400} cy={y + m.y} rx={m.w} ry={h * 0.5} fill={`url(#${id})`} />)}</g>;
};
export const Birds: React.FC<{n?: number; seed?: number; y?: number; sp?: number; col?: string; s?: number}> = ({n = 7, seed = 2, y = 160, sp = 1.2, col = '#2a2420', s = 1}) => {
  const {f} = useShot();
  const R = useMemo(() => { const r = rnd(seed); return Array.from({length: n}, () => ({x: r() * W, y: r() * 90, p: r() * 6, z: 0.6 + r() * 0.8})); }, [n, seed]);
  return <g stroke={col} fill="none" strokeLinecap="round" strokeWidth={1.8 * s}>
    {R.map((b, i) => {
      const x = (((b.x + f * sp * b.z) % (W + 200)) + W + 200) % (W + 200) - 100;
      const yy = y + b.y + Math.sin(f / 30 + b.p) * 10;
      const fl = Math.sin(f * 0.35 + b.p) * 6 * b.z * s;
      return <path key={i} d={`M${x - 9 * b.z * s},${yy - fl}Q${x - 4 * b.z * s},${yy - 3 * s} ${x},${yy}Q${x + 4 * b.z * s},${yy - 3 * s} ${x + 9 * b.z * s},${yy - fl}`} />;
    })}</g>;
};
// painterly mottling: soft brush strokes
export const Strokes: React.FC<{seed?: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; cols: string[]; op?: number; w?: number; h?: number; ang?: number}> = ({seed = 1, n = 40, x0 = -200, x1 = W + 200, y0 = 0, y1 = H, cols, op = 0.1, w = 220, h = 26, ang = 0}) => {
  const items = useMemo(() => { const R = rnd(seed); return Array.from({length: n}, () => ({x: lerp(x0, x1, R()), y: lerp(y0, y1, R()), w: w * (0.4 + R()), h: h * (0.4 + R()), c: cols[Math.floor(R() * cols.length)], a: ang + (R() - 0.5) * 6, o: op * (0.4 + R() * 0.9)})); }, [seed, n, x0, x1, y0, y1, w, h, ang, cols.join()]);
  return <g>{items.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.w} ry={s.h} fill={s.c} opacity={s.o} transform={`rotate(${s.a} ${s.x} ${s.y})`} />)}</g>;
};
export const Sky: React.FC<{top: string; mid: string; bot: string; hy?: number; sun?: {x: number; y: number; r?: number; k?: 'gw' | 'gg' | 'gc'; o?: number}; seed?: number; clouds?: string; cop?: number}> = ({top, mid, bot, hy = 470, sun, seed = 4, clouds, cop = 0.16}) => {
  const id = useUid();
  const {f} = useShot();
  return <g>
    <defs><VG id={id} stops={[[0, top], [0.55, mid], [1, bot]]} /></defs>
    <rect x={-400} y={-300} width={W + 800} height={hy + 300} fill={`url(#${id})`} />
    {clouds && <Strokes seed={seed} n={22} y0={20} y1={hy * 0.75} cols={[clouds, mix(clouds, top, 0.5), mix(clouds, bot, 0.5)]} op={cop} w={260} h={20} ang={-1} />}
    {sun && <><Glow x={sun.x} y={sun.y} r={(sun.r ?? 300)} k={sun.k ?? 'gg'} o={(sun.o ?? 1) * (0.92 + 0.08 * Math.sin(f / 30))} /></>}
  </g>;
};
export const Ground: React.FC<{y: number; top: string; bot: string; seed?: number; strokeCols?: string[]}> = ({y, top, bot, seed = 9, strokeCols}) => {
  const id = useUid();
  return <g><defs><VG id={id} stops={[[0, top], [1, bot]]} /></defs>
    <rect x={-500} y={y} width={W + 1000} height={H - y + 500} fill={`url(#${id})`} />
    {strokeCols && <Strokes seed={seed} n={40} y0={y} y1={H + 60} cols={strokeCols} op={0.12} w={160} h={10} />}</g>;
};
export const Fog: React.FC<{y: number; h: number; col: string; op?: number}> = ({y, h, col, op = 0.7}) => {
  const id = useUid();
  return <g><defs><VG id={id} stops={[[0, col, 0], [0.55, col, op], [1, col, 0]]} /></defs><rect x={-500} y={y} width={W + 1000} height={h} fill={`url(#${id})`} /></g>;
};
export const Tint: React.FC<{col: string; op: number; blend?: string}> = ({col, op, blend}) => (
  <div style={{position: 'absolute', inset: 0, background: col, opacity: op, mixBlendMode: blend as any}} />
);
