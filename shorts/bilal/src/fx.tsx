import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import {C, F, W, H, ease, clamp01, lerp, rnd} from './theme';

/* ---------- drifting light particles ---------- */
export const Particles: React.FC<{
  n: number; seed: number; t: number; color?: string; vx?: number; vy?: number;
  size?: [number, number]; op?: number; twinkle?: number; area?: [number, number, number, number]; id: string;
}> = ({n, seed, t, color = '255,220,150', vx = 0, vy = -30, size = [1.5, 4.5], op = 1, twinkle = 1, area = [0, 0, W, H], id}) => {
  const [x0, y0, x1, y1] = area;
  const aw = x1 - x0, ah = y1 - y0;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={`rgba(${color},1)`} />
          <stop offset="0.35" stopColor={`rgba(${color},0.55)`} />
          <stop offset="1" stopColor={`rgba(${color},0)`} />
        </radialGradient>
      </defs>
      {Array.from({length: n}).map((_, i) => {
        const f = 0.4 + rnd(i * 7 + seed) * 1.2;
        const x = x0 + ((((rnd(i * 3 + seed) * aw + vx * t * f) % aw) + aw) % aw);
        const y = y0 + ((((rnd(i * 5 + seed) * ah + vy * t * f) % ah) + ah) % ah) + Math.sin(t * 0.8 + i) * 8;
        const s = lerp(size[0], size[1], rnd(i * 11 + seed));
        const tw = 1 - twinkle * 0.6 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i + seed) * 2.5) + i * 1.7));
        return <circle key={i} cx={x} cy={y} r={s * 3} fill={`url(#${id})`} opacity={op * tw} />;
      })}
    </svg>
  );
};

/* ---------- god rays ---------- */
export const Rays: React.FC<{
  cx: number; cy: number; n: number; t: number; color?: string; opacity?: number; len?: number; rot?: number;
  width?: number; id: string; arc?: [number, number];
}> = ({cx, cy, n, t, color = '255,220,140', opacity = 0.4, len = 2400, rot = 0, width = 0.05, id, arc = [0, Math.PI * 2]}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
    <defs>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={len}>
        <stop offset="0" stopColor={`rgba(${color},0.95)`} />
        <stop offset="0.5" stopColor={`rgba(${color},0.3)`} />
        <stop offset="1" stopColor={`rgba(${color},0)`} />
      </radialGradient>
    </defs>
    {Array.from({length: n}).map((_, i) => {
      const a = rot + arc[0] + ((i + rnd(i + 3) * 0.6) / n) * (arc[1] - arc[0]);
      const hw = width * (0.4 + rnd(i * 9) * 1.2);
      const o = opacity * (0.45 + 0.55 * Math.sin(t * (0.6 + rnd(i) * 1.2) + i * 2.1) ** 2);
      const p = `${cx},${cy} ${cx + len * Math.cos(a - hw)},${cy + len * Math.sin(a - hw)} ${cx + len * Math.cos(a + hw)},${cy + len * Math.sin(a + hw)}`;
      return <polygon key={i} points={p} fill={`url(#${id})`} opacity={o} />;
    })}
  </svg>
);

/* ---------- seamless dune layer (periodic in W) ---------- */
export const dunePath = (base: number, amp: number, seed: number, step = 24) => {
  let d = '';
  for (let x = -W; x <= 2 * W + step; x += step) {
    let y = 0;
    for (let k = 1; k <= 3; k++) y += (rnd(seed + k) * 0.8 + 0.2) / k * Math.sin((2 * Math.PI * k * x) / W + rnd(seed * 3 + k) * 6.28);
    d += `${d ? 'L' : 'M'}${x},${(base - amp * y).toFixed(1)}`;
  }
  return d + `L${2 * W + step},${H + 80}L${-W},${H + 80}Z`;
};
export const Dune: React.FC<{
  t: number; base: number; amp: number; seed: number; speed: number; top: string; bottom: string; rim?: string; id: string; fromY?: number; toY?: number;
}> = ({t, base, amp, seed, speed, top, bottom, rim, id, fromY = 0, toY = H}) => {
  const sh = -((t * speed) % W);
  return (
    <svg width={W} height={toY - fromY} viewBox={`0 ${fromY} ${W} ${toY - fromY}`} style={{position: 'absolute', left: 0, top: fromY}}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <g transform={`translate(${sh},0)`}>
        <path d={dunePath(base, amp, seed)} fill={`url(#${id})`} stroke={rim} strokeWidth={rim ? 2.5 : 0} />
      </g>
    </svg>
  );
};

