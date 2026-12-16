import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import bd from './bd.json';
import {geoMercator, geoPath} from 'd3-geo';
import {C, SANS, SERIF, sec} from './theme';
import photoMeta from './photo-meta.json';
import manifest from './photo-manifest.json';

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Fade a shot in/out of black. */
export const ShotFrame: React.FC<{frames: number; children: React.ReactNode; fadeIn?: number; fadeOut?: number}> = ({frames, children, fadeIn = 14, fadeOut = 14}) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, fadeIn], [0, 1], clamp), interpolate(f, [frames - fadeOut, frames], [1, 0], clamp));
  return <AbsoluteFill style={{background: C.bg}}><AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill></AbsoluteFill>;
};

/** Text that fades+rises at local time t (seconds). */
export const Reveal: React.FC<{t: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({t, children, style, dur = 0.8}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [sec(t), sec(t + dur)], [0, 1], {...clamp, easing: ease});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...style}}>{children}</div>;
};

/** Small "by NS" credit, bottom-RIGHT, on every frame. */
export const ByNS: React.FC = () => (
  <div style={{position: 'absolute', right: 22, bottom: 14, fontFamily: SANS, fontWeight: 600, fontSize: 15, letterSpacing: 1, color: C.paper, opacity: 0.72, textShadow: '0 1px 3px rgba(0,0,0,.9)'}}>by NS</div>
);

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: 'none'}} />
);

/** Static fine film grain (breaks up 8-bit banding in smooth skies). */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => (
  <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <svg width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
  </AbsoluteFill>
);

export const Rule: React.FC<{w?: number; color?: string}> = ({w = 64, color = C.red}) => <div style={{width: w, height: 3, background: color, borderRadius: 2}} />;

/** Caption block used over photos and maps: lines appear staggered. */
export const LowerPanel: React.FC<{kicker?: string; title?: string; lines: {t: number; text: string; strong?: boolean}[]; width?: number; left?: number; bottom?: number}> = ({kicker, title, lines, width = 640, left = 56, bottom = 64}) => {
  const f = useCurrentFrame();
  const t0 = kicker ? 0.3 : title ? 0.5 : lines[0].t;
  const po = interpolate(f, [sec(t0 - 0.2), sec(t0 + 0.5)], [0, 1], clamp);
  return (
  <div style={{position: 'absolute', left, bottom, width, padding: '20px 26px 22px', background: `rgba(8,10,9,${0.78 * po})`, borderLeft: `4px solid rgba(192,57,43,${po})`}}>
    {kicker && <Reveal t={0.3}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: C.gold, letterSpacing: 0.5, marginBottom: 4}}>{kicker}</div></Reveal>}
    {title && <Reveal t={0.5}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: C.paper, lineHeight: 1.35, marginBottom: 8}}>{title}</div></Reveal>}
    {lines.map((l, i) => (
      <Reveal key={i} t={l.t} style={{fontFamily: SANS, fontWeight: l.strong ? 600 : 400, fontSize: 26, lineHeight: 1.55, color: l.strong ? C.paper : '#ddd6c4', marginTop: i ? 6 : 0}}>{l.text}</Reveal>
    ))}
  </div>
  );
};

type PhotoKey = keyof typeof photoMeta;
export const photoCredit = (k: PhotoKey) => {
  const m = (photoMeta as any)[k];
  const a = (m.artist || 'অজানা').replace(/^User:/, '').slice(0, 48);
  return `ছবি: ${a} · Wikimedia Commons · ${m.license}`;
};

/** Real photo with slow Ken Burns + vignette. Never distorts: always objectFit cover. */
export const PhotoLayer: React.FC<{k: PhotoKey; frames: number; from?: [number, number, number]; to?: [number, number, number]; fit?: 'cover' | 'contain'; pos?: string; origin?: string; style?: React.CSSProperties}> = ({k, frames, from = [1.0, 0, 0], to = [1.08, -12, -6], fit = 'cover', pos = '50% 50%', origin = '50% 50%', style}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, frames], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const s = from[0] + (to[0] - from[0]) * p, x = from[1] + (to[1] - from[1]) * p, y = from[2] + (to[2] - from[2]) * p;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...style}}>
      <Img src={staticFile(`photos/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: fit, objectPosition: pos, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: origin, filter: 'saturate(0.82) contrast(1.06) brightness(0.92)'}} />
    </div>
  );
};

const PhotoShotReal: React.FC<{k: PhotoKey; frames: number; placeLabel: string; kicker?: string; lines: {t: number; text: string; strong?: boolean}[]; badge?: string; from?: [number, number, number]; to?: [number, number, number]; pos?: string; origin?: string; contain?: boolean; panelWidth?: number; panelLeft?: number; panelBottom?: number; title?: string}> = (p) => (
  <ShotFrame frames={p.frames}>
    {p.contain && <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}><Img src={staticFile(`photos/${p.k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(0.45) saturate(0.8)', transform: 'scale(1.15)'}} /></div>}
    {p.contain ? <PhotoLayer k={p.k} frames={p.frames} from={p.from} to={p.to} fit="contain" style={{left: 660, right: 40, top: 0, bottom: 0}} /> : <PhotoLayer k={p.k} frames={p.frames} from={p.from} to={p.to} pos={p.pos} origin={p.origin} />}
    <Grain />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 62%), linear-gradient(0deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 40%)'}} />
    <Vignette />
    <Reveal t={0.2} style={{position: 'absolute', top: 36, left: 56}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: C.paper, textShadow: '0 2px 6px rgba(0,0,0,.8)'}}>{p.placeLabel}</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 17, color: C.bg, background: C.gold, padding: '2px 10px', borderRadius: 3}}>{p.badge ?? 'আজকের ছবি'}</div>
      </div>
    </Reveal>
    <LowerPanel kicker={p.kicker} title={p.title} lines={p.lines} width={p.panelWidth} left={p.panelLeft} bottom={p.panelBottom ?? 70} />
    <div style={{position: 'absolute', left: 58, bottom: 20, fontFamily: SANS, fontSize: 15, color: C.paper, opacity: 0.8, textShadow: '0 1px 3px #000', maxWidth: 900}}>{photoCredit(p.k)}</div>
  </ShotFrame>
);

