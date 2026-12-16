import React, {useEffect, useState} from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import {fontsCss} from './fontsCss';
import {Film, TOTAL_FRAMES} from './story';

const FontLoader: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const st = document.createElement('style');
    st.textContent = fontsCss();
    document.head.appendChild(st);
    Promise.all([
      document.fonts.load("400 24px 'Noto Sans Bengali'", 'খুলনা'),
      document.fonts.load("600 24px 'Noto Sans Bengali'", 'খুলনা'),
      document.fonts.load("400 24px 'Noto Serif Bengali'", 'খুলনা'),
      document.fonts.load("700 24px 'Noto Serif Bengali'", 'খুলনা'),
      document.fonts.load("400 24px 'Noto Sans Bengali'", 'by NS 123'),
    ]).then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
  return <>{children}</>;
};

const Wrapped: React.FC = () => (
  <FontLoader>
    <Film />
  </FontLoader>
);

export const Root: React.FC = () => (
  <Composition id="Khulna" component={Wrapped} durationInFrames={TOTAL_FRAMES} fps={30} width={1280} height={720} />
);
