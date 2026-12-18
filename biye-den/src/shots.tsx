import React from 'react';
import {Person} from './Person';
import {
  StageBack, Podium, Mic, CrowdBack, AudienceFacing, Home, Bedroom, Village, ShelfWall, WeddingStage, WeddingGate,
} from './bg';
import {
  Hearts, Sparkles, Confetti, PopText, Bubble, Briefcase, MoneyBag, ClockIcon, Question, Stars, Sparkle, clamp, ease, easeIO, pop, rnd,
} from './fx';
import {FONT} from './fonts';

export type ShotProps = {t: number; d: number};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* camera + entrance whip + optional shake */
const Cam: React.FC<{t: number; d: number; z?: [number, number]; pan?: [number, number, number, number]; o?: [number, number]; shake?: number; children: React.ReactNode}> = ({t, d, z = [1, 1.08], pan = [0, 0, 0, 0], o = [540, 960], shake = 0, children}) => {
  const k = clamp(t / d);
  const s = lerp(z[0], z[1], k) * (1 + 0.08 * (1 - ease(t / 0.24)));
  const px = lerp(pan[0], pan[2], k) + Math.sin(t * 53) * 6 * shake;
  const py = lerp(pan[1], pan[3], k) + Math.cos(t * 47) * 6 * shake;
  const flash = clamp(1 - t / 0.16) * 0.6;
  return (
    <>
      <g transform={`translate(${o[0]},${o[1]}) scale(${s}) translate(${-o[0] + px},${-o[1] + py})`}>{children}</g>
      <rect width={1080} height={1920} fill="#fff" opacity={flash} />
    </>
  );
};

/* ------------------------------------------------ 1 : stage wide */
export const Shot1: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 1000]}>
    <StageBack t={t} />
    <Person kind="hujur" x={540} y={1195} scale={1.05} t={t}
      expr={{eyes: 'open', mouth: 'talk', brow: 0.3, browUp: 6, look: [Math.sin(t * 2) * 0.5, 0]}}
      armL={[78 + Math.sin(t * 6) * 8, 50 + Math.sin(t * 6) * 10]}
      armR={[78 + Math.sin(t * 6 + 1) * 8, 50 + Math.sin(t * 6 + 1) * 10]}
      tilt={Math.sin(t * 3) * 3} />
    <Podium t={t} />
    <Mic />
    <CrowdBack t={t} laugh={0.1} />
    <Sparkles t={t} x={120} y={500} w={840} h={500} n={8} />
  </Cam>
);

/* ------------------------------------------------ 2a : young man blushing */
export const Shot2a: React.FC<ShotProps> = ({t, d}) => {
  const sway = Math.sin(t * 4) * 6;
  return (
    <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 700]}>
      <Home t={t} />
      <Person kind="young" x={540} y={1400} scale={1.85} t={t}
        expr={{eyes: t % 1.2 < 0.8 ? 'half' : 'happy', mouth: 'smile', brow: 0.5, blush: 1, look: [-0.7, 0.7]}}
        armL={[10, -8]}
        armR={[-24 + Math.sin(t * 7) * 3, -152 + Math.sin(t * 7) * 5]}
        tilt={8 + sway} lean={sway * 0.3} />
      <Hearts t={t} x={760} y={700} n={5} spread={160} speed={0.7} size={0.9} />
      <PopText t={t} at={0.2} x={800} y={470} text="ইশ্‌!" size={140} rot={8} fill="#ff8fab" />
      <Sparkles t={t} x={200} y={500} w={700} h={500} n={8} />
    </Cam>
  );
};

/* ------------------------------------------------ 2b : audience laughs */
export const Shot2b: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.06]} o={[540, 1000]} shake={0.8}>
    <AudienceFacing t={t} />
    <PopText t={t} at={0.15} x={540} y={470} text="হা হা হা!" size={170} rot={-4} />
    <Hearts t={t} x={540} y={900} n={0} />
  </Cam>
);

/* ------------------------------------------------ 3a : parents thinking */
export const Shot3a: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 1000]}>
    <Home t={t} />
    <Person kind="father" x={300} y={1390} scale={1.2} t={t}
      expr={{eyes: 'half', mouth: 'flat', brow: 0.7, look: [0.6, -0.8]}}
      armR={[-26, -150]} armL={[10, -10]} tilt={-5} />
    <Person kind="mother" x={790} y={1390} scale={1.2} t={t + 0.4} seed={2}
      expr={{eyes: 'open', mouth: 'sad', brow: 0.9, look: [-0.6, -0.6], sweat: true}}
      armR={[-32, -150]} armL={[-32, -150]} tilt={5} />
    <Bubble t={t} at={0.25} x={290} y={560} w={300} h={220} thought tail={[0, 160]}>
      <g transform="scale(1.2)"><Briefcase /></g>
    </Bubble>
    <Bubble t={t} at={0.5} x={790} y={600} w={260} h={200} thought tail={[0, 140]}>
      <g transform="translate(0,6)"><Question /></g>
    </Bubble>
  </Cam>
);

