// Section 4: Germany - Nicholas / the Alps (118-179s)
import React from 'react';
import {Birds, C, Dust, Fog, Glow, Ground, H, L, Mist, Rays, RG, Sky, Snow, Strokes, Tint, VG, W, clamp, lerp, mix, rnd, useShot, useUid} from './core';
import {Banner, Crowd, Fig, Torch} from './figures';
import {Castle, Houses, Oaks, Peaks, Pines, Ridge, Ship, Sea, Surf, Cathedral} from './scenery';
import {Blades} from './extras';
import {CityDot, EuropeMap, MapBorder, P, Route, along, catmull, pt} from './map';
import {ShotDef} from './shotsA';

const Cliff: React.FC<{x: number; y: number; w: number; h: number; seed: number; col: string; hi: string; castle?: boolean; f: number; s?: number}> = ({x, y, w, h, seed, col, hi, castle, f, s = 0.5}) => {
  const R = rnd(seed);
  let d = `M${x - w},${y}`;
  const n = 7;
  for (let i = 0; i <= n; i++) d += `L${x - w * 0.7 + (w * 1.4 * i) / n},${y - h * (0.88 + R() * 0.12) * Math.pow(Math.sin(Math.PI * (0.1 + 0.8 * i / n)), 0.3)}`;
  d += `L${x + w},${y}Z`;
  return <g>
    <path d={d} fill={col} /><path d={d} fill="none" stroke={hi} strokeWidth={2} opacity={0.4} />
    <path d={`M${x - w * 0.2},${y}L${x - w * 0.1},${y - h * 0.9}L${x + w * 0.3},${y}Z`} fill="#000" opacity={0.16} />
    {castle && <Castle x={x} y={y - h * 0.95} s={s} col={mix(col, '#c8bfa4', 0.25)} roof="#5c3a34" f={f} />}
  </g>;
};

const Barge: React.FC<{x: number; y: number; s?: number; f: number; dir?: 1 | -1}> = ({x, y, s = 1, f, dir = 1}) => (
  <g transform={`translate(${x},${y + Math.sin(f / 25 + x) * 1.5}) scale(${dir * s},${s})`}>
    <path d="M-60,-6L60,-6L50,8L-50,8Z" fill="#3a2a1c" /><rect x={-20} y={-24} width={40} height={18} fill="#6a5238" /><path d="M-24,-24L0,-38L24,-24Z" fill="#7a4a38" />
    <line x1={36} y1={-6} x2={36} y2={-60} stroke="#2a1d14" strokeWidth={2} /><path d="M36,-58L36,-22L58,-24Z" fill="#e9dcb4" opacity={0.9} />
    <path d="M-62,12L62,12" stroke="#fff" strokeWidth={1.4} opacity={0.35} />
  </g>
);

