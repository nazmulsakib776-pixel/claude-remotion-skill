import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {W,H,F} from './theme';
import {art,Sprite,Glow,Grain,useFonts,Floaters} from './ui';
export const Thumb:React.FC=()=>{ useFonts();
  return <AbsoluteFill style={{background:'#2a1018'}}>
    <Img src={art('thumb/bg_5.jpg')} style={{position:'absolute',inset:0,width:W,height:H}}/>
    <Glow x={540} y={1000} r={640} color="#ffe49a" op={.55} pulse={0}/>
    <Sprite scene="thumb" name="pair" x={540} y={1530} scale={1.12} frame={0}/>
    <Floaters scene="props" name="sparkle" count={16} x={[120,960]} y={[800,1350]} vy={-30} size={[.25,.55]} life={3} seed={5} start={1.5} sway={10}/>
    <div style={{position:'absolute',left:0,right:0,top:200,textAlign:'center',fontFamily:F.title,fontWeight:900,lineHeight:1.1}}>
      <div style={{fontSize:118,color:'#fff4dc',textShadow:'0 0 30px rgba(255,200,90,.7),0 6px 0 #5a1626,0 10px 22px rgba(0,0,0,.6)'}}>মায়ের পায়ের নিচে</div>
      <div style={{fontSize:238,color:'#ffd25a',marginTop:4,textShadow:'0 0 44px rgba(255,190,60,.8),0 9px 0 #7a3a0c,0 16px 30px rgba(0,0,0,.65)'}}>জান্নাত!</div>
      <svg width={820} height={44} viewBox="0 0 820 44" style={{marginTop:-4}}><path d="M24 26 C 150 6, 280 40, 410 20 S 700 10, 796 24" fill="none" stroke="#ffd25a" strokeWidth={10} strokeLinecap="round"/></svg>
    </div>
    <Grain/>
    <div style={{position:'absolute',right:46,bottom:58,fontFamily:F.ui,fontWeight:600,fontSize:46,color:'#fff4dc',textShadow:'0 2px 8px rgba(0,0,0,.8)'}}>by <span style={{color:'#ffd25a',fontWeight:700}}>NS</span>
      <svg width={120} height={16} viewBox="0 0 120 16" style={{display:'block',marginLeft:'auto'}}><path d="M4 10 C 30 2, 58 14, 86 6 S 110 7 116 9" fill="none" stroke="#ffd25a" strokeWidth={4} strokeLinecap="round"/></svg></div>
  </AbsoluteFill>; };