/* heat shimmer filter */
export const HeatDefs: React.FC<{t: number; id?: string; scale?: number}> = ({t, id = 'heat', scale = 16}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={`0.006 ${0.022 + 0.004 * Math.sin(t * 0.9)}`} numOctaves="1" seed="4" result="n" />
      <feOffset in="n" dy={(t * 40) % 600} result="n2" />
      <feDisplacementMap in="SourceGraphic" in2="n2" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);

/* ---------- crescent ---------- */
export const Crescent: React.FC<{size: number; id: string; color?: string; glow?: number}> = ({size, id, color = C.gold1, glow = 1}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${14 * glow}px rgba(255,214,120,.9)) drop-shadow(0 0 ${40 * glow}px rgba(255,190,80,.5))`}}>
    <defs>
      <mask id={id}>
        <rect width="100" height="100" fill="white" />
        <circle cx="62" cy="40" r="36" fill="black" />
      </mask>
      <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fffbe0" />
        <stop offset="1" stopColor={color} />
      </linearGradient>
    </defs>
    <circle cx="48" cy="52" r="40" fill={`url(#${id}g)`} mask={`url(#${id})`} />
  </svg>
);

/* ---------- mosque silhouette ---------- */
export const Mosque: React.FC<{fill: string; width: number; accent?: string}> = ({fill, width, accent = 'rgba(255,205,120,.35)'}) => (
  <svg width={width} height={(width * 520) / 1200} viewBox="0 0 1200 520" style={{overflow: 'visible'}}>
    <g fill={fill} stroke={accent} strokeWidth="1.5">
      <rect x="0" y="470" width="1200" height="60" />
      <rect x="250" y="340" width="700" height="140" />
      <path d="M400 340 C400 205 480 158 600 146 C720 158 800 205 800 340Z" />
      <rect x="596" y="100" width="8" height="50" />
      <path d="M262 340 C262 272 292 250 330 250 C368 250 398 272 398 340Z" />
      <path d="M802 340 C802 272 832 250 870 250 C908 250 938 272 938 340Z" />
      {[170, 1030].map((x) => (
        <g key={x}>
          <rect x={x - 19} y="175" width="38" height="300" />
          <rect x={x - 32} y="212" width="64" height="14" />
          <rect x={x - 26} y="300" width="52" height="10" />
          <path d={`M${x - 20} 175 C${x - 26} 130 ${x} 112 ${x} 78 C${x} 112 ${x + 26} 130 ${x + 20} 175Z`} />
          <rect x={x - 2} y="40" width="4" height="40" />
        </g>
      ))}
    </g>
    {[600, 170, 1030].map((x, k) => (
      <g key={x} transform={`translate(${x},${k === 0 ? 78 : 36}) scale(${k === 0 ? 1.05 : 0.8})`}>
        <circle r="17" cx="0" cy="0" fill={fill} stroke="none" />
      </g>
    ))}
  </svg>
);

/* ---------- tall minaret ---------- */
export const Minaret: React.FC<{fill: string; height: number; accent?: string}> = ({fill, height, accent = 'rgba(255,205,120,.45)'}) => (
  <svg width={(height * 220) / 1500} height={height} viewBox="0 0 220 1500" style={{overflow: 'visible'}}>
    <g fill={fill} stroke={accent} strokeWidth="2">
      <path d="M62 1500 L158 1500 L134 330 L86 330Z" />
      <rect x="40" y="520" width="140" height="22" rx="4" />
      <rect x="64" y="545" width="92" height="40" />
      <rect x="30" y="318" width="160" height="26" rx="6" />
      <path d="M44 344 h132 l-16 16 h-100z" />
      <rect x="76" y="236" width="68" height="84" />
      <rect x="66" y="226" width="88" height="14" rx="4" />
      <path d="M72 226 C58 160 110 140 110 78 C110 140 162 160 148 226Z" />
      <rect x="108" y="40" width="4" height="44" />
    </g>
  </svg>
);