const RhineMarch: React.FC = () => {
  const {f} = useShot();
  const id = useUid();
  return <>
    <L k={0.1}><Sky top="#8aa7b0" mid="#d9d3b4" bot="#e8dfbc" hy={400} sun={{x: 300, y: 230, r: 400, k: 'gg', o: 0.7}} clouds="#f1ead2" cop={0.3} /><Birds n={6} y={110} seed={5} col="#4a4034" /></L>
    <L k={0.3}><Ridge y={330} amp={34} seed={101} top="#8fa49a" bot="#a8b0a0" />
      <Cliff x={260} y={400} w={170} h={200} seed={4} col="#6f7d70" hi="#cfd4c0" castle f={f} s={0.5} /><Cliff x={900} y={400} w={200} h={230} seed={9} col="#6a786c" hi="#cfd4c0" castle f={f} s={0.55} /></L>
    <L k={0.55}><Ridge y={410} amp={22} seed={103} top="#5d7650" bot="#46603c" /><Pines y={420} n={30} h={60} col="#3a5236" seed={4} />
      <Houses y={430} n={3} x0={540} x1={760} s={0.55} wall="#b5a47e" roof="#7a4a38" seed={2} haze="#d8cfae" hz={0.3} /></L>
    <L k={0.75}><defs><VG id={id} stops={[[0, '#c6d2c8'], [0.4, '#7fa0a0'], [1, '#3d6a6e']]} /></defs>
      <rect x={-300} y={420} width={W + 600} height={170} fill={`url(#${id})`} />
      {Array.from({length: 30}, (_, i) => { const R = rnd(i + 3); const y = 430 + R() * 150; return <rect key={i} x={((R() * W * 1.3 + f * (0.3 + R())) % (W + 200)) - 100} y={y} width={30 + R() * 80} height={1.6} fill="#f0f4ee" opacity={0.25 + R() * 0.3} />; })}
      <Barge x={((f * 0.6) % 1500) - 100} y={500} s={0.9} f={f} /><Barge x={1100 - ((f * 0.4) % 1500)} y={470} s={0.6} f={f} dir={-1} /></L>
    <L k={1}><Ground y={590} top="#5b6e3c" bot="#2c3d20" strokeCols={['#6f8248', '#3b4c28']} seed={5} />
      <Crowd n={60} seed={23} x0={-800} x1={800} yA={605} yB={690} hA={86} hB={150} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 3}, {kind: 'child', item: 'banner', w: 2}]} col="#16100b" far="#4a5340" amt={0.3} vx={0.22} rim="#ffe7a8" bc="#8a3a33" />
      <Fig x={f * 0.2 + 80} y={650} h={170} kind="child" c="#0f0a07" item="cross" ph={f * 0.2} rim="#ffe7a8" f={f} /></L>
    <L k={0.5}><Mist y={470} h={90} col="#e6e2cf" op={0.45} seed={4} /><Rays ox={300} oy={230} n={8} spread={[30, 110]} len={1200} col="#fff0b8" op={0.2} /><Dust n={40} seed={4} /></L>
    <L k={1.8}><Blades y={718} n={90} h={70} col="#16240e" seed={4} /></L>
  </>;
};

const MapRhine: React.FC = () => {
  const {t} = useShot();
  const route = catmull([pt('cologne'), pt('mainz'), pt('speyer'), pt('basel'), P(8.3, 46.9), pt('splugen'), pt('milan'), pt('genoa')], 14);
  const u = clamp(t * 1.15);
  const m = along(route, u);
  return <>
    <L k={1}><EuropeMap tone={0.2} />
      <Route pts={route} u={u} col="#ffd27a" w={4} />
      {[pt('cologne'), pt('genoa')].map((p, i) => <CityDot key={i} p={p} kind="church" col={C.crimson} r={6} />)}</L>
    <L k={0.1} fixed><MapBorder /></L>
    <L k={0.1}><Dust n={30} seed={4} col="#fff0c0" op={0.35} /></L>
  </>;
};

const ForestMarch: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#6f8f86" mid="#c8cfa4" bot="#dfdcb0" hy={420} sun={{x: 900, y: 150, r: 380, k: 'gg', o: 0.7}} clouds="#e6e2c0" /></L>
    <L k={0.25}><Ridge y={380} amp={40} seed={111} top="#6f8a78" bot="#587560" /><Pines y={400} n={40} h={90} col="#3a5a46" seed={3} /></L>
    <L k={0.45}><Pines y={450} n={42} h={140} col="#2c4636" seed={8} /><Houses y={470} n={3} x0={300} x1={760} s={0.9} wall="#a89674" roof="#6f4234" seed={6} haze="#a8b098" hz={0.3} /></L>
    <L k={0.8}><Ground y={540} top="#455a30" bot="#1f2d18" strokeCols={['#587040', '#2e4020']} seed={9} />
      <path d="M-100,630Q300,590 700,620T1500,600" stroke="#8a7a56" strokeWidth={50} fill="none" opacity={0.6} />
      <Crowd n={60} seed={29} x0={-800} x1={700} yA={585} yB={680} hA={80} hB={150} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 2}, {kind: 'child', item: 'banner', w: 1}]} col="#120c08" far="#334430" amt={0.3} vx={0.2} rim="#ffe7a8" bc="#8a3a33" /></L>
    <L k={0.5}><Rays ox={900} oy={120} n={14} spread={[90, 150]} len={1000} col="#fff0b0" op={0.3} seed={4} w={0.04} /><Mist y={520} h={100} col="#cfd8c0" op={0.3} seed={2} /><Dust n={80} seed={7} col="#fff0b8" op={0.6} /></L>
    <L k={1.7}><Pines y={760} n={6} h={430} col="#0a120b" x0={-50} x1={W + 50} seed={5} /></L>
  </>;
};

