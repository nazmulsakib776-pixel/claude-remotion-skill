import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Person, Kind} from './Person';

const kinds: Kind[] = ['hujur', 'young', 'father', 'mother', 'girl', 'bride', 'groom', 'man'];
export const Preview: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{background: '#cfe8f7'}}>
      {kinds.map((k, i) => (
        <Person key={k} kind={k} x={270 + (i % 2) * 540} y={330 + Math.floor(i / 2) * 440} scale={0.5} t={t}
          expr={{eyes: 'open', mouth: i % 2 ? 'smile' : 'talk', blush: i === 1 ? 1 : 0}}
          armL={[20, -10]} armR={i === 0 ? [150, -20] : [20, -10]} pointR={i === 0} />
      ))}
    </svg>
  );
};
