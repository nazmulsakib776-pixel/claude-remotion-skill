// Sections 1-3: hook, background, France / Stephen.
import React from 'react';
import {Birds, C, Dust, Fog, Glow, Ground, H, L, Mist, Rays, RG, Sky, Snow, Strokes, Tint, VG, W, clamp, lerp, mix, prog, sstep, useShot, useUid} from './core';
import {Banner, Crowd, Fig, Torch} from './figures';
import {Candle, Castle, Cathedral, Houses, Jerusalem, Oaks, Peaks, Pines, Ridge, Ship, Sea, Tent, Throne} from './scenery';
import {Arches, Blades, King, PartedSea, Sheep, WalkAway} from './extras';
import {CityDot, EuropeMap, MapBorder, P, Route, along, catmull, pt} from './map';

export type ShotDef = {a: number; b: number; cam?: any; C: React.FC};
const D = '#17110d';

// ---------------- SECTION 1: HOOK 0-37 ----------------
const CampDusk: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.2}><Sky top="#2a3140" mid="#7b4f55" bot="#d08a5a" hy={470} sun={{x: 330, y: 470, r: 420, k: 'gw', o: 0.9}} clouds="#a56a62" cop={0.2} /><Birds n={5} y={110} seed={4} col="#241c18" /></L>
    <L k={0.35}><Ridge y={430} amp={40} seed={3} top="#4a3a46" bot="#2e2530" /><Ridge y={470} amp={30} seed={7} top="#33282f" bot="#241c22" /></L>
    <L k={0.6}><Ground y={500} top="#2c2220" bot="#16100e" seed={4} strokeCols={['#3a2c26', '#1f1714']} />
      <Tent x={250} y={540} s={1.1} col="#6a5340" col2={C.crimson2} torn flag="#6a2e2a" f={f} /><Tent x={520} y={528} s={0.85} col="#5a4636" torn f={f} /><Tent x={860} y={535} s={1.2} col="#5f4a3a" col2="#35404a" f={f} />
      <Banner x={420} y={560} h={150} w={56} col={C.crimson2} f={f} droop={0.85} emblem="cross" /><Banner x={720} y={565} h={140} w={52} col="#4a5560" f={f + 5} droop={0.9} emblem="none" /><Banner x={1010} y={555} h={160} w={56} col={C.crimson2} f={f + 9} droop={0.8} emblem="cross" /></L>
    <L k={0.8}><Glow x={600} y={600} r={190} k="gw" o={0.65 + 0.15 * Math.sin(f / 5)} />
      <path d="M570,612l16,-24l8,14l10,-26l12,28l14,-12l-8,22Z" fill="#f08a38" opacity={0.85} /><path d="M584,610l8,-16l6,10l8,-18l8,22Z" fill="#ffd27a" />
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={600 + Math.sin(f / 13 + i * 2) * 18 + i * 3} cy={590 - ((f * 1.1 + i * 23) % 150)} r={1.4} fill="#ffb55a" opacity={0.7 - ((f * 1.1 + i * 23) % 150) / 220} />)}
      {[[310, 590], [790, 600], [900, 590]].map(([x, y], i) => <g key={i}><line x1={x} y1={y} x2={x + (i % 2 ? 16 : -22)} y2={y - 76} stroke="#2a1f17" strokeWidth={3} /><path d={`M${x - 10},${y - 6}Q${x},${y - 22} ${x + 10},${y - 6}Z`} fill="#4b5560" /></g>)}</L>
    <L k={1.5}><Ground y={640} top="#0e0a08" bot="#070504" />
      <g transform="translate(1020,690)"><Throne x={0} y={0} s={1.5} col="#4b1f1f" /></g>
      <Mist y={560} h={140} col="#c9a98a" op={0.35} seed={3} /></L>
    <L k={0.5}><Rays ox={330} oy={470} n={9} spread={[190, 350]} len={1100} col="#ffb070" op={0.22} seed={2} /><Dust n={60} seed={5} col="#ffd9a0" op={0.55} /></L>
    <Tint col="#4a2c2c" op={0.18} blend="multiply" />
  </>;
};