/* ---------- palm ---------- */
export const Palm: React.FC<{x: number; y: number; h: number; t: number; fill: string; flip?: number; seed?: number}> = ({x, y, h, t, fill, flip = 1, seed = 1}) => {
  const bend = 60 * flip;
  const topX = bend * 1.5, topY = -h;
  const sway = Math.sin(t * 0.7 + seed) * 1.6;
  const leaves = Array.from({length: 9}).map((_, k) => {
    const a = (-170 + k * 20 + rnd(k + seed) * 8) * (Math.PI / 180);
    const L = h * (0.34 + rnd(k * 3 + seed) * 0.12);
    const ex = topX + Math.cos(a) * L, ey = topY + Math.sin(a) * L * 0.55 + L * 0.35;
    const mx = topX + Math.cos(a) * L * 0.5, my = topY + Math.sin(a) * L * 0.9 - 10;
    const nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9;
    return `M${topX},${topY} Q${mx + nx},${my + ny} ${ex},${ey} Q${mx - nx},${my - ny + 8} ${topX},${topY}Z`;
  });
  return (
    <g transform={`translate(${x},${y}) rotate(${sway})`} fill={fill}>
      <path d={`M-9 0 Q${bend - 4} ${-h / 2} ${topX - 4} ${topY} L${topX + 4} ${topY} Q${bend + 8} ${-h / 2} 9 0Z`} />
      {leaves.map((d, i) => <path key={i} d={d} />)}
    </g>
  );
};

