import React from 'react';

const OL = '#222222';
const SW = 3.6;

export type EyeKind = 'open' | 'happy' | 'laugh' | 'wide' | 'half' | 'closed' | 'sad' | 'wink' | 'dizzy';
export type MouthKind = 'smile' | 'grin' | 'laugh' | 'o' | 'sad' | 'flat' | 'talk' | 'smirk' | 'shock';
export type Expr = {
  eyes?: EyeKind;
  mouth?: MouthKind;
  brow?: number; // -1 angry … 0 … +1 worried/surprised-inner-up
  browUp?: number; // lift whole brow (px)
  blush?: number; // 0..1
  tears?: boolean;
  sweat?: boolean;
  look?: [number, number];
  bags?: boolean; // dark circles
};
export type Arm = [number, number]; // [shoulder deg, elbow deg] — positive = outward/up, same on both sides
export type Kind = 'hujur' | 'young' | 'father' | 'mother' | 'girl' | 'bride' | 'groom' | 'man';

export type PersonProps = {
  kind: Kind;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  t: number; // seconds (local)
  expr?: Expr;
  armL?: Arm;
  armR?: Arm;
  pointL?: boolean;
  pointR?: boolean;
  tilt?: number;
  lean?: number;
  shake?: number; // laugh / tremble amount 0..1
  bob?: number; // idle amplitude multiplier
  seed?: number;
  skin?: string;
  cloth?: string;
  cap?: string;
  noLegs?: boolean;
  noArms?: boolean;
  armsFront?: boolean; // draw arms above the head (hands over face)
  talk?: boolean; // forces mouth to animate when expr.mouth === 'talk'
};

type Spec = {
  skin: string;
  cloth: string;
  cloth2: string;
  female: boolean;
  wide: number;
  bottom: string;
  shoe: string;
};

const SPECS: Record<Kind, Spec> = {
  hujur: {skin: '#e9b78f', cloth: '#f6f3ea', cloth2: '#d9d4c3', female: false, wide: 1.16, bottom: '#efe9d8', shoe: '#5a3b24'},
  young: {skin: '#dfa578', cloth: '#f08a3c', cloth2: '#c96a22', female: false, wide: 1, bottom: '#2f4a7a', shoe: '#222'},
  father: {skin: '#c98d62', cloth: '#8fc4e6', cloth2: '#6aa3c9', female: false, wide: 1.08, bottom: '#f1efe6', shoe: '#5a3b24'},
  mother: {skin: '#d99a70', cloth: '#2e9e6b', cloth2: '#1f7a50', female: true, wide: 1, bottom: '#2e9e6b', shoe: '#222'},
  girl: {skin: '#efc19b', cloth: '#f27aa5', cloth2: '#d95a88', female: true, wide: 0.92, bottom: '#f27aa5', shoe: '#222'},
  bride: {skin: '#edb98f', cloth: '#c61f3a', cloth2: '#8e1228', female: true, wide: 0.98, bottom: '#c61f3a', shoe: '#c9962a'},
  groom: {skin: '#dca074', cloth: '#f3e3c0', cloth2: '#d1b982', female: false, wide: 1.02, bottom: '#f3e3c0', shoe: '#5a3b24'},
  man: {skin: '#d9a173', cloth: '#6aa9e0', cloth2: '#4a86bd', female: false, wide: 1, bottom: '#ddd', shoe: '#222'},
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------- face parts ---------- */
const Eye: React.FC<{side: -1 | 1; kind: EyeKind; look: [number, number]; blink: number; female: boolean; skin: string; bags?: boolean}> = ({side, kind, look, blink, female, skin, bags}) => {
  const cx = side * 31;
  const cy = -6;
  const lash = female ? (
    <g stroke={OL} strokeWidth={4} strokeLinecap="round" fill="none">
      <path d={`M ${cx + side * 15},${cy - 8} l ${side * 9},-7`} />
      <path d={`M ${cx + side * 17},${cy - 1} l ${side * 10},-3`} />
      <path d={`M ${cx - 16},${cy - 15} Q ${cx},${cy - 24} ${cx + 16},${cy - 15}`} strokeWidth={4.5} />
    </g>
  ) : null;
  const bag = bags ? <path d={`M ${cx - 14},${cy + 22} Q ${cx},${cy + 32} ${cx + 14},${cy + 22}`} stroke="#8a5a7a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} /> : null;
  const arc = (up: boolean, w = 5.5, dy = 0) => (
    <path d={up ? `M ${cx - 15},${cy + 6 + dy} Q ${cx},${cy - 14 + dy} ${cx + 15},${cy + 6 + dy}` : `M ${cx - 15},${cy - 2 + dy} Q ${cx},${cy + 12 + dy} ${cx + 15},${cy - 2 + dy}`} stroke={OL} strokeWidth={w} fill="none" strokeLinecap="round" />
  );
  if (kind === 'happy' || kind === 'laugh')
    return (
      <g>
        {arc(true, kind === 'laugh' ? 6.5 : 5.5)}
        {lash}
      </g>
    );
  if (kind === 'closed') return <g>{arc(false, 5)}{lash}</g>;
  if (kind === 'dizzy')
    return (
      <g stroke={OL} strokeWidth={5} strokeLinecap="round">
        <path d={`M ${cx - 11},${cy - 11} L ${cx + 11},${cy + 11} M ${cx + 11},${cy - 11} L ${cx - 11},${cy + 11}`} />
      </g>
    );
  if (kind === 'wink' && side === 1) return <g>{arc(true)}{lash}</g>;
  const big = kind === 'wide';
  const rx = big ? 19 : 15.5;
  const ry = (big ? 24 : 18.5) * blink;
  const px = cx + look[0] * (rx - 8);
  const py = cy + look[1] * 8;
  const pr = big ? 6.5 : 7.8;
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={Math.max(ry, 1.6)} fill="#fff" stroke={OL} strokeWidth={3} />
      {ry > 4 && (
        <>
          <circle cx={px} cy={py} r={pr} fill="#2b1a12" />
          <circle cx={px - 2.5} cy={py - 3} r={2.4} fill="#fff" />
        </>
      )}
      {(kind === 'half' || kind === 'sad') && (
        <path d={`M ${cx - rx - 2},${cy - ry - 2} L ${cx + rx + 2},${cy - ry - 2} L ${cx + rx + 2},${cy - 1} Q ${cx},${cy + (kind === 'sad' ? 3 : -1)} ${cx - rx - 2},${cy - 1} Z`} fill={skin} stroke={OL} strokeWidth={3} />
      )}
      {lash}
      {bag}
    </g>
  );
};