const KnightsWeary: React.FC = () => {
  const {f} = useShot();
  const kn = [{x: -260, it: 'spear'}, {x: -130, it: 'banner'}, {x: 40, it: 'none'}, {x: 170, it: 'spear'}, {x: 320, it: 'none'}, {x: 470, it: 'banner'}, {x: 600, it: 'spear'}] as const;
  return <>
    <L k={0.15}><Sky top="#2c3340" mid="#80545a" bot="#d4915f" hy={450} sun={{x: 880, y: 440, r: 340, k: 'gw'}} clouds="#a56a62" /></L>
    <L k={0.3}><Ridge y={420} amp={36} seed={11} top="#54434d" bot="#3a2d36" /><Castle x={1000} y={440} s={0.55} col="#3a2f38" roof="#2e2530" f={f} flags={false} /></L>
    <L k={0.55}><Ridge y={470} amp={26} seed={12} top="#33282b" bot="#201815" /><Oaks y={480} n={5} h={130} col="#2a2a22" hi="#4a4a34" seed={3} /></L>
    <L k={1}><Ground y={560} top="#2a201a" bot="#120d0a" strokeCols={['#3a2d24', '#1c1511']} seed={6} />
      {kn.map((k, i) => <Fig key={i} x={k.x + f * 0.9} y={600 + (i % 3) * 8} h={150} kind="knight" c={i % 2 ? '#1f1a18' : '#26211f'} pose="slump" item={k.it as any} ph={f * 0.13 + i * 1.3} bc={C.crimson2} f={f} rim="#e7a867" />)}
      <path d="M-100,640Q300,620 700,646T1500,640" stroke="#0c0806" strokeWidth={10} fill="none" opacity={0.5} /></L>
    <L k={0.6}><Rays ox={880} oy={440} n={8} spread={[150, 230]} len={1100} col="#ffb877" op={0.22} /><Dust n={50} seed={8} col="#ffd9a0" op={0.5} vx={0.6} /></L>
    <L k={1.6}><Blades y={715} n={80} h={70} col="#07050a" seed={9} /></L>
    <Tint col="#40282a" op={0.16} blend="multiply" />
  </>;
};

const FallenBanners: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.15}><Sky top="#262c38" mid="#6a4752" bot="#c9835a" hy={440} sun={{x: 640, y: 450, r: 380, k: 'gw', o: 0.8}} clouds="#8a5a5a" /></L>
    <L k={0.4}><Ridge y={440} amp={30} seed={4} top="#47373f" bot="#2a2028" /></L>
    <L k={0.7}><Ground y={500} top="#2b211b" bot="#120d0a" strokeCols={['#382a22']} />
      {[[430, 'sit'], [560, 'sit'], [760, 'sit']].map(([x, p], i) => <Fig key={i} x={x as number} y={610 + i * 6} h={170} kind={i === 1 ? 'noble' : 'knight'} c="#201a17" pose="sit" ph={f / 60} rim="#d99a5a" />)}
      <g transform="translate(560,556)"><path d="M-12,0L-12,-14L-6,-8L0,-18L6,-8L12,-14L12,0Z" fill={C.gold} opacity={0.9} /></g>
      {[[320, 640], [880, 650]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={20} ry={8} fill="#000" opacity={0.4} /><path d={`M${x - 16},${y}Q${x - 16},${y - 26} ${x},${y - 28}Q${x + 16},${y - 26} ${x + 16},${y}Z`} fill="#5a626a" /></g>)}</L>
    <L k={1.5}><Banner x={180} y={760} h={560} w={260} col={C.crimson2} f={f} droop={0.55} emblem="cross" pole="#1e140e" />
      <Banner x={1130} y={780} h={600} w={250} col="#3d4a56" f={f + 4} droop={0.7} emblem="none" pole="#1e140e" /></L>
    <L k={0.5}><Rays ox={640} oy={450} n={7} spread={[200, 340]} len={1000} col="#ffa86a" op={0.16} /><Dust n={60} seed={12} col="#ffd9a0" op={0.5} /><Mist y={520} h={120} col="#b88e78" op={0.3} seed={6} /></L>
    <Tint col="#3a2528" op={0.2} blend="multiply" />
  </>;
};

const DawnVillageChildren: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#7aa0a8" mid="#e7c89a" bot="#f3dca4" hy={460} sun={{x: 960, y: 430, r: 360, k: 'gg'}} clouds="#f6dcb2" cop={0.3} /><Birds n={6} y={120} seed={9} col="#4a3f38" /></L>
    <L k={0.25}><Ridge y={420} amp={44} seed={21} top="#9fb0a2" bot="#b9bda0" /><Ridge y={450} amp={36} seed={22} top="#7e9a86" bot="#9ca98a" /></L>
    <L k={0.5}><Ridge y={480} amp={28} seed={23} top="#667c58" bot="#4f6240" />
      <Houses y={512} n={7} x0={-80} x1={520} s={0.95} wall="#a68f6a" roof="#7a4a3a" seed={5} haze="#d9c9a0" hz={0.25} />
      <Cathedral x={150} y={515} s={0.34} col="#9d9078" glow={false} /></L>
    <L k={0.9}><Ground y={540} top="#6b7a48" bot="#3b4a2c" strokeCols={['#7d8b55', '#52633a', '#8a7b4c']} seed={2} />
      <path d="M-100,600Q300,570 650,590T1400,560" stroke="#a89468" strokeWidth={40} fill="none" opacity={0.75} />
      <Crowd n={34} seed={3} x0={-420} x1={420} yA={585} yB={640} hA={86} hB={118} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 2}, {kind: 'child', item: 'none', w: 2}]} col="#1a120d" far="#5b5a4a" amt={0.4} vx={0.18} rim="#ffe0a0" />
      {[0, 1, 2].map((i) => <Fig key={i} x={-30 - i * 40} y={560 + i * 6} h={120} kind="adult" c="#16100c" pose="stand" ph={f / 40 + i} rim="#ffe0a0" />)}</L>
    <L k={0.6}><Rays ox={960} oy={430} n={10} spread={[140, 230]} len={1300} col="#ffe7a8" op={0.3} /><Mist y={500} h={100} col="#f2e4c0" op={0.4} seed={4} /><Dust n={40} seed={4} /></L>
    <L k={1.6}><Blades y={716} n={90} h={64} col="#1d2614" seed={4} /></L>
  </>;
};

