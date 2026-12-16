import React from 'react';
import {FONT} from './fonts';

export const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIO = (k: number) => {
  k = clamp(k);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
export const pop = (t: number, at: number, dur = 0.35) => {
  const k = clamp((t - at) / dur);
  if (k <= 0) return 0;
  // overshoot
  const c1 = 2.2;
  return 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

export const Heart: React.FC<{x: number; y: number; s?: number; c?: string; rot?: number; o?: number}> = ({x, y, s = 1, c = '#ff4f7b', rot = 0, o = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M 0,18 C -34,-6 -22,-34 0,-16 C 22,-34 34,-6 0,18 Z" fill={c} stroke="#222" strokeWidth={3} strokeLinejoin="round" />
    <path d="M -14,-14 Q -20,-8 -16,-2" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

export const Hearts: React.FC<{t: number; x: number; y: number; n?: number; spread?: number; speed?: number; size?: number; colors?: string[]}> = ({t, x, y, n = 8, spread = 260, speed = 0.5, size = 1, colors = ['#ff4f7b', '#ff8fab', '#ff2e63']}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (t * speed + rnd(i + 3)) % 1;
      const hx = x + (rnd(i * 2 + 1) - 0.5) * spread + Math.sin(k * 7 + i) * 24;
      const hy = y - k * 520;
      const o = k < 0.1 ? k * 10 : k > 0.7 ? (1 - k) / 0.3 : 1;
      return <Heart key={i} x={hx} y={hy} s={(0.7 + rnd(i + 9) * 0.8) * size} c={colors[i % colors.length]} rot={Math.sin(k * 6 + i) * 18} o={o} />;
    })}
  </g>
);

export const Sparkle: React.FC<{x: number; y: number; s?: number; c?: string; rot?: number}> = ({x, y, s = 1, c = '#fff3a6', rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0,-26 Q 3,-3 26,0 Q 3,3 0,26 Q -3,3 -26,0 Q -3,-3 0,-26 Z" fill={c} stroke="#e6a817" strokeWidth={2} />
  </g>
);
export const Sparkles: React.FC<{t: number; x: number; y: number; w: number; h: number; n?: number; c?: string}> = ({t, x, y, w, h, n = 10, c}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (t * 0.9 + rnd(i)) % 1;
      const s = Math.sin(k * Math.PI);
      return <Sparkle key={i} x={x + rnd(i + 20) * w} y={y + rnd(i + 40) * h} s={s * (0.5 + rnd(i + 5))} c={c} rot={k * 90} />;
    })}
  </g>
);

export const Confetti: React.FC<{t: number; n?: number; w?: number; h?: number; palette?: string[]; petals?: boolean}> = ({t, n = 60, w = 1080, h = 1920, palette = ['#ff4f7b', '#ffd166', '#06d6a0', '#4cc9f0', '#f78c1f', '#b388ff'], petals}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const sp = 0.22 + rnd(i + 1) * 0.3;
      const k = (t * sp + rnd(i + 7)) % 1;
      const x = rnd(i + 11) * w + Math.sin(t * 2 + i) * 40;
      const y = -60 + k * (h + 120);
      const rot = t * (120 + rnd(i) * 240) + i * 40;
      const c = palette[i % palette.length];
      return petals ? (
        <ellipse key={i} cx={x} cy={y} rx={9} ry={15} fill={c} opacity={0.92} transform={`rotate(${rot} ${x} ${y})`} />
      ) : (
        <rect key={i} x={x} y={y} width={14} height={22} fill={c} stroke="rgba(0,0,0,.25)" strokeWidth={1.5} transform={`rotate(${rot} ${x} ${y}) scale(${Math.cos(t * 5 + i)},1)`} />
      );
    })}
  </g>
);