const AlpsApproach: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#5d6a7a" mid="#aeb4b4" bot="#d4d0bc" hy={440} sun={{x: 640, y: 250, r: 340, k: 'gc', o: 0.5}} clouds="#c0c4c4" cop={0.35} /></L>
    <L k={0.2}><Peaks y={470} n={6} seed={3} hMin={260} hMax={420} lit="#8e9aa8" shade="#5b6676" /><Fog y={330} h={160} col="#c4c8c8" op={0.5} /></L>
    <L k={0.38}><Peaks y={500} n={7} seed={8} hMin={170} hMax={300} lit="#667488" shade="#434e60" wMin={160} wMax={260} /></L>
    <L k={0.6}><Ridge y={500} amp={30} seed={121} top="#3d5240" bot="#26382a" /><Pines y={520} n={44} h={90} col="#233828" seed={9} snowy /></L>
    <L k={0.9}><Ground y={575} top="#4a5a3e" bot="#202b1c" strokeCols={['#5d6e4a', '#32422a']} seed={3} />
      <path d="M-100,660Q300,620 640,640T1500,590" stroke="#7d7660" strokeWidth={40} fill="none" opacity={0.6} />
      <Crowd n={44} seed={31} x0={-600} x1={500} yA={610} yB={690} hA={70} hB={130} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 2}, {kind: 'child', item: 'banner', w: 1}]} col="#14100c" far="#3c4a40" amt={0.35} vx={0.16} rim="#dfe4ea" bc="#7a3a34" /></L>
    <L k={0.5}><Mist y={520} h={120} col="#d4d8d4" op={0.4} seed={5} /><Snow n={40} seed={2} wind={1.2} speed={1} op={0.6} /></L>
    <Tint col="#2a3848" op={0.14} blend="multiply" />
  </>;
};

const Storm: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#6d7782" mid="#9ea6ae" bot="#c4c8ca" hy={500} clouds="#b0b6bc" cop={0.35} /></L>
    <L k={0.25}><Peaks y={560} n={5} seed={14} hMin={300} hMax={460} lit="#8c98a6" shade="#4e5868" /><Fog y={260} h={300} col="#d2d6da" op={0.7} /></L>
    <L k={0.45}><Peaks y={640} n={5} seed={17} hMin={260} hMax={420} lit="#6d7a8c" shade="#3a4454" wMin={200} wMax={340} /><Fog y={380} h={240} col="#dde0e2" op={0.55} /></L>
    <L k={0.9}>
      <path d="M-200,700L-200,430L300,470L700,530L1100,600L1500,700Z" fill="#c9ced4" /><path d="M-200,700L-200,470L300,520L700,590L1100,650L1500,730Z" fill="#9aa4b0" />
      <path d="M-200,470Q300,430 700,500T1500,640" stroke="#eef0f2" strokeWidth={14} fill="none" opacity={0.8} />
      <Crowd n={26} seed={41} x0={-900} x1={500} yA={520} yB={610} hA={66} hB={100} mixes={[{kind: 'child', item: 'staff', w: 4, pose: 'slump'}, {kind: 'child', pose: 'slump', w: 2}]} col="#1d1a1c" far="#5d646c" amt={0.3} vx={0.07} rim="#e8eef4" />
    </L>
    <L k={1.3}><Snow n={260} seed={7} wind={9} speed={3.2} op={0.9} size={3.2} streak /></L>
    <L k={0.6}><Mist y={400} h={300} col="#e8eaec" op={0.35} seed={9} sp={1.6} /></L>
    <L k={1.9}><Snow n={30} seed={11} wind={12} speed={4} op={0.8} size={6} /></L>
    <Tint col="#2a3a4c" op={0.18} blend="multiply" />
  </>;
};