const ChildrenDawnHill: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#6d97a3" mid="#f0cd96" bot="#f8e2a8" hy={500} sun={{x: 760, y: 360, r: 420, k: 'gg'}} clouds="#f6d9a8" cop={0.3} /></L>
    <L k={0.3}><Ridge y={400} amp={46} seed={31} top="#94a69a" bot="#b4b89c" /></L>
    <L k={0.55}><Ridge y={450} amp={50} seed={32} top="#5f7a52" bot="#3f5434" /><Pines y={470} n={26} h={70} col="#334a30" seed={3} /></L>
    <L k={1}><Ground y={560} top="#58683a" bot="#26331c" strokeCols={['#7d8b55', '#42532e']} seed={8} />
      <Crowd n={44} seed={9} x0={-500} x1={900} yA={570} yB={650} hA={80} hB={150} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 3}, {kind: 'child', item: 'banner', w: 1}]} col="#140e0a" far="#4e4f3c" amt={0.4} vx={0.2} rim="#ffe9a8" bc="#8a3a33" /></L>
    <L k={0.7}><Rays ox={760} oy={360} n={12} spread={[130, 230]} len={1300} col="#ffeaa8" op={0.35} seed={6} /><Dust n={60} seed={11} col="#fff0c0" op={0.7} /></L>
    <L k={1.9}><Blades y={720} n={110} h={90} col="#101808" seed={13} /></L>
  </>;
};

const VisionSea: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.4}><PartedSea /></L>
    <L k={1.2}><WalkAway n={16} f={f} /></L>
    <L k={0.5} fixed><Tint col="#ffe7a8" op={0.1 + 0.05 * Math.sin(f / 14)} blend="screen" /></L>
    <L k={0.2}><Dust n={90} seed={2} col="#fff6d0" op={0.8} r={2.6} /></L>
  </>;
};

// ---------------- SECTION 2: BACKGROUND 37-79 ----------------
const MapEurope: React.FC = () => {
  const {f, t} = useShot();
  const dots = [[2.3, 48.8], [4.8, 45.8], [8, 47], [11.5, 48.1], [13.4, 52.5], [16.5, 48.2], [9, 53.5], [5, 51.5], [0, 51.5], [-3.7, 40.4], [12.5, 41.9], [9.2, 45.5], [14.4, 50], [19, 47.5], [6.9, 50.9], [-1, 47.3], [3, 43.6], [11.2, 43.8]];
  return <>
    <L k={1} ><EuropeMap />
      {dots.map(([lo, la], i) => { const p = P(lo, la); const on = clamp((t * 18 - i * 0.7) / 1.4); return <CityDot key={i} p={p} on={on} kind={i % 3 === 0 ? 'church' : 'dot'} r={4} />; })}
      <Route pts={catmull([pt('stdenis'), pt('cologne'), P(10, 49), P(16, 47), P(23, 43), P(30, 38), pt('jerusalem')], 10)} u={clamp((t - 0.25) * 1.5)} w={3.5} />
    </L>
    <L k={0.1} fixed><MapBorder /></L>
    <L k={0.1}><Dust n={40} seed={4} col="#fff0c0" op={0.4} /></L>
  </>;
};

const FieldsCathedral: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#7da0a6" mid="#e4cfa2" bot="#f0dfae" hy={470} sun={{x: 300, y: 300, r: 380, k: 'gg', o: 0.7}} clouds="#f3e4bc" cop={0.28} /><Birds n={9} y={130} seed={3} col="#4a4034" /></L>
    <L k={0.3}><Ridge y={400} amp={40} seed={41} top="#a5b09a" bot="#b8b896" /><Cathedral x={760} y={445} s={0.5} col="#b8aa8c" /></L>
    <L k={0.55}><Ridge y={470} amp={36} seed={42} top="#8c9a62" bot="#6b7a46" />
      {Array.from({length: 11}, (_, i) => <path key={i} d={`M${-100 + i * 150},${470 + i % 3 * 6}L${60 + i * 150},${470}L${200 + i * 150},${620}L${-60 + i * 150},${620}Z`} fill={['#a39a4a', '#7e8a46', '#b8a352'][i % 3]} opacity={0.4} />)}
      <Houses y={500} n={9} x0={-100} x1={1400} s={0.8} wall="#b6a27a" roof="#8a5a40" seed={9} haze="#e0d3ac" hz={0.2} /></L>
    <L k={0.95}><Ground y={560} top="#7b8a4a" bot="#3f5030" strokeCols={['#a39a4a', '#5a6b36', '#c1b060']} seed={14} />
      {Array.from({length: 26}, (_, i) => <path key={i} d={`M${-100 + i * 60},${720}L${300 + (i - 13) * 20 + i * 14},${566}`} stroke="#4f5c2c" strokeWidth={5} opacity={0.5} />)}
      <Crowd n={9} seed={4} x0={100} x1={1100} yA={590} yB={650} hA={80} hB={130} mixes={[{kind: 'farmer', item: 'hoe', w: 1}, {kind: 'peasant', item: 'scythe', w: 1}]} col="#20160f" far="#6b6a4a" amt={0.3} pose="stand" walk={false} rim="#ffe2a0" /></L>
    <L k={0.5}><Rays ox={300} oy={300} n={9} spread={[20, 120]} len={1300} col="#fff0b8" op={0.25} /><Dust n={60} seed={5} /></L>
    <L k={1.8}><Oaks y={760} n={2} h={300} col="#10150a" hi="#1d2610" x0={40} x1={W - 40} seed={9} /></L>
  </>;
};

