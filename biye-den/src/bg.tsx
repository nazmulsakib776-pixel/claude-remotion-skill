import React from 'react';
import {FONT} from './fonts';
import {rnd, Steam} from './fx';
import {Person} from './Person';

const OL = '#222';

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#081633" />
      <stop offset="0.55" stopColor="#13456a" />
      <stop offset="1" stopColor="#2a7a86" />
    </linearGradient>
    <linearGradient id="daySky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4cb6f0" />
      <stop offset="1" stopColor="#c8ecff" />
    </linearGradient>
    <linearGradient id="greenWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#14735a" />
      <stop offset="1" stopColor="#0a3f35" />
    </linearGradient>
    <linearGradient id="maroon" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8e1b3a" />
      <stop offset="1" stopColor="#4a0d22" />
    </linearGradient>
    <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbeccb" />
      <stop offset="1" stopColor="#f0d6a2" />
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b07a45" />
      <stop offset="1" stopColor="#7d4f27" />
    </linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stopColor="rgba(0,0,0,0)" />
      <stop offset="1" stopColor="rgba(0,0,0,.45)" />
    </radialGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="rgba(255,236,150,.9)" />
      <stop offset="1" stopColor="rgba(255,236,150,0)" />
    </radialGradient>
  </defs>
);

export const Vignette: React.FC = () => <rect width={1080} height={1920} fill="url(#vig)" />;

const Bulbs: React.FC<{t: number; path: string; n: number; seed?: number; r?: number; colors?: string[]}> = ({t, path, n, seed = 0, r = 9, colors = ['#ffd166', '#ff8fab', '#7be0ff', '#b9f27c']}) => {
  // sample points along a quadratic/cubic path through an off-screen svg path element is not possible in SSR -> caller passes pts instead
  return null;
};

