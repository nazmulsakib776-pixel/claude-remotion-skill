import React from 'react';
import {FONT} from './fonts';
import {LINES, WORDS} from './timing';

const GOLD = '#FFD54A';
let cvs: HTMLCanvasElement | null = null;
const measure = (text: string, px: number) => {
  cvs = cvs || document.createElement('canvas');
  const c = cvs.getContext('2d')!;
  c.font = `700 ${px}px "Noto Sans Bengali"`;
  return c.measureText(text).width;
};

const MAXW = 900;
const fitSize = (text: string) => {
  const w100 = measure(text, 100);
  return Math.max(54, Math.min(86, Math.floor((MAXW / w100) * 100 * 0.96)));
};

export const Subtitle: React.FC<{t: number}> = ({t}) => {
  const line = LINES.find((l) => t >= l.start && t < l.end);
  if (!line) return null;
  const words = WORDS.filter((w) => w.line === line.id);
  let cur = -1;
  words.forEach((w, i) => {
    if (t >= w.start) cur = i;
  });
  const size = fitSize(line.text);
  const lt = t - line.start;
  const fade = Math.min(1, lt / 0.12);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 300, display: 'flex', justifyContent: 'center', opacity: fade, transform: `translateY(${(1 - fade) * 16}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.35, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.28}}>
        {words.map((w, i) => {
          const on = i === cur;
          const k = on ? Math.min(1, (t - w.start) / 0.1) : 0;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                color: on ? GOLD : '#fff',
                WebkitTextStroke: `${size * 0.16}px #14110f`,
                paintOrder: 'stroke fill',
                textShadow: '0 6px 18px rgba(0,0,0,.55)',
                transform: `scale(${1 + 0.14 * k}) translateY(${-5 * k}px)`,
                transition: 'none',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const ByNS: React.FC = () => (
  <div style={{position: 'absolute', right: 46, bottom: 120, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: 'rgba(255,255,255,.92)', WebkitTextStroke: '6px rgba(20,17,15,.85)', paintOrder: 'stroke fill', letterSpacing: 1}}>
    by NS
  </div>
);
