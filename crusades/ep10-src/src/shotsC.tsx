// Sections 5-7: truth vs legend, consequence, teaser (179-278s)
import React, {useMemo} from 'react';
import {Birds, C, Dust, Fog, Glow, Ground, H, L, Mist, Rays, RG, Sky, Strokes, Tint, VG, W, clamp, lerp, mix, prog, rnd, sstep, useShot, useUid} from './core';
import {Banner, Crowd, Fig} from './figures';
import {Candle, Castle, Houses, Jerusalem, Oaks, Pines, Ridge, Ship, Sea, SiegeTower, Surf, Tent} from './scenery';
import {Arches, Blades} from './extras';
import {CityDot, EuropeMap, MapBorder, P, Route, along, catmull, pt} from './map';
import {ShotDef} from './shotsA';

// ---------- parchment helpers ----------
const Parchment: React.FC<{dark?: number; seed?: number}> = ({dark = 0, seed = 3}) => {
  const id = useUid();
  return <g>
    <defs><RG id={id} cx={0.5} cy={0.45} r={0.75} stops={[[0, mix('#ecdcae', '#8a6a3c', dark)], [0.7, mix('#d6bf8a', '#6a4a28', dark)], [1, mix('#a98c58', '#3a2814', dark)]]} /></defs>
    <rect x={-500} y={-400} width={W + 1000} height={H + 800} fill={`url(#${id})`} />
    <Strokes seed={seed} n={60} x0={0} x1={W} cols={['#b09256', '#e8d6a2', '#9a7c46', '#c4a468']} op={0.14} w={140} h={22} />
    {[[180, 120, 90], [1100, 600, 120], [900, 160, 60], [260, 600, 70]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#8a6a34" opacity={0.08} />)}
  </g>;
};
const Ruled: React.FC<{x: number; y: number; w: number; n: number; gap?: number; col?: string; op?: number}> = ({x, y, w, n, gap = 34, col = '#6a5230', op = 0.35}) => (
  <g stroke={col} strokeWidth={1} opacity={op}>{Array.from({length: n}, (_, i) => <line key={i} x1={x} y1={y + i * gap} x2={x + w} y2={y + i * gap} />)}<line x1={x} y1={y - 10} x2={x} y2={y + n * gap - 24} /><line x1={x + w} y1={y - 10} x2={x + w} y2={y + n * gap - 24} /></g>
);
const Vine: React.FC<{x: number; y: number; flip?: number; len?: number; u?: number}> = ({x, y, flip = 1, len = 300, u = 1}) => {
  const d = `M0,0C30,-40 -30,-80 0,-120S30,-200 0,-${len}`;
  return <g transform={`translate(${x},${y}) scale(${flip},1)`} opacity={u}>
    <path d={d} stroke="#2f5a4a" strokeWidth={3.4} fill="none" strokeDasharray={600} strokeDashoffset={600 * (1 - u)} />
    {[-60, -120, -180, -240].map((yy, i) => <g key={i}><path d={`M${(i % 2 ? 1 : -1) * 4},${yy}q${(i % 2 ? 1 : -1) * 26},-14 ${(i % 2 ? 1 : -1) * 34},${6}q${(i % 2 ? -1 : 1) * 22},12 ${(i % 2 ? -1 : 1) * 30 * -1},-2Z`} fill={['#2f5a4a', '#8a3a33', '#b9873a'][i % 3]} opacity={0.9} /></g>)}
  </g>;
};

// ---------- section 5 ----------
const PueriWord: React.FC = () => {
  const {f, t, n} = useShot();
  const id = useUid();
  const reveal = clamp((f - 36) / 90);
  const lit = 0.75 + 0.25 * Math.sin(f / 7) * Math.sin(f / 19);
  return <>
    <L k={0.3}><Parchment dark={0.05} /></L>
    <L k={0.6}>
      <rect x={110} y={70} width={1060} height={580} fill="none" stroke="#5a4020" strokeWidth={4} opacity={0.7} /><rect x={126} y={86} width={1028} height={548} fill="none" stroke="#b9873a" strokeWidth={2} opacity={0.8} />
      <Ruled x={190} y={120} w={900} n={16} gap={30} op={0.22} />
      <Vine x={146} y={640} len={300} u={clamp((f - 10) / 80)} /><Vine x={1134} y={640} flip={-1} len={300} u={clamp((f - 20) / 80)} />
      <Vine x={146} y={120} len={-0} u={0} />
      {/* illuminated gold halo behind the word */}
      <defs><clipPath id={id}><rect x={290} y={250} width={700 * reveal} height={260} /></clipPath></defs>
      <Glow x={640} y={360} r={330} k="gg" o={0.55 * lit} />
      <rect x={300} y={214} width={96} height={96} fill="#d9a441" opacity={0.0} />
      <g clipPath={`url(#${id})`}>
        <text x={640} y={430} textAnchor="middle" fontFamily='Georgia, "Palatino Linotype", serif' fontSize={210} fontStyle="italic" fill="#2a1a10" stroke="#7a4a1a" strokeWidth={1}>pueri</text>
        <text x={640} y={430} textAnchor="middle" fontFamily='Georgia, "Palatino Linotype", serif' fontSize={210} fontStyle="italic" fill="none" stroke="#e2b155" strokeWidth={1.2} opacity={0.6 * lit} transform="translate(-3,-3)">pueri</text>
      </g>
      {/* gilded initial block */}
      <g opacity={clamp((f - 20) / 40)}><rect x={300} y={228} width={110} height={110} fill="#c8922f" opacity={0.0} />
        <path d="M290,470Q640,500 990,470" stroke="#8a3a33" strokeWidth={4} fill="none" opacity={reveal} /><path d="M310,486Q640,520 970,486" stroke="#2f5a4a" strokeWidth={2.4} fill="none" opacity={reveal} />
        {[290, 990].map((x, i) => <circle key={i} cx={x} cy={470} r={9} fill="#c8922f" stroke="#5a4020" strokeWidth={2} opacity={reveal} />)}</g>
    </L>
    <L k={0.5}><Dust n={90} seed={9} col="#ffe9b0" op={0.8} r={2.4} /><Rays ox={1180} oy={-40} n={8} spread={[110, 150]} len={1100} col="#ffe7a8" op={0.18} /></L>
    <L k={0.4} fixed><Tint col="#e2b155" op={0.05 + 0.04 * Math.sin(f / 6)} blend="screen" /></L>
  </>;
};

const MorphPeasants: React.FC = () => {
  const {f, t} = useShot();
  const m = sstep(clamp((t - 0.35) / 0.3));
  const slots = [120, 270, 420, 570, 720, 870, 1020, 1170];
  const adult = [{k: 'farmer', it: 'hoe', lean: 0}, {k: 'peasant', it: 'scythe', lean: 0}, {k: 'peasant', it: 'bundle', lean: 14}, {k: 'farmer', it: 'staff', lean: 22}, {k: 'peasant', it: 'hoe', lean: 4}, {k: 'farmer', it: 'bundle', lean: 10}, {k: 'peasant', it: 'scythe', lean: 0}, {k: 'farmer', it: 'staff', lean: 18}] as const;
  return <>
    <L k={0.3}><Parchment dark={0.03} seed={7} /><rect x={-100} y={500} width={W + 200} height={400} fill="#b0925a" opacity={0.5} />
      <Ridge y={470} amp={26} seed={171} top="#a89460" bot="#8a7646" /></L>
    <L k={0.6}>
      <text x={640} y={170} textAnchor="middle" fontFamily='Georgia, serif' fontSize={86} fontStyle="italic" fill="#3a2414" opacity={0.7}>pueri</text>
      <Glow x={640} y={150} r={220} k="gg" o={0.35} />
      <g opacity={1 - m}>{slots.map((x, i) => <Fig key={i} x={x} y={600 + (i % 2) * 14} h={116} kind="child" c="#2a1a10" item={i % 2 ? 'staff' : 'none'} pose="stand" ph={f / 50 + i} rim="#e2b155" />)}</g>
      <g opacity={m}>{slots.map((x, i) => <Fig key={i} x={x} y={608 + (i % 2) * 14} h={lerp(116, 172, m)} kind={adult[i].k as any} c="#2a1a10" item={adult[i].it as any} pose="stand" lean={adult[i].lean} ph={f / 50 + i} rim="#e2b155" />)}</g>
      {/* mid figures: women with bundles / old man appear as it morphs */}
      <g opacity={m * 0.9}>{[195, 345, 495, 645, 795, 945, 1095].map((x, i) => <Fig key={i} x={x} y={560} h={96 + (i % 3) * 14} kind={i % 2 ? 'adult' : 'child'} c="#4a3a2a" item={i % 2 ? 'bundle' : 'none'} lean={i % 3 * 9} pose="stand" ph={f / 60 + i} rim="#e2b155" />)}</g>
    </L>
    <L k={0.5}><Dust n={70} seed={4} col="#ffe9b0" op={0.7} /><Rays ox={640} oy={150} n={8} spread={[60, 120]} len={900} col="#ffe7a8" op={0.2} /></L>
  </>;
};

const PageStack: React.FC<{pages: number}> = ({pages}) => null;

const ManuscriptPage: React.FC<{x: number; y: number; rot?: number; w?: number; h?: number; seed?: number; col?: string; op?: number}> = ({x, y, rot = 0, w = 500, h = 640, seed = 1, col = '#e0cc9c', op = 1}) => {
  const R = useMemo(() => { const r = rnd(seed); return Array.from({length: 14}, () => ({w: 0.55 + r() * 0.4, gap: r() > 0.7})); }, [seed]);
  return <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={op}>
    <rect x={6} y={8} width={w} height={h} fill="#000" opacity={0.3} /><rect width={w} height={h} fill={col} stroke="#6a5230" strokeWidth={2} />
    <rect x={20} y={20} width={w - 40} height={h - 40} fill="none" stroke="#8a6a38" strokeWidth={1} opacity={0.6} />
    <rect x={40} y={46} width={60} height={60} fill="#b9873a" opacity={0.55} /><path d="M52,98L52,56L84,56Q96,70 84,84L52,84" stroke="#8a3a33" strokeWidth={5} fill="none" />
    {R.map((r, i) => <g key={i}><line x1={46} y1={130 + i * 34} x2={46 + (w - 92) * r.w} y2={130 + i * 34} stroke="#2a1a10" strokeWidth={5} opacity={0.5} strokeDasharray="14 5 6 5 22 6" /></g>)}
  </g>;
};

const HistorianLens: React.FC = () => {
  const {f, t} = useShot();
  const id = useUid();
  const lx = lerp(330, 900, sstep(t)) + Math.sin(f / 30) * 20, ly = lerp(330, 430, Math.sin(t * 3) * 0.5 + 0.5);
  const R = 150;
  const pages = (
    <g>
      <ManuscriptPage x={140} y={40} rot={-5} seed={2} col="#d8c28e" /><ManuscriptPage x={420} y={70} rot={3} seed={5} col="#e0cc9c" /><ManuscriptPage x={700} y={30} rot={-2} seed={8} col="#d6c088" /><ManuscriptPage x={820} y={110} rot={6} seed={11} col="#e4d2a4" />
    </g>
  );
  return <>
    <L k={0.3}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1c130c" /><Strokes seed={3} n={30} cols={['#2c1e12', '#140d08']} op={0.4} w={200} h={30} /></L>
    <L k={0.7}>
      <g opacity={0.6}>{pages}</g>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#120b06" opacity={0.35} />
      <defs><clipPath id={id}><circle cx={lx} cy={ly} r={R} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><g transform={`translate(${lx},${ly}) scale(1.7) translate(${-lx},${-ly})`}>{pages}</g><circle cx={lx} cy={ly} r={R} fill="#fff1c0" opacity={0.12} /></g>
      <circle cx={lx} cy={ly} r={R} fill="none" stroke="#b9873a" strokeWidth={10} /><circle cx={lx} cy={ly} r={R + 5} fill="none" stroke="#3a2814" strokeWidth={3} />
      <path d={`M${lx + R * 0.7},${ly + R * 0.7}L${lx + R * 1.5},${ly + R * 1.5}`} stroke="#4a3220" strokeWidth={22} strokeLinecap="round" />
      <path d={`M${lx - R * 0.6},${ly - R * 0.5}A${R * 0.8},${R * 0.8} 0 0,1 ${lx - R * 0.1},${ly - R * 0.8}`} stroke="#fff" strokeWidth={7} fill="none" opacity={0.5} strokeLinecap="round" />
      <Glow x={lx} y={ly} r={R * 2.2} k="gg" o={0.35} />
    </L>
    <L k={0.5}><Rays ox={lx} oy={-100} n={6} spread={[75, 105]} len={1000} col="#ffe7a8" op={0.25} /><Dust n={90} seed={6} col="#ffe9b0" op={0.8} r={2.4} /></L>
  </>;
};

const LayersPeel: React.FC = () => {
  const {f, t} = useShot();
  const sheets = [0, 1, 2, 3];
  const under = (
    <g>
      <Ridge y={430} amp={18} seed={181} top="#b49a62" bot="#8c7442" />
      <Crowd n={36} seed={71} x0={80} x1={1200} yA={470} yB={620} hA={60} hB={130} mixes={[{kind: 'farmer', item: 'hoe', w: 2, pose: 'stand'}, {kind: 'peasant', item: 'scythe', w: 2, pose: 'stand'}, {kind: 'adult', item: 'bundle', w: 2, pose: 'stand'}, {kind: 'child', w: 1, pose: 'stand'}, {kind: 'peasant', item: 'staff', w: 1, pose: 'stand'}]} col="#3a2818" far="#7a6644" amt={0.3} walk={false} rim="#e2b155" />
    </g>
  );
  return <>
    <L k={0.3}><Parchment dark={0.1} seed={9} />{under}</L>
    {sheets.map((i) => {
      const start = 0.08 + i * 0.2, p = sstep(clamp((t - start) / 0.28));
      return <L key={i} k={0.4 + i * 0.1}>
        <g transform={`translate(${p * (i % 2 ? 900 : -900)},${-p * 120}) rotate(${p * (i % 2 ? 24 : -24)} 640 360)`} opacity={1 - p * 0.2}>
          <rect x={-40} y={-20} width={W + 80} height={H + 40} fill={['#dcc592', '#d2ba84', '#e2cf9e', '#c8b07a'][i]} />
          <Strokes seed={30 + i} n={40} cols={['#b49a62', '#efe0b2']} op={0.15} />
          <Ruled x={140 + i * 20} y={100} w={1000 - i * 40} n={18} gap={32} op={0.25} />
          <g opacity={0.5}><rect x={160 + i * 50} y={130} width={90} height={90} fill="#b9873a" opacity={0.55} /><Vine x={1100 - i * 40} y={620} len={260} /></g>
          <rect x={-40} y={-20} width={W + 80} height={H + 40} fill="#000" opacity={0.0} />
        </g></L>;
    })}
    <L k={0.5}><Rays ox={0} oy={0} n={8} spread={[20, 60]} len={1400} col="#ffe7a8" op={0.25} /><Dust n={80} seed={11} col="#ffe9b0" op={0.7} /></L>
  </>;
};

const Chain: React.FC<{x: number; y: number; n: number; f: number}> = ({x, y, n, f}) => (
  <g stroke="#6f6a60" strokeWidth={3} fill="none">{Array.from({length: n}, (_, i) => <ellipse key={i} cx={x + i * 17} cy={y + Math.sin(f / 20 + i * 0.7) * 3 + Math.sin(i * 0.4) * 10} rx={10} ry={5} transform={`rotate(${i % 2 ? 90 : 0} ${x + i * 17} ${y})`} />)}</g>
);
const LegendGhost: React.FC<{cross?: number}> = ({cross = 0}) => {
  const {f, t} = useShot();
  const flick = 0.55 + 0.1 * Math.sin(f / 3) + 0.05 * Math.sin(f / 1.3);
  return <g opacity={flick + 0.1} style={{filter: 'grayscale(0.9)'}}>
    <rect x={150} y={100} width={980} height={520} fill="#cdbb92" opacity={0.7} /><rect x={150} y={100} width={980} height={520} fill="none" stroke="#5a4a38" strokeWidth={4} /><rect x={164} y={114} width={952} height={492} fill="none" stroke="#7a6a52" strokeWidth={1.4} />
    <Sky top="#b4ab96" mid="#c6bda4" bot="#d2c8ae" hy={380} />
    <rect x={150} y={100} width={980} height={280} fill="#c6bda4" opacity={0.6} />
    <Sea y0={380} y1={620} top="#7b8582" bot="#5a6666" K={7} amp={3} foam={false} />
    {[[330, 410, 0.9], [620, 400, 0.7], [880, 420, 1.0]].map(([x, y, s], i) => <Ship key={i} x={x} y={y + 20} s={s * 0.9} f={f} ph={i} hull="#2c2a28" sail="#a8a290" />)}
    <path d="M150,560L1130,560L1130,620L150,620Z" fill="#6a665e" opacity={0.8} />
    {/* market platform + figures + chains */}
    <rect x={520} y={520} width={300} height={30} fill="#4a4036" /><rect x={520} y={548} width={300} height={8} fill="#2a241e" />
    <Crowd n={16} seed={81} x0={190} x1={1090} yA={560} yB={604} hA={64} hB={84} mixes={[{kind: 'adult', item: 'none', w: 1, pose: 'stand'}, {kind: 'noble', w: 1, pose: 'stand'}]} col="#3a342e" far="#6a645a" amt={0.2} walk={false} rim="#a49a84" />
    <Chain x={560} y={530} n={14} f={f} /><Chain x={200} y={470} n={10} f={f + 6} />
  </g>;
};

const LegendShip: React.FC = () => {
  const {f, t} = useShot();
  return <>
    <L k={0.3}><Parchment dark={0.15} seed={13} /></L>
    <L k={0.8}><LegendGhost /><rect x={150} y={100} width={980} height={520} fill="#cdbb92" opacity={0.18 + 0.08 * Math.sin(f / 5)} /></L>
    <L k={0.5}><Mist y={360} h={300} col="#d8ccb0" op={0.4} seed={3} sp={0.4} /><Dust n={90} seed={5} col="#e8dcc0" op={0.6} /></L>
    <Tint col="#6a5a3a" op={0.2} blend="multiply" />
  </>;
};

const QMark: React.FC<{x: number; y: number; s: number; o: number; rot?: number}> = ({x, y, s, o, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <Glow x={0} y={0} r={50} k="gg" o={0.7} />
    <path d="M-14,-18C-14,-42 16,-42 16,-20C16,-4 0,-2 0,14" stroke="#fff6d0" strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={30} r={4.4} fill="#fff6d0" />
  </g>
);
const CrossedOut: React.FC = () => {
  const {f, t} = useShot();
  const x1 = clamp(t / 0.22), x2 = clamp((t - 0.18) / 0.22);
  const fade = 1 - sstep(clamp((t - 0.35) / 0.4));
  const marks = useMemo(() => { const r = rnd(3); return Array.from({length: 18}, () => ({x: 200 + r() * 880, y: 160 + r() * 400, s: 0.6 + r() * 1.4, p: r() * 6, v: 0.2 + r() * 0.5, rot: (r() - 0.5) * 40})); }, []);
  return <>
    <L k={0.3}><Parchment dark={0.15} seed={13} /></L>
    <L k={0.8}><g opacity={fade}><LegendGhost /></g>
      <g stroke="#8a2a24" strokeWidth={22} strokeLinecap="round" opacity={0.92}>
        <line x1={170} y1={120} x2={170 + 960 * x1} y2={120 + 500 * x1} /><line x1={1130} y1={120} x2={1130 - 960 * x2} y2={120 + 500 * x2} /></g>
      <g stroke="#c8584a" strokeWidth={5} strokeLinecap="round" opacity={0.6}><line x1={170} y1={120} x2={170 + 960 * x1} y2={120 + 500 * x1} /><line x1={1130} y1={120} x2={1130 - 960 * x2} y2={120 + 500 * x2} /></g></L>
    <L k={0.9}>{marks.map((m, i) => { const u = clamp((t - 0.3 - i * 0.012) / 0.5); return <QMark key={i} x={m.x + Math.sin(f / 30 + m.p) * 14} y={m.y - u * 120 * m.v} s={m.s * (0.6 + u * 0.6)} o={Math.sin(u * Math.PI) * 0.95} rot={m.rot} />; })}</L>
    <L k={0.5}><Dust n={80} seed={6} col="#ffe9b0" op={0.7} /></L>
    <Tint col="#4a3a22" op={0.12} blend="multiply" />
  </>;
};

const EmptyParchment: React.FC = () => {
  const {f, t} = useShot();
  return <>
    <L k={0.3}><Parchment dark={0.0} seed={17} /></L>
    <L k={0.8}><rect x={240} y={110} width={800} height={500} fill="none" stroke="#7a5a30" strokeWidth={3} strokeDasharray="14 12" opacity={0.55} />
      <rect x={256} y={126} width={768} height={468} fill="#efe0b4" opacity={0.35} />
      {/* quill resting + inkwell: tools, no writing */}
      <g transform="translate(1010,640) rotate(-24)"><path d="M0,0Q-120,-10 -240,-70Q-120,-50 -20,-18Z" fill="#e8dfc8" stroke="#8a7a5a" strokeWidth={1.4} /><line x1={0} y1={0} x2={-240} y2={-70} stroke="#8a7a5a" strokeWidth={2} /></g>
      <g transform="translate(1100,610)"><ellipse cx={0} cy={26} rx={36} ry={10} fill="#241a12" /><path d="M-30,26L-24,-6Q0,-16 24,-6L30,26Z" fill="#1c1410" /><ellipse cx={0} cy={-6} rx={22} ry={6} fill="#3a2a1c" /></g></L>
    <L k={0.5}><Rays ox={900} oy={-60} n={7} spread={[95, 140]} len={1100} col="#ffe7a8" op={0.22} /><Dust n={110} seed={12} col="#fff0c0" op={0.8} r={2.6} /></L>
    <L k={0.4} fixed><Tint col="#fff0c0" op={0.04 + 0.03 * Math.sin(f / 10)} blend="screen" /></L>
  </>;
};

// ---------- section 6: consequence ----------
const Interior: React.FC<{light?: string}> = ({light = '#f0d6a0'}) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#17110d" />
    <rect x={-300} y={-300} width={W + 600} height={640} fill="#251b14" />
    {Array.from({length: 7}, (_, i) => <line key={i} x1={-300} y1={-100 + i * 80} x2={W + 300} y2={-100 + i * 80} stroke="#0e0a07" strokeWidth={2} opacity={0.4} />)}
    <path d="M-300,560L1600,560L1600,900L-300,900Z" fill="#2a1d14" />
    {Array.from({length: 14}, (_, i) => <line key={i} x1={W / 2 + (i - 7) * 40} y1={560} x2={W / 2 + (i - 7) * 220} y2={760} stroke="#120c08" strokeWidth={2} opacity={0.6} />)}
  </g>
);
const CottageDoor: React.FC = () => {
  const {f, t} = useShot();
  const id = useUid();
  const ajar = 0.55 + 0.05 * Math.sin(f / 50);
  return <>
    <L k={0.5}><Interior />
      {/* door opening with bright dawn outside */}
      <rect x={520} y={150} width={240} height={430} fill="#e9d49a" /><Glow x={640} y={360} r={300} k="gg" o={0.8} />
      <Ridge y={440} amp={20} seed={191} top="#8aa070" bot="#6a8050" x0={520} x1={760} /><rect x={520} y={150} width={240} height={430} fill="none" stroke="#0a0705" strokeWidth={22} />
      <path d={`M520,150L${520 + 240 * (1 - ajar) * 0.6},170L${520 + 240 * (1 - ajar) * 0.6},590L520,580Z`} fill="#3a2a1c" />
      <defs><VG id={id} stops={[[0, '#ffefc0', 0.7], [1, '#f0c070', 0]]} /></defs>
      <path d="M520,580L760,580L1000,760L300,760Z" fill={`url(#${id})`} opacity={0.6} /></L>
    <L k={0.9}><g transform="translate(250,590)"><path d="M0,0L0,-60L50,-60L50,0Z" fill="#241810" /><ellipse cx={25} cy={-60} rx={30} ry={6} fill="#3a2a1c" /></g>
      <g transform="translate(900,620)"><rect x={0} y={-96} width={150} height={96} fill="#1d140e" /><rect x={10} y={-86} width={130} height={30} fill="#3a2a1c" /></g></L>
    <L k={0.5}><Rays ox={640} oy={300} n={9} spread={[40, 140]} len={900} col="#ffe6a8" op={0.3} /><Dust n={140} seed={3} col="#fff0c0" op={0.9} r={2.6} vy={-0.05} /></L>
    <L k={1.6}><rect x={-300} y={706} width={W + 600} height={200} fill="#050302" /></L>
  </>;
};
const EmptyBed: React.FC = () => {
  const {f} = useShot();
  const id = useUid();
  return <>
    <L k={0.5}><Interior />
      <rect x={150} y={150} width={150} height={190} fill="#d9cba0" opacity={0.75} /><rect x={150} y={150} width={150} height={190} fill="none" stroke="#0a0705" strokeWidth={14} /><line x1={225} y1={150} x2={225} y2={340} stroke="#0a0705" strokeWidth={8} />
      <defs><VG id={id} stops={[[0, '#ffefc0', 0.6], [1, '#f0c070', 0]]} /></defs>
      <path d="M150,340L300,340L760,700L260,700Z" fill={`url(#${id})`} opacity={0.5} /></L>
    <L k={0.9}>
      <g transform="translate(700,610)"><rect x={-170} y={-70} width={380} height={50} fill="#3a2a1c" /><rect x={-176} y={-150} width={14} height={140} fill="#2a1d14" /><rect x={206} y={-110} width={14} height={100} fill="#2a1d14" />
        <path d="M-160,-70Q-60,-100 40,-80T200,-72L200,-40L-160,-40Z" fill="#8a6a54" /><path d="M-150,-72Q-110,-108 -60,-84Q-90,-70 -150,-72Z" fill="#cdbf9c" /><path d="M-40,-80Q60,-110 120,-84L110,-60Z" fill="#6a4a3a" opacity={0.7} /></g>
      <g transform="translate(360,650)"><path d="M0,0Q-4,-14 8,-18Q24,-18 28,-6L30,0Z" fill="#3a2418" /><path d="M0,0L30,0" stroke="#1a100a" strokeWidth={3} /></g>
      <g transform="translate(300,656) scale(0.8)"><path d="M0,0Q-4,-14 8,-18Q24,-18 28,-6L30,0Z" fill="#46301f" /></g></L>
    <L k={0.5}><Rays ox={225} oy={150} n={8} spread={[55, 120]} len={900} col="#ffe6a8" op={0.28} /><Dust n={130} seed={6} col="#fff0c0" op={0.9} r={2.6} vy={-0.05} /></L>
    <L k={1.6}><rect x={-300} y={706} width={W + 600} height={200} fill="#050302" /></L>
  </>;
};
const ColdHearth: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.5}><Interior />
      <path d="M380,570L380,250Q640,180 900,250L900,570Z" fill="#3b342d" /><path d="M440,570L440,330Q640,280 840,330L840,570Z" fill="#0b0806" />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={380 + (i % 3) * 14} y={250 + i * 26} width={120} height={2} fill="#2a241e" opacity={0.7} />)}
      <path d="M460,570Q640,540 820,570L820,590L460,590Z" fill="#5a5650" /><path d="M520,566Q560,546 600,562Q640,540 690,562Q740,548 780,566Z" fill="#7c7870" opacity={0.7} />
      <path d="M560,380L600,380L588,470L572,470Z" fill="#1c1814" /><ellipse cx={580} cy={380} rx={26} ry={6} fill="#2a241e" />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1c2c3c" opacity={0.18} /></L>
    <L k={0.9}><line x1={280} y1={640} x2={300} y2={380} stroke="#3a2a1c" strokeWidth={5} /><g stroke="#3a2a1c" strokeWidth={5}><line x1={288} y1={420} x2={316} y2={420} /></g>
      <g transform="translate(980,640)"><rect x={0} y={-50} width={120} height={50} fill="#241810" /><rect x={-6} y={-60} width={132} height={12} fill="#3a2a1c" /></g></L>
    <L k={0.5}><Mist y={560} h={80} col="#8a9cb0" op={0.25} seed={3} sp={0.2} /><Dust n={90} seed={4} col="#d8dce0" op={0.6} /></L>
    <L k={1.6}><rect x={-300} y={706} width={W + 600} height={200} fill="#050302" /></L>
    <Tint col="#2a3a4c" op={0.2} blend="multiply" />
  </>;
};
const ParentsWindow: React.FC = () => {
  const {f, t} = useShot();
  const id = useUid();
  return <>
    <L k={0.4}><Interior />
      <defs><clipPath id={id + 'w'}><rect x={430} y={90} width={420} height={400} /></clipPath></defs>
      <g clipPath={`url(#${id}w)`}><Sky top="#8a98a4" mid="#b8bfbc" bot="#d4d0b8" hy={380} />
      <Ridge y={360} amp={20} seed={201} top="#6c7f64" bot="#55684a" x0={430} x1={850} />
      <path d="M640,500Q660,420 620,380T660,350" stroke="#a8a084" strokeWidth={26} fill="none" opacity={0.7} /></g>
      <path d="M430,490L850,490L850,500L430,500Z" fill="#8a8470" />
      <rect x={430} y={90} width={420} height={400} fill="none" stroke="#0a0705" strokeWidth={26} /><line x1={640} y1={90} x2={640} y2={490} stroke="#0a0705" strokeWidth={12} /><line x1={430} y1={290} x2={850} y2={290} stroke="#0a0705" strokeWidth={12} />
      <defs><VG id={id} stops={[[0, '#cfd8dc', 0.5], [1, '#cfd8dc', 0]]} /></defs>
      <path d="M430,490L850,490L1000,760L300,760Z" fill={`url(#${id})`} opacity={0.5} /></L>
    <L k={0.9}><Fig x={530} y={700} h={460} kind="adult" c="#08060a" pose="stand" ph={f / 120} rim="#d8e0e6" />
      <Fig x={760} y={700} h={500} kind="adult" c="#06050a" pose="slump" ph={f / 140} rim="#d8e0e6" dir={-1} />
      <g stroke="#08060a" strokeWidth={9} strokeLinecap="round" fill="none"><path d="M520,330Q560,300 590,280" /></g></L>
    <L k={0.5}><Dust n={90} seed={9} col="#e0e6ea" op={0.6} /><Mist y={470} h={120} col="#aab8c4" op={0.2} seed={4} sp={0.2} /></L>
    <L k={1.6}><rect x={-300} y={706} width={W + 600} height={200} fill="#050302" /></L>
    <Tint col="#2a3a4c" op={0.16} blend="multiply" />
  </>;
};
const BellRoad: React.FC = () => {
  const {f, t} = useShot();
  const swing = Math.sin(f / 16) * 18 * (0.6 + 0.4 * Math.sin(f / 70));
  return <>
    <L k={0.1}><Sky top="#6e7e88" mid="#b4b6a8" bot="#d6cfae" hy={470} sun={{x: 900, y: 360, r: 340, k: 'gg', o: 0.5}} clouds="#b8bcb4" cop={0.35} /><Birds n={4} y={120} seed={4} col="#3a3430" /></L>
    <L k={0.3}><Ridge y={430} amp={36} seed={211} top="#78907a" bot="#667e60" /></L>
    <L k={0.55}><Ridge y={480} amp={30} seed={212} top="#566e4c" bot="#3d5436" /><Houses y={500} n={6} x0={640} x1={1300} s={0.9} wall="#a8967a" roof="#6a4638" seed={8} lit={false} haze="#b8c0b0" hz={0.25} /></L>
    <L k={0.9}><Ground y={540} top="#4e6038" bot="#26361f" strokeCols={['#5f704a', '#34452a']} seed={7} />
      <path d="M400,720Q500,620 600,570Q680,540 760,525" stroke="#8c8464" strokeWidth={130} fill="none" opacity={0.5} /><path d="M400,720Q500,620 600,570Q680,540 760,525" stroke="#a29a78" strokeWidth={50} fill="none" opacity={0.5} /></L>
    <L k={1.1}>
      <g transform="translate(250,640)"><rect x={-44} y={-420} width={88} height={420} fill="#7f745f" /><rect x={-44} y={-420} width={30} height={420} fill="#000" opacity={0.18} /><path d="M-58,-420L0,-500L58,-420Z" fill="#5a3a30" />
        <rect x={-30} y={-380} width={60} height={110} fill="#0c0806" />
        <g transform={`rotate(${swing} 0 -368)`}><path d="M-22,-290Q-22,-338 0,-346Q22,-338 22,-290Z" fill="#b9873a" /><path d="M-26,-290L26,-290" stroke="#6a4a1a" strokeWidth={4} /><circle cx={0} cy={-282} r={5} fill="#4a3220" /></g></g></L>
    <L k={0.5}><Mist y={520} h={130} col="#cfd6cc" op={0.4} seed={5} sp={0.3} />{[0, 1, 2].map((k) => { const u = ((f / 50 + k / 3) % 1); return <circle key={k} cx={250} cy={350} r={20 + u * 260} fill="none" stroke="#f0e6c0" strokeWidth={2} opacity={(1 - u) * 0.25} />; })}<Dust n={40} seed={5} col="#e8e8d8" op={0.4} /></L>
    <L k={1.8}><Blades y={718} n={90} h={80} col="#10170c" seed={22} /></L>
    <Tint col="#303c44" op={0.18} blend="multiply" />
  </>;
};
const CandleDawn: React.FC = () => {
  const {f, t} = useShot();
  const id = useUid();
  const dawn = sstep(clamp((t - 0.15) / 0.8));
  return <>
    <L k={0.3}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#120d09" /></L>
    <L k={0.4}><defs><clipPath id={id}><rect x={760} y={90} width={400} height={400} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><Sky top={mix('#10161e', '#7fa0aa', dawn)} mid={mix('#1c2733', '#f0cf98', dawn)} bot={mix('#26323c', '#f8e2a8', dawn)} hy={380} sun={{x: 960, y: 380, r: 260, k: 'gg', o: dawn}} />
        <Ridge y={380} amp={16} seed={221} top={mix('#14201a', '#8aa270', dawn)} bot={mix('#0e1612', '#6a8050', dawn)} x0={700} x1={1200} />
        <Ridge y={420} amp={14} seed={222} top={mix('#0e1812', '#6f8a58', dawn)} bot={mix('#0a100c', '#4f6a3c', dawn)} x0={700} x1={1200} /></g>
      <rect x={760} y={90} width={400} height={400} fill="none" stroke="#050302" strokeWidth={26} /><line x1={960} y1={90} x2={960} y2={490} stroke="#050302" strokeWidth={12} /><line x1={760} y1={290} x2={1160} y2={290} stroke="#050302" strokeWidth={12} />
      <rect x={730} y={490} width={460} height={22} fill="#2a1d14" /></L>
    <L k={1}><rect x={-300} y={612} width={W + 600} height={300} fill="#1a120c" />
      <Candle x={420} y={620} s={1.6} f={f} glow={1 - dawn * 0.4} /></L>
    <L k={0.5}><Rays ox={960} oy={380} n={9} spread={[180, 260]} len={1100} col="#ffe6a8" op={0.3 * dawn} /><Dust n={90} seed={6} col="#fff0c0" op={0.8} r={2.4} /></L>
    <L k={1.6}><rect x={-300} y={716} width={W + 600} height={200} fill="#050302" /></L>
  </>;
};

