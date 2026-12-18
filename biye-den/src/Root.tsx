import React from 'react';
import {Composition, Still} from 'remotion';
import {FontLoader} from './fonts';
import {Video} from './Video';
import {Thumb} from './Thumb';
import {Preview} from './Preview';
import {FPS, W, H, TOTAL_FRAMES} from './timing';

const V = () => <FontLoader><Video /></FontLoader>;
const T = () => <FontLoader><Thumb /></FontLoader>;
const P = () => <FontLoader><Preview /></FontLoader>;
export const Root: React.FC = () => (
  <>
    <Composition id="BiyeDen" component={V} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Thumb" component={T} width={W} height={H} />
    <Composition id="Preview" component={P} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