const JerusalemFar: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#c7a56a" mid="#efd69a" bot="#f6e6b6" hy={450} sun={{x: 640, y: 250, r: 460, k: 'gg'}} clouds="#f8ebc4" cop={0.2} /><Birds n={5} y={150} seed={2} /></L>
    <L k={0.3}><Ridge y={420} amp={40} seed={51} top="#c9ae78" bot="#b8996a" /></L>
    <L k={0.5}><Ridge y={450} amp={30} seed={52} top="#bf9f66" bot="#a8854e" /><Jerusalem x={640} y={470} s={1} col="#cdb27e" f={f} haze="#f3e2b0" hz={0.15} /></L>
    <L k={0.85}><Ground y={500} top="#b0894f" bot="#6e5030" strokeCols={['#c8a468', '#8f6b3c']} seed={3} />
      <Oaks y={560} n={5} h={90} col="#6b6a3a" hi="#8a8a50" seed={4} x0={100} x1={1200} /></L>
    <L k={0.5}><Mist y={470} h={80} col="#f0dca8" op={0.5} seed={3} /><Rays ox={640} oy={250} n={9} spread={[40, 140]} len={1200} col="#fff0b0" op={0.22} /><Dust n={70} seed={3} col="#f4e2b0" op={0.55} vx={0.5} /></L>
    <L k={1.8}><Ground y={680} top="#1e150d" bot="#0b0705" /><path d="M-100,700Q150,640 300,690L300,760L-100,760Z" fill="#120d08" /><path d="M900,760Q1000,640 1120,650Q1250,640 1400,720L1400,760Z" fill="#120d08" /></L>
    <Tint col="#7a5a2a" op={0.12} blend="multiply" />
  </>;
};

const MapBlocked: React.FC = () => {
  const {f, t} = useShot();
  const route = catmull([pt('marseille'), P(8, 40.5), P(14, 37.6), P(20, 35.4), P(26, 33.8)], 12);
  const u = clamp(t * 1.5);
  const end = along(route, 1);
  const flick = 0.6 + 0.4 * Math.sin(f / 4);
  const jer = pt('jerusalem');
  const blockOn = clamp((t - 0.55) * 3);
  return <>
    <L k={1}><EuropeMap tone={0.5} />
      <Route pts={route} u={u} col="#ffd27a" w={3.6} marker={u < 1} />
      {/* barrier at sea: crimson curtain of crossed spears */}
      <g opacity={blockOn}>
        <ellipse cx={end.x + 30} cy={end.y} rx={70 + Math.sin(f / 8) * 4} ry={110} fill={C.crimson} opacity={0.35 * flick} />
        {[-50, -30, -10, 10, 30, 50].map((dy, i) => <g key={i} stroke="#3b1512" strokeWidth={3.4} strokeLinecap="round"><line x1={end.x + 14} y1={end.y + dy - 20} x2={end.x + 54} y2={end.y + dy + 20} /><line x1={end.x + 54} y1={end.y + dy - 20} x2={end.x + 14} y2={end.y + dy + 20} /></g>)}
        <g stroke={C.crimson} strokeWidth={9} strokeLinecap="round" opacity={0.85 * flick}><line x1={end.x - 6} y1={end.y - 28} x2={end.x + 30} y2={end.y + 28} /><line x1={end.x + 30} y1={end.y - 28} x2={end.x - 6} y2={end.y + 28} /></g>
      </g>
      <path d={'M' + catmull([[end.x + 70, end.y], [jer[0] - 20, jer[1] + 10]], 8).map((p) => p.join(',')).join('L')} stroke="#ffd27a" strokeWidth={2} strokeDasharray="4 10" fill="none" opacity={0.35 * clamp((t - 0.7) * 4) * (0.5 + 0.5 * Math.sin(f / 6))} />
      <Glow x={jer[0]} y={jer[1]} r={90} k="gg" o={0.8} />
      <path d={`M${jer[0] - 14},${jer[1]}L${jer[0] - 14},${jer[1] - 12}Q${jer[0]},${jer[1] - 32} ${jer[0] + 14},${jer[1] - 12}L${jer[0] + 14},${jer[1]}Z`} fill="#e7c26a" stroke="#6b4a1a" strokeWidth={1.4} />
      <path d={`M${jer[0] + 2},${jer[1] - 34}a6,6 0 1,0 4,8a4.6,4.6 0 1,1 -4,-8Z`} fill="#6a2a2a" />
    </L>
    <L k={0.1} fixed><MapBorder /></L>
    <L k={0.1}><Dust n={30} seed={4} col="#fff0c0" op={0.35} /></L>
  </>;
};