// ---------- section 7: teaser ----------
const MapEast: React.FC = () => {
  const {f, t} = useShot();
  const route = catmull([pt('brindisi'), P(20, 37.6), P(25, 34.9), P(29.5, 32.9), pt('damietta')], 14);
  const u = clamp(t * 1.2);
  const m = along(route, u);
  return <>
    <L k={1}><EuropeMap tone={0.3} ships={false} />
      <Route pts={route} u={u} col="#ffd27a" w={4.4} />
      {[0, 0.12, 0.24].map((d, i) => { const uu = clamp(u - d); const p = along(route, uu); return uu > 0 ? <Ship key={i} x={p.x} y={p.y - 6} s={0.26} f={f} ph={i} hull="#3a2a1c" sail="#f2e6c0" /> : null; })}
      <CityDot p={pt('brindisi')} r={6} kind="castle" col={C.crimson} />
      <CityDot p={pt('damietta')} r={7} kind="castle" col="#1e4a52" on={clamp((t - 0.7) * 4)} />
      <Glow x={pt('damietta')[0]} y={pt('damietta')[1]} r={80 * clamp((t - 0.7) * 3)} k="gg" o={0.7} /></L>
    <L k={0.1} fixed><MapBorder /></L>
    <L k={0.1}><Dust n={30} seed={4} col="#fff0c0" op={0.35} /></L>
  </>;
};

