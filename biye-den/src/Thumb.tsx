import React from 'react';
import {Person} from './Person';
import {FONT} from './fonts';
import {Confetti, Heart, Sparkle} from './fx';
import {ByNS} from './Subtitle';

export const Thumb: React.FC = () => {
  const t = 1.2;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0b5a46', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="tb" cx="0.5" cy="0.38" r="0.8">
            <stop offset="0" stopColor="#ffe27a" />
            <stop offset="0.5" stopColor="#f7a21b" />
            <stop offset="1" stopColor="#c4510c" />
          </radialGradient>
          <radialGradient id="tv" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="rgba(0,0,0,0)" />
            <stop offset="1" stopColor="rgba(0,0,0,.5)" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#tb)" />
        <g transform="translate(540,720)" opacity={0.28}>
          {Array.from({length: 16}).map((_, i) => <path key={i} d="M 0,0 L -80,-1400 L 80,-1400 Z" fill="#fff6c9" transform={`rotate(${i * 22.5})`} />)}
        </g>
        <Confetti t={2.5} n={70} />
        <Heart x={150} y={330} s={3} rot={-14} />
        <Heart x={930} y={430} s={2.4} rot={12} c="#ff8fab" />
        <Sparkle x={930} y={250} s={2} />
        <Sparkle x={130} y={680} s={1.5} />
        <Person kind="hujur" x={540} y={1250} scale={1.95} t={t}
          expr={{eyes: 'laugh', mouth: 'laugh', brow: 0.4, browUp: 6, blush: 0.5, tears: true}}
          armL={[135, 40]} armR={[30, 118]} pointR tilt={-6} bob={0} />
        <rect width={1080} height={1920} fill="url(#tv)" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1380, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 800, fontSize: 235, lineHeight: 1.3, color: '#fff', WebkitTextStroke: '34px #1b1208', paintOrder: 'stroke fill', textShadow: '0 16px 40px rgba(0,0,0,.5)', transform: 'rotate(-3deg)'}}>
        বিয়ে <span style={{color: '#ffe34a'}}>দেন!</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 92, color: '#fff', WebkitTextStroke: '16px #1b1208', paintOrder: 'stroke fill'}}>
        হুজুরের ওয়াজ 😂
      </div>
      <ByNS />
    </div>
  );
};