const Garland: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; sag: number; n: number; seed?: number; colors?: string[]}> = ({t, x0, y0, x1, y1, sag, n, seed = 0, colors = ['#ffd166', '#ff8fab', '#7be0ff', '#b9f27c']}) => {
  const pts = Array.from({length: n + 1}).map((_, i) => {
    const k = i / n;
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag] as const;
  });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]},${p[1]}`).join(' ');
  return (
    <g>
      <path d={d} stroke="#222" strokeWidth={4} fill="none" />
      {pts.map((p, i) => {
        const tw = 0.55 + 0.45 * Math.sin(t * 4 + i * 1.7 + seed);
        const c = colors[i % colors.length];
        return (
          <g key={i}>
            <circle cx={p[0]} cy={p[1] + 14} r={r(tw)} fill={c} opacity={0.28} />
            <circle cx={p[0]} cy={p[1] + 14} r={9} fill={c} stroke="#222" strokeWidth={2.4} opacity={0.6 + tw * 0.4} />
          </g>
        );
      })}
    </g>
  );
};
function r(tw: number) {
  return 16 + tw * 14;
}

const Bunting: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; sag: number; n: number; colors?: string[]}> = ({t, x0, y0, x1, y1, sag, n, colors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93']}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (i + 0.5) / n;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag;
      const sw = Math.sin(t * 3 + i) * 5;
      return <path key={i} d={`M ${x - 24},${y} L ${x + 24},${y} L ${x + sw},${y + 56} Z`} fill={colors[i % colors.length]} stroke="#222" strokeWidth={3} strokeLinejoin="round" />;
    })}
    <path d={`M ${x0},${y0} Q ${(x0 + x1) / 2},${(y0 + y1) / 2 + sag * 2} ${x1},${y1}`} stroke="#222" strokeWidth={4} fill="none" />
  </g>
);

/* ===================== WAZ STAGE ===================== */
export const StageBack: React.FC<{t: number}> = ({t}) => (
  <g>
    <Defs />
    <rect width={1080} height={1920} fill="url(#nightSky)" />
    {Array.from({length: 40}).map((_, i) => (
      <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 50) * 620} r={1.6 + rnd(i + 9) * 2.2} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />
    ))}
    {/* moon */}
    <g transform="translate(900,170)">
      <circle r={58} fill="#fff3b0" />
      <circle cx={26} cy={-10} r={52} fill="#10305a" />
      <circle r={90} fill="url(#glow)" opacity={0.35} />
    </g>
    {/* tree silhouettes */}
    <g fill="#0b2a2e">
      <path d="M -40,1000 C 0,760 90,700 140,820 C 190,700 270,760 300,1000 Z" />
      <path d="M 760,1000 C 800,780 900,720 960,840 C 1010,720 1100,780 1140,1000 Z" />
    </g>
    {/* backdrop panel */}
    <rect x={50} y={360} width={980} height={940} rx={26} fill="url(#greenWall)" stroke="#e7b94a" strokeWidth={8} />
    <rect x={74} y={384} width={932} height={892} rx={18} fill="none" stroke="#e7b94a" strokeWidth={3} strokeDasharray="4 10" />
    {/* mihrab arch */}
    <path d="M 220,1300 L 220,740 C 220,520 540,430 540,430 C 540,430 860,520 860,740 L 860,1300 Z" fill="#1c9475" stroke="#f1c75b" strokeWidth={8} />
    <path d="M 270,1300 L 270,750 C 270,570 540,490 540,490 C 540,490 810,570 810,750 L 810,1300 Z" fill="#0f6d57" stroke="#f1c75b" strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2 + t * 0.2;
      return <path key={i} d={`M ${540 + Math.cos(a) * 110},${700 + Math.sin(a) * 110} L ${540 + Math.cos(a + 0.4) * 60},${700 + Math.sin(a + 0.4) * 60}`} stroke="#f1c75b" strokeWidth={3} />;
    })}
    <circle cx={540} cy={700} r={120} fill="none" stroke="#f1c75b" strokeWidth={3} opacity={0.5} />
    {/* banner */}
    <g transform="translate(540,215)">
      <rect x={-440} y={-92} width={880} height={170} rx={34} fill="#0d4a3a" stroke="#f1c75b" strokeWidth={8} />
      <rect x={-424} y={-76} width={848} height={138} rx={24} fill="none" stroke="#f1c75b" strokeWidth={2.5} />
      <text textAnchor="middle" y={28} fontFamily={FONT} fontWeight={800} fontSize={104} fill="#ffe08a" stroke="#222" strokeWidth={9} paintOrder="stroke" style={{paintOrder: 'stroke'}}>ওয়াজ মাহফিল</text>
    </g>
    <Bunting t={t} x0={-20} y0={350} x1={1100} y1={350} sag={50} n={14} />
    <Garland t={t} x0={50} y0={1280} x1={50} y1={380} sag={0} n={9} />
    <Garland t={t} x0={1030} y0={1280} x1={1030} y1={380} sag={0} n={9} seed={2} />
    <Garland t={t} x0={90} y0={410} x1={990} y1={410} sag={44} n={18} seed={1} />
    {/* stage floor */}
    <rect x={0} y={1290} width={1080} height={70} fill="#c0392b" />
    <rect x={0} y={1290} width={1080} height={12} fill="#e86a5a" />
    <rect x={0} y={1360} width={1080} height={160} fill="url(#wood)" stroke="#222" strokeWidth={4} />
    <g stroke="#e7b94a" strokeWidth={4}>
      {Array.from({length: 22}).map((_, i) => (
        <path key={i} d={`M ${i * 52 + 10},1450 q 12,16 26,0`} fill="none" />
      ))}
    </g>
  </g>
);

export const Podium: React.FC<{t: number; x?: number}> = ({t, x = 540}) => (
  <g transform={`translate(${x - 540},0)`}>
    <path d="M 330,1100 L 750,1100 L 770,1340 L 310,1340 Z" fill="url(#wood)" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
    <rect x={314} y={1076} width={452} height={34} rx={8} fill="#8a5a30" stroke={OL} strokeWidth={5} />
    <g transform="translate(540,1220)">
      <circle r={52} fill="#14735a" stroke="#f1c75b" strokeWidth={6} />
      <circle cx={14} cy={-4} r={34} fill="none" stroke="#ffe08a" strokeWidth={9} />
      <circle cx={26} cy={-8} r={31} fill="#14735a" />
      <path d="M 30,-8 l 6,-16 l 6,16 l 16,2 l -12,10 l 4,16 l -14,-8 l -14,8 l 4,-16 l -12,-10 Z" fill="#ffe08a" transform="scale(.5) translate(30,0)" />
    </g>
    {/* water glass */}
    <g transform="translate(680,1062)">
      <path d="M 0,0 L 40,0 L 34,40 L 6,40 Z" fill="#bfe8ff" stroke={OL} strokeWidth={3} opacity={0.9} />
    </g>
  </g>
);

export const Mic: React.FC<{x?: number; y?: number}> = ({x = 540, y = 950}) => (
  <g>
    <path d={`M ${x - 4},1080 C ${x - 40},1030 ${x - 60},990 ${x - 40},${y + 20}`} stroke="#333" strokeWidth={9} fill="none" strokeLinecap="round" />
    <g transform={`translate(${x - 34},${y + 4}) rotate(-35)`}>
      <rect x={-18} y={-36} width={36} height={64} rx={18} fill="#444" stroke={OL} strokeWidth={4} />
      <path d="M -18,-18 L 18,-18 M -18,-4 L 18,-4 M -18,10 L 18,10" stroke="#999" strokeWidth={3} />
    </g>
  </g>
);

/* crowd seen from behind (stage POV) */
export const CrowdBack: React.FC<{t: number; laugh?: number; y0?: number}> = ({t, laugh = 0, y0 = 1470}) => {
  const rows = [
    {y: y0 + 10, s: 0.62, n: 9, dx: 128, off: 20},
    {y: y0 + 140, s: 0.82, n: 7, dx: 170, off: 70},
    {y: y0 + 310, s: 1.08, n: 5, dx: 250, off: 40},
  ];
  const shirt = ['#6aa9e0', '#f2f2f2', '#e8c15a', '#8bd3a8', '#d98fb0', '#b9a3e8', '#f08a3c'];
  return (
    <g>
      <rect x={0} y={y0 - 30} width={1080} height={600} fill="#0b2e31" />
      {rows.map((row, ri) => (
        <g key={ri}>
          {Array.from({length: row.n}).map((_, i) => {
            const sd = ri * 20 + i;
            const bounce = Math.abs(Math.sin(t * 11 + sd)) * -22 * laugh + Math.sin(t * 2 + sd) * 3;
            const sx = row.off + i * row.dx;
            return (
              <g key={i} transform={`translate(${sx},${row.y + bounce}) scale(${row.s})`}>
                <path d="M -100,200 C -100,60 -70,30 0,30 C 70,30 100,60 100,200 Z" fill={shirt[sd % shirt.length]} stroke={OL} strokeWidth={5} />
                <circle cx={0} cy={-30} r={66} fill="#d9a173" stroke={OL} strokeWidth={5} />
                <path d="M -64,-48 C -64,-118 64,-118 64,-48 C 40,-62 -40,-62 -64,-48 Z" fill={sd % 4 === 0 ? '#2b2420' : '#fbfaf4'} stroke={OL} strokeWidth={5} />
                <path d="M -66,-20 C -66,12 -40,30 0,30 C 40,30 66,12 66,-20" fill="none" stroke="rgba(0,0,0,.12)" strokeWidth={14} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

/* ===================== AUDIENCE FACING CAMERA (laughing) ===================== */
export const AudienceFacing: React.FC<{t: number}> = ({t}) => {
  const cols = ['#6aa9e0', '#f2f2f2', '#e8c15a', '#8bd3a8', '#d98fb0', '#b9a3e8', '#f08a3c', '#ffd2a8'];
  const rows = [
    {y: 760, s: 0.5, xs: [110, 270, 430, 590, 750, 910]},
    {y: 1010, s: 0.72, xs: [170, 400, 630, 880]},
    {y: 1360, s: 1.0, xs: [200, 540, 880]},
  ];
  return (
    <g>
      <Defs />
      <rect width={1080} height={1920} fill="url(#nightSky)" />
      <rect x={0} y={560} width={1080} height={1360} fill="#0d3b3e" />
      <Bunting t={t} x0={-20} y0={140} x1={1100} y1={170} sag={60} n={12} />
      <Garland t={t} x0={0} y0={330} x1={1080} y1={330} sag={50} n={16} seed={4} />
      {rows.map((row, ri) =>
        row.xs.map((x, i) => {
          const sd = ri * 7 + i * 3;
          const kinds = ['man', 'man', 'father', 'hujur'] as const;
          const kind = ri === 2 && i === 1 ? 'father' : 'man';
          void kinds;
          return (
            <Person
              key={`${ri}-${i}`}
              kind={kind as any}
              x={x}
              y={row.y}
              scale={row.s}
              t={t + sd * 0.13}
              seed={sd}
              shake={1}
              cloth={cols[sd % cols.length]}
              cap={sd % 5 === 0 ? '#2e7d5b' : sd % 4 === 0 ? 'none' : '#fbfaf4'}
              expr={{eyes: sd % 3 === 0 ? 'laugh' : 'happy', mouth: 'laugh', tears: sd % 2 === 0, blush: 0.4}}
              armL={sd % 2 ? [60 + Math.sin(t * 12 + sd) * 12, -30] : [10, -10]}
              armR={sd % 3 === 0 ? [35, -120 + Math.sin(t * 14) * 20] : [10, -10]}
              pointR={sd % 3 === 0}
              noLegs
            />
          );
        })
      )}
    </g>
  );
};

/* ===================== HOME ===================== */
export const Home: React.FC<{t: number; tone?: 'warm' | 'pink' | 'blue'}> = ({t, tone = 'warm'}) => {
  const wall = tone === 'pink' ? ['#ffd9e6', '#f6b9d0'] : tone === 'blue' ? ['#cfe6f7', '#a9cdea'] : ['#fbeccb', '#efd39c'];
  return (
    <g>
      <Defs />
      <defs>
        <linearGradient id={`wall-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wall[0]} />
          <stop offset="1" stopColor={wall[1]} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#wall-${tone})`} />
      {/* wainscot */}
      <rect x={0} y={1180} width={1080} height={16} fill="rgba(0,0,0,.12)" />
      {/* floor */}
      <rect x={0} y={1400} width={1080} height={520} fill="#a8683b" />
      <g stroke="rgba(0,0,0,.18)" strokeWidth={4}>
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M 0,${1400 + i * 80} L 1080,${1400 + i * 80}`} />
        ))}
        {Array.from({length: 10}).map((_, i) => (
          <path key={i} d={`M ${i * 140 + (i % 2) * 40},1400 L ${i * 150 - 90},1920`} />
        ))}
      </g>
      <rect x={0} y={1390} width={1080} height={16} fill="#6b3f1f" />
      {/* window */}
      <g transform="translate(120,300)">
        <rect width={360} height={470} rx={14} fill="url(#daySky)" stroke="#6b3f1f" strokeWidth={14} />
        <circle cx={250} cy={110} r={46} fill="#ffe066" stroke="#f59f00" strokeWidth={5} />
        <g fill="#fff" opacity={0.95}>
          <ellipse cx={90 + ((t * 6) % 120)} cy={180} rx={60} ry={24} />
          <ellipse cx={130 + ((t * 6) % 120)} cy={166} rx={40} ry={22} />
        </g>
        <path d="M 180,0 L 180,470 M 0,235 L 360,235" stroke="#6b3f1f" strokeWidth={10} />
        <path d="M -20,-10 C 30,120 20,300 -10,470 L 80,470 C 70,300 90,120 70,-10 Z" fill="#c0392b" stroke={OL} strokeWidth={4} />
        <path d="M 380,-10 C 330,120 340,300 370,470 L 280,470 C 290,300 270,120 290,-10 Z" fill="#c0392b" stroke={OL} strokeWidth={4} />
      </g>
      {/* clock */}
      <g transform="translate(780,330)">
        <circle r={86} fill="#fff" stroke="#6b3f1f" strokeWidth={12} />
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M 0,-70 L 0,-58`} stroke={OL} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
        <path d="M 0,0 L 0,-46" stroke={OL} strokeWidth={7} strokeLinecap="round" transform="rotate(100)" />
        <path d="M 0,0 L 0,-62" stroke={OL} strokeWidth={4} strokeLinecap="round" transform={`rotate(${t * 6 * 4})`} />
        <circle r={7} fill="#c0392b" />
      </g>
      {/* calendar */}
      <g transform="translate(840,520)">
        <rect width={150} height={170} rx={8} fill="#fff" stroke={OL} strokeWidth={4} />
        <rect width={150} height={44} rx={8} fill="#d62839" stroke={OL} strokeWidth={4} />
        <circle cx={104} cy={104} r={20} fill="none" stroke="#d62839" strokeWidth={5} />
        {Array.from({length: 12}).map((_, i) => <circle key={i} cx={24 + (i % 4) * 34} cy={84 + Math.floor(i / 4) * 30} r={5} fill="#999" />)}
      </g>
      {/* plant */}
      <g transform="translate(110,1290)">
        <path d="M -50,0 L 50,0 L 38,110 L -38,110 Z" fill="#c8693a" stroke={OL} strokeWidth={4} />
        {[-60, -30, 0, 30, 60].map((a, i) => (
          <path key={i} d={`M 0,0 C ${a * 1.4},-80 ${a * 2},-140 ${a * 2.4},-200`} stroke="#2a8a3e" strokeWidth={24} strokeLinecap="round" fill="none" transform={`rotate(${Math.sin(t * 1.5 + i) * 2})`} />
        ))}
      </g>
      {/* frame */}
      <g transform="translate(560,640)">
        <rect width={130} height={100} fill="#fff" stroke="#6b3f1f" strokeWidth={9} />
        <path d="M 12,86 L 40,50 L 62,72 L 84,40 L 118,86 Z" fill="#69b36b" />
        <circle cx={96} cy={28} r={11} fill="#ffd166" />
      </g>
    </g>
  );
};