/* ------------------------------------------------ 3b : money / time, father shakes head */
export const Shot3b: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.12]} o={[480, 900]}>
    <Home t={t} tone="blue" />
    <Person kind="father" x={430} y={1500} scale={1.85} t={t}
      expr={{eyes: 'closed', mouth: 'sad', brow: 0.9, sweat: true}}
      armR={[-26, -150]} armL={[12, -12]}
      tilt={Math.sin(t * 13) * 9} shake={0.2} />
    <Person kind="mother" x={1000} y={1500} scale={1.5} t={t + 0.4} seed={2}
      expr={{eyes: 'wide', mouth: 'o', brow: 1}} armL={[-32, -150]} armR={[10, -10]} tilt={4} />
    <Bubble t={t} at={0.1} x={300} y={470} w={300} h={220} thought tail={[100, 140]}>
      <g transform="scale(1.15)"><MoneyBag /></g>
    </Bubble>
    <Bubble t={t} at={0.35} x={690} y={420} w={230} h={190} thought tail={[-90, 150]}>
      <g transform="scale(1.05)"><ClockIcon t={t} /></g>
    </Bubble>
  </Cam>
);

/* ------------------------------------------------ 4a : hujur "are bhai!" */
export const Shot4a: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.14]} o={[540, 850]} shake={0.5}>
    <StageBack t={t} />
    <Person kind="hujur" x={540} y={1580} scale={2.05} t={t}
      expr={{eyes: 'wide', mouth: t < 0.5 ? 'shock' : 'talk', brow: 1, browUp: 10, look: [0, 0]}}
      armL={[72, 70 + Math.sin(t * 9) * 8]} armR={[72, 70 + Math.sin(t * 9 + 1) * 8]} tilt={Math.sin(t * 6) * 4} />
    <PopText t={t} at={0.15} x={860} y={520} text="?!" size={230} rot={10} fill="#ff6b6b" />
    <PopText t={t} at={0.28} x={290} y={600} text="আরে!" size={130} rot={-10} />
  </Cam>
);

/* ------------------------------------------------ 4b : shaking the coconut tree */
export const Shot4b: React.FC<ShotProps> = ({t, d}) => {
  const shaking = t < 1.0 ? 1 : Math.max(0, 1 - (t - 1.0) * 5);
  const hitT = 1.05;
  const hit = t >= hitT;
  const cx0 = 800;
  const cy0 = 690;
  let cx: number;
  let cy: number;
  if (t < 0.55) {
    cx = cx0;
    cy = cy0;
  } else if (t < hitT) {
    const k = (t - 0.55) / (hitT - 0.55);
    cx = lerp(cx0, 566, k);
    cy = cy0 + (k * k) * 295;
  } else {
    const k = t - hitT;
    cx = 566 + k * 160;
    cy = 985 - 520 * k + 2400 * k * k;
    if (cy > 1500) cy = 1500;
  }
  const manY = 1285 + (hit ? Math.sin((t - hitT) * 20) * 6 * Math.max(0, 1 - (t - hitT) * 2) : 0);
  const squash = hit && t - hitT < 0.15 ? 0.92 : 1;
  return (
    <Cam t={t} d={d} z={[1.0, 1.05]} o={[600, 1000]} shake={hit && t - hitT < 0.25 ? 2 : shaking * 0.4}>
      <Village t={t} shake={shaking} />
      {/* falling leaves */}
      {Array.from({length: 7}).map((_, i) => {
        const k = clamp((t - 0.1 - i * 0.08) / 0.9);
        if (k <= 0 || k >= 1) return null;
        return <ellipse key={i} cx={720 + rnd(i) * 160 + Math.sin(k * 9 + i) * 40} cy={760 + k * 700} rx={14} ry={32} fill="#3aa353" stroke="#222" strokeWidth={3} transform={`rotate(${k * 300 + i * 50} ${720 + rnd(i) * 160} ${760 + k * 700})`} />;
      })}
      <g transform={`translate(0,${manY - 1285}) translate(540,1300) scale(1,${squash}) translate(-540,-1300)`}>
        <Person kind="young" x={540} y={1285} scale={0.92} t={t}
          expr={hit
            ? {eyes: 'dizzy', mouth: 'o', brow: 1}
            : {eyes: 'closed', mouth: 'flat', brow: -1, sweat: t > 0.4}}
          armR={hit ? [150, 10] : [86 + Math.sin(t * 34) * 5, 6]}
          armL={hit ? [150, 10] : [52 + Math.sin(t * 34 + 1) * 8, 70]}
          tilt={hit ? Math.sin((t - hitT) * 18) * 10 : Math.sin(t * 34) * 3} shake={hit ? 0 : 0.3} />
        {hit && <ellipse cx={560} cy={940} rx={22} ry={18} fill="#ff6b6b" stroke="#222" strokeWidth={3} />}
      </g>
      {hit && <Stars t={t} x={545} y={900} r={80} />}
      {/* coconut */}
      {!(hit && cy >= 1500) && (
        <g transform={`translate(${cx},${cy}) rotate(${t * 300})`}>
          <circle r={30} fill="#8a5a2b" stroke="#222" strokeWidth={4} />
          <circle cx={-8} cy={-8} r={4} fill="#3b2412" /><circle cx={8} cy={-8} r={4} fill="#3b2412" /><circle cx={0} cy={6} r={4} fill="#3b2412" />
        </g>
      )}
      <PopText t={t} at={hitT} x={570} y={720} text="ঠকাস!" size={170} rot={-8} fill="#ffd23f" />
    </Cam>
  );
};