const PreacherSquare: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#6f8d96" mid="#d6c195" bot="#e7d3a2" hy={400} sun={{x: 820, y: 170, r: 420, k: 'gg', o: 0.8}} clouds="#eddcb0" /></L>
    <L k={0.35}><Cathedral x={640} y={470} s={0.9} col="#a8997c" /></L>
    <L k={0.6}><Houses y={520} n={5} x0={-100} x1={420} s={1.5} wall="#a99470" roof="#7b4a38" lit={false} seed={3} smoke={false} />
      <Houses y={520} n={5} x0={860} x1={1400} s={1.5} wall="#a08c68" roof="#6f4234" lit={false} seed={8} smoke={false} /></L>
    <L k={0.9}><Ground y={520} top="#8d7d5c" bot="#4a3d2c" strokeCols={['#a39172', '#6d5d42']} seed={2} />
      <Crowd n={70} seed={2} x0={80} x1={1200} yA={540} yB={700} hA={96} hB={200} mixes={[{kind: 'adult', item: 'none', w: 3, pose: 'stand'}, {kind: 'peasant', item: 'none', w: 2, pose: 'stand'}, {kind: 'child', item: 'none', w: 2, pose: 'stand'}, {kind: 'adult', w: 2, pose: 'up'}, {kind: 'monk', item: 'none', w: 1, pose: 'stand'}]} col="#1d140e" far="#67584a" amt={0.35} walk={false} rim="#ffdc9a" jitter={1} />
      <g><rect x={560} y={560} width={150} height={60} fill="#5f5240" /><rect x={560} y={560} width={150} height={8} fill="#7a6a52" />
        <Fig x={635} y={560} h={190} kind="monk" c="#14100c" pose="up" f={f} rim="#ffe0a0" />
        <g transform="translate(635,368)" stroke="#2a1d14" strokeWidth={3.4}><line x1={0} y1={0} x2={0} y2={-34} /><line x1={-12} y1={-22} x2={12} y2={-22} /></g></g></L>
    <L k={0.6}><Rays ox={820} oy={170} n={8} spread={[90, 150]} len={900} col="#fff0b8" op={0.3} /><Dust n={60} seed={9} col="#fff0c0" op={0.5} /></L>
    <Tint col="#4a3320" op={0.1} blend="multiply" />
  </>;
};

const ChildrenListen: React.FC = () => {
  const {f} = useShot();
  const id = useUid();
  return <>
    <L k={0.3}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#17120f" /><Arches y={640} n={8} col="#3f362c" dark="#17120d" w={200} h={470} x0={-100} /></L>
    <L k={0.5}><defs><VG id={id} stops={[[0, '#fff2c8', 0.85], [1, '#f0c070', 0]]} /></defs>
      {[260, 640, 1020].map((x, i) => <path key={i} d={`M${x - 40},60L${x + 40},60L${x + 230},720L${x - 330 + 120},720Z`} fill={`url(#${id})`} opacity={0.35 + 0.1 * Math.sin(f / 30 + i)} />)}</L>
    <L k={1}><Ground y={610} top="#2a211a" bot="#0e0a08" />
      <Crowd n={30} seed={6} x0={80} x1={1180} yA={600} yB={690} hA={110} hB={190} mixes={[{kind: 'child', item: 'none', w: 5, pose: 'sit'}, {kind: 'child', item: 'none', w: 2, pose: 'stand'}]} col="#241a12" far="#4c4030" amt={0.2} walk={false} dir={1} rim="#ffe7ae" /></L>
    <L k={0.6}><Rays ox={640} oy={40} n={10} spread={[60, 120]} len={1100} col="#ffeab0" op={0.28} /><Dust n={120} seed={9} col="#fff3c8" op={0.85} r={2.6} vy={-0.08} /></L>
    <L k={1.6}><Ground y={706} top="#070504" bot="#050302" /></L>
    <Tint col="#40301a" op={0.12} blend="multiply" />
  </>;
};

// ---------------- SECTION 3: FRANCE 79-118 ----------------
const StephenShepherd: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#79a3ad" mid="#d9d2a6" bot="#efe2b0" hy={470} sun={{x: 1000, y: 200, r: 400, k: 'gg', o: 0.8}} clouds="#f4ead0" cop={0.3} /><Birds n={5} y={120} seed={8} col="#4a4034" /></L>
    <L k={0.3}><Ridge y={400} amp={44} seed={61} top="#90ad88" bot="#7e9a6a" /></L>
    <L k={0.5}><Ridge y={450} amp={50} seed={62} top="#6f9158" bot="#4f7440" /><Oaks y={470} n={4} h={110} col="#3d5a2e" hi="#6b8a4a" seed={3} x0={100} x1={1100} /></L>
    <L k={0.85}><Ground y={520} top="#5f8040" bot="#31502a" strokeCols={['#7aa050', '#3f6030', '#8cb060']} seed={5} />
      {[[300, 600], [420, 630], [520, 590], [640, 650], [740, 610], [860, 640], [980, 600], [180, 640]].map(([x, y], i) => <Sheep key={i} x={x} y={y} s={0.9 + (y - 580) / 160} f={f} ph={i * 1.7} dir={i % 3 ? 1 : -1} />)}
      <Fig x={1090} y={590} h={150} kind="child" c="#241810" pose="stand" item="staff" ph={f / 50} rim="#ffe0a0" f={f} /></L>
    <L k={0.5}><Rays ox={1000} oy={200} n={8} spread={[110, 190]} len={1200} col="#fff0b8" op={0.22} /><Dust n={50} seed={2} /></L>
    <L k={1.8}><Blades y={716} n={120} h={80} col="#22351a" seed={11} /></L>
  </>;
};