const Palm: React.FC<{x: number; y: number; h: number; f: number; col?: string}> = ({x, y, h, f, col = '#1f2e1c'}) => (
  <g>
    <path d={`M${x},${y}Q${x + 12},${y - h * 0.5} ${x + 4},${y - h}`} stroke="#2a1f14" strokeWidth={5} fill="none" />
    {Array.from({length: 7}, (_, i) => { const a = -150 + i * 50 + Math.sin(f / 30 + i) * 4; const r = (a * Math.PI) / 180; return <path key={i} d={`M${x + 4},${y - h}Q${x + 4 + Math.cos(r) * 30},${y - h + Math.sin(r) * 30 - 14} ${x + 4 + Math.cos(r) * 60},${y - h + Math.sin(r) * 50 + 14}`} stroke={col} strokeWidth={4} fill="none" strokeLinecap="round" />; })}
  </g>
);
const DamiettaCity: React.FC<{x: number; y: number; s?: number; col: string; f: number; haze?: string; hz?: number}> = ({x, y, s = 1, col, f, haze, hz = 0}) => {
  const cc = haze ? mix(col, haze, hz) : col;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-240} y={-80} width={480} height={80} fill={cc} />{Array.from({length: 34}, (_, i) => <rect key={i} x={-240 + i * 14.4} y={-88} width={8} height={8} fill={cc} />)}
    {[-220, -80, 90, 230].map((tx, i) => <g key={i}><rect x={tx - 16} y={-130 - (i % 2) * 20} width={32} height={130 + (i % 2) * 20} fill={mix(cc, '#000', 0.12)} />{Array.from({length: 3}, (_, k) => <rect key={k} x={tx - 14 + k * 10} y={-138 - (i % 2) * 20} width={7} height={8} fill={cc} />)}</g>)}
    <path d="M-30,-130Q10,-210 50,-130Z" fill={mix(cc, '#c8a050', 0.4)} /><rect x={-8} y={-180} width={12} height={50} fill={cc} />
    <Banner x={230} y={-150} h={40} w={32} col="#1e4a52" f={f} emblem="crescent" />
    <path d="M-20,0L-20,-34Q0,-54 20,-34L20,0Z" fill="#0e0b08" />
  </g>;
};

