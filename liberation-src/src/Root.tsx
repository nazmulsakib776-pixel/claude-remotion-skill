import React from 'react';
import {Composition, Still} from 'remotion';
import {Documentary} from './Doc';
import {DOCS} from './data';
import {W, H, FPS} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Documentary" component={Documentary as any} width={W} height={H} fps={FPS} durationInFrames={3000} defaultProps={{id: 'jessore'}}
      calculateMetadata={({props}: any) => { const doc = DOCS.find((d) => d.id === props.id)!; return {durationInFrames: Math.round(doc.scenes.reduce((a, s) => a + s.dur, 0) * FPS)}; }} />
  </>
);
