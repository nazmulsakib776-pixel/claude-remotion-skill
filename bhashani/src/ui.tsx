import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import geo from './geo.json';
import {C, SANS, SERIF, sec} from './theme';
import manifest from './photo-manifest.json';
import meta from './photo-meta.json';

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const has = (k: string) => (manifest as string[]).includes(k);

/** Fade a scene in from / out to black (sober, no flashy transitions). */
export const Shot: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 18], [0, 1], clamp), interpolate(f, [frames - 18, frames], [1, 0], clamp));
  return <AbsoluteFill style={{background: C.bg}}><AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill></AbsoluteFill>;
};

/** Show children from t0 to t1 (seconds, scene-local) with soft cross-fades. */
export const At: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [sec(a), sec(a + 0.9)], [0, 1], clamp), interpolate(f, [sec(b - 0.9), sec(b)], [1, 0], clamp));
  if (f < sec(a) - 1 || f > sec(b) + 1) return null;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Rise: React.FC<{t: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({t, children, style, dur = 0.9}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [sec(t), sec(t + dur)], [0, 1], {...clamp, easing: ease});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 14}px)`, ...style}}>{children}</div>;
};

export const ByNS: React.FC = () => (
  <div style={{position: 'absolute', right: 22, bottom: 14, fontFamily: SANS, fontWeight: 600, fontSize: 15, letterSpacing: 1, color: C.paper, opacity: 0.72, textShadow: '0 1px 3px rgba(0,0,0,.9)', zIndex: 50}}>by NS</div>
);

export const Vignette: React.FC<{s?: number}> = ({s = 0.6}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,${s}) 100%)`, pointerEvents: 'none'}} />
);

export const Grain: React.FC<{o?: number}> = ({o = 0.1}) => (
  <AbsoluteFill style={{opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <svg width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
  </AbsoluteFill>
);

export const Rule: React.FC<{w?: number}> = ({w = 70}) => <div style={{width: w, height: 3, background: C.red, borderRadius: 2}} />;

/** Date + place heading, top-left. */
export const Head: React.FC<{date: string; place?: string; t?: number}> = ({date, place, t = 0.3}) => (
  <Rise t={t} style={{position: 'absolute', top: 34, left: 56, zIndex: 20}}>
    <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: C.gold, lineHeight: 1.25, textShadow: '0 2px 8px rgba(0,0,0,.85)'}}>{date}</div>
    {place && <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.paper, marginTop: 2, textShadow: '0 2px 8px rgba(0,0,0,.85)'}}>{place}</div>}
    <div style={{marginTop: 12}}><Rule /></div>
  </Rise>
);

export type Ln = {t: number; text: string; strong?: boolean};
/** Lower caption plate (key lines). */
export const Plate: React.FC<{lines: Ln[]; width?: number; left?: number; bottom?: number; right?: number}> = ({lines, width = 660, left = 56, bottom = 66, right}) => {
  const f = useCurrentFrame();
  const t0 = lines[0].t;
  const po = interpolate(f, [sec(t0 - 0.2), sec(t0 + 0.6)], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: right === undefined ? left : undefined, right, bottom, width, padding: '18px 26px 20px', background: `rgba(8,9,8,${0.8 * po})`, borderLeft: `4px solid rgba(192,57,43,${po})`, zIndex: 20}}>
      {lines.map((l, i) => (
        <Rise key={i} t={l.t} style={{fontFamily: l.strong ? SERIF : SANS, fontWeight: l.strong ? 700 : 400, fontSize: l.strong ? 36 : 28, lineHeight: 1.5, color: l.strong ? C.paper : '#dcd5c3', marginTop: i ? 6 : 0}}>{l.text}</Rise>
      ))}
    </div>
  );
};

export const photoCredit = (k: string) => {
  const m = (meta as any)[k]; if (!m) return '';
  return `ছবি: ${m.artist} · Wikimedia Commons · ${m.license}`;
};
const FILTER = 'grayscale(0.45) sepia(0.22) contrast(1.05) brightness(0.9)';