const ShipsDamietta: React.FC = () => {
  const {f, t} = useShot();
  return <>
    <L k={0.1}><Sky top="#7ea6b4" mid="#f0d6a0" bot="#f8e4b0" hy={400} sun={{x: 1000, y: 360, r: 420, k: 'gg'}} clouds="#f8ecc8" cop={0.3} /><Birds n={6} y={120} seed={5} col="#4a4034" /></L>
    <L k={0.25}><path d={`M-200,380L1500,380L1500,420L-200,420Z`} fill="#a89868" opacity={0.7} />
      <DamiettaCity x={1010} y={420} s={0.85} col="#cdb27e" f={f} haze="#f3e2b0" hz={0.25} />
      <g><rect x={760} y={330} width={26} height={90} fill="#b09868" /><path d="M756,330L773,300L790,330Z" fill="#6a4a3a" /></g>
      {[300, 380, 440].map((x, i) => <Palm key={i} x={x + 700} y={430} h={70 + i * 8} f={f} />)}</L>
    <L k={0.5}><Sea y0={420} y1={720} top="#3f7f86" bot="#1e4a58" K={12} amp={5} /></L>
    <L k={0.9}>
      {[[250, 520, 1.5], [520, 560, 1.7], [820, 600, 1.9], [60, 600, 1.3]].map(([x, y, s], i) => <Ship key={i} x={x + t * 220 * (1 + i * 0.1)} y={y} s={s * 0.8} f={f} ph={i} hull="#2a1d14" sail="#efe4c8" flag={C.crimson} />)}</L>
    <L k={0.6}><Surf y={470} n={3} op={0.4} /><Rays ox={1000} oy={360} n={9} spread={[110, 200]} len={1200} col="#fff0b0" op={0.25} /><Dust n={40} seed={4} /></L>
    <L k={1.4}><Palm x={60} y={760} h={420} f={f} col="#0e1a0d" /></L>
  </>;
};

