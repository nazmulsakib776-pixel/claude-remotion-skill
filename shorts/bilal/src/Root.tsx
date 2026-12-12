import React from 'react';
import {Composition} from 'remotion';
import {Bilal, Thumb} from './Video';
import {FPS, W, H, TOTAL_S} from './theme';
export const Root: React.FC = () => (
  <>
    <Composition id="Bilal" component={Bilal} durationInFrames={TOTAL_S * FPS} fps={FPS} width={W} height={H} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