const StephenVision: React.FC = () => {
  const {f, t} = useShot();
  const glow = 0.8 + 0.2 * Math.sin(f / 10);
  return <>
    <L k={0.1}><Sky top="#1d3038" mid="#4a6a66" bot="#c9b97a" hy={500} sun={{x: 640, y: 150, r: 560, k: 'gg', o: 1}} clouds="#90b0a8" cop={0.2} /></L>
    <L k={0.3}><Ridge y={500} amp={40} seed={71} top="#35503a" bot="#1f3224" /></L>
    <L k={0.5}><Rays ox={640} oy={130} n={16} spread={[40, 140]} len={1400} col="#fff2c0" op={0.5} seed={7} w={0.06} /></L>
    <L k={0.7}>
      {/* luminous figure */}
      <g transform={`translate(640,${260 + Math.sin(f / 30) * 6})`}>
        <Glow x={0} y={0} r={240 * glow} k="gg" o={0.9} />
        <path d="M0,-90Q-30,-60 -34,-10L-70,70L-20,40L0,100L20,40L70,70L34,-10Q30,-60 0,-90Z" fill="#fffbe6" opacity={0.92} />
        <circle cx={0} cy={-108} r={20} fill="#fffdf0" /><circle cx={0} cy={-108} r={42} fill="none" stroke="#fff4c0" strokeWidth={3} opacity={0.8} />
        <path d="M-34,-10Q-120,-40 -190,-20Q-120,10 -40,20Z" fill="#fff6d0" opacity={0.7} /><path d="M34,-10Q120,-40 190,-20Q120,10 40,20Z" fill="#fff6d0" opacity={0.7} />
      </g>
      {/* descending letter */}
      <g transform={`translate(${640 + Math.sin(f / 25) * 12},${300 + t * 120}) rotate(${Math.sin(f / 20) * 8})`}>
        <Glow x={0} y={0} r={90} k="gg" o={0.95} /><rect x={-22} y={-14} width={44} height={28} fill="#f4e6c0" stroke="#b9873a" strokeWidth={1.4} /><path d="M-22,-14L0,4L22,-14" fill="none" stroke="#b9873a" strokeWidth={1.4} /><circle cx={0} cy={4} r={5} fill={C.crimson} />
      </g></L>
    <L k={1}><Ground y={600} top="#1d2c1c" bot="#0a120a" />
      <Fig x={420} y={650} h={190} kind="child" c="#0e0b08" pose="up" f={f} rim="#fff0b8" item="none" />
      <Sheep x={300} y={660} s={1.2} f={f} col="#a9a38e" /><Sheep x={800} y={670} s={1.3} f={f} ph={2} col="#a9a38e" dir={-1} /></L>
    <L k={0.5}><Dust n={110} seed={4} col="#fff6cf" op={0.9} r={2.8} vy={-0.2} /></L>
    <L k={0.4} fixed><Tint col="#ffefb8" op={0.1 + 0.06 * Math.sin(f / 12)} blend="screen" /></L>
  </>;
};

const MapSpread: React.FC = () => {
  const {f, t} = useShot();
  const [vx, vy] = P(1.07, 47.8);
  const R = React.useMemo(() => { const r = (a: number) => { const x = Math.sin(a * 12.9898) * 43758.5453; return x - Math.floor(x); }; return Array.from({length: 46}, (_, i) => { const ang = r(i) * 6.28, d = 20 + r(i + 90) * 330; return {x: vx + Math.cos(ang) * d * 1.1, y: vy + Math.sin(ang) * d * 0.7, d}; }); }, [vx, vy]);
  return <>
    <L k={1}><EuropeMap />
      {[0, 1, 2, 3].map((k) => { const u = ((t * 3 + k * 0.25) % 1); return <circle key={k} cx={vx} cy={vy} r={u * 420} fill="none" stroke="#ffd27a" strokeWidth={4 - u * 3} opacity={(1 - u) * 0.8 * clamp(t * 6)} />; })}
      {R.map((p, i) => { const on = clamp((t * 420 - p.d) / 40); return <g key={i}>{on > 0 && <line x1={vx} y1={vy} x2={p.x} y2={p.y} stroke="#ffd27a" strokeWidth={1.2} opacity={0.25 * on} />}<CityDot p={[p.x, p.y]} on={on} r={4} /></g>; })}
      <CityDot p={[vx, vy]} r={8} kind="church" col={C.crimson} />
    </L>
    <L k={0.1} fixed><MapBorder /></L>
    <L k={0.1}><Dust n={30} seed={4} col="#fff0c0" op={0.35} /></L>
  </>;
};