const ArmyLanding: React.FC = () => {
  const {f, t} = useShot();
  return <>
    <L k={0.1}><Sky top="#7ea6b4" mid="#f0d2a0" bot="#f6dea8" hy={420} sun={{x: 300, y: 380, r: 400, k: 'gg', o: 0.9}} clouds="#f4e4bc" cop={0.3} /></L>
    <L k={0.3}><DamiettaCity x={980} y={440} s={0.7} col="#bda47a" f={f} haze="#ecd9a8" hz={0.35} /><Ridge y={440} amp={10} seed={231} top="#b8a070" bot="#9a8458" /></L>
    <L k={0.6}><Ground y={470} top="#b49a66" bot="#6e5632" strokeCols={['#c8b078', '#8a7040']} seed={4} />
      <Tent x={180} y={520} s={0.7} col="#e6dcc2" col2={C.crimson} flag={C.crimson} f={f} /><Tent x={380} y={540} s={0.8} col="#e0d4b6" col2="#8a3a33" flag="#efe4c8" f={f} />
      <SiegeTower x={640} y={540} s={1.0} f={f} /><SiegeTower x={860} y={550} s={0.85} f={f} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Palm key={i} x={60 + i * 230} y={500} h={80} f={f} col="#2c3e22" />)}</L>
    <L k={1}><Crowd n={38} seed={91} x0={-500} x1={900} yA={560} yB={680} hA={70} hB={160} mixes={[{kind: 'knight', item: 'spear', w: 3}, {kind: 'knight', item: 'banner', w: 1}, {kind: 'adult', item: 'staff', w: 2}]} col="#17120e" far="#5a4a38" amt={0.3} vx={0.18} rim="#ffe0a0" bc={C.crimson} />
      <Banner x={1000} y={680} h={250} w={90} col={C.crimson} f={f} emblem="cross" pole="#2a1d14" /></L>
    <L k={0.5}><Rays ox={300} oy={380} n={9} spread={[10, 90]} len={1200} col="#fff0b0" op={0.24} /><Dust n={90} seed={9} col="#f8e4b0" op={0.7} vx={0.6} /></L>
    <L k={1.7}><Palm x={1180} y={770} h={430} f={f} col="#0e1a0d" /></L>
  </>;
};

