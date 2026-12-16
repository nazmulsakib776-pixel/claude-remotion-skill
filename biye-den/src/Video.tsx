import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {FPS, SHOTS} from './timing';
import {Subtitle, ByNS} from './Subtitle';
import {EndCard} from './EndCard';
import * as S from './shots';
import {Vignette} from './bg';

const MAP: Record<string, React.FC<S.ShotProps>> = {
  '1': S.Shot1, '2a': S.Shot2a, '2b': S.Shot2b, '3a': S.Shot3a, '3b': S.Shot3b, '4a': S.Shot4a, '4b': S.Shot4b,
  '5a': S.Shot5a, '5b': S.Shot5b, '6a': S.Shot6a, '6b': S.Shot6b, '7a': S.Shot7a, '7b': S.Shot7b, '8': S.Shot8,
};

const ShotRunner: React.FC<{id: string; d: number}> = ({id, d}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (id === 'END') {
    return <svg width={1080} height={1920} viewBox="0 0 1080 1920"><EndCard t={t} d={d} /></svg>;
  }
  const C = MAP[id];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{display: 'block'}}>
      <C t={t} d={d} />
      <Vignette />
    </svg>
  );
};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS;
  const endStart = SHOTS[SHOTS.length - 1].start;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000', overflow: 'hidden'}}>
      {SHOTS.map((s) => (
        <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round((s.end - s.start) * FPS)}>
          <ShotRunner id={s.id} d={s.end - s.start} />
        </Sequence>
      ))}
      {T < endStart && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 700, background: 'linear-gradient(to top, rgba(0,0,0,.5), rgba(0,0,0,0))'}} />
      )}
      <Subtitle t={T} />
      <ByNS />
    </div>
  );
};
