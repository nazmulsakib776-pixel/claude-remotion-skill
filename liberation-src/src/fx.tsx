import React from 'react';
import {AbsoluteFill, Img, delayRender, continueRender, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS, W, H, clamp01, ramp, eo3, rnd, lerp} from './theme';

const BN = 'U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+2C7C-2C7D,U+A8F1';
const LT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const faces: [string, string, string, string][] = [
  ['Noto Serif Bengali', 'fonts/noto-serif-bengali-bengali-800-normal.woff2', '800', BN],
  ['Noto Serif Bengali', 'fonts/noto-serif-bengali-latin-800-normal.woff2', '800', LT],
  ['Hind Siliguri', 'fonts/hind-siliguri-bengali-600-normal.woff2', '600', BN],
  ['Hind Siliguri', 'fonts/hind-siliguri-latin-600-normal.woff2', '600', LT],
];
export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all(faces.map(([fam, url, w, ur]) => new FontFace(fam, `url(${staticFile(url)})`, {weight: w, unicodeRange: ur}).load().then((f) => document.fonts.add(f))))
      .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
  }, [h]);
};

/** dip-to-black scene shell with fade in/out */
export const Shell: React.FC<{dur: number; children: React.ReactNode; fade?: number}> = ({dur, children, fade = 0.6}) => {
  const f = useCurrentFrame(), t = f / FPS;
  const o = Math.min(ramp(t, 0, fade), 1 - ramp(t, dur - fade, dur));
  return <AbsoluteFill style={{background: C.bg}}><AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill></AbsoluteFill>;
};

/** Global film look: grain, vignette, flicker, dust, watermark */
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const gx = Math.floor(rnd(f * 3.1) * 512), gy = Math.floor(rnd(f * 5.7) * 512);
  const flick = 0.045 * (rnd(Math.floor(f / 2) + 9) - 0.5);
  const scratches = Array.from({length: 3}, (_, i) => ({x: rnd(f * 7 + i * 13) * W, o: rnd(f * 3 + i) > 0.82 ? 0.16 : 0, h: 300 + rnd(f + i * 4) * 900, y: rnd(f * 2 + i) * H}));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${gx}px ${gy}px`, backgroundSize: '512px 512px', mixBlendMode: 'overlay', opacity: 0.34}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 68% at 50% 50%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.62) 100%)`}} />
      <AbsoluteFill style={{background: flick > 0 ? `rgba(255,240,210,${flick})` : `rgba(0,0,0,${-flick * 1.6})`}} />
      {scratches.map((s, i) => <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: 2, height: s.h, background: `rgba(230,215,180,${s.o})`}} />)}
      <div style={{position: 'absolute', right: 44, bottom: 52, fontFamily: F.ui, fontWeight: 600, fontSize: 28, color: 'rgba(240,228,196,.55)', letterSpacing: 1.5, textShadow: '0 2px 6px rgba(0,0,0,.8)'}}>by NS</div>
    </AbsoluteFill>
  );
};

/** drifting embers / ash particles */
export const Embers: React.FC<{n?: number; seed?: number; color?: string; speed?: number; rise?: boolean}> = ({n = 70, seed = 1, color = '255,170,80', speed = 1, rise = true}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({length: n}, (_, i) => {
        const r1 = rnd(i + seed * 100), r2 = rnd(i * 2.3 + seed), r3 = rnd(i * 5.1 + seed * 3);
        const sp = (40 + r3 * 90) * speed;
        const y = rise ? ((H + 80 - ((f / FPS) * sp + r2 * H * 2)) % (H + 160) + (H + 160)) % (H + 160) - 80 : ((f / FPS) * sp + r2 * H) % H;
        const x = r1 * W + Math.sin(f / 40 + i) * 30;
        const s = 2 + r3 * 5, tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 9 + i));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: 9, background: `rgba(${color},${tw * 0.8})`, boxShadow: `0 0 ${s * 3}px rgba(${color},${tw * 0.6})`}} />;
      })}
    </AbsoluteFill>
  );
};