const SultanCourt: React.FC = () => {
  const {f, t} = useShot();
  const id = useUid();
  return <>
    <L k={0.2}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1a1512" /><Arches y={600} n={7} col="#1f4a52" dark="#0e1c20" w={210} h={470} x0={-90} glowCol="#f0cf80" />
      {Array.from({length: 20}, (_, i) => <path key={i} d={`M${-100 + i * 80},60L${-60 + i * 80},100L${-100 + i * 80},140L${-140 + i * 80},100Z`} fill={i % 2 ? '#b9873a' : '#8a3a33'} opacity={0.4} />)}</L>
    <L k={0.6}>{[220, 640, 1060].map((x, i) => <g key={i}><line x1={x} y1={0} x2={x} y2={150} stroke="#6a5030" strokeWidth={2} /><Glow x={x} y={170} r={110} k="gw" o={0.6 + 0.1 * Math.sin(f / 5 + i)} /><path d={`M${x - 14},150L${x + 14},150L${x + 10},186L${x - 10},186Z`} fill="#c8922f" /></g>)}</L>
    <L k={0.9}><rect x={-300} y={590} width={W + 600} height={300} fill="#2a1a16" /><path d="M300,600L980,600L1040,690L240,690Z" fill={C.crimson2} /><path d="M260,690L1020,690L1020,712L260,712Z" fill="#b9873a" opacity={0.7} />
      <g transform="translate(640,600)"><path d="M-120,0L-100,-80Q0,-130 100,-80L120,0Z" fill="#8a3a33" /><path d="M-100,-80Q0,-130 100,-80" stroke="#e2b155" strokeWidth={3} fill="none" /></g>
      <Fig x={640} y={612} h={210} kind="noble" c="#1f4a52" pose="sit" rim="#f0c27a" ph={f / 80} />
      <g transform="translate(640,462)"><ellipse cx={0} cy={-18} rx={22} ry={14} fill="#efe4c8" /><path d="M-22,-18Q0,-10 22,-18" stroke="#b9873a" strokeWidth={2} fill="none" /></g>
      {[[240, 'spear'], [340, 'none'], [420, 'none'], [860, 'none'], [940, 'spear'], [1040, 'none']].map(([x, it], i) => <Fig key={i} x={x as number} y={650 + (i % 2) * 14} h={200} kind={i % 2 ? 'noble' : 'knight'} c={i % 2 ? '#17262a' : '#1a1512'} pose="stand" item={it as any} rim="#f0c27a" ph={f / 70 + i} f={f} />)}
      <Banner x={140} y={640} h={300} w={70} col="#1e4a52" f={f} emblem="crescent" /></L>
    <L k={1.2}><g transform="translate(640,690)"><Fig x={-50} y={80} h={280} kind="adult" c="#0a0806" pose="bow" item="none" rim="#f0c27a" /></g></L>
    <L k={0.5}><Rays ox={640} oy={20} n={9} spread={[60, 120]} len={1000} col="#ffe0a0" op={0.18} /><Dust n={90} seed={4} col="#ffe9b8" op={0.6} /></L>
    <L k={1.6}><rect x={-300} y={710} width={W + 600} height={200} fill="#050302" /></L>
    <Tint col="#40281a" op={0.1} blend="multiply" />
  </>;
};

