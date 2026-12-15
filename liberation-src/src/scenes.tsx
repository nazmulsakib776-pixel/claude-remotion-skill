import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F, FPS, W, H, ramp, eo3, eio, lerp, clamp01, rnd} from './theme';
import {Shell, Flag, DateBlock, PlaceTitle, Embers, Tag} from './fx';
import type {Scene, Dt} from './types';

type S<T extends Scene['type']> = {s: Extract<Scene, {type: T}>};
const useT = () => useCurrentFrame() / FPS;

/** silhouette person: head + shoulders/body, optional raised arm */
const Person: React.FC<{x: number; y: number; h: number; col: string; arm?: boolean; seed?: number}> = ({x, y, h, col, arm, seed = 0}) => {
  const hr = h * 0.12, bw = h * 0.26;
  return (
    <g fill={col} stroke={col}>
      <circle cx={x} cy={y - h + hr} r={hr} stroke="none" />
      <path d={`M${x - bw},${y} Q${x - bw},${y - h * 0.72} ${x - bw * 0.35},${y - h * 0.76} L${x + bw * 0.35},${y - h * 0.76} Q${x + bw},${y - h * 0.72} ${x + bw},${y} Z`} stroke="none" />
      {arm && <line x1={x + bw * 0.6} y1={y - h * 0.7} x2={x + bw * 1.3} y2={y - h * 1.18} strokeWidth={h * 0.07} strokeLinecap="round" />}
    </g>
  );
};