const TorchesNight: React.FC = () => {
  const {f} = useShot();
  const lit = [[300, 560, 110], [470, 590, 120], [640, 570, 100], [820, 600, 130], [980, 575, 105], [160, 610, 125]];
  return <>
    <L k={0.1}><Sky top="#0b1118" mid="#1b2733" bot="#324454" hy={520} clouds="#3e5062" cop={0.3} /></L>
    <L k={0.3}><Peaks y={540} n={6} seed={22} hMin={240} hMax={400} lit="#34465a" shade="#1a2432" snow="#8fa0b4" snowS="#5a6c82" /></L>
    <L k={0.8}><path d="M-200,720L-200,560L400,590L900,620L1500,660L1500,760Z" fill="#aeb9c6" /><path d="M-200,760L-200,600L400,630L900,670L1500,710Z" fill="#7d8a9c" />
      {lit.map(([x, y, h], i) => <g key={i}>
        <Glow x={x} y={y - h * 0.9} r={190} k="gw" o={0.5} />
        <Fig x={x} y={y} h={h} kind="child" c="#0c0a0b" item="torch" pose={i === 5 ? 'slump' : 'walk'} ph={f * 0.1 + i} rim="#ffcf8a" f={f} />
      </g>)}
      {/* those falling behind */}
      {[[-90, 640, 80], [-200, 650, 70]].map(([x, y, h], i) => <Fig key={i} x={x + 40} y={y} h={h} kind="child" c="#0c0a0b" pose="sit" rim="#ffcf8a" />)}
      <Glow x={-60} y={600} r={120} k="gw" o={0.25} /></L>
    <L k={1.2}><Snow n={200} seed={4} wind={5} speed={2.6} op={0.85} size={3} /></L>
    <L k={0.6}><Mist y={450} h={240} col="#9eacbc" op={0.25} seed={3} sp={1} /></L>
    <Tint col="#0e1824" op={0.18} blend="multiply" />
  </>;
};

const LossSnow: React.FC = () => {
  const {f, t} = useShot();
  return <>
    <L k={0.1}><Sky top="#7a8692" mid="#aab2ba" bot="#cdd1d4" hy={520} clouds="#bfc5ca" cop={0.3} /></L>
    <L k={0.3}><Peaks y={540} n={5} seed={33} hMin={200} hMax={340} lit="#a4aeba" shade="#7b8796" /><Fog y={300} h={260} col="#e2e5e7" op={0.7} /></L>
    <L k={0.7}><path d="M-200,720L-200,560Q300,540 700,590T1500,620L1500,760Z" fill="#dde1e4" /><path d="M-200,730L-200,610Q300,590 700,640T1500,670L1500,760Z" fill="#b6bfc9" />
      <Crowd n={14} seed={43} x0={800} x1={1500} yA={540} yB={590} hA={44} hB={60} mixes={[{kind: 'child', item: 'staff', w: 3, pose: 'slump'}]} col="#3a3c40" far="#9aa2ac" amt={0.7} vx={0.04} rim="#e8eef4" /></L>
    <L k={1.1}><Fig x={420} y={640} h={190} kind="child" c="#17141a" pose="sit" rim="#dfe6ee" />
      <g><line x1={500} y1={656} x2={494} y2={500} stroke="#2e2218" strokeWidth={4} /><g stroke="#2e2218" strokeWidth={4}><line x1={482} y1={522} x2={510} y2={522} /></g></g>
      <ellipse cx={500} cy={660} rx={36} ry={7} fill="#eef1f4" opacity={0.8} /><ellipse cx={420} cy={652} rx={70} ry={10} fill="#eef1f4" opacity={0.5 + t * 0.3} /></L>
    <L k={1.3}><Snow n={120} seed={5} wind={1.5} speed={1.5} op={0.8} size={3} /></L>
    <L k={0.6}><Mist y={480} h={200} col="#e6e8ea" op={0.4} seed={2} sp={0.5} /></L>
    <Tint col="#303c4a" op={0.2} blend="multiply" />
  </>;
};

const Cypress: React.FC<{x: number; y: number; h: number; col: string}> = ({x, y, h, col}) => <g><path d={`M${x},${y - h}Q${x + h * 0.14},${y - h * 0.5} ${x + 3},${y}L${x - 3},${y}Q${x - h * 0.14},${y - h * 0.5} ${x},${y - h}Z`} fill={col} /></g>;