const EnvoyBetween: React.FC = () => {
  const {f, t} = useShot();
  const ex = lerp(520, 700, t);
  return <>
    <L k={0.1}><Sky top="#6b8a96" mid="#e3c690" bot="#f0d6a0" hy={440} sun={{x: 640, y: 420, r: 430, k: 'gg'}} clouds="#f0dcb0" cop={0.3} /></L>
    <L k={0.3}><Ridge y={450} amp={12} seed={241} top="#b49c68" bot="#9a8458" /></L>
    <L k={0.7}><Ground y={500} top="#b09660" bot="#5e4a2a" strokeCols={['#c8ae74', '#7a6238']} seed={8} />
      {/* crusader camp left */}
      <Tent x={110} y={560} s={0.8} col="#e6dcc2" col2={C.crimson} flag={C.crimson} f={f} /><Tent x={280} y={550} s={0.65} col="#e0d4b6" flag="#efe4c8" f={f} />
      {/* ayyubid camp right */}
      <Tent x={1010} y={555} s={0.8} col="#2f6a6c" col2="#e2b155" flag="#1e4a52" f={f} /><Tent x={1180} y={548} s={0.7} col="#7a3a34" col2="#e2b155" flag="#1e4a52" f={f} /></L>
    <L k={1}>
      <Crowd n={9} seed={7} x0={90} x1={400} yA={600} yB={650} hA={120} hB={170} mixes={[{kind: 'knight', item: 'spear', w: 3, pose: 'stand'}, {kind: 'knight', item: 'banner', w: 1, pose: 'stand'}]} col="#17120e" pose="stand" walk={false} rim="#ffe0a0" bc={C.crimson} />
      <Crowd n={9} seed={11} x0={880} x1={1190} yA={600} yB={650} hA={120} hB={170} mixes={[{kind: 'knight', item: 'spear', w: 3, pose: 'stand'}, {kind: 'knight', item: 'banner', w: 1, pose: 'stand'}]} col="#15110d" pose="stand" walk={false} dir={-1} rim="#ffe0a0" bc="#1e4a52" />
      <Fig x={ex} y={650} h={210} kind="monk" c="#120c08" pose="walk" item="none" ph={f * 0.14} rim="#ffe0a0" />
      <g transform={`translate(${ex + 22},${560})`}><rect x={-6} y={-6} width={32} height={9} fill="#efe4c8" transform="rotate(-12)" /><path d="M10,8Q34,-20 54,-40" stroke="#4a5a2a" strokeWidth={3} fill="none" />{[[22, -8], [32, -20], [42, -30], [50, -38], [16, -2]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={6} ry={3} fill="#6a7a38" transform={`rotate(${-40 + i * 8} ${a} ${b})`} />)}</g></L>
    <L k={0.5}><Rays ox={640} oy={420} n={8} spread={[200, 340]} len={900} col="#fff0b0" op={0.22} /><Dust n={110} seed={3} col="#f4e0a8" op={0.8} vx={1.2} vy={0.05} /></L>
    <L k={1.7}><Ground y={706} top="#0e0a06" bot="#070504" /></L>
    <Tint col="#6a4a1e" op={0.1} blend="multiply" />
  </>;
};