const Sky: React.FC<{a: string; b: string; c?: string}> = ({a, b, c}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${a} 0%, ${b} 60%, ${c ?? b} 100%)`}} />
);

const Header: React.FC<{place?: string; date?: Dt; t: number; y?: number}> = ({place, date, t, y = 130}) => (
  <>
    {place && <PlaceTitle text={place} t={t} at={0.3} y={y} size={104} />}
    {date && <DateBlock day={date.day} month={date.month} year={date.year} t={t} at={0.9} align="center" x={0} y={y + 190} size={120} />}
  </>
);

/* ------------------------------------------------------------------ DATE */
export const DateScene: React.FC<S<'date'>> = ({s}) => {
  const t = useT(), f = useCurrentFrame();
  const size = Math.min(520, 900 / (s.day.length * 0.62));
  const push = 1 + 0.06 * (t / s.dur);
  const fl = s.flashes ? Array.from({length: 7}, (_, i) => { const ph = (t * 2.3 + i * 0.37) % 1.4; const k = Math.floor(t * 2.3 / 1.4 + i); return {x: rnd(k * 7 + i) * W, y: 900 + rnd(k * 3 + i * 5) * 900, o: ph < 0.12 ? 1 - ph / 0.12 : 0}; }) : [];
  return (
    <Shell dur={s.dur}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 100%, #3a2a18 0%, #14100b 55%, #0a0907 100%)'}} />
      <Embers n={60} seed={4} />
      {fl.map((q, i) => <div key={i} style={{position: 'absolute', left: q.x - 380, top: q.y - 380, width: 760, height: 760, borderRadius: 999, background: 'radial-gradient(circle, rgba(255,205,120,.75), rgba(255,140,40,.18) 40%, transparent 70%)', opacity: q.o}} />)}
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {s.place && <PlaceTitle text={s.place} t={t} at={0.3} y={330} size={92} />}
        <div style={{position: 'absolute', top: 640, left: 0, width: W, textAlign: 'center', opacity: eo3(ramp(t, 0.2, 1.3)), transform: `translateY(${(1 - eo3(ramp(t, 0.2, 1.3))) * 60}px)`, fontFamily: F.serif, fontWeight: 800, fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap', color: C.paper, textShadow: '0 8px 50px rgba(0,0,0,.9)'}}>{s.day}</div>
        <div style={{position: 'absolute', top: 640 + size * 1.12, left: 0, width: W, textAlign: 'center', opacity: eo3(ramp(t, 0.9, 1.8))}}>
          <span style={{fontFamily: F.serif, fontWeight: 800, fontSize: 138, color: C.gold, whiteSpace: 'nowrap'}}>{s.month}</span>
          {s.year && <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 64, color: 'rgba(228,211,171,.6)', letterSpacing: 8, marginTop: 6}}>{s.year}</div>}
          <div style={{height: 4, width: 520 * eo3(ramp(t, 1.2, 2.2)), background: C.gold, margin: '26px auto 0', opacity: 0.8}} />
        </div>
      </AbsoluteFill>
      {s.flag && (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <line x1={150} y1={1780} x2={150} y2={1500} stroke="rgba(228,211,171,.5)" strokeWidth={5} />
          <g opacity={0.8}><Flag x={152} y={1500} w={260} t={t} amp={0.06} /></g>
        </svg>
      )}
    </Shell>
  );
};

/* ------------------------------------------------------------------ FLAG */
const hills = (y: number, amp: number, seed: number, col: string) => {
  let d = `M0,${H}L0,${y}`;
  for (let x = 0; x <= W; x += 20) d += `L${x},${y + Math.sin(x / 130 + seed) * amp + Math.sin(x / 47 + seed * 2) * amp * 0.35}`;
  return <path d={d + `L${W},${H}Z`} fill={col} />;
};
const palm = (x: number, y: number, h: number, col: string, k: number) => (
  <g key={k} stroke={col} fill={col}>
    <path d={`M${x},${y} Q${x + h * 0.08},${y - h * 0.5} ${x + h * 0.03},${y - h}`} fill="none" strokeWidth={h * 0.035} />
    {[-70, -35, 0, 35, 70, 105, -105].map((a, i) => { const r = (a * Math.PI) / 180; const ex = x + h * 0.03 + Math.sin(r) * h * 0.32, ey = y - h + Math.cos(r) * -h * 0.1 + Math.abs(Math.sin(r)) * h * 0.12; return <path key={i} d={`M${x + h * 0.03},${y - h} Q${(x + ex) / 2},${y - h - h * 0.14} ${ex},${ey}`} fill="none" strokeWidth={h * 0.022} />; })}
  </g>
);

export const FlagScene: React.FC<S<'flag'>> = ({s}) => {
  const t = useT();
  const push = 1 + 0.07 * (t / s.dur);
  const rise = eio(ramp(t, 1.2, 8.2));
  const py = lerp(1370, 700, rise);
  const people = Array.from({length: 46}, (_, i) => ({x: rnd(i * 3) * 1160 - 40, row: i % 3, h: 150 + rnd(i) * 40, arm: rnd(i * 9) > 0.55, ph: rnd(i * 4)}));
  return (
    <Shell dur={s.dur}>
      <Sky a="#0e0c0a" b="#4a3322" c="#8a5a30" />
      <Embers n={40} seed={9} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 70%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="sun"><stop offset="0" stopColor="rgba(255,190,110,.85)" /><stop offset="1" stopColor="rgba(255,190,110,0)" /></radialGradient></defs>
          <circle cx={540} cy={1150} r={620} fill="url(#sun)" opacity={0.55} />
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={((i * 330 + t * (14 + i * 4)) % 1500) - 200} cy={330 + i * 120} rx={380} ry={60 + (i % 2) * 30} fill={`rgba(20,16,12,${0.45 + i * 0.05})`} />)}
          {hills(1330, 40, 1, '#15100c')}
          {palm(120, 1420, 330, '#0d0a07', 1)}{palm(930, 1430, 380, '#0d0a07', 2)}{palm(1030, 1440, 290, '#0d0a07', 3)}
          <line x1={540} y1={1500} x2={540} y2={640} stroke={s.bamboo ? '#8a7a45' : '#c9b88f'} strokeWidth={s.bamboo ? 14 : 9} />
          {s.bamboo && [760, 900, 1040, 1180, 1320, 1440].map((y) => <rect key={y} x={531} y={y} width={18} height={7} fill="#3b3217" />)}
          <circle cx={540} cy={632} r={12} fill={C.gold} />
          <Flag x={546} y={py} w={430} t={t} amp={0.055} />
          {hills(1560, 28, 3, '#0a0806')}
          {people.map((p, i) => <Person key={i} x={p.x} y={1700 + p.row * 70 + Math.sin(t * 2 + p.ph * 6) * 2} h={p.h + p.row * 20} col={p.row === 0 ? '#060504' : p.row === 1 ? '#0a0806' : '#100c09'} arm={p.arm && t > 6.5 + p.ph * 2} />)}
        </svg>
      </AbsoluteFill>
      <Header place={s.place} date={s.date} t={t} y={110} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ CROWD */
export const CrowdScene: React.FC<S<'crowd'>> = ({s}) => {
  const t = useT();
  const push = 1 + 0.09 * (t / s.dur);
  const rows = [0, 1, 2, 3].flatMap((r) => Array.from({length: 16 - r * 2}, (_, i) => ({r, x: (i + rnd(r * 40 + i) * 0.6) * (W / (15 - r * 2)) - 30, h: 170 + r * 40 + rnd(r + i * 7) * 30, arm: rnd(r * 11 + i * 5) > 0.55, flag: rnd(r * 17 + i * 3) > 0.74, ph: rnd(i + r)})));
  return (
    <Shell dur={s.dur}>
      <Sky a="#171310" b="#6a4a2e" c="#c98f55" />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 80%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="dawn"><stop offset="0" stopColor="rgba(255,214,150,.95)" /><stop offset="1" stopColor="rgba(255,214,150,0)" /></radialGradient></defs>
          <circle cx={540} cy={1180} r={110} fill="rgba(255,230,180,.95)" />
          <circle cx={540} cy={1180} r={560} fill="url(#dawn)" opacity={0.5} />
          {hills(1300, 36, 5, '#2a1d12')}
          {hills(1420, 30, 8, '#17110b')}
          {rows.map((p, i) => {
            const y = 1560 + p.r * 85 + Math.sin(t * 3 + p.ph * 7) * 3 * (1 - p.r * 0.2);
            const col = ['#070605', '#0a0806', '#0e0b08', '#13100c'][p.r];
            return (
              <g key={i}>
                <Person x={p.x} y={y} h={p.h} col={col} arm={p.arm || p.flag} />
                {p.flag && <g><line x1={p.x + p.h * 0.34} y1={y - p.h * 1.18} x2={p.x + p.h * 0.34} y2={y - p.h * 1.9} stroke={col} strokeWidth={4} /><Flag x={p.x + p.h * 0.34 + 2} y={y - p.h * 1.9} w={95} t={t + p.ph * 3} amp={0.08} /></g>}
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <Embers n={30} seed={2} color="255,210,150" speed={0.5} />
      <Header place={s.place} date={s.date} t={t} y={110} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ RADIO */
export const RadioScene: React.FC<S<'radio'>> = ({s}) => {
  const t = useT();
  const strike = s.strikeAt ?? 1e9;
  const hit = t > strike, since = t - strike;
  const col = strike < 1e8 ? C.gold : C.green;
  const tilt = hit ? Math.min(6, since * 4) * (since > 0.5 ? 1 : Math.sin(since * 60) * 0.4) : 0;
  const cur = [...s.dates].reverse().find((d) => t >= d.at);
  const flash = hit ? Math.max(0, 1 - since / 0.7) : 0;
  const bars = Array.from({length: 38}, (_, i) => Math.abs(Math.sin(t * 6 + i * 0.7)) * Math.abs(Math.sin(t * 2.3 + i * 0.31)) * (hit ? Math.max(0, 1 - since * 1.4) : 1));
  const tx = 540, ty = 1420, th = 760;
  const ringBase = hit ? 0 : 1;
  const legs: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const u = i / 12, v = (i + 1) / 12, w1 = (1 - u) * 150 + 6, w2 = (1 - v) * 150 + 6, y1 = ty - u * th, y2 = ty - v * th;
    legs.push(<g key={i} stroke="#cdbb92" strokeWidth={3} opacity={0.85}><line x1={tx - w1} y1={y1} x2={tx + w2} y2={y2} /><line x1={tx + w1} y1={y1} x2={tx - w2} y2={y2} /><line x1={tx - w2} y1={y2} x2={tx + w2} y2={y2} /></g>);
  }
  return (
    <Shell dur={s.dur}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#07090b 0%,#10151a 55%,#1a1812 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 60}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 50) * 900} r={1 + rnd(i * 3) * 1.6} fill="#efe6cc" opacity={0.25 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />)}
        {[0, 1, 2, 3, 4].map((i) => { const u = ((t * 0.5 + i / 5) % 1); const r = u * 900; return !hit || since < 0.2 ? <circle key={i} cx={tx} cy={ty - th} r={r} fill="none" stroke={col} strokeWidth={4} opacity={(1 - u) * 0.65 * ringBase + (hit ? 0 : 0)} /> : null; })}
        <g transform={`rotate(${tilt} ${tx} ${ty})`} opacity={hit ? Math.max(0.25, 1 - since * 0.3) : 1}>
          {legs}
          <circle cx={tx} cy={ty - th - 4} r={11} fill={hit ? '#442' : Math.sin(t * 5) > 0 ? '#ff4a3a' : '#5a1a14'} />
        </g>
        <rect x={0} y={ty} width={W} height={H - ty} fill="#0b0a08" />
        <g opacity={0.35}>{Array.from({length: 14}, (_, i) => <line key={i} x1={80 + rnd(i) * 300 + Math.sin(t + i) * 10} x2={W - 80 - rnd(i + 9) * 300} y1={ty + 20 + i * 24} y2={ty + 20 + i * 24} stroke="#5d6f78" strokeWidth={2} />)}</g>
        {bars.map((b, i) => <rect key={i} x={70 + i * 25} y={1750 - b * 120} width={13} height={Math.max(3, b * 120)} fill={col} opacity={0.75} />)}
        {hit && since < 3 && Array.from({length: 40}, (_, i) => { const a = rnd(i) * Math.PI * 2, r = since * (120 + rnd(i + 3) * 500); return <circle key={i} cx={tx + Math.cos(a) * r} cy={ty - th * 0.5 + Math.sin(a) * r - since * since * 60} r={4} fill="#ffb060" opacity={Math.max(0, 1 - since / 2.4)} />; })}
      </svg>
      {s.place && <PlaceTitle text={s.place} t={t} at={0.3} y={110} size={104} />}
      {cur && <div key={cur.at}><DateBlock day={cur.day} month={cur.month} year={cur.year} t={t - cur.at + 0.3} at={0.3} align="center" x={0} y={300} size={150} /></div>}
      <AbsoluteFill style={{background: '#fff3d6', opacity: flash * 0.95}} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ BRIDGE */
export const BridgeScene: React.FC<S<'bridge'>> = ({s}) => {
  const t = useT();
  const bt = t - s.blastAt, blown = bt > 0;
  const drop = blown ? Math.pow(Math.max(0, bt - 0.15), 2) * 380 : 0, rot = blown ? Math.min(40, Math.max(0, bt - 0.15) * 22) : 0;
  const deckY = 1130, push = 1 + 0.05 * (t / s.dur);
  const truss = (x0: number, x1: number, k: string) => {
    const n = Math.round((x1 - x0) / 60), els: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) { const a = x0 + (i * (x1 - x0)) / n, b = x0 + ((i + 1) * (x1 - x0)) / n; els.push(<g key={i}><line x1={a} y1={deckY} x2={(a + b) / 2} y2={deckY - 110} /><line x1={(a + b) / 2} y1={deckY - 110} x2={b} y2={deckY} /></g>); }
    return <g key={k} stroke="#050403" strokeWidth={6}><line x1={x0} y1={deckY - 110} x2={x1} y2={deckY - 110} /><line x1={x0} y1={deckY} x2={x1} y2={deckY} strokeWidth={14} />{els}</g>;
  };
  const flash = blown ? Math.max(0, 1 - bt / 0.5) : 0;
  return (
    <Shell dur={s.dur}>
      <Sky a="#0d0c0b" b="#4d3a2c" c="#9b6a3b" />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={0} y={deckY + 120} width={W} height={H} fill="#0e1214" />
          {Array.from({length: 26}, (_, i) => <line key={i} x1={rnd(i) * 900} x2={rnd(i) * 900 + 120 + rnd(i + 3) * 200} y1={deckY + 160 + i * 22 + Math.sin(t * 2 + i) * 3} y2={deckY + 160 + i * 22 + Math.sin(t * 2 + i) * 3} stroke="rgba(190,150,100,.22)" strokeWidth={3} />)}
          {[120, 400, 700, 980].map((x) => <rect key={x} x={x - 22} y={deckY} width={44} height={160} fill="#050403" />)}
          {truss(-20, 420, 'a')}
          <g transform={`translate(${blown ? 14 * bt : 0},${drop}) rotate(${rot} 700 ${deckY})`}>{truss(420, 700, 'b')}</g>
          {truss(700, 1100, 'c')}
          <g opacity={0.3} transform={`translate(0,${deckY * 2 + 230}) scale(1,-1)`}>{truss(-20, 420, 'ra')}{truss(700, 1100, 'rc')}</g>
          {blown && Array.from({length: 5}, (_, i) => { const u = Math.min(1, bt / 6); return <ellipse key={i} cx={560 + (i - 2) * 50 + Math.sin(bt + i) * 30} cy={deckY - 120 - u * (400 + i * 90)} rx={70 + u * 160} ry={60 + u * 120} fill={`rgba(25,20,16,${0.55 * (1 - u * 0.6)})`} />; })}
          {blown && bt < 1.2 && <circle cx={560} cy={deckY - 40} r={60 + bt * 420} fill="rgba(255,170,70,.55)" opacity={1 - bt / 1.2} />}
          {blown && Array.from({length: 30}, (_, i) => { const a = -Math.PI * (0.1 + rnd(i) * 0.8), sp = 200 + rnd(i + 4) * 700; return <circle key={i} cx={560 + Math.cos(a) * sp * bt} cy={deckY - 40 + Math.sin(a) * sp * bt + 900 * bt * bt * 0.5} r={4} fill="#ffc070" opacity={Math.max(0, 1 - bt / 2.4)} />; })}
        </svg>
      </AbsoluteFill>
      <Embers n={30} seed={6} />
      <Header place={s.place} date={s.date} t={t} y={110} />
      <AbsoluteFill style={{background: '#ffe9c2', opacity: flash * 0.85}} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ RIVER */
export const RiverScene: React.FC<S<'river'>> = ({s}) => {
  const t = useT();
  const push = 1 + 0.06 * (t / s.dur);
  const boat = (x: number, y: number, sc: number, k: number) => (
    <g key={k} transform={`translate(${x},${y}) scale(${sc})`}>
      <path d="M-120,0 L130,0 L100,34 L-100,34 Z" fill="#050403" />
      <rect x={-70} y={-34} width={130} height={34} fill="#070504" /><rect x={-30} y={-62} width={70} height={28} fill="#070504" />
      {[-55, -25, 5, 35].map((wx) => <rect key={wx} x={wx} y={-26} width={14} height={12} fill="#ffcf7a" opacity={0.85} />)}
      <circle cx={0} cy={-70} r={5} fill="#ff4a3a" />
      <path d="M-120,34 Q-260,42 -420,38 L-420,34 Z" fill="rgba(210,200,170,.18)" />
    </g>
  );
  const bx = (sp: number, off: number) => ((t * sp + off) % 1500) - 250;
  return (
    <Shell dur={s.dur}>
      <Sky a="#04060a" b="#0e1620" c="#16202a" />
      <svg width={W} height={H} style={{position: 'absolute', transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <circle cx={900} cy={700} r={80} fill="#efe6cc" opacity={0.9} /><circle cx={900} cy={700} r={420} fill="rgba(200,215,230,.07)" />
        {hills(1030, 14, 2, '#050607')}
        {palm(90, 1040, 360, '#030405', 1)}{palm(190, 1040, 280, '#030405', 2)}{palm(960, 1040, 330, '#030405', 3)}
        <rect x={0} y={1040} width={W} height={H} fill="#0a1218" />
        {Array.from({length: 40}, (_, i) => { const y = 1070 + i * 20; return <line key={i} x1={rnd(i) * 800 - 50} x2={rnd(i) * 800 + 100 + rnd(i + 2) * 250} y1={y + Math.sin(t * 2 + i) * 3} y2={y + Math.sin(t * 2 + i) * 3} stroke={`rgba(230,225,200,${0.05 + (i < 12 ? 0.1 : 0)})`} strokeWidth={2} />; })}
        <rect x={730} y={1040} width={140} height={H} fill="rgba(239,230,204,.06)" />
        {boat(bx(95, 0), 1210, 1.0, 1)}{boat(bx(70, 700), 1330, 1.35, 2)}{boat(bx(55, 1100), 1130, 0.7, 3)}
        {Array.from({length: 14}, (_, i) => { const k = Math.floor(t * 3 + i); const u = (t * 3 + i) % 1; const x0 = 40 + rnd(k + i) * 300; return <line key={i} x1={x0} y1={1000} x2={x0 + 520 * u} y2={1000 + 260 * u + Math.sin(i) * 40} stroke="#ffd48a" strokeWidth={3} opacity={u < 0.8 ? 0.55 : 0} />; })}
      </svg>
      <Header place={s.place} date={s.date} t={t} y={110} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ PARA */
export const ParaScene: React.FC<S<'para'>> = ({s}) => {
  const t = useT();
  const chute = (x0: number, y0: number, sc: number, ph: number, k: number) => {
    const y = y0 + t * 78 * sc, x = x0 + Math.sin(t * 0.9 + ph) * 60 * sc, sw = Math.sin(t * 0.9 + ph) * 8;
    return (
      <g key={k} transform={`translate(${x},${y}) scale(${sc}) rotate(${sw})`}>
        <path d="M-110,0 Q0,-130 110,0 Q82,14 55,0 Q27,14 0,0 Q-27,14 -55,0 Q-82,14 -110,0Z" fill="#c9bb98" />
        <path d="M-110,0 Q0,-130 110,0" fill="none" stroke="#0a0806" strokeWidth={4} opacity={0.5} />
        {[-100, -50, 0, 50, 100].map((lx) => <line key={lx} x1={lx} y1={4} x2={0} y2={190} stroke="#b8a982" strokeWidth={2} />)}
        <rect x={-9} y={188} width={18} height={44} fill="#0a0806" /><circle cx={0} cy={180} r={9} fill="#0a0806" />
      </g>
    );
  };
  const beams = [0, 1, 2].map((i) => ({x: 200 + i * 340, a: Math.sin(t * 0.7 + i * 2) * 0.35}));
  return (
    <Shell dur={s.dur}>
      <Sky a="#030406" b="#0d141c" c="#1a1410" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="rgba(230,235,220,.35)" /><stop offset="1" stopColor="rgba(230,235,220,0)" /></linearGradient></defs>
        {Array.from({length: 70}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 40) * 1100} r={1 + rnd(i * 2) * 1.5} fill="#efe6cc" opacity={0.2 + 0.5 * Math.abs(Math.sin(t + i))} />)}
        {beams.map((b, i) => <polygon key={i} points={`${b.x - 14},1700 ${b.x + 14},1700 ${b.x + Math.tan(b.a) * 1600 + 150},60 ${b.x + Math.tan(b.a) * 1600 - 150},60`} fill="url(#bm)" />)}
        <circle cx={540} cy={1700} r={500} fill="rgba(255,120,40,.12)" />
        {chute(260, -380, 1.15, 0, 1)}{chute(700, -520, 0.9, 2, 2)}{chute(520, -250, 0.7, 4, 3)}{chute(880, -150, 0.55, 1, 4)}{chute(120, -40, 0.5, 3, 5)}
        {hills(1690, 24, 4, '#040404')}
        {[110, 330, 560, 810, 990].map((x, i) => <g key={x}>{palm(x, 1730, 240 + (i % 2) * 70, '#020202', i)}</g>)}
        {Array.from({length: 8}, (_, i) => { const u = (t * 0.5 + i * 0.37) % 1.1; return <circle key={i} cx={130 + rnd(i) * 820} cy={1690} r={10 + u * 36} fill="rgba(255,140,50,.5)" opacity={Math.max(0, 0.7 - u)} />; })}
      </svg>
      <Embers n={30} seed={11} />
      <Header place={s.place} date={s.date} t={t} y={110} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ TIMELINE */
export const TimelineScene: React.FC<S<'timeline'>> = ({s}) => {
  const t = useT();
  const n = s.items.length, y0 = s.place ? 560 : 400, y1 = 1640, gap = n > 1 ? (y1 - y0) / (n - 1) : 0;
  const last = s.items[n - 1].at, first = s.items[0].at;
  const lineP = ramp(t, first, last + 0.6);
  const lineX = 200;
  return (
    <Shell dur={s.dur}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 40%, #1d1810 0%, #0a0907 75%)'}} />
      <Embers n={30} seed={13} speed={0.5} />
      {s.place && <PlaceTitle text={s.place} t={t} at={0.2} y={150} size={104} />}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <line x1={lineX} y1={y0} x2={lineX} y2={y0 + (y1 - y0) * lineP} stroke={C.gold} strokeWidth={4} opacity={0.8} />
        {s.ticks && Array.from({length: s.ticks + 1}, (_, i) => { const y = y0 + ((y1 - y0) * i) / s.ticks!; const on = t > first + ((last - first) * (i + 0.2)) / s.ticks!; return <line key={i} x1={lineX - (on ? 26 : 16)} x2={lineX + (on ? 26 : 16)} y1={y} y2={y} stroke={on ? C.paper : '#4a4232'} strokeWidth={on ? 4 : 2} />; })}
        {s.items.map((it, i) => {
          const y = y0 + gap * i, p = eo3(ramp(t, it.at, it.at + 0.8));
          return (
            <g key={i} opacity={p}>
              <circle cx={lineX} cy={y} r={20 + (1 - p) * 20} fill={it.dim ? '#4a4232' : C.gold} />
              <circle cx={lineX} cy={y} r={38 + 14 * Math.sin(t * 3)} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.4} />
              {it.flag && <g><line x1={lineX + 700} y1={y + 70} x2={lineX + 700} y2={y - 60} stroke={C.paper} strokeWidth={3} opacity={0.7} /><Flag x={lineX + 702} y={y - 60} w={120} t={t + i} amp={0.07} /></g>}
            </g>
          );
        })}
      </svg>
      {s.items.map((it, i) => {
        const y = y0 + gap * i, p = eo3(ramp(t, it.at, it.at + 0.9));
        return (
          <div key={i} style={{position: 'absolute', left: 290, top: y - 74, opacity: p * (it.dim ? 0.7 : 1), transform: `translateX(${(1 - p) * 40}px)`, color: C.paper, textShadow: '0 4px 20px rgba(0,0,0,.9)'}}>
            <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 108, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{it.day} <span style={{color: C.gold, fontSize: 64}}>{it.month}</span></div>
            {(it.year || it.note) && <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 44, color: 'rgba(228,211,171,.7)'}}>{[it.note, it.year].filter(Boolean).join('  ·  ')}</div>}
          </div>
        );
      })}
    </Shell>
  );
};

/* ------------------------------------------------------------------ MEMORIAL */
export const MemorialScene: React.FC<S<'memorial'>> = ({s}) => {
  const t = useT();
  const push = 1 + 0.12 * (t / s.dur);
  const rows = 16, cols = 11;
  const flames: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c, u = r / (rows - 1), sc = 0.35 + u * 1.3;
    const x = 540 + (c - (cols - 1) / 2 + (r % 2) * 0.5 - 0.25) * 120 * sc, y = 980 + u * 760;
    const on = eo3(ramp(t, 0.4 + rnd(k) * 5, 1.6 + rnd(k) * 5)), fl = 0.75 + 0.25 * Math.sin(t * 9 + k * 1.7) + 0.1 * Math.sin(t * 23 + k);
    flames.push(<g key={k} opacity={on}><ellipse cx={x} cy={y - 22 * sc} rx={34 * sc * fl} ry={34 * sc * fl} fill="rgba(255,150,50,.22)" /><path d={`M${x},${y - 38 * sc * fl} Q${x + 8 * sc},${y - 18 * sc} ${x},${y - 10 * sc} Q${x - 8 * sc},${y - 18 * sc} ${x},${y - 38 * sc * fl}Z`} fill="#ffd27a" /><rect x={x - 5 * sc} y={y - 10 * sc} width={10 * sc} height={30 * sc} fill="#d9cdb0" opacity={0.75} /></g>);
  }
  return (
    <Shell dur={s.dur}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#05060a 0%,#0e0d0b 60%,#1b130b 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', transform: `scale(${push})`, transformOrigin: '50% 75%'}}>{flames}</svg>
      <Embers n={40} seed={21} speed={0.6} />
      <Header place={s.place} date={s.date} t={t} y={130} />
    </Shell>
  );
};