/* ------------------------------------------------ 5a : mother awake at night */
export const Shot5a: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 1000]}>
    <Bedroom t={t} />
    <Person kind="mother" x={540} y={1470} scale={1.55} t={t}
      expr={{eyes: 'wide', mouth: 'sad', brow: 1, bags: true, sweat: true, look: [Math.sin(t * 3.2), 0]}}
      armL={[58, 152]} armR={[58, 152]} tilt={Math.sin(t * 2.4) * 4} noLegs armsFront />
    {/* blanket */}
    <path d={`M -40,1430 Q 140,${1400 + Math.sin(t * 2) * 6} 300,1430 T 620,1430 T 940,1430 T 1120,1430 L 1120,1920 L -40,1920 Z`} fill="#4fb59a" stroke="#222" strokeWidth={6} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${i * 150},1440 L ${i * 150 - 30},1920`} stroke="#3a9a82" strokeWidth={20} />)}
    <Bubble t={t} at={0.3} x={790} y={640} w={300} h={200} thought tail={[-120, 150]}>
      <g>
        <text textAnchor="middle" y={26} fontFamily={FONT} fontWeight={800} fontSize={96} fill="#5b6fd6" stroke="#222" strokeWidth={8} paintOrder="stroke" style={{paintOrder: 'stroke'}}>Zzz</text>
        <path d="M -110,-60 L 110,70 M 110,-60 L -110,70" stroke="#e63946" strokeWidth={14} strokeLinecap="round" />
      </g>
    </Bubble>
  </Cam>
);

/* ------------------------------------------------ 5b : daughter shy */
export const Shot5b: React.FC<ShotProps> = ({t, d}) => {
  const peek = t > 0.7 && t < 1.1;
  return (
    <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 760]}>
      <Home t={t} tone="pink" />
      <Person kind="girl" x={540} y={1400} scale={2.0} t={t}
        expr={{eyes: peek ? 'open' : 'happy', mouth: 'smile', brow: 0.3, blush: 1, look: [0.8, 0.4]}}
        armL={[58, 152]} armR={[58, 152]} armsFront
        tilt={6 + Math.sin(t * 5) * 5} />
      <Hearts t={t} x={130} y={1000} n={4} spread={160} speed={0.6} />
      <Hearts t={t + 0.3} x={950} y={1000} n={4} spread={160} speed={0.6} />
      <Sparkles t={t} x={120} y={420} w={840} h={500} n={8} c="#ffd3e3" />
    </Cam>
  );
};

/* ------------------------------------------------ 6a : stock finished */
export const Shot6a: React.FC<ShotProps> = ({t, d}) => {
  const gone = t * 2.1;
  const stamp = pop(t, 1.3, 0.25);
  const hujurSad = t > 1.25;
  return (
    <Cam t={t} d={d} z={[1.0, 1.08]} o={[540, 1000]} shake={hujurSad ? 0.7 : 0}>
      <ShelfWall t={t} gone={gone} />
      <Person kind="hujur" x={830} y={1420} scale={1.0} t={t}
        expr={hujurSad
          ? {eyes: 'wide', mouth: 'shock', brow: 1, browUp: 8, sweat: true}
          : {eyes: 'open', mouth: 'talk', brow: 0.3, look: [-0.7, 0]}}
        armL={[78, 14]} pointL={!hujurSad}
        armR={hujurSad ? [-22, -158] : [14, -8]}
        tilt={hujurSad ? Math.sin(t * 20) * 4 : 0} shake={hujurSad ? 0.3 : 0} />
      {stamp > 0 && (
        <g transform={`translate(360,860) rotate(-14) scale(${stamp})`}>
          <rect x={-250} y={-86} width={500} height={172} rx={22} fill="#fff" stroke="#e63946" strokeWidth={12} />
          <rect x={-232} y={-68} width={464} height={136} rx={14} fill="none" stroke="#e63946" strokeWidth={4} />
          <text textAnchor="middle" y={34} fontFamily={FONT} fontWeight={800} fontSize={98} fill="#e63946">স্টক শেষ!</text>
        </g>
      )}
    </Cam>
  );
};

/* ------------------------------------------------ 6b : wedding decoration */
export const Shot6b: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.16]} o={[540, 900]} pan={[0, 0, 0, 40]}>
    <WeddingGate t={t} />
    <Sparkles t={t} x={60} y={300} w={960} h={900} n={16} />
    <Confetti t={t} n={26} palette={['#ff8a3d', '#ffc233', '#ff4f7b']} petals />
  </Cam>
);

/* ------------------------------------------------ 7a : couple */
export const Shot7a: React.FC<ShotProps> = ({t, d}) => (
  <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 1000]}>
    <WeddingStage t={t} />
    <Person kind="groom" x={370} y={1520} scale={1.5} t={t}
      expr={{eyes: 'happy', mouth: 'grin', brow: 0.2, blush: 0.6}}
      armR={[-18, -100]} armL={[10, -10]} tilt={7 + Math.sin(t * 3) * 2} noLegs />
    <Person kind="bride" x={715} y={1520} scale={1.5} t={t + 0.3} seed={4}
      expr={{eyes: t % 1.1 < 0.7 ? 'closed' : 'happy', mouth: 'smile', brow: 0.5, blush: 1}}
      armL={[-28, -140]} armR={[10, -10]} tilt={-9 + Math.sin(t * 3) * 2} noLegs />
    <Hearts t={t} x={540} y={1000} n={10} spread={420} speed={0.65} />
    <Confetti t={t} n={24} palette={['#ff4f7b', '#ffd166', '#fff']} petals />
  </Cam>
);

/* ------------------------------------------------ 7b : family celebrates */
export const Shot7b: React.FC<ShotProps> = ({t, d}) => {
  const people: {k: 'father' | 'young' | 'girl' | 'mother'; x: number; sd: number}[] = [
    {k: 'father', x: 190, sd: 0},
    {k: 'young', x: 410, sd: 1},
    {k: 'girl', x: 660, sd: 2},
    {k: 'mother', x: 890, sd: 3},
  ];
  return (
    <Cam t={t} d={d} z={[1.0, 1.08]} o={[540, 1000]} shake={0.4}>
      <WeddingStage t={t} />
      {people.map((p) => (
        <Person key={p.k} kind={p.k} x={p.x} y={1560} scale={1.0} t={t + p.sd * 0.2} seed={p.sd * 2}
          expr={{eyes: 'happy', mouth: 'laugh', brow: 0.2, blush: 0.5, tears: p.k === 'mother'}}
          armL={[150 + Math.sin(t * 12 + p.sd) * 20, 10]}
          armR={[150 + Math.cos(t * 12 + p.sd) * 20, 10]}
          shake={0.7} noLegs={false} />
      ))}
      <Confetti t={t} n={70} />
      <Hearts t={t} x={540} y={900} n={0} />
    </Cam>
  );
};

/* ------------------------------------------------ 8 : hujur laughs + punchline */
export const Shot8: React.FC<ShotProps> = ({t, d}) => {
  const rays = Array.from({length: 14}).map((_, i) => i);
  return (
    <Cam t={t} d={d} z={[1.0, 1.1]} o={[540, 900]} shake={0.8}>
      <StageBack t={t} />
      <g transform={`translate(540,860) rotate(${t * 20})`} opacity={0.35}>
        {rays.map((i) => (
          <path key={i} d="M 0,0 L -70,-1300 L 70,-1300 Z" fill="#ffe08a" transform={`rotate(${i * (360 / 14)})`} />
        ))}
      </g>
      <Person kind="hujur" x={540} y={1600} scale={2.15} t={t}
        expr={{eyes: 'laugh', mouth: 'laugh', brow: 0.4, browUp: 6, blush: 0.4, tears: true}}
        armL={[135, 40 + Math.sin(t * 14) * 10]} armR={[30, 115]} pointR
        tilt={-6 + Math.sin(t * 14) * 3} shake={0.9} />
      <Confetti t={t} n={80} />
      <g transform={`translate(540,1330)`}>
        <PopText t={t} at={0.25} x={0} y={0} text="বিয়ে দেন!" size={205} rot={-4} fill="#ffe34a" stroke="#222" />
      </g>
    </Cam>
  );
};