const DamiettaGolden: React.FC = () => {
  const {f, t} = useShot();
  const id = useUid();
  return <>
    <L k={0.1}><Sky top="#5d8696" mid="#f0b878" bot="#fbd890" hy={430} sun={{x: 640, y: 420, r: 560, k: 'gg', o: 1}} clouds="#fbd8a0" cop={0.35} /><Birds n={5} y={150} seed={9} col="#4a3a2c" /></L>
    <L k={0.25}><Ridge y={430} amp={8} seed={251} top="#b8985c" bot="#9a7c44" />
      <DamiettaCity x={640} y={450} s={1.15} col="#b79a62" f={f} haze="#f4cf8a" hz={0.3} />
      <g><rect x={430} y={355} width={30} height={100} fill="#a88c58" /><path d="M424,355L445,320L466,355Z" fill="#7a4a3a" /><Banner x={445} y={320} h={0} w={30} col={C.crimson} f={f} emblem="none" /></g></L>
    <L k={0.55}><defs><VG id={id} stops={[[0, '#ffe0a0'], [0.4, '#d9a060'], [1, '#6a5a50']]} /></defs>
      <rect x={-300} y={452} width={W + 600} height={300} fill={`url(#${id})`} />
      {Array.from({length: 40}, (_, i) => { const R = rnd(i + 5); const y = 462 + R() * 220; const wv = 20 + R() * 140; return <rect key={i} x={640 - wv / 2 + Math.sin(f / 30 + i) * 30 + (R() - 0.5) * 200 * (y - 450) / 250} y={y} width={wv * (0.5 + (y - 450) / 200)} height={1.6 + (y - 450) / 120} fill="#fff1c0" opacity={0.3 + 0.4 * Math.sin(f / 14 + i) ** 2} />; })}
      <Ship x={300} y={520} s={0.5} f={f} hull="#2a1d14" sail="#efe4c8" /><Ship x={980} y={500} s={0.4} f={f} ph={2} hull="#2a1d14" sail="#efe4c8" dir={-1} /></L>
    <L k={1.1}><Ground y={690} top="#3a2e1a" bot="#17110a" />{[100, 190, 1090, 1190].map((x, i) => <Palm key={i} x={x} y={730} h={260 + (i % 2) * 70} f={f} col="#0e1a0d" />)}</L>
    <L k={0.5}><Rays ox={640} oy={420} n={11} spread={[190, 350]} len={1200} col="#fff0b0" op={0.28} seed={9} /><Mist y={470} h={90} col="#f6d9a0" op={0.4} seed={4} sp={0.2} /><Dust n={70} seed={6} col="#fff0c0" op={0.8} r={2.4} /></L>
  </>;
};

export const SHOTS_C: ShotDef[] = [
  {a: 179, b: 186, cam: {dx: 0, dy: 0, s0: 1.02, s1: 1.14, ox: 640, oy: 360}, C: PueriWord},
  {a: 186, b: 193, cam: {dx: 80, s0: 1.03, s1: 1.1}, C: MorphPeasants},
  {a: 193, b: 200, cam: {dx: -40, dy: 20, s0: 1.05, s1: 1.12}, C: HistorianLens},
  {a: 200, b: 207, cam: {dx: 0, s0: 1.02, s1: 1.1}, C: LayersPeel},
  {a: 207, b: 214, cam: {dx: 0, s0: 1.04, s1: 1.14, ox: 640, oy: 360}, C: LegendShip},
  {a: 214, b: 220, cam: {dx: 0, s0: 1.06, s1: 1.1}, C: CrossedOut},
  {a: 220, b: 225, cam: {dx: -50, dy: 10, s0: 1.04, s1: 1.1}, C: EmptyParchment},
  {a: 225, b: 230, cam: {dx: 0, s0: 1.02, s1: 1.15, ox: 640, oy: 360}, C: CottageDoor},
  {a: 230, b: 234, cam: {dx: -60, s0: 1.04, s1: 1.1}, C: EmptyBed},
  {a: 234, b: 238, cam: {dx: 40, s0: 1.02, s1: 1.1}, C: ColdHearth},
  {a: 238, b: 243, cam: {dx: 0, s0: 1.02, s1: 1.14, ox: 640, oy: 300}, C: ParentsWindow},
  {a: 243, b: 247, cam: {dx: 80, s0: 1.03, s1: 1.1}, C: BellRoad},
  {a: 247, b: 252, cam: {dx: 0, s0: 1.02, s1: 1.12, ox: 700, oy: 360}, C: CandleDawn},
  {a: 252, b: 257, cam: {dx: -150, s0: 1.35, s1: 1.2, ox: 850, oy: 380}, C: MapEast},
  {a: 257, b: 262, cam: {dx: -80, s0: 1.03, s1: 1.1}, C: ShipsDamietta},
  {a: 262, b: 266, cam: {dx: -100, s0: 1.03, s1: 1.1}, C: ArmyLanding},
  {a: 266, b: 270, cam: {dx: 0, s0: 1.02, s1: 1.12, oy: 500}, C: SultanCourt},
  {a: 270, b: 274, cam: {dx: 0, s0: 1.04, s1: 1.14, ox: 640, oy: 520}, C: EnvoyBetween},
  {a: 274, b: 278, cam: {dx: -30, dy: 0, s0: 1.03, s1: 1.07}, C: DamiettaGolden},
];