const Brows: React.FC<{brow: number; up: number; color: string; thick: number; female: boolean}> = ({brow, up, color, thick, female}) => {
  const base = -38 - up;
  const yi = base - 8 * brow;
  const yo = base + 6 * brow;
  const w = female ? thick * 0.7 : thick;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <path d={`M -49,${yo} Q -32,${(yo + yi) / 2 - 5} -13,${yi}`} />
      <path d={`M 49,${yo} Q 32,${(yo + yi) / 2 - 5} 13,${yi}`} />
    </g>
  );
};

const Mouth: React.FC<{kind: MouthKind; t: number; female: boolean; y?: number}> = ({kind, t, female, y = 46}) => {
  const lip = female ? '#d6334f' : OL;
  let content: React.ReactNode = null;
  const dark = '#6b1520';
  switch (kind) {
    case 'smile':
      content = <path d="M -22,-2 Q 0,18 22,-2" stroke={lip} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      break;
    case 'smirk':
      content = <path d="M -18,2 Q 8,12 22,-8" stroke={lip} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      break;
    case 'grin':
      content = (
        <g>
          <path d="M -26,-4 Q 0,32 26,-4 Z" fill={dark} stroke={OL} strokeWidth={3.2} strokeLinejoin="round" />
          <path d="M -22,-3 Q 0,6 22,-3 L 20,2 Q 0,10 -20,2 Z" fill="#fff" />
        </g>
      );
      break;
    case 'laugh': {
      const o = 0.75 + 0.25 * Math.abs(Math.sin(t * 14));
      content = (
        <g transform={`scale(1,${o})`}>
          <path d="M -34,-10 Q 0,64 34,-10 Z" fill={dark} stroke={OL} strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M -29,-8 Q 0,2 29,-8 L 27,0 Q 0,10 -27,0 Z" fill="#fff" />
          <ellipse cx={0} cy={26} rx={16} ry={9} fill="#e8667a" />
        </g>
      );
      break;
    }
    case 'o':
      content = <ellipse cx={0} cy={6} rx={11} ry={14} fill={dark} stroke={OL} strokeWidth={3.4} />;
      break;
    case 'shock':
      content = <ellipse cx={0} cy={10} rx={17} ry={24} fill={dark} stroke={OL} strokeWidth={3.4} />;
      break;
    case 'sad':
      content = <path d="M -20,10 Q 0,-8 20,10" stroke={lip} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      break;
    case 'flat':
      content = <path d="M -16,2 L 16,2" stroke={lip} strokeWidth={5.5} strokeLinecap="round" />;
      break;
    case 'talk': {
      const a = Math.abs(Math.sin(t * 11.5)) * 0.7 + Math.abs(Math.sin(t * 5.3 + 1)) * 0.3;
      const ry = 3 + 17 * a;
      const rx = 12 + 7 * Math.abs(Math.sin(t * 7));
      content = (
        <g>
          <ellipse cx={0} cy={ry * 0.5 + 2} rx={rx} ry={ry} fill={dark} stroke={OL} strokeWidth={3.2} />
          {ry > 10 && <ellipse cx={0} cy={ry * 0.5 + 2 + ry * 0.55} rx={rx * 0.55} ry={ry * 0.35} fill="#e8667a" />}
        </g>
      );
      break;
    }
  }
  return <g transform={`translate(0,${y})`}>{content}</g>;
};

