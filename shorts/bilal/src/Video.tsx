import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, delayRender, continueRender, staticFile, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {C, F, W, H, FPS, ease, clamp01, ramp} from './theme';
import {pages} from './data';
import {Scene, GrainVignette, GoldText} from './fx';
import {S1, S2, S3, S4, S5, S6, S7, End} from './scenes';

const BN = 'U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+2C7C-2C7D,U+A8F1';
const LT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const faces: [string, string, string, string][] = [
  ['Noto Serif Bengali', 'fonts/noto-serif-bengali-bengali-800-normal.woff2', '800', BN],
  ['Noto Serif Bengali', 'fonts/noto-serif-bengali-latin-800-normal.woff2', '800', LT],
  ['Noto Serif Bengali', 'fonts/noto-serif-bengali-bengali-500-normal.woff2', '500', BN],
  ['Noto Serif Bengali', 'fonts/noto-serif-bengali-latin-500-normal.woff2', '500', LT],
  ['Hind Siliguri', 'fonts/hind-siliguri-bengali-600-normal.woff2', '600', BN],
  ['Hind Siliguri', 'fonts/hind-siliguri-latin-600-normal.woff2', '600', LT],
];
const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all(faces.map(([fam, url, w, ur]) => new FontFace(fam, `url(${staticFile(url)})`, {weight: w, unicodeRange: ur}).load().then((f) => document.fonts.add(f))))
      .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
  }, [h]);
};

const Captions: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const page = pages.find((p) => t >= p.start - 0.02 && t < p.end);
  if (!page) return null;
  const outFade = 1 - ramp(t, page.end - 0.12, page.end);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, bottom: 330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '6px 26px', opacity: outFade}}>
      {page.toks.map((k, i) => {
        const started = t >= k.s;
        const f = Math.max(0, (t - k.s) * fps);
        const s = spring({frame: f, fps, config: {damping: 14, stiffness: 170, mass: 0.6}});
        const cur = t >= k.s && t < k.e;
        return (
          <span key={i} style={{
            fontFamily: F.ui, fontWeight: 600, fontSize: 82, lineHeight: 1.5, whiteSpace: 'nowrap', letterSpacing: 0,
            opacity: started ? clamp01(f / 4) : 0, transform: `translateY(${(1 - s) * 26}px) scale(${0.82 + 0.18 * s})`,
            color: cur ? '#ffd45e' : '#fff8ea',
            textShadow: cur ? '0 0 22px rgba(255,196,60,.85), 0 4px 10px rgba(0,0,0,.85)' : '0 3px 12px rgba(0,0,0,.9), 0 0 3px rgba(0,0,0,.7)',
          }}>{k.raw.replace(/—/g, '')}</span>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', right: 48, top: 70, width: 128, height: 128, transform: `scale(${1 + 0.015 * Math.sin(t * 2)})`}}>
    <div style={{position: 'absolute', inset: -4, borderRadius: '50%', border: '2.5px solid rgba(246,196,69,.9)', boxShadow: '0 0 22px rgba(246,196,69,.5)'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: '#021c1e'}}>
      <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%', transform: 'scale(1.1)'}} />
    </div>
  </div>
);

export const Bilal: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const endCard = t > 112.0;
  return (
    <AbsoluteFill style={{background: C.tealDeep, overflow: 'hidden'}}>
      <Scene t={t} a={0} b={12.9} first push={0.1}><S1 t={t} /></Scene>
      <Scene t={t} a={12.9} b={27.5} push={0.09}><S2 t={t} /></Scene>
      <Scene t={t} a={27.5} b={56.9} push={0.07}><S3 t={t} /></Scene>
      <Scene t={t} a={56.9} b={67.5} push={0.1}><S4 t={t} /></Scene>
      <Scene t={t} a={67.5} b={81.3} push={0.08}><S5 t={t} /></Scene>
      <Scene t={t} a={81.3} b={100.4} push={0.06}><S6 t={t} /></Scene>
      <Scene t={t} a={100.4} b={112.4} push={0.07}><S7 t={t} /></Scene>
      <Scene t={t} a={112.4} b={117} last push={0.04}><End t={t} /></Scene>
      <GrainVignette frame={frame} />
      {/* bottom readability gradient */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 650, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,8,10,.5))', opacity: endCard ? 0 : 1}} />
      <Captions t={t} />
      {t < 112.5 || true ? <div style={{opacity: 1 - ramp(t, 112.2, 112.8)}}><Badge t={t} /></div> : null}
      <div style={{position: 'absolute', left: 44, bottom: 52, fontFamily: F.ui, fontWeight: 600, fontSize: 28, color: 'rgba(255,244,214,.5)', letterSpacing: 1.5, textShadow: '0 2px 6px rgba(0,0,0,.7)'}}>by NS</div>
      {/* audio */}
      <Audio src={staticFile('audio/pad.wav')} volume={(f) => 0.13 * clamp01(f / 60) * clamp01((TOTAL - f) / 90)} />
      <Audio src={staticFile('audio/narration.mp3')} volume={1} />
      <Sequence from={Math.round(81.3 * FPS)} durationInFrames={Math.round(23.5 * FPS)}>
        <Audio src={staticFile('audio/adhan.mp3')} loop loopVolumeCurveBehavior="extend" volume={(f) => {
          const s = f / FPS;
          return 0.2 * clamp01(s / 3.0) * (1 - clamp01((s - 19.5) / 4));
        }} />
      </Sequence>
    </AbsoluteFill>
  );
};
const TOTAL = 117 * FPS;

export const Thumb: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: C.tealDeep, overflow: 'hidden'}}>
      <S6 t={95} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(2,20,28,.55) 0%, rgba(2,20,28,0) 55%)'}} />
      <GrainVignette frame={3} />
      <div style={{position: 'absolute', left: 0, width: W, top: 430, transform: "translateY(-50%)", display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <GoldText text="প্রথম" size={230} shine={70} />
        <GoldText text="আজান!" size={290} shine={90} style={{marginTop: -30}} />
      </div>
      <div style={{position: 'absolute', right: 48, top: 70, width: 128, height: 128}}>
        <div style={{position: 'absolute', inset: -4, borderRadius: '50%', border: '2.5px solid rgba(246,196,69,.9)', boxShadow: '0 0 22px rgba(246,196,69,.5)'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden'}}><Img src={staticFile('logo.png')} style={{width: '100%', height: '100%', transform: 'scale(1.1)'}} /></div>
      </div>
      <div style={{position: 'absolute', left: 44, bottom: 52, fontFamily: F.ui, fontWeight: 600, fontSize: 28, color: 'rgba(255,244,214,.55)', letterSpacing: 1.5}}>by NS</div>
    </AbsoluteFill>
  );
};