/* ---------- gold typography ---------- */
const toneGrad: Record<string, string> = {
  gold: `linear-gradient(180deg, ${C.gold1} 0%, ${C.gold2} 48%, ${C.gold3} 100%)`,
  white: `linear-gradient(180deg, #ffffff 0%, #f6ecd6 55%, #d9c9a8 100%)`,
  ash: `linear-gradient(180deg, #e9dfd6 0%, #a8968a 55%, #6d5a50 100%)`,
};
const toneGlow: Record<string, string> = {
  gold: 'rgba(246,196,69,.55)', white: 'rgba(255,240,200,.4)', ash: 'rgba(200,60,40,.5)',
};
export const GoldText: React.FC<{text: string; size: number; shine?: number; tone?: string; glow?: number; style?: React.CSSProperties}> = ({text, size, shine = -50, tone = 'gold', glow = 1, style}) => (
  <div style={{
    fontFamily: F.serif, fontWeight: 800, fontSize: size, lineHeight: 1.35, whiteSpace: 'nowrap', textAlign: 'center',
    padding: `${size * 0.22}px ${size * 0.12}px`, letterSpacing: 0,
    backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 14}%, rgba(255,255,255,.95) ${shine}%, rgba(255,255,255,0) ${shine + 14}%), ${toneGrad[tone]}`,
    WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent',
    filter: `drop-shadow(0 0 ${28 * glow}px ${toneGlow[tone]}) drop-shadow(0 10px 16px rgba(0,0,0,.55))`,
    ...style,
  }}>{text}</div>
);

/* ---------- punch word(s) ---------- */
export const Punch: React.FC<{
  t: number; at: number; dur: number; lines: string[]; size: number | number[]; y: number; pulses?: number[]; tone?: string; bloom?: boolean; x?: number;
}> = ({t, at, dur, lines, size, y, pulses = [], tone = 'gold', bloom = true, x = 540}) => {
  const {fps} = useVideoConfig();
  const u = t - at;
  if (u < -0.02 || u > dur + 0.6) return null;
  const outX = clamp01((u - dur) / 0.3);
  const outE = ease.in(outX);
  let pulse = 0;
  pulses.forEach((pt) => { if (u >= pt) pulse = Math.max(pulse, Math.max(0, 1 - (u - pt) / 0.4) ** 2); });
  const bl = clamp01(u / 0.9);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: 1 - outE}}>
      {bloom && (
        <div style={{
          position: 'absolute', left: '50%', top: '50%', width: 1500, height: 1000, transform: `translate(-50%,-50%) scale(${0.5 + bl * 1.1 + pulse * 0.35})`,
          background: `radial-gradient(closest-side, ${toneGlow[tone]}, rgba(0,0,0,0))`, opacity: (1 - bl) * 0.9 + 0.22 + pulse * 0.5,
        }} />
      )}
      {lines.map((ln, i) => {
        const lu = u - i * 0.2;
        const s = spring({frame: Math.max(0, lu) * fps, fps, config: {damping: 17, stiffness: 105, mass: 1}});
        const op = clamp01(lu / 0.22);
        const sz = Array.isArray(size) ? size[i] : size;
        const sc = (1.38 - 0.38 * s) * (1 + 0.016 * Math.sin(u * 2.3 + i)) * (1 + 0.12 * pulse) * (1 + 0.14 * outE);
        const blur = (1 - s) * 26 + outE * 22;
        return (
          <div key={i} style={{opacity: op, transform: `scale(${sc}) translateY(${(1 - s) * 50}px)`, filter: `blur(${blur}px)`, marginTop: i ? -sz * 0.12 : 0}}>
            <GoldText text={ln} size={sz} tone={tone} shine={-30 + clamp01((lu - 0.15) / 1.3) * 170} glow={1 + pulse * 0.9} />
          </div>
        );
      })}
    </div>
  );
};

/* ---------- scene wrapper (cross dissolve + camera push) ---------- */
export const Scene: React.FC<{t: number; a: number; b: number; push?: number; first?: boolean; last?: boolean; children: React.ReactNode; origin?: string}> = ({t, a, b, push = 0.08, first, last, children, origin = '50% 50%'}) => {
  const F0 = 0.45;
  if (t < a - F0 - 0.05 || t > b + F0 + 0.05) return null;
  const inO = first ? 1 : ramp01(t, a - F0, a + F0);
  const outO = last ? 1 : 1 - ramp01(t, b - F0, b + F0);
  const p = clamp01((t - (a - F0)) / (b - a + 2 * F0));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(inO, outO), overflow: 'hidden', transform: `scale(${1 + push * ease.soft(p)})`, transformOrigin: origin}}>
      {children}
    </div>
  );
};
const ramp01 = (t: number, a: number, b: number) => ease.soft(clamp01((t - a) / (b - a)));

/* ---------- global layers ---------- */
const noise = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0"/></filter><rect width="300" height="300" filter="url(#n)"/></svg>')}")`;
export const GrainVignette: React.FC<{frame: number}> = ({frame}) => (
  <>
    <div style={{position: 'absolute', inset: -40, backgroundImage: noise, opacity: 0.07, mixBlendMode: 'overlay', transform: `translate(${(frame * 37) % 60}px, ${(frame * 53) % 60}px)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,8,10,.55) 100%)'}} />
  </>
);

/* ---------- islamic star pattern ---------- */
export const StarPattern: React.FC<{t: number; opacity?: number; id: string}> = ({t, opacity = 0.16, id}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity}}>
    <defs>
      <pattern id={id} width="150" height="150" patternUnits="userSpaceOnUse" patternTransform={`translate(${t * 6},${t * 4})`}>
        <g fill="none" stroke="#e8b84a" strokeWidth="1.6">
          <rect x="35" y="35" width="80" height="80" />
          <rect x="35" y="35" width="80" height="80" transform="rotate(45 75 75)" />
          <circle cx="75" cy="75" r="20" />
          <path d="M0 0 L35 35 M150 0 L115 35 M0 150 L35 115 M150 150 L115 115" />
        </g>
      </pattern>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </svg>
);