/* ===================== BEDROOM (night) ===================== */
export const Bedroom: React.FC<{t: number}> = ({t}) => (
  <g>
    <Defs />
    <rect width={1080} height={1920} fill="#1d2b55" />
    <rect x={0} y={1500} width={1080} height={420} fill="#3a2a2a" />
    {/* window with moon */}
    <g transform="translate(580,240)">
      <rect width={380} height={520} rx={16} fill="#0b1535" stroke="#6b4a2a" strokeWidth={14} />
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={20 + rnd(i) * 340} cy={20 + rnd(i + 30) * 480} r={2 + rnd(i + 5) * 2.4} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i))} />)}
      <circle cx={240} cy={150} r={64} fill="#fff6bf" />
      <circle cx={268} cy={132} r={58} fill="#0b1535" />
      <circle cx={240} cy={150} r={130} fill="url(#glow)" opacity={0.3} />
      <path d="M 190,0 L 190,520 M 0,260 L 380,260" stroke="#6b4a2a" strokeWidth={10} />
    </g>
    {/* wall clock - big, ticking */}
    <g transform="translate(250,420)">
      <circle r={116} fill="#fff7e6" stroke="#6b4a2a" strokeWidth={14} />
      {Array.from({length: 12}).map((_, i) => <path key={i} d="M 0,-96 L 0,-78" stroke={OL} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
      <path d="M 0,0 L 0,-62" stroke={OL} strokeWidth={9} strokeLinecap="round" transform="rotate(90)" />
      <path d="M 0,0 L 0,-86" stroke={OL} strokeWidth={6} strokeLinecap="round" transform="rotate(0)" />
      <path d="M 0,0 L 0,-92" stroke="#d62839" strokeWidth={3} strokeLinecap="round" transform={`rotate(${Math.floor(t * 2) * 6 * 2})`} />
      <circle r={8} fill="#d62839" />
    </g>
    {/* bed */}
    <rect x={-40} y={980} width={1160} height={560} rx={30} fill="#6b4a2a" stroke={OL} strokeWidth={6} />
    <rect x={-40} y={880} width={1160} height={200} rx={36} fill="#8a6038" stroke={OL} strokeWidth={6} />
    <rect x={80} y={1010} width={300} height={150} rx={70} fill="#f6f1e3" stroke={OL} strokeWidth={5} />
    <rect x={700} y={1010} width={300} height={150} rx={70} fill="#f6f1e3" stroke={OL} strokeWidth={5} />
    <rect x={-40} y={1300} width={1160} height={280} rx={30} fill="#3b8f78" stroke={OL} strokeWidth={6} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${i * 150 - 20},1300 L ${i * 150 - 20},1580`} stroke="#2b6f5c" strokeWidth={18} />)}
    <path d="M -40,1300 Q 540,1330 1120,1300" stroke="#fff" strokeWidth={8} fill="none" opacity={0.5} />
    {/* lamp glow */}
    <circle cx={140} cy={880} r={160} fill="url(#glow)" opacity={0.25} />
  </g>
);

/* ===================== VILLAGE (coconut tree) ===================== */
export const Village: React.FC<{t: number; shake?: number}> = ({t, shake = 0}) => {
  const sw = Math.sin(t * 38) * 7 * shake;
  return (
    <g>
      <Defs />
      <rect width={1080} height={1920} fill="url(#daySky)" />
      <circle cx={190} cy={250} r={90} fill="#ffe066" stroke="#f59f00" strokeWidth={6} />
      <circle cx={190} cy={250} r={150} fill="url(#glow)" opacity={0.5} />
      {[0, 1, 2].map((i) => (
        <g key={i} fill="#fff" opacity={0.95} transform={`translate(${((t * (10 + i * 6) + i * 400) % 1400) - 200},${200 + i * 150})`}>
          <ellipse rx={90} ry={34} /> <ellipse cx={50} cy={-16} rx={56} ry={30} /> <ellipse cx={-48} cy={-10} rx={46} ry={26} />
        </g>
      ))}
      <path d="M 0,1100 C 250,960 450,1040 640,980 C 840,920 960,1010 1080,990 L 1080,1920 L 0,1920 Z" fill="#79c85a" />
      <path d="M 0,1300 C 300,1240 600,1300 1080,1230 L 1080,1920 L 0,1920 Z" fill="#5eb344" />
      <path d="M 0,1560 C 300,1520 700,1580 1080,1520 L 1080,1920 L 0,1920 Z" fill="#4ea23b" />
      {/* hut */}
      <g transform="translate(60,860)">
        <rect x={20} y={110} width={300} height={170} fill="#d6a56a" stroke={OL} strokeWidth={5} />
        <path d="M -20,130 L 170,10 L 360,130 Z" fill="#8c5a2b" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
        <rect x={140} y={170} width={64} height={110} rx={6} fill="#6b3f1f" stroke={OL} strokeWidth={4} />
        <rect x={236} y={150} width={56} height={56} fill="#bfe8ff" stroke={OL} strokeWidth={4} />
      </g>
      {/* pond */}
      <ellipse cx={300} cy={1460} rx={260} ry={60} fill="#58b7e8" stroke={OL} strokeWidth={4} />
      {/* coconut palm */}
      <g transform={`rotate(${sw * 0.25} 770 1560)`}>
        <path d="M 740,1560 C 780,1300 700,1000 780,640" stroke="#7b5230" strokeWidth={56} fill="none" strokeLinecap="round" />
        <path d="M 740,1560 C 780,1300 700,1000 780,640" stroke="#a27545" strokeWidth={40} fill="none" strokeLinecap="round" />
        {Array.from({length: 14}).map((_, i) => (
          <path key={i} d={`M 780,${640 + i * 62} q 36,-6 54,-6`} stroke="#6b4423" strokeWidth={5} fill="none" opacity={0.7} transform={`translate(${Math.sin(i * 0.5) * 24},0)`} />
        ))}
        <g transform={`translate(780,630) rotate(${sw})`}>
          {[-150, -105, -60, -20, 20, 60, 105, 150].map((a, i) => (
            <g key={i} transform={`rotate(${a})`}>
              <path d="M 0,0 C 30,-120 120,-170 220,-110 C 140,-140 60,-100 0,0 Z" fill="#2d9a45" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 8,-20 C 60,-90 130,-130 200,-112" stroke="#1d7a33" strokeWidth={5} fill="none" />
            </g>
          ))}
          {[[-22, 24], [24, 30]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={26} fill="#8a5a2b" stroke={OL} strokeWidth={4} />
          ))}
        </g>
      </g>
    </g>
  );
};

/* ===================== MARKET SHELF (out of stock) ===================== */
export const ShelfWall: React.FC<{t: number; gone: number}> = ({t, gone}) => {
  const items = [
    {x: 90, y: 560, kind: 'g'},
    {x: 300, y: 560, kind: 'b'},
    {x: 510, y: 560, kind: 'g'},
    {x: 90, y: 960, kind: 'b'},
    {x: 300, y: 960, kind: 'g'},
    {x: 510, y: 960, kind: 'b'},
  ];
  return (
    <g>
      <Defs />
      <rect width={1080} height={1920} fill="#ffe9b8" />
      <g fill="rgba(0,0,0,.05)">
        {Array.from({length: 20}).map((_, i) => <rect key={i} x={i * 60} y={0} width={30} height={1920} />)}
      </g>
      <rect x={0} y={1500} width={1080} height={420} fill="#b9855a" />
      {/* top sign */}
      <g transform="translate(540,250)">
        <path d="M -300,-120 L -300,-40 M 300,-120 L 300,-40" stroke={OL} strokeWidth={6} />
        <rect x={-380} y={-70} width={760} height={150} rx={26} fill="#d62839" stroke={OL} strokeWidth={7} />
        <rect x={-362} y={-52} width={724} height={114} rx={18} fill="none" stroke="#ffe08a" strokeWidth={3} />
        <text textAnchor="middle" y={26} fontFamily={FONT} fontWeight={800} fontSize={88} fill="#ffe08a" stroke={OL} strokeWidth={8} paintOrder="stroke" style={{paintOrder: 'stroke'}}>বিয়ের বাজার</text>
      </g>
      {/* shelf unit */}
      <rect x={40} y={400} width={620} height={1000} rx={14} fill="#8a5a30" stroke={OL} strokeWidth={7} />
      <rect x={60} y={420} width={580} height={960} fill="#5f3d1f" />
      {[760, 1160].map((y) => (
        <rect key={y} x={40} y={y} width={620} height={24} fill="#b07a45" stroke={OL} strokeWidth={5} />
      ))}
      <rect x={40} y={1356} width={620} height={30} fill="#b07a45" stroke={OL} strokeWidth={5} />
      {items.map((it, i) => {
        const vis = 1 - Math.min(1, Math.max(0, (gone - i * 0.5) * 3));
        if (vis <= 0) {
          // dust puff
          const k = Math.min(1, Math.max(0, (gone - i * 0.5) * 3 - 1));
          return k < 1 ? <circle key={i} cx={it.x + 85} cy={it.y + 150} r={30 + k * 90} fill="#fff" opacity={0.7 * (1 - k)} /> : null;
        }
        return (
          <g key={i} transform={`translate(${it.x + 85},${it.y + 340}) scale(${vis}) translate(-85,-340)`} opacity={vis}>
            <rect x={0} y={170} width={170} height={190} rx={14} fill={it.kind === 'g' ? '#7fd1b9' : '#ffb3c7'} stroke={OL} strokeWidth={5} />
            <rect x={14} y={296} width={142} height={46} rx={10} fill="#fff" stroke={OL} strokeWidth={3} />
            <text x={85} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={OL}>{it.kind === 'g' ? 'পাত্র' : 'পাত্রী'}</text>
            {/* tiny head icon */}
            <circle cx={85} cy={236} r={36} fill="#e8b48a" stroke={OL} strokeWidth={4} />
            {it.kind === 'g' ? (
              <path d="M 52,226 C 52,190 118,190 118,226 C 108,210 62,210 52,226 Z" fill="#1f1a18" />
            ) : (
              <path d="M 44,240 C 40,190 130,190 126,240 C 126,214 112,204 85,204 C 58,204 44,214 44,240 Z" fill="#f27aa5" stroke={OL} strokeWidth={3} />
            )}
            <circle cx={72} cy={238} r={4} fill={OL} />
            <circle cx={98} cy={238} r={4} fill={OL} />
            <path d="M 74,252 Q 85,262 96,252" stroke={OL} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {/* cobweb */}
      {gone > 2.2 && (
        <g stroke="#fff" strokeWidth={3} fill="none" opacity={0.85}>
          <path d="M 60,420 L 200,420 M 60,420 L 60,560 M 60,420 L 160,520 M 90,420 Q 100,470 60,470 M 130,420 Q 140,500 60,510" />
        </g>
      )}
    </g>
  );
};

/* ===================== WEDDING STAGE (backdrop for couple / family) ===================== */
export const WeddingStage: React.FC<{t: number}> = ({t}) => (
  <g>
    <Defs />
    <rect width={1080} height={1920} fill="url(#maroon)" />
    {/* curtains */}
    <path d="M 0,0 L 260,0 C 200,300 260,700 160,1100 L 0,1100 Z" fill="#7a1530" stroke={OL} strokeWidth={5} />
    <path d="M 1080,0 L 820,0 C 880,300 820,700 920,1100 L 1080,1100 Z" fill="#7a1530" stroke={OL} strokeWidth={5} />
    {/* gold arch */}
    <path d="M 250,1500 L 250,760 C 250,420 540,330 540,330 C 540,330 830,420 830,760 L 830,1500 Z" fill="#f6e3a8" stroke="#d4a017" strokeWidth={14} />
    <path d="M 300,1500 L 300,780 C 300,470 540,390 540,390 C 540,390 780,470 780,780 L 780,1500 Z" fill="#fff4d0" stroke="#d4a017" strokeWidth={6} />
    {/* flowers along arch */}
    {Array.from({length: 26}).map((_, i) => {
      const k = i / 25;
      const a = Math.PI * (1 - k);
      const x = i < 6 ? 250 : i > 19 ? 830 : 540 + Math.cos(a) * 290;
      const y = i < 6 ? 1000 + i * 90 : i > 19 ? 1000 + (25 - i) * 90 : 760 - Math.sin(a) * 400 + 40;
      const c = ['#ff8a3d', '#ff4f7b', '#ffd166', '#fff'][i % 4];
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(t * 2 + i) * 6})`}>
          {[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx={0} cy={-16} rx={10} ry={17} fill={c} stroke={OL} strokeWidth={2.4} transform={`rotate(${r})`} />)}
          <circle r={7} fill="#ffe066" stroke={OL} strokeWidth={2} />
        </g>
      );
    })}
    <g transform="translate(540,560)">
      <path d="M 0,60 C -70,10 -50,-60 0,-20 C 50,-60 70,10 0,60 Z" fill="#e63950" stroke={OL} strokeWidth={5} />
    </g>
    <Garland t={t} x0={0} y0={150} x1={1080} y1={150} sag={110} n={20} seed={3} />
    <Garland t={t} x0={0} y0={260} x1={1080} y1={260} sag={90} n={18} seed={5} />
    {/* stage floor + sofa */}
    <rect x={0} y={1500} width={1080} height={420} fill="#e8d7b0" />
    <path d="M 0,1500 L 1080,1500" stroke="#d4a017" strokeWidth={10} />
    <rect x={150} y={1260} width={780} height={300} rx={50} fill="#c9243f" stroke={OL} strokeWidth={6} />
    <rect x={120} y={1380} width={90} height={230} rx={40} fill="#a41a33" stroke={OL} strokeWidth={6} />
    <rect x={870} y={1380} width={90} height={230} rx={40} fill="#a41a33" stroke={OL} strokeWidth={6} />
    <rect x={150} y={1470} width={780} height={110} rx={30} fill="#d62f4b" stroke={OL} strokeWidth={6} />
  </g>
);