const DescentItaly: React.FC = () => {
  const {f} = useShot();
  return <>
    <L k={0.1}><Sky top="#79a8b8" mid="#f0d9a2" bot="#f8e6b4" hy={440} sun={{x: 1000, y: 330, r: 440, k: 'gg'}} clouds="#f8ecc8" cop={0.3} /><Birds n={5} y={110} seed={8} col="#4a4034" /></L>
    <L k={0.2}><path d={`M-100,400L1400,400L1400,470L-100,470Z`} fill="#6f9aa8" opacity={0.8} /><Ridge y={410} amp={40} seed={141} top="#8aa498" bot="#a0b098" /></L>
    <L k={0.4}><Ridge y={470} amp={50} seed={142} top="#7e9a5a" bot="#5c7842" />
      <Houses y={480} n={5} x0={600} x1={1300} s={0.7} wall="#d2b78a" roof="#b0623e" seed={7} haze="#efe0b0" hz={0.25} />
      {Array.from({length: 12}, (_, i) => <Cypress key={i} x={100 + i * 95 + (i % 3) * 14} y={486} h={70 + (i % 4) * 14} col="#2f4a2e" />)}</L>
    <L k={0.7}><Ridge y={540} amp={36} seed={143} top="#7a9450" bot="#4f6a38" />
      {Array.from({length: 22}, (_, i) => <path key={i} d={`M${-100 + i * 70},${546 + (i % 3) * 8}Q${-70 + i * 70},${540} ${-40 + i * 70},${548}`} stroke="#5a7a3c" strokeWidth={5} opacity={0.7} fill="none" />)}</L>
    <L k={1}><Ground y={600} top="#7d8c4a" bot="#35462a" strokeCols={['#93a05a', '#4a5e32']} seed={6} />
      <path d="M1400,610Q900,630 500,660T-200,720" stroke="#c0aa7c" strokeWidth={60} fill="none" opacity={0.75} />
      <Crowd n={46} seed={51} x0={900} x1={1900} yA={620} yB={700} hA={64} hB={120} mixes={[{kind: 'child', item: 'staff', w: 4}, {kind: 'child', item: 'cross', w: 2}, {kind: 'child', item: 'banner', w: 1}]} col="#1a120c" far="#5a5a3c" amt={0.3} vx={-0.16} dir={-1} rim="#ffe7a8" bc="#8a3a33" /></L>
    <L k={0.5}><Rays ox={1000} oy={330} n={9} spread={[120, 210]} len={1200} col="#fff0b0" op={0.28} /><Dust n={50} seed={6} /></L>
    <L k={1.8}><Cypress x={80} y={760} h={560} col="#0f1a0e" /><Cypress x={1210} y={760} h={480} col="#0f1a0e" /></L>
  </>;
};

