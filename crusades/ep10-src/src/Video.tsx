// Crusades Ep10 - Children's Crusade. Silent motion-graphics documentary visuals, 278s @ 30fps.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Film, GlobalDefs, Leak, Shot, TOTAL_SEC} from './core';
import {SHOTS_A, ShotDef} from './shotsA';
import {SHOTS_B} from './shotsB';
import {SHOTS_C} from './shotsC';

export const SHOTS: ShotDef[] = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C];
const SECTIONS = [37, 79, 118, 179, 225, 252];

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <GlobalDefs />
    <AbsoluteFill style={{overflow: 'hidden'}}><div style={{position: 'absolute', left: -30, top: -30, width: 1340, height: 780, filter: 'url(#paint)'}}><div style={{position: 'absolute', left: 30, top: 30, width: 1280, height: 720}}>
    {SHOTS.map((s, i) => {
      const Comp = s.C;
      return <Shot key={i} a={s.a} b={s.b} first={i === 0} last={i === SHOTS.length - 1} cam={s.cam}><Comp /></Shot>;
    })}
    </div></div></AbsoluteFill>
    {SHOTS.slice(1).map((s, i) => <Leak key={'l' + i} at={s.a} w={SECTIONS.includes(s.a) ? 26 : 12} hue={i % 2 ? 'pale' : 'warm'} x={0.3 + (i % 3) * 0.2} />)}
    <Film />
  </AbsoluteFill>
);
