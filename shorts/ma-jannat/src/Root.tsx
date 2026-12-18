import React from 'react';
import {Composition,Still} from 'remotion';
import {Reel} from './Video';
import {Thumb} from './Thumb';
import {W,H,FPS} from './theme';
import {TOTAL_F} from './story';
export const Root:React.FC=()=><>
  <Composition id="Reel" component={Reel} durationInFrames={TOTAL_F} fps={FPS} width={W} height={H}/>
  <Still id="Thumb" component={Thumb} width={W} height={H}/>
</>;
