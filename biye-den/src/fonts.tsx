import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

export const FONT = "'Noto Sans Bengali', sans-serif";

const css = () => `
@font-face{font-family:'Noto Sans Bengali';font-weight:700;src:url(${staticFile('fonts/noto-sans-bengali-bengali-700-normal.woff2')}) format('woff2');unicode-range:U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+A8F1;}
@font-face{font-family:'Noto Sans Bengali';font-weight:700;src:url(${staticFile('fonts/noto-sans-bengali-latin-700-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}
@font-face{font-family:'Noto Sans Bengali';font-weight:800;src:url(${staticFile('fonts/noto-sans-bengali-bengali-800-normal.woff2')}) format('woff2');unicode-range:U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+A8F1;}
@font-face{font-family:'Noto Sans Bengali';font-weight:800;src:url(${staticFile('fonts/noto-sans-bengali-latin-800-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}
`;

export const FontLoader: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [h] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const st = document.createElement('style');
    st.textContent = css();
    document.head.appendChild(st);
    Promise.all([
      document.fonts.load("700 40px 'Noto Sans Bengali'", 'বিয়ে দেন হৃদয়ে ইসলাম'),
      document.fonts.load("800 40px 'Noto Sans Bengali'", 'বিয়ে দেন by NS Follow'),
    ])
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(h);
      });
  }, [h]);
  return <>{ready ? children : null}</>;
};
