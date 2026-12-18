import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {W,H,FPS,F,clamp01,ramp,ease,easeOut} from './theme';
import {LINES,ALL_CHUNKS,Chunk} from './story';
import {SCENE_MAP} from './scenes';
import {Grain,useFonts} from './ui';

const OVERLAP=1.1;
const Subtitle:React.FC=()=>{ const t=useCurrentFrame()/FPS; const ch=ALL_CHUNKS.find(c=>t>=c.s&&t<c.e); if(!ch) return null;
  const inT=easeOut(ramp(t,ch.s,ch.s+.22)); const outT=1-ramp(t,ch.e-.1,ch.e);
  const glyphs=ch.words.reduce((a,w)=>a+Array.from(w.w).length+1,0); const fs=Math.min(78,Math.floor(940/(glyphs*0.60)));
  return <div style={{position:'absolute',left:0,right:0,bottom:300,height:150,display:'flex',alignItems:'center',justifyContent:'center',opacity:inT*outT,transform:`translateY(${(1-inT)*22}px)`}}>
    <div style={{display:'flex',gap:fs*0.28,whiteSpace:'nowrap',alignItems:'baseline'}}>
    {ch.words.map((w,i)=>{ const on=t>=w.s&&t<w.e, past=t>=w.e; const k=on?easeOut(ramp(t,w.s,w.s+.18)):0;
      return <span key={i} style={{display:'inline-block',fontFamily:F.ui,fontWeight:700,fontSize:fs,lineHeight:1.35,color:on?'#ffd25a':past?'#fff4dc':'rgba(255,244,220,.72)',
        transform:`scale(${1+.12*k}) translateY(${-6*k}px)`,textShadow:on?'0 0 26px rgba(255,190,60,.9),0 4px 0 #6a3a0c,0 6px 14px rgba(0,0,0,.75)':'0 4px 0 rgba(60,28,10,.85),0 6px 16px rgba(0,0,0,.7)',WebkitTextStroke:'0px'}}>{w.w}</span>; })}
    </div></div>; };

const Brand:React.FC=()=><div style={{position:'absolute',right:46,bottom:58,fontFamily:F.ui,fontWeight:600,fontSize:42,color:'#fff4dc',opacity:.95,letterSpacing:1,textShadow:'0 2px 6px rgba(0,0,0,.7)'}}>
  by <span style={{color:'#ffd25a',fontWeight:700}}>NS</span>
  <svg width={110} height={16} viewBox="0 0 92 14" style={{display:'block',marginLeft:'auto',marginTop:-2}}><path d="M4 9 C 24 2, 44 12, 66 5 S 84 6 88 8" fill="none" stroke="#ffd25a" strokeWidth={3.5} strokeLinecap="round"/></svg></div>;

export const Reel:React.FC=()=>{ useFonts(); const f=useCurrentFrame();
  const bandOp=1;
  return <AbsoluteFill style={{background:'#f6e6c4',overflow:'hidden'}}>
    <svg width={0} height={0} style={{position:'absolute'}}><filter id="boil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed={Math.floor(f/4)%3+1} result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
    <AbsoluteFill style={{filter:'url(#boil)'}}>
      {LINES.map((l,i)=>{ const Sc=SCENE_MAP[l.scene]; const last=i===LINES.length-1; return <Sequence key={l.id} from={Math.round(l.start*FPS)} durationInFrames={Math.round((l.dur+(last?0:OVERLAP))*FPS)} layout="none"><Sc dur={l.dur+(last?0:OVERLAP)}/></Sequence>; })}
    </AbsoluteFill>
    <Grain/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:620,background:'linear-gradient(0deg, rgba(30,12,8,.62) 0%, rgba(30,12,8,.34) 45%, rgba(30,12,8,0) 100%)'}}/>
    <Subtitle/><Brand/>
  </AbsoluteFill>; };