/* ---------- head gear / hair ---------- */
const HairBack: React.FC<{kind: Kind; cap?: string}> = ({kind, cap}) => {
  if (kind === 'girl')
    return (
      <g>
        {/* hijab back + drape */}
        <path d="M -100,-10 C -112,-100 -70,-132 0,-132 C 70,-132 112,-100 100,-10 C 112,60 118,110 100,150 Q 0,215 -100,150 C -118,110 -112,60 -100,-10 Z" fill={cap || '#f9c2d6'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      </g>
    );
  if (kind === 'mother')
    return (
      <path d="M -102,-6 C -110,-104 -64,-132 0,-132 C 64,-132 110,-104 102,-6 C 110,56 116,100 100,138 Q 0,205 -100,138 C -116,100 -110,56 -102,-6 Z" fill={cap || '#2e9e6b'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    );
  if (kind === 'bride')
    return (
      <path d="M -104,-6 C -112,-106 -64,-134 0,-134 C 64,-134 112,-106 104,-6 C 114,60 122,110 104,155 Q 0,218 -104,155 C -122,110 -114,60 -104,-6 Z" fill={cap || '#c61f3a'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    );
  return null;
};

const HairFront: React.FC<{kind: Kind; cap?: string; t: number}> = ({kind, cap, t}) => {
  switch (kind) {
    case 'hujur':
      return (
        <g>
          {/* white turban */}
          <path d="M -84,-50 C -100,-104 -60,-136 0,-138 C 60,-136 100,-104 84,-50 C 60,-66 -60,-66 -84,-50 Z" fill="#fbfaf4" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -78,-62 C -40,-84 40,-84 78,-62" stroke="#cfc9b4" strokeWidth={4} fill="none" />
          <path d="M -70,-86 C -30,-108 30,-108 70,-86" stroke="#cfc9b4" strokeWidth={4} fill="none" />
          <path d="M -48,-120 C -20,-132 20,-132 48,-120" stroke="#cfc9b4" strokeWidth={4} fill="none" />
          <path d="M 70,-86 C 100,-74 108,-30 96,0 C 92,-10 86,-20 76,-28" fill="#fbfaf4" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -86,-50 C -40,-70 40,-70 86,-50" stroke={OL} strokeWidth={3} fill="none" />
        </g>
      );
    case 'young':
      return (
        <path d="M -82,-18 C -96,-92 -50,-122 4,-120 C 60,-124 98,-90 82,-16 C 74,-48 52,-70 20,-62 C 10,-82 -20,-76 -34,-60 C -56,-62 -72,-44 -82,-18 Z" fill="#1f1a18" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      );
    case 'father':
      return (
        <g>
          {/* white topi */}
          <path d="M -72,-50 C -76,-100 -40,-120 0,-120 C 40,-120 76,-100 72,-50 C 40,-60 -40,-60 -72,-50 Z" fill="#fbfaf4" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -70,-58 C -30,-70 30,-70 70,-58" stroke="#cfc9b4" strokeWidth={4} fill="none" />
          <g stroke="#cfc9b4" strokeWidth={3}>
            {[-48, -24, 0, 24, 48].map((x) => (
              <path key={x} d={`M ${x},-70 L ${x},-100`} />
            ))}
          </g>
        </g>
      );
    case 'groom':
      return (
        <g>
          <path d="M -86,-36 C -100,-100 -50,-134 0,-134 C 50,-134 100,-100 86,-36 C 50,-50 -50,-50 -86,-36 Z" fill="#8e1228" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -80,-50 C -40,-66 40,-66 80,-50" stroke="#e8c15a" strokeWidth={5} fill="none" />
          <path d="M -56,-112 C -20,-126 20,-126 56,-112" stroke="#e8c15a" strokeWidth={4} fill="none" />
          <g transform="translate(0,-62)">
            <path d="M 0,0 C -10,-20 -4,-40 0,-52 C 4,-40 10,-20 0,0 Z" fill="#e8c15a" stroke={OL} strokeWidth={2.5} />
            <circle cx={0} cy={0} r={8} fill="#2fb7c9" stroke={OL} strokeWidth={2.5} />
          </g>
        </g>
      );
    case 'man':
      return (
        <g>
          {cap !== 'none' && (
            <>
              <path d="M -70,-46 C -74,-98 -38,-116 0,-116 C 38,-116 74,-98 70,-46 C 40,-56 -40,-56 -70,-46 Z" fill={cap || '#fbfaf4'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M -66,-58 C -30,-68 30,-68 66,-58" stroke="rgba(0,0,0,.2)" strokeWidth={4} fill="none" />
            </>
          )}
        </g>
      );
    case 'girl':
      return (
        <g>
          <path d="M -86,-6 C -92,-76 -50,-102 0,-102 C 50,-102 92,-76 86,-6 C 78,-40 50,-66 0,-66 C -50,-66 -78,-40 -86,-6 Z" fill={cap || '#f9c2d6'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -70,-34 C -40,-60 40,-60 70,-34" stroke="rgba(255,255,255,.55)" strokeWidth={5} fill="none" />
          <path d="M -86,-6 C -96,40 -84,80 -66,98" stroke={OL} strokeWidth={SW} fill="none" />
          <path d="M 86,-6 C 96,40 84,80 66,98" stroke={OL} strokeWidth={SW} fill="none" />
        </g>
      );
    case 'mother':
      return (
        <g>
          <path d="M -86,-4 C -92,-80 -50,-106 0,-106 C 50,-106 92,-80 86,-4 C 80,-36 50,-62 0,-62 C -50,-62 -80,-36 -86,-4 Z" fill={cap || '#2e9e6b'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -84,-14 C -50,-50 50,-50 84,-14" stroke="#e8c15a" strokeWidth={6} fill="none" />
          <path d="M -80,-22 C -46,-58 46,-58 80,-22" stroke="#1b1b1b" strokeWidth={14} fill="none" opacity={0.0} />
          <path d="M -50,-48 C -30,-30 -10,-30 0,-44 C 10,-30 30,-30 50,-48" stroke="#2a1a14" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bride':
      return (
        <g>
          <path d="M -88,-4 C -94,-82 -50,-108 0,-108 C 50,-108 94,-82 88,-4 C 80,-38 50,-64 0,-64 C -50,-64 -80,-38 -88,-4 Z" fill={cap || '#c61f3a'} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -86,-14 C -50,-52 50,-52 86,-14" stroke="#f2c94c" strokeWidth={7} fill="none" />
          <path d="M -50,-48 C -30,-30 -10,-30 0,-44 C 10,-30 30,-30 50,-48" stroke="#2a1a14" strokeWidth={9} fill="none" strokeLinecap="round" />
          {/* maang tikka */}
          <path d="M 0,-62 L 0,-40" stroke="#f2c94c" strokeWidth={3} />
          <circle cx={0} cy={-34} r={9} fill="#f2c94c" stroke={OL} strokeWidth={2.5} />
          <circle cx={0} cy={-34} r={3.4} fill="#c61f3a" />
        </g>
      );
  }
  return null;
};

/* ---------- body ---------- */
const sleeveShort: Record<Kind, boolean> = {hujur: false, young: true, father: false, mother: true, girl: false, bride: true, groom: false, man: false};

const Limb: React.FC<{side: -1 | 1; arm: Arm; spec: Spec; kind: Kind; sleeve: string; point?: boolean; scaleW: number}> = ({side, arm, spec, kind, sleeve, point, scaleW}) => {
  const L1 = 98;
  const L2 = 92;
  const sx = side * 70 * scaleW;
  const short = sleeveShort[kind];
  const bangle = spec.female ? '#f2c94c' : null;
  const wr = 15;
  return (
    <g transform={`translate(${sx},-203) scale(${side},1) rotate(${-arm[0]})`}>
      <rect x={-wr - 2} y={-4} width={wr * 2 + 4} height={L1 + 10} rx={wr + 2} fill={sleeve} stroke={OL} strokeWidth={SW} />
      <g transform={`translate(0,${L1}) rotate(${-arm[1]})`}>
        <rect x={-wr + 1} y={-6} width={wr * 2 - 2} height={L2 + 8} rx={wr - 1} fill={short ? spec.skin : sleeve} stroke={OL} strokeWidth={SW} />
        {short && <rect x={-wr - 1} y={-8} width={wr * 2 + 2} height={26} rx={9} fill={sleeve} stroke={OL} strokeWidth={SW} />}
        {bangle && (
          <>
            <rect x={-wr} y={L2 - 22} width={wr * 2} height={8} rx={4} fill={bangle} stroke={OL} strokeWidth={2.4} />
            <rect x={-wr} y={L2 - 12} width={wr * 2} height={8} rx={4} fill="#e8667a" stroke={OL} strokeWidth={2.4} />
          </>
        )}
        {/* hand */}
        <g transform={`translate(0,${L2 + 6})`}>
          {point && <rect x={-5.5} y={4} width={11} height={42} rx={5.5} fill={spec.skin} stroke={OL} strokeWidth={3} />}
          <circle cx={0} cy={4} r={17} fill={spec.skin} stroke={OL} strokeWidth={SW} />
          {!point && <ellipse cx={-14} cy={-2} rx={7} ry={11} fill={spec.skin} stroke={OL} strokeWidth={3} transform="rotate(25 -14 -2)" />}
        </g>
      </g>
    </g>
  );
};

export const Person: React.FC<PersonProps> = (p) => {
  const {kind, t} = p;
  const spec = SPECS[kind];
  const skin = p.skin || spec.skin;
  const cloth = p.cloth || spec.cloth;
  const sp = {...spec, skin};
  const expr = p.expr || {};
  const seed = p.seed || 0;
  const shake = p.shake || 0;
  const bobA = p.bob === undefined ? 1 : p.bob;

  const bob = Math.sin(t * 2.4 + seed) * 3 * bobA + Math.abs(Math.sin(t * 13 + seed)) * -10 * shake;
  const jx = Math.sin(t * 37 + seed) * 3.5 * shake;
  const breathe = 1 + Math.sin(t * 2.2 + seed) * 0.012 * bobA;

  // blink
  const bp = (t + seed * 0.37) % 3.4;
  const blink = bp > 3.25 ? Math.max(0.08, Math.abs((bp - 3.325) / 0.075)) : 1;

  const female = spec.female;
  const w = spec.wide;
  const look = expr.look || [0, 0];
  const eyes = expr.eyes || 'open';
  const mouth = expr.mouth || 'smile';
  const headDeg = (p.tilt || 0) + Math.sin(t * 1.7 + seed) * 1.2 * bobA + Math.sin(t * 22 + seed) * 2.2 * shake;
  const lean = p.lean || 0;

  const armL: Arm = p.armL || [8, -6];
  const armR: Arm = p.armR || [8, -6];

  /* torso shapes */
  const torso = (() => {
    const s = 72 * w;
    switch (kind) {
      case 'hujur':
        return `M ${-s},-205 C ${-s - 20},-120 ${-s - 26},40 ${-s - 40},196 L ${s + 40},196 C ${s + 26},40 ${s + 20},-120 ${s},-205 C ${s * 0.5},-224 ${-s * 0.5},-224 ${-s},-205 Z`;
      case 'mother':
      case 'bride':
      case 'girl':
        return `M ${-s * 0.86},-205 C ${-s},-120 ${-s * 0.9},-40 ${-s * 0.78},-10 C ${-s * 1.4},120 ${-s * 1.6},230 ${-s * 1.7},336 L ${s * 1.7},336 C ${s * 1.6},230 ${s * 1.4},120 ${s * 0.78},-10 C ${s * 0.9},-40 ${s},-120 ${s * 0.86},-205 C ${s * 0.4},-222 ${-s * 0.4},-222 ${-s * 0.86},-205 Z`;
      case 'groom':
        return `M ${-s},-205 C ${-s - 6},-100 ${-s - 10},60 ${-s - 18},236 L ${s + 18},236 C ${s + 10},60 ${s + 6},-100 ${s},-205 C ${s * 0.5},-224 ${-s * 0.5},-224 ${-s},-205 Z`;
      case 'father':
        return `M ${-s},-205 C ${-s - 10},-100 ${-s - 14},40 ${-s - 26},190 L ${s + 26},190 C ${s + 14},40 ${s + 10},-100 ${s},-205 C ${s * 0.5},-224 ${-s * 0.5},-224 ${-s},-205 Z`;
      default:
        return `M ${-s},-205 C ${-s - 6},-120 ${-s - 4},-20 ${-s + 2},80 L ${s - 2},80 C ${s + 4},-20 ${s + 6},-120 ${s},-205 C ${s * 0.5},-224 ${-s * 0.5},-224 ${-s},-205 Z`;
    }
  })();

  const legs = !p.noLegs && !female;
  const legTop = kind === 'young' || kind === 'man' ? 70 : 180;

  const sleeveCol = kind === 'mother' ? '#2e9e6b' : kind === 'bride' ? '#c61f3a' : kind === 'girl' ? cloth : cloth;

  return (
    <g transform={`translate(${p.x || 0},${p.y || 0}) scale(${(p.flip ? -1 : 1) * (p.scale || 1)},${p.scale || 1}) translate(${jx},${bob}) rotate(${lean})`}>
      {/* legs */}
      {legs && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={s * 28 - 24} y={legTop} width={48} height={330 - legTop} rx={14} fill={spec.bottom} stroke={OL} strokeWidth={SW} />
              <path d={`M ${s * 28 - 30},330 q 0,-14 14,-14 l 32,0 q 16,0 16,14 l 0,8 l -62,0 z`} fill={spec.shoe} stroke={OL} strokeWidth={SW} />
            </g>
          ))}
        </g>
      )}
      {female && !p.noLegs && (
        <g>
          <path d="M -34,330 q 0,-12 12,-12 l 22,0 q 12,0 12,12 l 0,8 l -46,0 z M 34,330 q 0,-12 -12,-12 l -22,0 q -12,0 -12,12 l 0,8 l 46,0 z" fill={spec.shoe} stroke={OL} strokeWidth={SW} />
        </g>
      )}

      <g transform={`scale(1,${breathe})`}>
        {/* torso */}
        <path d={torso} fill={cloth} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />

        {/* garment details */}
        {kind === 'hujur' && (
          <g>
            <path d="M 0,-216 L 0,-100" stroke={OL} strokeWidth={3} />
            {[-150, -118, -86].map((y) => <circle key={y} cx={9} cy={y} r={3.6} fill="#c9c2a8" stroke={OL} strokeWidth={2} />)}
            <path d={`M ${-72 * w},60 C -30,80 30,80 ${72 * w},60`} stroke="#d9d4c3" strokeWidth={4} fill="none" />
            {/* dark waistcoat */}
            <path d={`M ${-72 * w},-205 C ${-80 * w},-100 ${-82 * w},0 ${-84 * w},10 L -22,-20 L -26,-210 Z`} fill="#2f5d50" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M ${72 * w},-205 C ${80 * w},-100 ${82 * w},0 ${84 * w},10 L 22,-20 L 26,-210 Z`} fill="#2f5d50" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          </g>
        )}
        {kind === 'young' && (
          <g>
            <path d="M -30,-215 Q 0,-180 30,-215" fill={skin} stroke={OL} strokeWidth={SW} />
            <path d="M -72,-120 L 72,-120" stroke="#c96a22" strokeWidth={5} opacity={0.5} />
            <path d="M -72,-60 L 72,-60" stroke="#c96a22" strokeWidth={5} opacity={0.5} />
          </g>
        )}
        {kind === 'father' && (
          <g>
            <path d="M 0,-216 L 0,-80" stroke={OL} strokeWidth={3} />
            {[-170, -138, -106].map((y) => <circle key={y} cx={8} cy={y} r={3.6} fill="#fff" stroke={OL} strokeWidth={2} />)}
            <rect x={-62} y={-88} width={34} height={30} rx={5} fill="none" stroke={OL} strokeWidth={3} />
          </g>
        )}
        {kind === 'groom' && (
          <g>
            <path d="M 0,-216 L 0,200" stroke="#c9a85a" strokeWidth={5} />
            {[-160, -110, -60, -10, 40, 90, 140].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#e8c15a" stroke={OL} strokeWidth={2.4} />)}
            <path d="M -26,-218 Q 0,-196 26,-218" stroke="#c9a85a" strokeWidth={6} fill="none" />
            <path d="M -72,-190 C -60,-200 -40,-206 -26,-218 M 72,-190 C 60,-200 40,-206 26,-218" stroke="#c9a85a" strokeWidth={6} fill="none" />
            {/* garland (mala) */}
            <path d="M -50,-208 C -60,-120 -40,-60 0,-40 C 40,-60 60,-120 50,-208" stroke="#ff8a3d" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.95} />
            <path d="M -50,-208 C -60,-120 -40,-60 0,-40 C 40,-60 60,-120 50,-208" stroke="#ffd166" strokeWidth={6} fill="none" strokeDasharray="2 14" strokeLinecap="round" />
          </g>
        )}
        {kind === 'mother' && (
          <g>
            {/* saree pallu across torso */}
            <path d="M -62,-206 C -20,-150 30,-80 66,-10 L 90,-10 C 56,-80 20,-150 -10,-212 Z" fill="#f7d36a" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -50,-200 C -10,-150 36,-80 72,-12" stroke="#1f7a50" strokeWidth={5} fill="none" strokeDasharray="10 8" />
            <path d={`M ${-60 * w},120 C -20,140 20,100 ${60 * w},140`} stroke="#f7d36a" strokeWidth={8} fill="none" />
            <path d="M -100,260 L 100,260" stroke="#f7d36a" strokeWidth={10} />
          </g>
        )}
        {kind === 'girl' && (
          <g>
            <path d="M -62,-30 C -20,-6 20,-6 62,-30" stroke="#fff" strokeWidth={6} fill="none" />
            {[[-40, 40], [30, 90], [-10, 150], [58, 190], [-60, 210]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x},${y})`}>
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-8} rx={4.5} ry={8} fill="#fff" transform={`rotate(${a})`} />)}
                <circle r={4} fill="#ffd166" />
              </g>
            ))}
          </g>
        )}
        {kind === 'bride' && (
          <g>
            <path d="M -60,-206 C -20,-150 30,-80 66,-10 L 90,-10 C 56,-80 20,-150 -10,-212 Z" fill="#e8c15a" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -98,300 L 98,300" stroke="#e8c15a" strokeWidth={12} />
            <path d="M -100,330 L 100,330" stroke="#e8c15a" strokeWidth={8} />
            <path d="M -50,-206 C -56,-160 -30,-120 0,-110 C 30,-120 56,-160 50,-206" fill="none" stroke="#f2c94c" strokeWidth={12} strokeLinecap="round" />
            {[-40, -20, 0, 20, 40].map((x, i) => <circle key={i} cx={x * 0.9} cy={-150 + Math.abs(x) * -0.2 + (i === 2 ? 40 : i % 2 ? 22 : 8)} r={7} fill="#e8667a" stroke={OL} strokeWidth={2} />)}
          </g>
        )}
        {kind === 'man' && (
          <path d="M -30,-215 Q 0,-188 30,-215" fill={skin} stroke={OL} strokeWidth={SW} />
        )}
      </g>

      {/* arms */}
      {!p.noArms && !p.armsFront && (
        <>
          <Limb side={-1} arm={armL} spec={sp} kind={kind} sleeve={sleeveCol} point={p.pointL} scaleW={w} />
          <Limb side={1} arm={armR} spec={sp} kind={kind} sleeve={sleeveCol} point={p.pointR} scaleW={w} />
        </>
      )}

      {/* head */}
      <g transform={`translate(0,-318) rotate(${headDeg} 0 108) translate(0,108) scale(1.2) translate(0,-108)`}>
        <HairBack kind={kind} cap={p.cap} />
        {/* neck */}
        <rect x={-24} y={60} width={48} height={52} rx={14} fill={skin} stroke={OL} strokeWidth={SW} />
        {/* ears */}
        <ellipse cx={-80} cy={4} rx={13} ry={18} fill={skin} stroke={OL} strokeWidth={SW} />
        <ellipse cx={80} cy={4} rx={13} ry={18} fill={skin} stroke={OL} strokeWidth={SW} />
        {female && (
          <>
            <circle cx={-82} cy={26} r={7} fill="#f2c94c" stroke={OL} strokeWidth={2.4} />
            <circle cx={82} cy={26} r={7} fill="#f2c94c" stroke={OL} strokeWidth={2.4} />
          </>
        )}
        {/* face */}
        <ellipse cx={0} cy={0} rx={80} ry={86} fill={skin} stroke={OL} strokeWidth={SW} />
        {/* beard layers for older men */}
        {kind === 'hujur' && (
          <g>
            <path d="M -79,-4 C -92,80 -60,170 0,186 C 60,170 92,80 79,-4 C 66,32 46,32 28,34 C 16,30 -16,30 -28,34 C -46,32 -66,32 -79,-4 Z" fill="#f4f1ea" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -40,120 C -20,150 20,150 40,120" stroke="#cfc9b4" strokeWidth={4} fill="none" />
            <path d="M -50,90 C -30,110 -20,120 -10,150 M 50,90 C 30,110 20,120 10,150" stroke="#cfc9b4" strokeWidth={4} fill="none" />
          </g>
        )}
        {kind === 'father' && (
          <path d="M -78,10 C -80,70 -50,112 0,118 C 50,112 80,70 78,10 C 62,36 44,34 26,36 C 12,32 -12,32 -26,36 C -44,34 -62,36 -78,10 Z" fill="#ece8de" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        )}
        {kind === 'young' && (
          <g fill="#3a2e28" opacity={0.7}>
            {[[-46, 38], [-36, 54], [-22, 66], [-8, 72], [8, 72], [22, 66], [36, 54], [46, 38], [-52, 22], [52, 22], [-28, 50], [28, 50], [0, 60], [-16, 36], [16, 36]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={2.4} />
            ))}
          </g>
        )}
        {kind === 'man' && seed % 3 === 0 && (
          <path d="M -76,8 C -78,64 -46,100 0,104 C 46,100 78,64 76,8 C 60,32 44,30 26,32 C 12,28 -12,28 -26,32 C -44,30 -60,32 -76,8 Z" fill="#2c2623" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        )}

        {/* blush */}
        {(expr.blush || 0) > 0 && (
          <g opacity={Math.min(1, expr.blush || 0)}>
            <ellipse cx={-50} cy={24} rx={20} ry={12} fill="#ff6f7d" opacity={0.65} />
            <ellipse cx={50} cy={24} rx={20} ry={12} fill="#ff6f7d" opacity={0.65} />
          </g>
        )}
        {/* eyes */}
        <Eye side={-1} kind={eyes} look={look} blink={blink} female={female} skin={skin} bags={expr.bags} />
        <Eye side={1} kind={eyes} look={look} blink={blink} female={female} skin={skin} bags={expr.bags} />
        {/* brows */}
        <Brows brow={expr.brow || 0} up={expr.browUp || 0} color={kind === 'hujur' || kind === 'father' ? '#8d8a82' : kind === 'young' || kind === 'man' ? '#1f1a18' : '#2a1a14'} thick={kind === 'hujur' ? 10 : 7.5} female={female} />
        {/* nose */}
        <path d="M -4,14 Q 0,22 8,16" stroke="#8a5a3c" strokeWidth={4} fill="none" strokeLinecap="round" />
        {kind === 'bride' && <circle cx={-9} cy={19} r={4} fill="#f2c94c" stroke={OL} strokeWidth={2} />}
        {/* mustache */}
        {kind === 'hujur' && (
          <path d="M -34,32 C -26,24 -8,26 0,34 C 8,26 26,24 34,32 C 24,44 8,40 0,38 C -8,40 -24,44 -34,32 Z" fill="#f4f1ea" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
        )}
        {kind === 'father' && (
          <path d="M -30,32 C -22,26 -8,28 0,34 C 8,28 22,26 30,32 C 22,42 8,38 0,37 C -8,38 -22,42 -30,32 Z" fill="#ece8de" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
        )}
        {(kind === 'young' || kind === 'groom') && (
          <path d="M -28,36 C -18,28 -6,30 0,36 C 6,30 18,28 28,36 C 18,40 6,38 0,38 C -6,38 -18,40 -28,36 Z" fill={kind === 'young' ? '#2a2220' : '#1f1a18'} stroke={OL} strokeWidth={2.5} />
        )}
        {/* mouth */}
        <Mouth kind={mouth} t={t} female={female} y={kind === 'hujur' ? 54 : 48} />
        {/* glasses */}
        {(kind === 'hujur' || kind === 'father') && (
          <g fill="rgba(200,230,255,.25)" stroke="#3b2f2a" strokeWidth={4}>
            <circle cx={-31} cy={-6} r={25} />
            <circle cx={31} cy={-6} r={25} />
            <path d="M -6,-8 Q 0,-14 6,-8" fill="none" />
            <path d="M -56,-8 L -80,-10 M 56,-8 L 80,-10" fill="none" />
          </g>
        )}
        {/* tears / sweat */}
        {expr.tears && (
          <g fill="#7fd0ff" stroke="#2b7fb0" strokeWidth={2}>
            {[-1, 1].map((s) => {
              const k = (t * 1.6 + (s > 0 ? 0.4 : 0)) % 1;
              return (
                <g key={s} transform={`translate(${s * 58},${12 + k * 34})`} opacity={1 - k * 0.7}>
                  <path d="M 0,-14 C 12,0 10,12 0,12 C -10,12 -12,0 0,-14 Z" />
                </g>
              );
            })}
          </g>
        )}
        {expr.sweat && (
          <g transform={`translate(${70},${-70 + ((t * 1.2) % 1) * 22})`} fill="#7fd0ff" stroke="#2b7fb0" strokeWidth={2.4}>
            <path d="M 0,-20 C 16,0 14,18 0,18 C -14,18 -16,0 0,-20 Z" />
          </g>
        )}
        <HairFront kind={kind} cap={p.cap} t={t} />
        {kind === 'groom' && (
          <path d="M -34,34 Q 0,46 34,34" stroke="none" fill="none" />
        )}
      </g>
      {!p.noArms && p.armsFront && (
        <>
          <Limb side={-1} arm={armL} spec={sp} kind={kind} sleeve={sleeveCol} point={p.pointL} scaleW={w} />
          <Limb side={1} arm={armR} spec={sp} kind={kind} sleeve={sleeveCol} point={p.pointR} scaleW={w} />
        </>
      )}
    </g>
  );
};