const ChildrenMarch: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#7b9ca4" mid="#d8cfa4" bot="#ecdfb0" hy={470} sun={{x: 260, y: 220, r: 380, k: 'gg', o: 0.8}} clouds="#f2e8c8" cop={0.3} /></L>
    <L k={0.3}><Ridge y={410} amp={40} seed={81} top="#93aa88" bot="#7f9a6a" /></L>
    <L k={0.5}><Ridge y={450} amp={44} seed={82} top="#6a8c56" bot="#4a6e3c" /><Houses y={480} n={4} x0={900} x1={1400} s={0.7} wall="#b0a07a" roof="#7a4a38" seed={3} haze="#d9d0a8" hz={0.3} /></L>
    <L k={0.9}><Ground y={520} top="#5e7e3e" bot="#2f4a28" strokeCols={['#7aa050', '#3f6030']} seed={3} />
      <path d="M-100,640Q400,570 800,600T1500,570" stroke="#a89468" strokeWidth={70} fill="none" opacity={0.75} />
      <Crowd n={90} seed={13} x0={-700} x1={900} yA={560} yB={680} hA={74} hB={170} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 3}, {kind: 'child', item: 'banner', w: 2}, {kind: 'child', w: 2}]} col="#181009" far="#566044" amt={0.35} vx={0.2} rim="#ffe7a8" bc="#8a3a33" /></L>
    <L k={0.5}><Rays ox={260} oy={220} n={9} spread={[20, 100]} len={1200} col="#fff0b8" op={0.22} /><Dust n={50} seed={6} /></L>
    <L k={1.8}><Blades y={718} n={110} h={80} col="#16240e" seed={19} /></L>
  </>;
};

const CourtThrone: React.FC = () => {
  const {f} = useShot();
  const id = useUid();
  return <>
    <L k={0.2}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1b1612" /><Arches y={560} n={7} col="#4a3f32" dark="#1a1410" w={210} h={430} x0={-90} glowCol="#f2cf80" />
      {[170, 640, 1100].map((x, i) => <g key={i}><rect x={x - 30} y={170} width={60} height={230} fill={i === 1 ? C.crimson2 : '#2f4a52'} opacity={0.8} /><path d={`M${x - 30},400L${x},430L${x + 30},400Z`} fill={i === 1 ? C.crimson2 : '#2f4a52'} opacity={0.8} /></g>)}</L>
    <L k={0.6}><defs><VG id={id} stops={[[0, '#ffefc0', 0.7], [1, '#f0c070', 0]]} /></defs>
      {[300, 980].map((x, i) => <path key={i} d={`M${x - 30},50L${x + 30},50L${x + 200},700L${x - 160},700Z`} fill={`url(#${id})`} opacity={0.3} />)}</L>
    <L k={0.9}><rect x={-300} y={560} width={W + 600} height={400} fill="#2a1f18" /><path d="M420,560L860,560L920,640L360,640Z" fill="#3a2a20" /><path d="M360,640L920,640L920,664L360,664Z" fill="#241a14" />
      <Throne x={640} y={560} s={1.2} col={C.crimson2} empty={false} />
      <King x={640} y={560} s={1.5} f={f} />
      {[[200, 0], [290, 1], [380, 0], [900, 1], [990, 0], [1080, 1]].map(([x, k], i) => <Fig key={i} x={x} y={630 + (i % 2) * 14} h={190} kind="noble" c={['#2a1c18', '#1f2628'][k]} pose="stand" item={i % 3 === 0 ? 'staff' : 'none'} rim="#f0c27a" ph={f / 70 + i} f={f} />)}
      <Crowd n={12} seed={5} x0={500} x1={780} yA={668} yB={700} hA={110} hB={130} mixes={[{kind: 'child', item: 'staff', w: 3}, {kind: 'child', item: 'banner', w: 1}]} col="#120c08" pose="bow" walk={false} rim="#ffe7a8" /></L>
    <L k={0.5}><Rays ox={400} oy={30} n={7} spread={[60, 110]} len={900} col="#ffe7a8" op={0.2} /><Dust n={70} seed={6} col="#ffe9b8" op={0.6} /></L>
    <L k={1.5}><rect x={-300} y={706} width={W + 600} height={200} fill="#060403" /></L>
    <Tint col="#4a2c1a" op={0.1} blend="multiply" />
  </>;
};