const GenoaCrowd: React.FC<{grey?: number; sit?: boolean}> = ({grey = 0, sit}) => {
  const {f, t} = useShot();
  const g = sit ? 1 : grey;
  const topS = mix('#e8c88a', '#8a9094', g), midS = mix('#f2dca0', '#a9aeb0', g), seaA = mix('#3f7f86', '#4a5a62', g), seaB = mix('#1e4a58', '#2a3840', g);
  const idx = useUid();
  const arms = (i: number) => (sit ? 'slump' : 'up');
  return <>
    <L k={0.1}><Sky top={mix('#6a9cb0', '#6c767c', g)} mid={topS} bot={midS} hy={400} sun={{x: 760, y: 350, r: 420 * (1 - g * 0.6), k: 'gg', o: 1 - g * 0.9}} clouds={mix('#f8ecc8', '#a7adb0', g)} cop={0.3} />
      {g > 0.3 && <Birds n={4} y={140} seed={3} col="#2e2e2e" />}</L>
    <L k={0.25}><Ridge y={398} amp={20} seed={151} top={mix('#8aa498', '#74807e', g)} bot={mix('#a0b098', '#8a9490', g)} />
      <Houses y={420} n={9} x0={-100} x1={620} s={0.55} wall={mix('#d2b78a', '#9a9a90', g)} roof={mix('#b0623e', '#6a6a66', g)} lit={false} seed={11} smoke={false} />
      <Cathedral x={330} y={420} s={0.2} col={mix('#d0bd98', '#9a9a92', g)} glow={false} /></L>
    <L k={0.5}><Sea y0={400} y1={600} top={seaB} bot={seaA} K={11} amp={5} sp={1 + g * 0.8} calm={1 + g * 0.5} />
      {[[780, 410], [1010, 425]].map(([x, y], i) => <Ship key={i} x={x} y={y} s={0.34} f={f} ph={i} hull="#2a1d14" sail={mix('#e9dcb4', '#a8a8a0', g)} />)}</L>
    <L k={0.8}><Surf y={600} n={5} sp={1 + g} op={0.75} /><path d={`M-200,610Q300,596 700,612T1500,600L1500,780L-200,780Z`} fill={mix('#d6bf8a', '#8c8a7c', g)} />
      <path d={`M-200,640Q300,620 700,640T1500,630L1500,780L-200,780Z`} fill={mix('#b89e68', '#6e6c60', g)} opacity={0.8} /></L>
    <L k={1.2}>
      <Crowd n={sit ? 34 : 40} seed={61} x0={60} x1={1220} yA={640} yB={720} hA={96} hB={190} mixes={sit ? [{kind: 'child', item: 'staff', w: 3, pose: 'sit'}, {kind: 'child', pose: 'sit', w: 3}, {kind: 'child', item: 'banner', w: 1, pose: 'slump'}, {kind: 'child', pose: 'slump', w: 2}] : [{kind: 'child', pose: 'up', w: 5}, {kind: 'child', item: 'staff', w: 2, pose: 'stand'}, {kind: 'child', item: 'banner', w: 2, pose: 'stand'}]} col={mix('#140e0a', '#1c1c1e', g)} far="#5a5a48" amt={0.15} walk={false} rim={mix('#ffe7a8', '#c9cfd0', g)} bc={mix('#8a3a33', '#5a4846', g)} jitter={sit ? 0 : 1.5} /></L>
    <L k={0.5}>{g < 0.7 && <Rays ox={760} oy={350} n={9} spread={[90, 200]} len={1100} col="#fff0b0" op={0.25 * (1 - g)} />}<Dust n={40} seed={3} col="#fff0c8" op={0.5 * (1 - g * 0.8)} />{g > 0.3 && <Mist y={420} h={160} col="#c8ccce" op={0.4 * g} seed={5} sp={0.4} />}</L>
    {g > 0 && <Tint col="#40484e" op={0.25 * g} blend="multiply" />}
  </>;
};
const GenoaWait: React.FC = () => <GenoaCrowd grey={0} />;
const GenoaGrey: React.FC = () => {
  const {t} = useShot();
  // golden hope fading into grey over the shot
  return <GenoaCrowd grey={clamp(0.1 + t * 1.1)} sit={t > 0.28} />;
};

export const SHOTS_B: ShotDef[] = [
  {a: 118, b: 125, cam: {dx: -150, s0: 1.03, s1: 1.1}, C: RhineMarch},
  {a: 125, b: 131, cam: {dx: -60, s0: 1.4, s1: 1.25, ox: 400, oy: 340}, C: MapRhine},
  {a: 131, b: 138, cam: {dx: -120, s0: 1.03, s1: 1.1}, C: ForestMarch},
  {a: 138, b: 144, cam: {dx: 0, dy: 30, s0: 1.02, s1: 1.16, ox: 640, oy: 360}, C: AlpsApproach},
  {a: 144, b: 151, cam: {dx: 70, dy: -20, s0: 1.04, s1: 1.16}, C: Storm},
  {a: 151, b: 158, cam: {dx: 80, s0: 1.03, s1: 1.12}, C: TorchesNight},
  {a: 158, b: 164, cam: {dx: -40, dy: 30, s0: 1.14, s1: 1.02, oy: 600}, C: LossSnow},
  {a: 164, b: 169, cam: {dx: 130, s0: 1.03, s1: 1.1}, C: DescentItaly},
  {a: 169, b: 174, cam: {dx: 0, dy: 20, s0: 1.02, s1: 1.14, ox: 760, oy: 400}, C: GenoaWait},
  {a: 174, b: 179, cam: {dx: 0, dy: 0, s0: 1.08, s1: 1.1, ox: 700, oy: 420}, C: GenoaGrey},
];