/** Real photo. mode 'full' = full-bleed cover with Ken Burns; 'plate' = framed print on a blurred dark ground (for small/low-res archive images). */
export const Photo: React.FC<{k: string; frames: number; mode?: 'full' | 'plate'; from?: [number, number, number]; to?: [number, number, number]; pos?: string; origin?: string; plateH?: number; plateX?: number; plateY?: number; kind: 'archive' | 'today'; note: string; frame?: [number, number, number, number]}> = ({k, frames, mode = 'full', from = [1.0, 0, 0], to = [1.08, -14, -6], pos = '50% 50%', origin = '50% 50%', plateH = 560, plateX = 1010, plateY, kind, note}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, frames], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const s = from[0] + (to[0] - from[0]) * p, x = from[1] + (to[1] - from[1]) * p, y = from[2] + (to[2] - from[2]) * p;
  const src = staticFile(`photos/${k}.jpg`);
  const m = (meta as any)[k];
  const ratio = m ? m.width / m.height : 1.4;
  return (
    <AbsoluteFill>
      {mode === 'plate' && <AbsoluteFill style={{overflow: 'hidden'}}><Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(0.3) grayscale(0.6)', transform: 'scale(1.2)'}} /></AbsoluteFill>}
      {mode === 'full' ? (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: origin, filter: FILTER}} />
        </AbsoluteFill>
      ) : (
        <div style={{position: 'absolute', top: plateY ?? (720 - plateH) / 2 - 10, left: plateX - (plateH * ratio) / 2, width: plateH * ratio, height: plateH, border: '10px solid #d9d2bf', boxShadow: '0 18px 50px rgba(0,0,0,.75)', overflow: 'hidden', background: '#000'}}>
          <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: origin, filter: FILTER}} />
        </div>
      )}
      <Grain />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 30%), linear-gradient(90deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 60%), linear-gradient(0deg, rgba(0,0,0,.65) 0%, rgba(0,0,0,0) 38%)'}} />
      <Vignette />
      <div style={{position: 'absolute', top: 40, right: 44, fontFamily: SANS, fontWeight: 600, fontSize: 17, color: C.bg, background: kind === 'archive' ? C.gold : '#9fb3b8', padding: '2px 12px', borderRadius: 3, zIndex: 20}}>{kind === 'archive' ? 'আর্কাইভ ছবি' : 'সাম্প্রতিক ছবি'}</div>
      <div style={{position: 'absolute', left: 58, bottom: 20, fontFamily: SANS, fontSize: 15, color: C.paper, opacity: 0.8, textShadow: '0 1px 3px #000', maxWidth: 1000, zIndex: 20}}>{note} — {photoCredit(k)}</div>
    </AbsoluteFill>
  );
};

/** Dark typographic ground with a slow drifting light. */
export const Ground: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const d = interpolate(f, [0, frames], [0, 1], clamp);
  return (<AbsoluteFill><AbsoluteFill style={{background: `radial-gradient(ellipse at ${28 + d * 14}% 42%, #1c211d 0%, ${C.bg} 70%)`}} /><Grain o={0.07} /><Vignette s={0.5} /></AbsoluteFill>);
};

export const Flag: React.FC<{width?: number}> = ({width = 300}) => {
  const h = width * 0.6, R = h * 0.4, cx = width * 0.45, cy = h * 0.5;
  const proj = geoMercator().fitExtent([[cx - R * 0.62, cy - R * 0.72], [cx + R * 0.62, cy + R * 0.72]], (geo as any).bd);
  const d = geoPath(proj)((geo as any).bd) || '';
  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} style={{boxShadow: '0 10px 30px rgba(0,0,0,.6)', filter: 'saturate(0.85)'}}>
      <rect width={width} height={h} fill="#006a4e" /><circle cx={cx} cy={cy} r={R} fill="#f42a41" /><path d={d} fill="#f4c542" />
    </svg>
  );
};