/** Real-proportion flag of Bangladesh drawn as waving cloth. cx,cy = hoist top-left. */
export const Flag: React.FC<{x: number; y: number; w: number; t: number; amp?: number}> = ({x, y, w, t, amp = 0.05}) => {
  const h = w * 0.6, N = 28;
  const wave = (u: number) => Math.sin(u * 5.2 - t * 5.5) * amp * w * u + Math.sin(u * 9 - t * 8) * amp * 0.25 * w * u;
  const top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, px = x + u * w, off = wave(u); top.push(`${px},${y + off}`); bot.unshift(`${px},${y + h + off}`); }
  const poly = top.concat(bot).join(' ');
  const cu = 0.45, cxp = x + cu * w, cyp = y + h / 2 + wave(cu), r = w * 0.2 * 0.5 * 1.0;
  const shades = Array.from({length: N}, (_, i) => {
    const u0 = i / N, u1 = (i + 1) / N, d = (wave(u1) - wave(u0)) / (w / N);
    const a = clamp01(Math.abs(d) * 1.8) * 0.5, light = d < 0;
    return <polygon key={i} points={`${x + u0 * w},${y + wave(u0)} ${x + u1 * w},${y + wave(u1)} ${x + u1 * w},${y + h + wave(u1)} ${x + u0 * w},${y + h + wave(u0)}`} fill={light ? `rgba(255,240,210,${a * 0.45})` : `rgba(0,0,0,${a})`} />;
  });
  return (
    <g>
      <polygon points={poly} fill={C.deepGreen} />
      <ellipse cx={cxp} cy={cyp} rx={r * 1.0} ry={r * 1.0} fill={C.flagRed} />
      {shades}
    </g>
  );
};

/** Large bold date typography. */
export const DateBlock: React.FC<{day: string; month: string; year?: string; t: number; at?: number; x?: number; y?: number; size?: number; align?: 'left' | 'center'}> = ({day, month, year, t, at = 0.3, x = 70, y = 120, size = 190, align = 'left'}) => {
  const p = eo3(ramp(t, at, at + 0.9)), p2 = eo3(ramp(t, at + 0.35, at + 1.2));
  return (
    <div style={{position: 'absolute', left: align === 'center' ? 0 : x, width: align === 'center' ? W : undefined, top: y, textAlign: align, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, color: C.paper, textShadow: '0 4px 24px rgba(0,0,0,.85)'}}>
      <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: 2, whiteSpace: 'nowrap'}}>{day}</div>
      <div style={{display: 'flex', gap: 22, alignItems: 'baseline', justifyContent: align === 'center' ? 'center' : 'flex-start', opacity: p2, marginTop: 4}}>
        <span style={{fontFamily: F.serif, fontWeight: 800, fontSize: size * 0.36, color: C.gold, whiteSpace: 'nowrap'}}>{month}</span>
        {year && <span style={{fontFamily: F.ui, fontWeight: 600, fontSize: size * 0.3, color: 'rgba(228,211,171,.6)'}}>{year}</span>}
      </div>
      <div style={{height: 4, width: 260 * p2, background: C.gold, marginTop: 14, marginLeft: align === 'center' ? 'auto' : 0, marginRight: align === 'center' ? 'auto' : 0, opacity: .85}} />
    </div>
  );
};

export const PlaceTitle: React.FC<{text: string; sub?: string; t: number; at?: number; y?: number; size?: number; align?: 'left' | 'center'; x?: number}> = ({text, sub, t, at = 0.2, y = 160, size = 150, align = 'center', x = 70}) => {
  const p = eo3(ramp(t, at, at + 1.1));
  return (
    <div style={{position: 'absolute', left: align === 'center' ? 0 : x, width: align === 'center' ? W : undefined, top: y, textAlign: align, opacity: p, letterSpacing: 6 - p * 4 + 2, color: C.paper, textShadow: '0 4px 28px rgba(0,0,0,.9)'}}>
      <div style={{fontFamily: F.serif, fontWeight: 800, fontSize: size, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{text}</div>
      {sub && <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: size * 0.2, letterSpacing: 10, color: C.gold, marginTop: 8, textTransform: 'uppercase'}}>{sub}</div>}
    </div>
  );
};

export const Tag: React.FC<{x: number; y: number; text: string; o?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, text, o = 1, size = 38, color = C.paper, anchor = 'start'}) => (
  <div style={{position: 'absolute', left: anchor === 'middle' ? x - 300 : anchor === 'end' ? x - 600 : x, width: anchor === 'start' ? undefined : 600, top: y, textAlign: anchor === 'middle' ? 'center' : anchor === 'end' ? 'right' : 'left', opacity: o, fontFamily: F.ui, fontWeight: 600, fontSize: size, color, whiteSpace: 'nowrap', textShadow: '0 0 6px #000, 0 0 14px #000, 0 2px 3px #000'}}>{text}</div>
);