const KingDismiss: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.2}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1a1411" /><Arches y={620} n={5} col="#52463a" dark="#1a1410" w={280} h={520} x0={-150} glowCol="#e9c479" /></L>
    <L k={0.9}><rect x={-300} y={600} width={W + 600} height={400} fill="#2a1f18" />
      <Throne x={760} y={610} s={1.9} col={C.crimson2} empty={false} />
      <King x={760} y={612} s={2.5} f={f} wave={1} />
      <Fig x={420} y={640} h={300} kind="noble" c="#1f2628" pose="stand" item="staff" rim="#f0c27a" f={f} ph={f / 90} /></L>
    <L k={0.6}><Rays ox={200} oy={20} n={6} spread={[60, 100]} len={1000} col="#ffe7a8" op={0.2} /><Dust n={70} seed={8} col="#ffe9b8" op={0.55} /></L>
    <L k={1.8}><Fig x={80} y={780} h={420} kind="child" c="#07050a" pose="bow" item="staff" f={f} /><rect x={-300} y={720} width={W + 600} height={200} fill="#050302" /></L>
    <Tint col="#4a2c1a" op={0.12} blend="multiply" />
  </>;
};

const Dispersing: React.FC = () => {
  const {f, t} = useShot();
  return <>
    <L k={0.1}><Sky top="#58646c" mid="#8e968f" bot="#b9b49a" hy={470} sun={{x: 640, y: 260, r: 380, k: 'gc', o: 0.5}} clouds="#a2a8a2" cop={0.3} /></L>
    <L k={0.3}><Ridge y={420} amp={40} seed={91} top="#6e7c70" bot="#5c6a5a" /></L>
    <L k={0.5}><Ridge y={455} amp={44} seed={92} top="#566a4c" bot="#3d5236" /></L>
    <L k={0.9}><Ground y={520} top="#4d5f3a" bot="#26361f" strokeCols={['#5f704a', '#34452a']} seed={3} />
      <path d="M1400,610Q900,560 500,600T-200,570" stroke="#8c8460" strokeWidth={64} fill="none" opacity={0.7} />
      <Crowd n={70} seed={17} x0={900} x1={2200} yA={560} yB={680} hA={74} hB={170} mixes={[{kind: 'child', item: 'staff', w: 4, pose: 'slump'}, {kind: 'child', item: 'banner', w: 2, pose: 'slump'}, {kind: 'child', w: 2, pose: 'slump'}]} col="#16110b" far="#4c5440" amt={0.4} vx={-0.22} dir={-1} rim="#cfd5c0" bc="#6a3430" /></L>
    <L k={0.5}><Mist y={500} h={110} col="#cfd2c4" op={0.35} seed={5} /><Dust n={30} seed={6} col="#e8e8d8" op={0.35} /></L>
    <L k={1.8}><Blades y={718} n={110} h={80} col="#10170c" seed={22} /></L>
    <Tint col="#2a3238" op={0.18} blend="multiply" />
  </>;
};

export const SHOTS_A: ShotDef[] = [
  {a: 0, b: 6, cam: {dx: 110, s0: 1.03, s1: 1.12}, C: CampDusk},
  {a: 6, b: 12, cam: {dx: -90, s0: 1.06, s1: 1.1}, C: KnightsWeary},
  {a: 12, b: 18, cam: {dx: 60, dy: -40, s0: 1.02, s1: 1.18, oy: 600}, C: FallenBanners},
  {a: 18, b: 25, cam: {dx: -130, s0: 1.04, s1: 1.1}, C: DawnVillageChildren},
  {a: 25, b: 31, cam: {dx: 100, dy: 30, s0: 1.02, s1: 1.14, oy: 600}, C: ChildrenDawnHill},
  {a: 31, b: 37, cam: {dx: 20, dy: -30, s0: 1.0, s1: 1.14}, C: VisionSea},
  {a: 37, b: 44, cam: {dx: -160, s0: 1.35, s1: 1.2, ox: 400, oy: 300}, C: MapEurope},
  {a: 44, b: 50, cam: {dx: 130, s0: 1.03, s1: 1.1}, C: FieldsCathedral},
  {a: 50, b: 57, cam: {dy: 70, dx: 40, s0: 1.08, s1: 1.04, oy: 500}, C: JerusalemFar},
  {a: 57, b: 63, cam: {dx: -170, s0: 1.45, s1: 1.2, ox: 800, oy: 460}, C: MapBlocked},
  {a: 63, b: 71, cam: {dx: 0, dy: -20, s0: 1.02, s1: 1.2, ox: 640, oy: 520}, C: PreacherSquare},
  {a: 71, b: 79, cam: {dx: 80, s0: 1.02, s1: 1.14, oy: 600}, C: ChildrenListen},
  {a: 79, b: 86, cam: {dx: -110, s0: 1.03, s1: 1.1}, C: StephenShepherd},
  {a: 86, b: 93, cam: {dx: 0, dy: 40, s0: 1.02, s1: 1.14, ox: 640, oy: 300}, C: StephenVision},
  {a: 93, b: 99, cam: {dx: 0, s0: 1.6, s1: 1.3, ox: 330, oy: 260}, C: MapSpread},
  {a: 99, b: 105, cam: {dx: -150, s0: 1.03, s1: 1.1}, C: ChildrenMarch},
  {a: 105, b: 110, cam: {dx: 0, s0: 1.02, s1: 1.14, oy: 500}, C: CourtThrone},
  {a: 110, b: 114, cam: {dx: -90, s0: 1.02, s1: 1.1}, C: KingDismiss},
  {a: 114, b: 118, cam: {dx: 90, s0: 1.03, s1: 1.08}, C: Dispersing},
];