/* ===================== WEDDING GATE / DECORATION ===================== */
export const WeddingGate: React.FC<{t: number}> = ({t}) => (
  <g>
    <Defs />
    <rect width={1080} height={1920} fill="#1a0f3d" />
    <rect width={1080} height={1100} fill="url(#nightSky)" opacity={0.6} />
    {Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd(i + 3) * 1080} cy={rnd(i + 40) * 700} r={1.8 + rnd(i) * 2} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i))} />)}
    <rect x={0} y={1420} width={1080} height={500} fill="#6b3a2a" />
    <path d="M 0,1420 L 1080,1420" stroke="#e8b04a" strokeWidth={8} />
    {/* red carpet */}
    <path d="M 380,1920 L 460,1420 L 620,1420 L 700,1920 Z" fill="#c0233c" stroke={OL} strokeWidth={4} />
    {/* gate pillars */}
    {[130, 830].map((x) => (
      <g key={x}>
        <rect x={x} y={640} width={120} height={800} rx={14} fill="#f6e3a8" stroke="#d4a017" strokeWidth={8} />
        {Array.from({length: 8}).map((_, i) => (
          <g key={i} transform={`translate(${x + 60},${700 + i * 96})`}>
            {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-18} rx={13} ry={20} fill={['#ff8a3d', '#ffc233', '#ff4f7b'][i % 3]} stroke={OL} strokeWidth={2.4} transform={`rotate(${r + Math.sin(t * 2 + i) * 4})`} />)}
            <circle r={8} fill="#7a1530" />
          </g>
        ))}
      </g>
    ))}
    {/* arch top with sign */}
    <path d="M 100,700 C 100,380 540,300 980,700 L 980,780 C 540,420 100,780 100,780 Z" fill="#c61f3a" stroke="#d4a017" strokeWidth={10} />
    <g transform="translate(540,520)">
      <rect x={-300} y={-80} width={600} height={160} rx={28} fill="#7a1530" stroke="#ffd166" strokeWidth={8} />
      <text textAnchor="middle" y={28} fontFamily={FONT} fontWeight={800} fontSize={104} fill="#ffe08a" stroke={OL} strokeWidth={9} paintOrder="stroke" style={{paintOrder: 'stroke'}}>শুভ বিবাহ</text>
    </g>
    {Array.from({length: 12}).map((_, i) => (
      <g key={i} transform={`translate(${130 + i * 80},${660 + Math.sin(i * 0.5) * 0 - Math.sin((i / 11) * Math.PI) * 280 + 280})`}>
        <circle r={16} fill={['#ff8a3d', '#ffc233', '#ff4f7b'][i % 3]} stroke={OL} strokeWidth={3} />
      </g>
    ))}
    {/* hanging lights */}
    <Garland t={t} x0={0} y0={80} x1={1080} y1={80} sag={150} n={22} seed={1} />
    <Garland t={t} x0={0} y0={230} x1={1080} y1={230} sag={120} n={20} seed={3} colors={['#ff8fab', '#ffd166', '#fff']} />
    {Array.from({length: 7}).map((_, i) => {
      const x = 80 + i * 150;
      const y = 1180 - ((t * 60 + i * 140) % 700) * 0.4 + Math.sin(t * 2 + i) * 12;
      return (
        <g key={i} transform={`translate(${x},${y + 200})`}>
          <ellipse cx={0} cy={0} rx={38} ry={50} fill={['#ff4f7b', '#ffd166', '#4cc9f0'][i % 3]} stroke={OL} strokeWidth={4} />
          <path d="M 0,50 Q 8,90 0,130" stroke={OL} strokeWidth={3} fill="none" />
        </g>
      );
    })}
    {/* biryani deg */}
    <g transform="translate(160,1520)">
      <Steam t={t} x={110} y={40} n={5} />
      <ellipse cx={120} cy={70} rx={120} ry={34} fill="#222" />
      <path d="M 0,60 C -10,200 20,260 120,264 C 220,260 250,200 240,60 Z" fill="#b87333" stroke={OL} strokeWidth={5} />
      <ellipse cx={120} cy={60} rx={120} ry={34} fill="#d89a4a" stroke={OL} strokeWidth={5} />
      <ellipse cx={120} cy={56} rx={96} ry={24} fill="#f1c76b" />
      {Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={60 + rnd(i) * 120} cy={48 + rnd(i + 3) * 18} rx={9} ry={4} fill="#fff6d6" />)}
      <path d="M -8,230 l 40,40 M 248,230 l -40,40" stroke={OL} strokeWidth={8} />
      <g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${60 + i * 60},300 q 10,-30 0,-46`} stroke="#ff8a3d" strokeWidth={10} strokeLinecap="round" transform={`translate(${Math.sin(t * 9 + i) * 3},0)`} />
        ))}
      </g>
    </g>
    {/* flower stand right */}
    <g transform="translate(820,1480)">
      <rect x={30} y={120} width={150} height={190} rx={20} fill="#f6e3a8" stroke="#d4a017" strokeWidth={6} />
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={20 + (i % 4) * 46} cy={60 + Math.floor(i / 4) * 40 + Math.sin(t * 2 + i) * 3} r={24} fill={['#ff4f7b', '#ffc233', '#fff', '#ff8a3d'][i % 4]} stroke={OL} strokeWidth={3} />
      ))}
    </g>
  </g>
);

/* ===================== END CARD BG ===================== */
export const EndBg: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <radialGradient id="endg" cx="0.5" cy="0.42" r="0.8">
        <stop offset="0" stopColor="#13806a" />
        <stop offset="0.6" stopColor="#0a4a3c" />
        <stop offset="1" stopColor="#04241e" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#endg)" />
    {/* geometric star pattern */}
    <g opacity={0.14} stroke="#f1c75b" strokeWidth={3} fill="none">
      {Array.from({length: 7}).map((_, r) =>
        Array.from({length: 4}).map((_, c) => {
          const x = c * 300 + (r % 2) * 150;
          const y = r * 300;
          return (
            <g key={`${r}-${c}`} transform={`translate(${x},${y}) rotate(${t * 4})`}>
              <rect x={-90} y={-90} width={180} height={180} />
              <rect x={-90} y={-90} width={180} height={180} transform="rotate(45)" />
              <circle r={60} />
            </g>
          );
        })
      )}
    </g>
  </g>
);
