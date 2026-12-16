import React from 'react';
import {EndBg} from './bg';
import {FONT} from './fonts';
import {Sparkles, Hearts, pop, clamp, ease} from './fx';

export const EndCard: React.FC<{t: number; d: number}> = ({t, d}) => {
  const logo = pop(t, 0.1, 0.5);
  const text = pop(t, 0.45, 0.45);
  const btn = pop(t, 1.0, 0.4);
  const tap = t > 1.75;
  const press = t > 1.75 && t < 1.9 ? 0.92 : 1;
  const done = t > 1.9;
  const pulse = 1 + Math.sin(t * 5) * 0.02;
  const cursorK = ease((t - 1.3) / 0.45);
  const cx = 760 - cursorK * 150;
  const cy = 1330 - cursorK * 120;
  return (
    <g>
      <EndBg t={t} />
      <Sparkles t={t} x={80} y={300} w={920} h={1100} n={14} />
      {/* logo : heart with crescent */}
      <g transform={`translate(540,640) scale(${logo * pulse})`}>
        <circle r={230} fill="rgba(255,213,74,.12)" />
        <path d="M 0,170 C -260,-10 -170,-210 0,-96 C 170,-210 260,-10 0,170 Z" fill="#0f6d57" stroke="#FFD54A" strokeWidth={14} strokeLinejoin="round" />
        <path d="M 0,142 C -222,-8 -146,-176 0,-80 C 146,-176 222,-8 0,142 Z" fill="none" stroke="#FFD54A" strokeWidth={3} opacity={0.6} />
        <g transform="translate(0,-10)">
          <circle r={74} fill="#FFD54A" />
          <circle cx={30} cy={-10} r={64} fill="#0f6d57" />
          <path d="M 50,-14 l 9,-24 l 9,24 l 24,3 l -18,16 l 6,24 l -21,-12 l -21,12 l 6,-24 l -18,-16 Z" fill="#FFD54A" transform="translate(6,6) scale(.8)" />
        </g>
      </g>
      <g transform={`translate(540,1010) scale(${text})`} opacity={clamp(text)}>
        <text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={170} fill="#FFD54A" stroke="#06231c" strokeWidth={22} paintOrder="stroke" style={{paintOrder: 'stroke'}}>হৃদয়ে ইসলাম</text>
        <path d="M -330,60 L -60,60 M 60,60 L 330,60" stroke="#FFD54A" strokeWidth={6} strokeLinecap="round" />
        <path d="M 0,40 l 18,20 l -18,20 l -18,-20 Z" fill="#FFD54A" />
      </g>
      {/* follow button */}
      <g transform={`translate(540,1300) scale(${btn * press})`}>
        <rect x={-270} y={-84} width={540} height={168} rx={84} fill={done ? '#ffffff' : '#ff3355'} stroke="#06231c" strokeWidth={10} />
        {!done ? (
          <g>
            <text x={20} y={32} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={92} fill="#fff">Follow</text>
            <g transform="translate(-186,0)">
              <circle r={42} fill="#fff" />
              <path d="M -20,0 L 20,0 M 0,-20 L 0,20" stroke="#ff3355" strokeWidth={11} strokeLinecap="round" />
            </g>
          </g>
        ) : (
          <g>
            <text x={30} y={32} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={78} fill="#0f6d57">Following</text>
            <g transform="translate(-196,0)">
              <circle r={42} fill="#0f6d57" />
              <path d="M -20,2 L -6,16 L 22,-14" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
      </g>
      {done && <Hearts t={t - 1.9} x={540} y={1250} n={8} spread={500} speed={0.9} />}
      {t > 1.2 && (
        <g transform={`translate(${cx},${cy}) rotate(-20)`} opacity={clamp((t - 1.2) / 0.2)}>
          {tap && t < 2.1 && <circle r={20 + (t - 1.75) * 160} fill="none" stroke="#fff" strokeWidth={6} opacity={Math.max(0, 1 - (t - 1.75) * 3)} />}
          <path d="M 0,0 L 0,-70 Q 0,-84 14,-84 Q 28,-84 28,-70 L 28,-34 L 56,-30 Q 70,-26 66,-6 L 60,54 Q 58,74 36,74 L 0,74 Q -20,60 -34,30 Q -40,14 -26,10 L 0,24 Z" fill="#fff" stroke="#222" strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};
