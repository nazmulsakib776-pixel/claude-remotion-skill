import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, W, H, ease, clamp01, lerp, ramp, rnd} from './theme';
import {tw} from './data';
import {Particles, Rays, Dune, HeatDefs, Crescent, Mosque, Minaret, Palm, Punch, GoldText, StarPattern} from './fx';

const fill = (bg: string): React.CSSProperties => ({position: 'absolute', inset: 0, background: bg});
const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number; s?: number}> = ({x, y, r, color, o = 1, s = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(closest-side, ${color}, rgba(0,0,0,0))`, opacity: o, transform: `scale(${s})`}} />
);

/* ================= 1. MAKKAH DESERT ================= */
export const S1: React.FC<{t: number}> = ({t}) => {
  const breathe = 1 + 0.04 * Math.sin(t * 1.1);
  return (
    <>
      <div style={fill(`linear-gradient(180deg,#03171c 0%,${C.teal} 26%,#3b5a4f 44%,#c47a43 55%,#f4bd6e 61%,#ffe3a3 68%,#5b3b25 68.1%)`)} />
      <Particles id="s1st" n={50} seed={3} t={t} vy={-2} vx={3} color="255,245,220" size={[0.8, 2]} area={[0, 0, W, 800]} />
      <Glow x={540} y={1130} r={720} color="rgba(255,224,150,.95)" s={breathe} o={0.85} />
      <Rays id="s1r" cx={540} cy={1130} n={16} t={t} len={1900} rot={-Math.PI / 2 - 1.1 + t * 0.015} arc={[0, 2.2]} opacity={0.22} width={0.045} />
      <HeatDefs t={t} />
      <div style={{position: 'absolute', left: 0, top: 960, width: W, height: 620, filter: 'url(#heat)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: -960}}>
          <Dune id="s1d1" t={t} base={1120} amp={50} seed={11} speed={5} top="#7a5232" bottom="#3a2416" rim="rgba(255,214,140,.5)" />
          <Dune id="s1d2" t={t} base={1260} amp={70} seed={23} speed={12} top="#4d3320" bottom="#22140d" rim="rgba(255,200,120,.35)" />
        </div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <Palm x={150} y={1195} h={300} t={t} fill="#2a1a10" seed={1} />
        <Palm x={930} y={1180} h={230} t={t} fill="#2a1a10" flip={-1} seed={4} />
      </svg>
      <Particles id="s1dust" n={55} seed={9} t={t} vx={150} vy={-6} color="255,214,150" size={[1.2, 3.5]} area={[0, 900, W, 1700]} op={0.7} />
      <Dune id="s1d3" t={t} base={1450} amp={90} seed={37} speed={26} top="#241509" bottom="#0e0804" rim="rgba(255,190,110,.25)" fromY={1100} toY={H} />
      <Punch t={t} at={tw('মক্কার', 0)} dur={2.5} lines={['মক্কা']} size={210} y={640} tone="white" />
      <Punch t={t} at={tw('বিলাল', 0)} dur={4.6} lines={['বিলাল']} size={340} y={700} />
    </>
  );
};

/* ================= 2. LIGHT INTO DARKNESS ================= */
export const S2: React.FC<{t: number}> = ({t}) => {
  const tL = tw('আলোয়', 0, 1), tD = tw('নেতারা', 0, 1);
  const light = ramp(t, tL - 0.5, tL + 1.8) * (1 - 0.8 * ramp(t, tD, tD + 2.4));
  const dark = ramp(t, tD, tD + 2.6);
  const seed = ramp(t, 13, 14.2) * (1 - ramp(t, tL - 0.2, tL + 0.8));
  const breathe = 1 + 0.08 * Math.sin(t * 2);
  const blobs = Array.from({length: 7});
  return (
    <>
      <div style={fill(`linear-gradient(180deg,#010a0c 0%,#032a2d 55%,#01090b 100%)`)} />
      <Glow x={540} y={820} r={900} color={`rgba(255,205,110,${0.9})`} o={light * 0.85} s={0.5 + light * 0.7} />
      <Glow x={540} y={820} r={60} color="rgba(255,236,170,1)" o={seed * 0.9} s={breathe} />
      <div style={{position: 'absolute', inset: 0, opacity: light}}>
        <Rays id="s2r" cx={540} cy={820} n={22} t={t} len={2100} rot={t * 0.05} opacity={0.5} width={0.04} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: light * 0.9}}>
        <Particles id="s2p" n={80} seed={5} t={t} vy={-55} color="255,220,150" size={[1.5, 5]} />
      </div>
      <Particles id="s2s" n={40} seed={8} t={t} vy={-3} color="200,240,235" size={[0.8, 1.8]} op={1 - light * 0.6} />
      {/* darkness crowding in */}
      <div style={{position: 'absolute', inset: 0, opacity: dark}}>
        <div style={fill('rgba(40,6,6,.35)')} />
        {blobs.map((_, i) => {
          const ang = (i / 7) * 6.283 + t * 0.05;
          const rr = lerp(1500, 520 + rnd(i) * 160, ease.inOut(dark));
          return <Glow key={i} x={540 + Math.cos(ang) * rr * 0.75} y={960 + Math.sin(ang) * rr} r={620} color="rgba(0,0,0,.95)" o={1} />;
        })}
        <div style={fill(`radial-gradient(circle at 50% 46%, rgba(0,0,0,0) ${lerp(95, 14, ease.inOut(dark))}%, rgba(2,0,0,.97) ${lerp(130, 55, ease.inOut(dark))}%)`)} />
      </div>
      <Punch t={t} at={tw('আল্লাহ', 0, 1)} dur={2.3} lines={['আল্লাহ এক']} size={190} y={780} />
      <Punch t={t} at={tL} dur={2.6} lines={['আলো']} size={330} y={800} />
      <Punch t={t} at={tw('কষ্ট', 0, 1)} dur={2.9} lines={['কষ্ট']} size={360} y={800} tone="ash" />
    </>
  );
};

/* ================= 3. STONE & AHAD ================= */
export const S3: React.FC<{t: number}> = ({t}) => {
  const tS = tw('পাথরের', 0, 2), tAh = tw('আহাদ', 0, 2), tCr = 49.5, tBack = tw('পিছিয়ে', 0, 2);
  const down = ramp(t, tS - 0.5, tS + 17, ease.soft);
  const yb = lerp(-120, 880, down) + 14 * Math.sin(t * 5.5) * down * 0.3;
  const shake = down * 3.5 * Math.sin(t * 31) + ramp(t, tAh - 0.1, tAh + 0.1) * Math.max(0, 1 - (t - tAh) / 0.8) * 9 * Math.sin(t * 50);
  const crack = ramp(t, tCr, tCr + 3);
  const cx = [300, 540, 800];
  const edge = [1240, 1080, 930, 780, 640, 490, 340, 200, 60, -140].map((x, i) => [x, yb + Math.sin(i * 2.3) * 38]);
  let stone = `M-140,-700 L1240,-700 L${edge[0][0]},${edge[0][1]}`;
  for (let i = 1; i < edge.length; i++) { const [px, py] = edge[i - 1], [x, y] = edge[i]; stone += ` Q${(px + x) / 2 + 10},${Math.max(py, y) + 30} ${x},${y}`; }
  stone += 'Z';
  const sunO = 1 - 0.85 * ramp(t, tS + 3, tS + 14);
  return (
    <>
      <div style={fill(`linear-gradient(180deg,#fff7d8 0%,#ffd88a 28%,#f0a04a 48%,#b2651f 62%,#4a2a12 100%)`)} />
      <Glow x={540} y={300} r={900} color="rgba(255,255,235,1)" o={0.95 * sunO} s={1 + 0.05 * Math.sin(t * 2)} />
      <div style={{opacity: sunO}}><Rays id="s3r" cx={540} cy={300} n={20} t={t} len={2300} rot={t * 0.03} opacity={0.4} width={0.05} color="255,250,220" /></div>
      <HeatDefs t={t} id="heat3" scale={26} />
      <div style={{position: 'absolute', left: 0, top: 880, width: W, height: 1040, filter: 'url(#heat3)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: -880}}>
          <Dune id="s3d1" t={t} base={1000} amp={50} seed={51} speed={4} top="#c9843c" bottom="#7a4a22" rim="rgba(255,240,190,.6)" />
          <Dune id="s3d2" t={t} base={1280} amp={80} seed={61} speed={9} top="#8a5428" bottom="#3a2210" rim="rgba(255,220,150,.35)" />
        </div>
      </div>
      <Particles id="s3dust" n={70} seed={13} t={t} vx={110} vy={30 + down * 120} color="255,225,170" size={[1, 3]} op={0.6} />
      {/* the stone */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, transform: `translate(${shake * 0.6}px, ${shake}px)`}}>
        <defs>
          <linearGradient id="stg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050302" /><stop offset="1" stopColor="#1e1610" /></linearGradient>
          <linearGradient id="stsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(0,0,0,.65)" /><stop offset="1" stopColor="rgba(0,0,0,0)" /></linearGradient>
          <radialGradient id="strim" cx="0.5" cy="1" r="0.7"><stop offset="0" stopColor="rgba(255,170,90,.12)" /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient>
          <filter id="glowc" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <clipPath id="stclip"><path d={stone} /></clipPath>
        <rect x="-140" y={yb} width="1400" height="330" fill="url(#stsh)" />
        <path d={stone} fill="url(#stg)" stroke="rgba(255,190,110,.5)" strokeWidth="5" />
        <g clipPath="url(#stclip)">
          <rect x="-140" y="-700" width="1400" height={yb + 800} fill="url(#strim)" />
          <path d={`M-140,${yb - 380} L300,${yb - 300} L520,${yb - 520} L760,${yb - 330} L1240,${yb - 420} L1240,${yb - 180} L700,${yb - 120} L400,${yb - 210} L-140,${yb - 150}Z`} fill="rgba(255,255,255,.05)" />
          <path d={`M200,${yb - 700} L420,${yb - 560} L380,${yb - 300} L120,${yb - 340}Z M760,${yb - 620} L1000,${yb - 700} L1040,${yb - 380} L820,${yb - 300}Z`} fill="rgba(0,0,0,.25)" />
        </g>
        {cx.map((x, k) => {
          const pts = Array.from({length: 6}).map((_, j) => `${x + (rnd(k * 9 + j) - 0.5) * 90 * (j / 2)},${yb + 40 - j * 130 - rnd(k + j) * 30}`);
          const d = 'M' + pts.join(' L');
          return <path key={k} d={d} fill="none" stroke="#fff3c4" strokeWidth={7 + 3 * Math.sin(t * 4 + k)} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp01(crack * 1.4 - k * 0.15)} filter="url(#glowc)" opacity={crack > 0 ? 1 : 0} />;
        })}
      </svg>
      <div style={{position: 'absolute', inset: 0, opacity: crack}}>
        {cx.map((x, k) => <Rays key={k} id={`s3c${k}`} cx={x} cy={yb + 30} n={5} t={t + k} len={1300} arc={[0.5, Math.PI - 0.5]} opacity={0.35} width={0.05} color="255,240,190" />)}
        <Glow x={540} y={yb + 30} r={800} color="rgba(255,240,180,.7)" o={0.7} />
      </div>
      <div style={fill(`linear-gradient(180deg, rgba(0,0,0,${0.35 * down}) 0%, rgba(0,0,0,0) 60%)`)} />
      <Punch t={t} at={tAh} dur={4.2} lines={['আহাদ', 'আহাদ']} size={310} y={820} pulses={[0.55, 1.75]} bloom />
      <Punch t={t} at={tBack} dur={3.2} lines={['আহাদ', 'আহাদ']} size={310} y={820} pulses={[0.45, 1.5]} bloom />
    </>
  );
};

/* ================= 4. CHAINS BREAK / ROAD TO MADINAH ================= */
export const S4: React.FC<{t: number}> = ({t}) => {
  const tb = tw('মুক্ত', 0, 3);
  const u = t - tb;
  const dawn = ramp(t, tb + 0.2, tb + 2.2);
  const links = 17;
  const sparks = Array.from({length: 70});
  return (
    <>
      <div style={fill('linear-gradient(180deg,#010c0e 0%,#05262a 60%,#010607 100%)')} />
      <div style={{opacity: 1 - dawn}}>
        <Rays id="s4shaft" cx={540} cy={-200} n={6} t={t} len={2200} arc={[1.2, 1.95]} opacity={0.25} width={0.06} color="190,230,225" />
      </div>
      {/* dawn world */}
      <div style={{position: 'absolute', inset: 0, opacity: dawn}}>
        <div style={fill(`linear-gradient(180deg,${C.dawn1} 0%,${C.dawn2} 30%,${C.dawn3} 55%,${C.dawn4} 64%,#2a1a14 64.1%)`)} />
        <Glow x={540} y={1180} r={800} color="rgba(255,225,160,.95)" o={0.9} s={1 + 0.05 * Math.sin(t * 1.4)} />
        <Rays id="s4dr" cx={540} cy={1180} n={16} t={t} len={2000} rot={-Math.PI + t * 0.01} arc={[0, Math.PI]} opacity={0.3} width={0.045} />
        <Particles id="s4dp" n={50} seed={21} t={t} vy={-40} color="255,225,160" size={[1.5, 4]} />
        <Dune id="s4d1" t={t} base={1200} amp={40} seed={71} speed={6} top="#5a3a3a" bottom="#2a1a1a" rim="rgba(255,200,130,.5)" fromY={900} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <Palm x={170} y={1215} h={260} t={t} fill="#1c1018" seed={2} />
          <Palm x={910} y={1215} h={200} t={t} fill="#1c1018" flip={-1} seed={6} />
          <polygon points="140,1930 940,1930 556,1195 524,1195" fill="#4a3226" />
          <polygon points="140,1930 190,1930 530,1195 524,1195" fill="rgba(255,210,140,.35)" />
          <polygon points="890,1930 940,1930 556,1195 550,1195" fill="rgba(255,210,140,.35)" />
          {Array.from({length: 9}).map((_, k) => {
            const z = (((k / 9 + t * 0.12) % 1) + 1) % 1, q = z * z;
            const y = 1200 + q * 720, hh = 6 + q * 120, ww = 3 + q * 26;
            return <rect key={k} x={540 - ww / 2} y={y} width={ww} height={hh} fill="rgba(255,230,170,.8)" />;
          })}
        </svg>
        <Dune id="s4d2" t={t} base={1560} amp={30} seed={81} speed={0} top="rgba(20,10,10,0)" bottom="rgba(20,10,10,0)" fromY={1500} toY={H} />
      </div>
      {/* chain */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9fb0ad" /><stop offset="1" stopColor="#3b4a4a" /></linearGradient>
          <linearGradient id="hot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1b8" /><stop offset="1" stopColor="#f6c445" /></linearGradient>
        </defs>
        {Array.from({length: links}).map((_, i) => {
          const base = {x: 540 + Math.sin(t * 1.3 + i * 0.35) * 8 * (1 - clamp01(u * 5)), y: -60 + i * 104};
          const dir = i % 2 ? 1 : -1;
          const e = u > 0 ? ease.out(clamp01(u / 1.6)) : 0;
          const x = base.x + dir * (120 + rnd(i) * 260) * e;
          const y = base.y - (i % 3) * 20 * e + 200 * e * e + (rnd(i + 4) - 0.5) * 120 * e;
          const rot = dir * 160 * e;
          const op = u > 0 ? 1 - ramp(t, tb + 0.8, tb + 2.0) : 1;
          const hot = u > 0 ? 'url(#hot)' : 'url(#steel)';
          if (op <= 0) return null;
          const strain = u < 0 ? 1 + 0.01 * Math.sin(t * 22) : 1;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${rot}) scale(${strain})`} opacity={op}>
              {i % 2 ? <ellipse rx="34" ry="62" fill="none" stroke={hot} strokeWidth="16" /> : <ellipse rx="12" ry="62" fill="none" stroke={hot} strokeWidth="15" />}
            </g>
          );
        })}
        {u > 0 && sparks.map((_, j) => {
          const li = Math.floor(rnd(j) * links);
          const a = rnd(j * 3 + 1) * 6.283, v = 140 + rnd(j * 5) * 520;
          const age = u - rnd(j * 7) * 0.4;
          if (age < 0 || age > 2.2) return null;
          const x = 540 + (li % 2 ? 1 : -1) * 150 * ease.out(clamp01(u / 1.6)) + Math.cos(a) * v * (1 - Math.exp(-age * 2.2));
          const y = -60 + li * 104 + Math.sin(a) * v * (1 - Math.exp(-age * 2.2)) - age * 60;
          return <circle key={j} cx={x} cy={y} r={3 + rnd(j) * 6} fill="#ffe08a" opacity={(1 - age / 2.2) ** 1.5} />;
        })}
      </svg>
      {u > 0 && u < 1.2 && <div style={fill(`rgba(255,240,200,${0.55 * (1 - u / 1.2) ** 2})`)} />}
      <Punch t={t} at={tw('ধৈর্য', 0, 3)} dur={1.9} lines={['ধৈর্য']} size={300} y={760} />
      <Punch t={t} at={tb} dur={2.6} lines={['মুক্ত']} size={360} y={720} />
      <Punch t={t} at={tw('মদিনায়', 0, 3)} dur={3.2} lines={['মদিনা']} size={330} y={720} />
    </>
  );
};

/* ================= 5. MOSQUE & QUESTION ================= */
export const S5: React.FC<{t: number}> = ({t}) => {
  const tK = tw('কে', 0, 4);
  const draw = ramp(t, tK - 0.2, tK + 1.8, ease.out);
  const qO = 1 - ramp(t, tK + 5.2, tK + 6.2);
  return (
    <>
      <div style={fill(`linear-gradient(180deg,#02161a 0%,${C.teal} 45%,#0e5a58 72%,#1d7570 100%)`)} />
      <Particles id="s5st" n={70} seed={2} t={t} vy={-2} vx={4} color="255,250,225" size={[0.8, 2.2]} area={[0, 0, W, 1100]} />
      <div style={{position: 'absolute', left: 760 + Math.sin(t * 0.2) * 14, top: 230 + Math.cos(t * 0.25) * 10}}>
        <Glow x={95} y={95} r={420} color="rgba(255,215,130,.5)" o={0.8} />
        <Crescent size={190} id="s5c" />
      </div>
      <Rays id="s5r" cx={855} cy={325} n={9} t={t} len={1800} arc={[1.25, 2.3]} opacity={0.22} width={0.07} />
      <Glow x={540} y={1250} r={700} color="rgba(255,200,110,.22)" o={1} s={1 + 0.05 * Math.sin(t)} />
      <Particles id="s5ff" n={55} seed={7} t={t} vy={-22} vx={6} color="255,225,150" size={[1.5, 4]} area={[0, 700, W, 1700]} />
      {/* question mark of light */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: qO}}>
        <defs>
          <linearGradient id="qg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6c8" /><stop offset="1" stopColor="#f2b93b" /></linearGradient>
          <filter id="qglow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <g filter="url(#qglow)" transform={`translate(0,${Math.sin(t * 1.6) * 8})`} opacity={clamp01(draw * 4)}>
          <path d="M360 560 C350 330 740 310 730 560 C725 720 545 720 545 880" fill="none" stroke="url(#qg)" strokeWidth="44" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          <circle cx="545" cy="1010" r={28 * ramp(t, tK + 1.2, tK + 1.8, ease.out) * (1 + 0.1 * Math.sin(t * 4))} fill="#fff1b8" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: -160 + Math.sin(t * 0.1) * 10, top: 960}}>
        <Mosque fill="#021214" width={1400} />
      </div>
      <div style={fill('linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(0,10,12,.8) 100%)')} />
      <Punch t={t} at={tw('মসজিদে', 0, 4)} dur={2.4} lines={['মসজিদ']} size={270} y={640} />
      <Punch t={t} at={tK} dur={4.3} lines={['কে দেবে?']} size={190} y={1200} />
      <Punch t={t} at={tw('কণ্ঠ', 0, 4)} dur={2.4} lines={['সুন্দর', 'কণ্ঠ']} size={[250, 250]} y={760} />
    </>
  );
};

/* ================= 6. ADHAN AT DAWN ================= */
export const S6: React.FC<{t: number}> = ({t}) => {
  const p = clamp01((t - 81.35) / 19);
  const rise = ease.soft(p);
  const ty = lerp(260, -60, rise);
  const mx = 830, topY = 520; // minaret apex location (crescent)
  const waves = Array.from({length: 6});
  return (
    <>
      <div style={fill(`linear-gradient(180deg,${C.dawn1} 0%,#4a3a78 22%,${C.dawn2} 40%,${C.dawn3} 63%,${C.dawn4} 76%,#3a2a2a 76.1%)`)} />
      <div style={fill(`rgba(255,190,110,${0.28 * rise})`)} />
      <Particles id="s6st" n={50} seed={4} t={t} vy={-2} vx={3} color="255,250,235" size={[0.8, 2]} area={[0, 0, W, 800]} op={1 - rise * 0.8} />
      <Glow x={300} y={1400} r={900} color="rgba(255,226,160,.95)" o={0.8 + 0.2 * rise} s={1 + 0.04 * Math.sin(t * 1.2)} />
      <Rays id="s6r" cx={300} cy={1400} n={18} t={t} len={2200} rot={-Math.PI * 0.95 + t * 0.012} arc={[0, Math.PI * 0.9]} opacity={0.3} width={0.04} />
      <Particles id="s6p" n={80} seed={31} t={t} vy={-38} color="255,222,150" size={[1.5, 4.5]} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${ty}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 1500, width: W, height: 900, background: '#1d1420'}} />
        <Dune id="s6d1" t={t} base={1480} amp={40} seed={91} speed={5} top="#4a3040" bottom="#1d1420" rim="rgba(255,200,130,.4)" fromY={1100} />
        <div style={{position: 'absolute', left: -200, top: 1230}}><Mosque fill="#1a0f1e" width={1100} /></div>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <Palm x={60} y={1500} h={300} t={t} fill="#150b18" seed={3} />
          <Palm x={1010} y={1520} h={250} t={t} fill="#150b18" flip={-1} seed={8} />
          {waves.map((_, k) => {
            const per = 3.4, uu = (((t - k * (per / 6)) % per) + per) % per / per;
            if (t < 81.8) return null;
            const r = 60 + uu * 1100;
            return <circle key={k} cx={mx} cy={topY - 26} r={r} fill="none" stroke="#ffe3a0" strokeWidth={2 + (1 - uu) * 7} opacity={(1 - uu) ** 1.6 * 0.7} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: mx - 139, top: topY - 40}}>
          <Minaret fill="#150a1a" height={1900} />
        </div>
        <div style={{position: 'absolute', left: mx - 24, top: topY - 50}}><Crescent size={48} id="s6c" /></div>
        <Glow x={mx} y={topY - 20} r={260} color="rgba(255,225,150,.55)" o={0.8 + 0.2 * Math.sin(t * 3)} />
      </div>
      <Punch t={t} at={tw('আজানের', 0, 5)} dur={1.6} lines={['আজান']} size={340} y={820} />
      <Punch t={t} at={tw('আল্লাহু', 0, 5)} dur={4.7} lines={['আল্লাহু', 'আকবার']} size={[280, 280]} y={800} pulses={[1.78]} />
      <Punch t={t} at={tw('প্রথম', 0, 5)} dur={2.8} lines={['প্রথম', 'মুয়াজ্জিন']} size={[190, 230]} y={760} />
    </>
  );
};

/* ================= 7. GOLDEN SUNRISE ================= */
export const S7: React.FC<{t: number}> = ({t}) => {
  const p = clamp01((t - 100.41) / 12);
  const r = ease.soft(p);
  const sy = lerp(1380, 900, r);
  return (
    <>
      <div style={fill(`linear-gradient(180deg,#05363a 0%,#245c58 25%,#a5683c 50%,#f0a850 60%,#ffe29a 68%,#2b1a10 68.1%)`)} />
      <Particles id="s7st" n={40} seed={6} t={t} vy={-2} color="255,250,235" size={[0.8, 2]} area={[0, 0, W, 600]} op={1 - r} />
      <Glow x={540} y={sy} r={1100} color="rgba(255,226,150,.9)" o={0.5 + 0.5 * r} s={1 + 0.06 * Math.sin(t * 1.3)} />
      <Rays id="s7r" cx={540} cy={sy} n={26} t={t} len={2400} rot={t * 0.035} opacity={0.34} width={0.04} />
      <div style={{position: 'absolute', left: 540 - 190, top: sy - 190, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle at 50% 50%, #fffbe6 0%, #ffe9a0 55%, #ffc760 100%)', boxShadow: '0 0 120px 60px rgba(255,214,120,.65)'}} />
      <HeatDefs t={t} id="heat7" scale={10} />
      <div style={{position: 'absolute', left: 0, top: 1050, width: W, height: 870, filter: 'url(#heat7)'}}>
        <div style={{position: 'absolute', left: 0, top: -1050}}>
          <Dune id="s7d1" t={t} base={1320} amp={40} seed={101} speed={5} top="#6a4020" bottom="#2a180c" rim="rgba(255,225,150,.55)" />
          <div style={{position: 'absolute', left: 480, top: 1320 - 250}}><Mosque fill="#1d1109" width={700} accent="rgba(255,225,150,.5)" /></div>
          <Dune id="s7d2" t={t} base={1560} amp={60} seed={111} speed={14} top="#2a170b" bottom="#0e0704" rim="rgba(255,210,130,.35)" fromY={1300} />
        </div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <Palm x={110} y={1380} h={330} t={t} fill="#150c06" seed={5} />
        <Palm x={980} y={1370} h={290} t={t} fill="#150c06" flip={-1} seed={7} />
      </svg>
      <div style={fill('linear-gradient(180deg, rgba(3,40,44,.6) 0%, rgba(3,40,44,0) 50%)')} />
      <Particles id="s7p" n={90} seed={41} t={t} vy={-48} color="255,226,150" size={[1.5, 5]} />
      <Punch t={t} at={tw('সবচেয়ে', 0, 6)} dur={1.2} lines={['সম্মান']} size={330} y={640} />
      <Punch t={t} at={tw('ধৈর্য', 0, 6)} dur={1.9} lines={['ধৈর্য']} size={350} y={640} />
      <Punch t={t} at={tw('বিলালের', 0, 6)} dur={2.4} lines={['বিলালের', 'গল্প']} size={[190, 230]} y={640} />
    </>
  );
};

/* ================= END CARD ================= */
export const End: React.FC<{t: number}> = ({t}) => {
  const u = t - 112.4;
  const e = (d: number) => ramp(u, d, d + 0.9, ease.out);
  return (
    <>
      <div style={fill(`radial-gradient(circle at 50% 52%, #0d6a68 0%, ${C.teal} 45%, #021416 100%)`)} />
      <StarPattern id="endpat" t={t} />
      <Rays id="endr" cx={540} cy={1010} n={20} t={t} len={1700} rot={t * 0.04} opacity={0.2} width={0.04} />
      <Particles id="endp" n={70} seed={61} t={t} vy={-30} color="255,222,150" size={[1.5, 4.5]} />
      {[['ধৈর্য ধরলে', 0.1, 400], ['আল্লাহ সম্মান দেন', 0.45, 560]].map(([s, d, y]) => (
        <div key={s as string} style={{position: 'absolute', left: 0, width: W, top: y as number, display: 'flex', justifyContent: 'center', opacity: e(d as number), transform: `translateY(${(1 - e(d as number)) * 50}px) scale(${1.1 - 0.1 * e(d as number)})`, filter: `blur(${(1 - e(d as number)) * 14}px)`}}>
          <GoldText text={s as string} size={s === 'ধৈর্য ধরলে' ? 150 : 132} shine={-30 + clamp01((u - 0.5) / 1.8) * 170} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 540 - 200, top: 1010 - 200, width: 400, height: 400, opacity: e(0.9), transform: `scale(${0.8 + 0.2 * e(0.9) + 0.012 * Math.sin(t * 2)})`}}>
        <div style={{position: 'absolute', inset: -14, borderRadius: '50%', boxShadow: '0 0 70px 16px rgba(246,196,69,.45)', border: '3px solid #f6c445'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden'}}>
          <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%', transform: 'scale(1.1)'}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1290, display: 'flex', justifyContent: 'center', opacity: e(1.3), transform: `translateY(${(1 - e(1.3)) * 40}px)`}}>
        <GoldText text="হৃদয়ে ইসলাম" size={120} shine={-30 + clamp01((u - 1.6) / 1.8) * 170} />
      </div>
    </>
  );
};