/* onomatopoeia / pop text with outline */
export const PopText: React.FC<{t: number; at: number; x: number; y: number; text: string; size?: number; fill?: string; stroke?: string; rot?: number; hold?: boolean; end?: number}> = ({t, at, x, y, text, size = 110, fill = '#ffd23f', stroke = '#222', rot = -6, end}) => {
  const s = pop(t, at, 0.3);
  if (s <= 0) return null;
  const out = end !== undefined ? clamp((end - t) / 0.2) : 1;
  const wob = Math.sin((t - at) * 14) * 2;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot + wob}) scale(${s * out})`} opacity={out}>
      <text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={fill} stroke={stroke} strokeWidth={size * 0.12} strokeLinejoin="round" paintOrder="stroke" style={{paintOrder: 'stroke'}}>
        {text}
      </text>
    </g>
  );
};

/* thought / speech bubble */
export const Bubble: React.FC<{t: number; at: number; x: number; y: number; w: number; h: number; tail?: [number, number]; thought?: boolean; children?: React.ReactNode; end?: number; fill?: string}> = ({t, at, x, y, w, h, tail = [0, 80], thought, children, end, fill = '#ffffff'}) => {
  const s = pop(t, at, 0.4);
  if (s <= 0) return null;
  const out = end !== undefined ? clamp((end - t) / 0.2) : 1;
  const fl = Math.sin(t * 2.4) * 5;
  return (
    <g transform={`translate(${x},${y + fl}) scale(${s * out})`} opacity={out}>
      {thought ? (
        <g fill={fill} stroke="#222" strokeWidth={4}>
          <circle cx={tail[0] * 0.35} cy={h / 2 + tail[1] * 0.35} r={10} />
          <circle cx={tail[0] * 0.65} cy={h / 2 + tail[1] * 0.68} r={16} />
          <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} />
          <ellipse cx={-w * 0.3} cy={-h * 0.35} rx={w * 0.2} ry={h * 0.22} stroke="none" />
          <ellipse cx={w * 0.3} cy={-h * 0.33} rx={w * 0.2} ry={h * 0.22} stroke="none" />
          <ellipse cx={0} cy={0} rx={w / 2 - 4} ry={h / 2 - 4} stroke="none" />
        </g>
      ) : (
        <g fill={fill} stroke="#222" strokeWidth={4} strokeLinejoin="round">
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.32} />
          <path d={`M ${tail[0] - 26},${h / 2 - 3} L ${tail[0]},${h / 2 + tail[1]} L ${tail[0] + 26},${h / 2 - 3} Z`} />
          <path d={`M ${tail[0] - 22},${h / 2 - 4} L ${tail[0] + 22},${h / 2 - 4}`} stroke={fill} strokeWidth={8} />
        </g>
      )}
      <g>{children}</g>
    </g>
  );
};

/* icons (centered at 0,0, ~120 px) */
export const Briefcase: React.FC = () => (
  <g stroke="#222" strokeWidth={4} strokeLinejoin="round">
    <path d="M -22,-34 L -22,-46 Q -22,-54 -14,-54 L 14,-54 Q 22,-54 22,-46 L 22,-34" fill="none" strokeWidth={7} />
    <rect x={-60} y={-36} width={120} height={84} rx={12} fill="#a0643a" />
    <rect x={-60} y={-4} width={120} height={8} fill="#7a4a28" />
    <rect x={-10} y={-12} width={20} height={22} rx={4} fill="#ffd23f" />
  </g>
);
export const MoneyBag: React.FC = () => (
  <g stroke="#222" strokeWidth={4} strokeLinejoin="round">
    <path d="M -26,-44 L -34,-62 Q 0,-48 34,-62 L 26,-44 C 70,-10 60,50 0,52 C -60,50 -70,-10 -26,-44 Z" fill="#e9c46a" />
    <path d="M -30,-46 Q 0,-34 30,-46" fill="none" />
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill="#222" stroke="none">৳</text>
  </g>
);
export const ClockIcon: React.FC<{t: number}> = ({t}) => (
  <g stroke="#222" strokeWidth={4} strokeLinecap="round">
    <circle r={54} fill="#fff" />
    <circle r={54} fill="none" stroke="#e63946" strokeWidth={8} />
    <path d="M 0,-40 L 0,-32 M 0,40 L 0,32 M -40,0 L -32,0 M 40,0 L 32,0" />
    <path d="M 0,0 L 0,-26" transform={`rotate(${t * 40})`} />
    <path d="M 0,0 L 0,-38" transform={`rotate(${t * 480})`} strokeWidth={3} />
    <circle r={5} fill="#222" />
  </g>
);
export const Question: React.FC<{c?: string}> = ({c = '#ffd23f'}) => (
  <text textAnchor="middle" y={44} fontFamily={FONT} fontWeight={800} fontSize={150} fill={c} stroke="#222" strokeWidth={14} paintOrder="stroke" style={{paintOrder: 'stroke'}}>?</text>
);

export const Stars: React.FC<{t: number; x: number; y: number; r?: number}> = ({t, x, y, r = 60}) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const a = t * 6 + (i * Math.PI) / 2;
      return <Sparkle key={i} x={x + Math.cos(a) * r} y={y + Math.sin(a) * r * 0.35} s={0.6} c="#ffe066" rot={a * 20} />;
    })}
  </g>
);

export const Steam: React.FC<{t: number; x: number; y: number; n?: number; c?: string}> = ({t, x, y, n = 5, c = '#ffffff'}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (t * 0.6 + i / n) % 1;
      return <circle key={i} cx={x + Math.sin(k * 8 + i) * 26} cy={y - k * 200} r={20 + k * 34} fill={c} opacity={(1 - k) * 0.7} />;
    })}
  </g>
);
