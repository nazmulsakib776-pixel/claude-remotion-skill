import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS} from './theme';
import {DOCS} from './data';
import {useFonts, Film} from './fx';
import {MapScene} from './mapscene';
import {DateScene, FlagScene, CrowdScene, RadioScene, BridgeScene, RiverScene, ParaScene, TimelineScene, MemorialScene} from './scenes';
import type {Scene} from './types';

export const renderScene = (s: Scene) => {
  switch (s.type) {
    case 'map': return <MapScene s={s} />;
    case 'date': return <DateScene s={s} />;
    case 'flag': return <FlagScene s={s} />;
    case 'crowd': return <CrowdScene s={s} />;
    case 'radio': return <RadioScene s={s} />;
    case 'bridge': return <BridgeScene s={s} />;
    case 'river': return <RiverScene s={s} />;
    case 'para': return <ParaScene s={s} />;
    case 'timeline': return <TimelineScene s={s} />;
    case 'memorial': return <MemorialScene s={s} />;
  }
};

export const Documentary: React.FC<{id: string}> = ({id}) => {
  useFonts();
  const doc = DOCS.find((d) => d.id === id)!;
  let at = 0;
  return (
    <AbsoluteFill style={{background: '#0a0907'}}>
      {doc.scenes.map((s, i) => {
        const from = Math.round(at * FPS), len = Math.round((at + s.dur) * FPS) - from;
        at += s.dur;
        return <Sequence key={i} from={from} durationInFrames={len}>{renderScene(s)}</Sequence>;
      })}
      <Film />
    </AbsoluteFill>
  );
};