// ---- Flag (1971 Bangladesh flag: green field, red disc with golden map) ----
const bdFeature: any = bd;
export const Flag: React.FC<{width?: number; style?: React.CSSProperties}> = ({width = 300, style}) => {
  const h = width * 0.6, R = h * 0.4, cx = width * 0.45, cy = h * 0.5;
  const proj = geoMercator().fitExtent([[cx - R * 0.62, cy - R * 0.72], [cx + R * 0.62, cy + R * 0.72]], bdFeature);
  const d = geoPath(proj)(bdFeature) || '';
  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} style={{boxShadow: '0 10px 30px rgba(0,0,0,.6)', ...style}}>
      <rect width={width} height={h} fill="#006a4e" />
      <circle cx={cx} cy={cy} r={R} fill="#f42a41" />
      <path d={d} fill="#f4c542" />
    </svg>
  );
};

// ---- Pure typography shot ----
export const TextShot: React.FC<{frames: number; kicker?: string; big?: string; bigSize?: number; lines?: {t: number; text: string; strong?: boolean; size?: number; color?: string}[]; flag?: boolean; align?: 'left' | 'center'; bigT?: number}> = ({frames, kicker, big, bigSize = 120, lines = [], flag, align = 'left', bigT = 0.4}) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, frames], [0, 1], clamp);
  return (
    <ShotFrame frames={frames}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at ${30 + drift * 10}% 40%, #1b221e 0%, ${C.bg} 70%)`}} />
      <div style={{position: 'absolute', left: 80, right: flag ? 460 : 80, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start', textAlign: align}}>
        {kicker && <Reveal t={0.2}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: C.gold, letterSpacing: 1, marginBottom: 6}}>{kicker}</div></Reveal>}
        {big && <Reveal t={bigT} dur={1.1}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: bigSize, color: C.paper, lineHeight: 1.25}}>{big}</div></Reveal>}
        {(kicker || big) && <Reveal t={bigT + 0.5} dur={1}><div style={{marginTop: 14, marginBottom: 20}}><Rule w={90} /></div></Reveal>}
        {lines.map((l, i) => (
          <Reveal key={i} t={l.t} style={{fontFamily: l.strong ? SERIF : SANS, fontWeight: l.strong ? 700 : 400, fontSize: l.size ?? (l.strong ? 38 : 31), lineHeight: 1.6, color: l.color ?? (l.strong ? C.paper : '#d9d2c0'), marginTop: i ? 10 : 0}}>{l.text}</Reveal>
        ))}
      </div>
      {flag && <Reveal t={0.8} dur={1.2} style={{position: 'absolute', right: 80, top: 190}}>
        <Flag width={330} />
        <div style={{fontFamily: SANS, fontSize: 17, color: C.mute, marginTop: 14, width: 330, lineHeight: 1.45}}>১৯৭১ সালের স্বাধীন বাংলাদেশের পতাকা — সবুজ জমিনে লাল বৃত্তের ভেতরে সোনালি মানচিত্র</div>
      </Reveal>}
      <Vignette strength={0.5} />
    </ShotFrame>
  );
};

/** If a verified photo for this place could not be obtained, show a typography card instead (never a substitute photo). */
export const PhotoShot: React.FC<React.ComponentProps<typeof PhotoShotReal>> = (p) => {
  if ((manifest as string[]).includes(p.k)) return <PhotoShotReal {...p} />;
  return <TextShot frames={p.frames} kicker={p.kicker} big={p.placeLabel} bigSize={72} lines={p.lines.map((l) => ({...l, size: l.strong ? 38 : 31}))} />;
};

export const has = (k: string) => (manifest as string[]).includes(k);
/** First available verified photo among alternatives (all alternatives depict the same named place). */
export const pick = (...ks: string[]) => (ks.find(has) ?? ks[0]) as PhotoKey;
export const USED_KEYS = ['rupsha1', 'city1', 'chuknagar', pick('gallamari1', 'gallamari2'), pick('mongla1', 'mongla2'), 'shipyard1', pick('circuit2', 'circuit3', 'circuit1')].filter(has);
