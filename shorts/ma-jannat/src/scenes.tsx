import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {W,H,FPS,C,F,clamp01,ramp,ease,easeOut,lerp,hash} from './theme';
import {BgReveal,Sprite,Floaters,Glow,Stage} from './ui';

const useT=()=>useCurrentFrame()/FPS;
type P={dur:number};
const WIN=(d:number)=>Math.min(3.4,d*0.55);

// ---------- 1. TITLE ----------
const Wipe:React.FC<{t:number;a:number;b:number;children:React.ReactNode;style?:React.CSSProperties}>=({t,a,b,children,style})=>{ const p=ease(ramp(t,a,b)); const m=`linear-gradient(to right,#000 ${p*112-12}%,transparent ${p*112}%)`;
  return <div style={{...style,WebkitMaskImage:m,maskImage:m,transform:`translateY(${(1-p)*18}px)`}}>{children}</div>; };
export const Title:React.FC<P>=({dur})=>{ const t=useT();
  const sw=ease(ramp(t,1.9,2.9));
  return <Stage dur={dur} from={1.02} to={1.1} ox={540} oy={1250}>
    <BgReveal scene="title" window={WIN(dur)}/>
    <Glow x={540} y={1010} r={520} color="#ffe49a" op={.55} pulse={.1}/>
    <Floaters scene="props" name="cloud" count={3} x={[100,900]} y={[260,560]} vx={14} vy={0} size={[.9,1.5]} life={9} sway={0} fps={0.0001}/>
    <Sprite scene="title" name="pair" x={540} y={1400} scale={1.45} appear={Math.round(2.2*FPS)}/>
    <Floaters scene="props" name="bird" count={4} x={[-100,300]} y={[620,900]} vx={95} vy={-18} size={[.45,.7]} life={9} start={2.6} seed={4} sway={8} fps={8}/>
    <Floaters scene="props" name="sparkle" count={9} x={[300,800]} y={[900,1150]} vy={-70} size={[.25,.5]} life={3} start={3} seed={2}/>
    <div style={{position:'absolute',left:0,right:0,top:250,textAlign:'center',fontFamily:F.title,fontWeight:800,color:'#8a2431',lineHeight:1.12,textShadow:'0 0 18px rgba(255,244,214,.95),0 0 4px rgba(255,244,214,.9),0 3px 0 rgba(255,244,214,.8)'}}>
      <Wipe t={t} a={0.3} b={1.5} style={{fontSize:112}}>মায়ের পায়ের নিচে</Wipe>
      <Wipe t={t} a={1.2} b={2.5} style={{fontSize:196,color:'#c4452f',marginTop:6}}>জান্নাত!</Wipe>
      <svg width={760} height={40} viewBox="0 0 760 40" style={{marginTop:-6}}><path d="M20 24 C 140 6, 260 36, 380 18 S 640 8, 740 22" fill="none" stroke="#f0b43a" strokeWidth={9} strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800*(1-sw)}/></svg>
    </div></Stage>; };

// ---------- 2. VILLAGE ----------
export const Village:React.FC<P>=({dur})=>{ return <Stage dur={dur} from={1.02} to={1.08} ox={620} oy={1100}>
  <BgReveal scene="village" window={WIN(dur)}/>
  <Glow x={840} y={330} r={300} color="#ffe9a0" op={.6}/>
  <Floaters scene="props" name="cloud" count={3} x={[0,1000]} y={[120,360]} vx={16} vy={0} size={[.6,1]} life={14} sway={0} fps={0.0001} seed={3}/>
  <Sprite scene="village" name="son_sit" x={620} y={1340} scale={1.35} appear={Math.round(2.6*FPS)}/>
  <Floaters scene="props" name="sparkle" count={10} x={[400,860]} y={[480,740]} vy={-24} size={[.22,.42]} life={2.6} start={2.4} seed={7} sway={14}/>
  <Floaters scene="props" name="bird" count={2} x={[-100,100]} y={[260,420]} vx={80} vy={-8} size={[.4,.55]} life={14} start={1} seed={9} sway={6} fps={8}/>
</Stage>; };

// ---------- 3. ROAD ----------
export const Road:React.FC<P>=({dur})=>{ const t=useT(); const u=clamp01((t-1.8)/(dur-2.0)); const e=ease(u)*0.85+u*0.15;
  const x=lerp(230,900,e), y=1385-(x+40)*0.2243, s=lerp(1.25,0.62,e);
  return <Stage dur={dur} from={1.0} to={1.1} ox={640} oy={1150}>
  <BgReveal scene="road" window={WIN(dur)}/>
  <Glow x={760} y={640} r={380} color="#fff0b8" op={.55}/>
  <Floaters scene="props" name="cloud" count={3} x={[0,1000]} y={[140,420]} vx={18} vy={0} size={[.7,1.1]} life={14} sway={0} fps={0.0001} seed={5}/>
  {t>1.7 && <Sprite scene="common" name="son_walk" x={x} y={y} scale={s} fps={Math.round(6+4*(1-u))} appear={Math.round(1.7*FPS)}/>}
  <Floaters scene="props" name="sparkle" count={8} x={[620,1000]} y={[740,990]} vy={-30} size={[.2,.38]} life={2.4} start={2.5} seed={11}/>
</Stage>; };

// ---------- 4. DOOR ----------
export const Door:React.FC<P>=({dur})=>{ const t=useT();
  return <Stage dur={dur} from={1.0} to={1.1} ox={640} oy={1200}>
  <BgReveal scene="door" window={WIN(dur)}/>
  <Glow x={660} y={1280} r={330} color="#ffd46a" op={.75} flicker pulse={.12}/>
  <Glow x={1000} y={1300} r={150} color="#ffd46a" op={.6} flicker pulse={.2}/>
  <Glow x={200} y={520} r={300} color="#ffe2a8" op={.5}/>
  <Sprite scene="door" name="door_pair" x={540} y={1400} scale={1.28} appear={Math.round(2.0*FPS)}/>
  {t>3.4 && <TearDrop x={700} y={1130} t={t-3.4}/>}
  <Floaters scene="props" name="sparkle" count={7} x={[560,780]} y={[1000,1250]} vy={-26} size={[.18,.32]} life={2.4} start={3} seed={21}/>
</Stage>; };
const TearDrop:React.FC<{x:number;y:number;t:number}>=({x,y,t})=>{ const p=(t%1.8)/1.8; return <div style={{position:'absolute',left:x-6,top:y+p*p*170,width:12,height:18,borderRadius:'50% 50% 50% 50% / 60% 60% 40% 40%',background:'#bfe6f4',opacity:Math.sin(Math.PI*p)*.9,boxShadow:'0 0 10px #bfe6f4'}}/>; };

// ---------- 5. FAREWELL ----------
export const Farewell:React.FC<P>=({dur})=>{ const t=useT(); const u=clamp01((t-1.6)/(dur-1.8)); const e=ease(u)*.8+u*.2;
  const x=lerp(380,820,e), y=1405-(x-260)*0.137-(1-e)*40, s=lerp(1.1,0.5,e);
  return <Stage dur={dur} from={1.1} to={1.0} ox={500} oy={1150}>
  <BgReveal scene="farewell" window={WIN(dur)}/>
  <Glow x={700} y={820} r={520} color="#ffd77a" op={.6} pulse={.08}/>
  <Sprite scene="common" name="mother_wave" x={200} y={1335} scale={.62} appear={Math.round(1.8*FPS)}/>
  {t>1.6 && <Sprite scene="common" name="son_walk" x={x} y={y} scale={s} fps={7} appear={Math.round(1.6*FPS)}/>}
  <Floaters scene="props" name="sparkle" count={9} x={[120,360]} y={[900,1250]} vy={-34} size={[.2,.38]} life={2.8} start={2.2} seed={31}/>
  <Floaters scene="props" name="bird" count={3} x={[-80,100]} y={[420,700]} vx={70} vy={-10} size={[.4,.6]} life={11} start={.8} seed={33} sway={8} fps={8}/>
</Stage>; };

// ---------- 6. CITY ----------
export const City:React.FC<P>=({dur})=>{ const t=useT(); const cyc=(t*0.62)%1; // fast day/night cycles
  const night=.5-.5*Math.cos(cyc*Math.PI*2); const hands=t*Math.PI*2*1.8;
  return <Stage dur={dur} from={1.0} to={1.08} ox={400} oy={1000}>
  <BgReveal scene="city" window={WIN(dur)}/>
  <AbsoluteFill style={{background:`linear-gradient(180deg, rgba(255,190,110,${.5*(1-night)}) 0%, rgba(255,120,90,${.28*(1-night)}) 60%, rgba(0,0,0,0) 100%)`,mixBlendMode:'soft-light'}}/>
  <Glow x={445} y={940} r={360} color="#ffd98a" op={.6} flicker pulse={.1}/>
  <Sprite scene="city" name="son_desk" x={400} y={1150} scale={1} appear={Math.round(2.0*FPS)}/>
  <svg width={W} height={H} style={{position:'absolute',left:0,top:0}}>
    <g transform="translate(880,380)"><circle r={118} fill="#fff3d8" stroke="#2b1a14" strokeWidth={5}/>
      {Array.from({length:12}).map((_,i)=><line key={i} x1={0} y1={-98} x2={0} y2={-108} stroke="#2b1a14" strokeWidth={4} transform={`rotate(${i*30})`}/>)}
      <line x1={0} y1={0} x2={0} y2={-70} stroke="#2b1a14" strokeWidth={7} strokeLinecap="round" transform={`rotate(${hands*12/12*0.9})`}/>
      <line x1={0} y1={0} x2={0} y2={-52} stroke="#8a2431" strokeWidth={9} strokeLinecap="round" transform={`rotate(${hands*0.08*57.3})`}/>
      <circle r={9} fill="#2b1a14"/></g></svg>
  <Floaters scene="props" name="page" count={6} x={[500,1000]} y={[-100,200]} vx={-60} vy={220} size={[.5,.8]} life={5} seed={41} sway={40} spin={90} fps={3}/>
  <Floaters scene="props" name="sparkle" count={8} x={[160,740]} y={[760,1120]} vy={-20} size={[.16,.3]} life={2.6} start={3} seed={43}/>
</Stage>; };

// ---------- 7. PHONE ----------
export const Phone:React.FC<P>=({dur})=>{ const t=useT();
  const ring=(k:number)=>{ const p=((t*0.9)+k/3)%1; return <circle key={k} cx={540} cy={310} r={60+p*330} fill="none" stroke="#e8505a" strokeWidth={6} opacity={(1-p)*.7*ramp(t,.6,1.2)}/>; };
  return <Stage dur={dur} from={1.0} to={1.09} ox={540} oy={900}>
  <BgReveal scene="phone" window={WIN(dur)}/>
  <Glow x={330} y={610} r={260} color="#cfe0ff" op={.5}/>
  <svg width={W} height={H} style={{position:'absolute',left:0,top:0}}>{[0,1,2].map(ring)}</svg>
  <Sprite scene="phone" name="son_phone" x={540} y={1400} scale={1.12} seq fps={8} from={Math.round(1.4*FPS)} appear={Math.round(1.4*FPS)}/>
  {t>1.5 && t<3.0 && <Glow x={640} y={900} r={90} color="#9ad0ff" op={.9} pulse={.25} speed={3}/>}
  <AbsoluteFill style={{background:`radial-gradient(circle at 50% 22%, rgba(220,60,70,${.12+.08*Math.sin(t*5)}) 0%, rgba(0,0,0,0) 55%)`,mixBlendMode:'screen'}}/>
</Stage>; };

// ---------- 8. RUSH ----------
export const Rush:React.FC<P>=({dur})=>{ const t=useT(); const f=useCurrentFrame();
  const sp=(v:number,off:number,gap:number)=>((off-t*v)%gap+gap)%gap;
  return <Stage dur={dur} from={1.0} to={1.1} ox={540} oy={1200}>
  <BgReveal scene="rush" window={WIN(dur)}/>
  <Glow x={790} y={430} r={360} color="#cfe0ff" op={.45}/>
  <Glow x={870} y={1190} r={200} color="#ffd46a" op={.5+.4*clamp01((t-1)/3)} flicker pulse={.15}/>
  {[0,1,2].map(i=>{ const x=sp(160,i*520,1560)-260; return <Sprite key={'t'+i} scene="props" name="treeSil" x={x} y={1330} scale={.55} frame={i%3}/>; })}
  {[0,1].map(i=>{ const x=sp(420,i*800+200,1600)-260; return <Sprite key={'l'+i} scene="props" name="lampost" x={x} y={1380} scale={1} frame={i%2}/>; })}
  <svg width={W} height={H} style={{position:'absolute',left:0,top:0}}>{Array.from({length:7}).map((_,i)=>{ const x=sp(620,i*230,1610)-150; return <line key={i} x1={x} y1={1500} x2={x+90} y2={1500} stroke="#e8c070" strokeWidth={6} strokeLinecap="round" opacity={.7}/>; })}</svg>
  <Sprite scene="common" name="son_run" x={470} y={1385+Math.sin(f*.9)*0} scale={1.15} fps={10} appear={Math.round(.8*FPS)}/>
  <Floaters scene="props" name="sparkle" count={10} x={[0,1000]} y={[100,700]} vy={0} vx={-30} size={[.12,.26]} life={2.2} seed={51} sway={4}/>
</Stage>; };

// ---------- 9. HOME ----------
export const Home:React.FC<P>=({dur})=>{ const t=useT(); const u=clamp01((t-2.0)/1.6); const x=lerp(-120,430,ease(u));
  return <Stage dur={dur} from={1.0} to={1.12} ox={640} oy={1200}>
  <BgReveal scene="home" window={WIN(dur)}/>
  <Glow x={250} y={1140} r={260} color="#ffd46a" op={.65} flicker pulse={.14}/>
  <Glow x={215} y={560} r={280} color="#cfe0ff" op={.35}/>
  <Sprite scene="home" name="mother_lie" x={770} y={1310} scale={1} appear={Math.round(1.6*FPS)} fps={4}/>
  {t>=2.0 && (u<1? <Sprite scene="common" name="son_walk" x={x} y={1395} scale={1.2} fps={8}/> : <Sprite scene="common" name="son_stand" x={430} y={1395} scale={1.2} fps={4}/>)}
</Stage>; };

// ---------- 10. MEDICINE ----------
export const Medicine:React.FC<P>=({dur})=>{ const t=useT();
  return <Stage dur={dur} from={1.0} to={1.14} ox={700} oy={1200}>
  <BgReveal scene="medicine" window={WIN(dur)}/>
  <Glow x={250} y={1140} r={280} color="#ffd46a" op={.5} flicker pulse={.1}/>
  <Glow x={240} y={520} r={320} color="#fff0b8" op={.45}/>
  <Sprite scene="medicine" name="serve" x={630} y={1330} scale={1.12} appear={Math.round(1.6*FPS)} fps={5}/>
  <Floaters scene="props" name="petal" count={8} x={[600,900]} y={[1050,1180]} vy={-55} size={[.45,.8]} life={3.2} start={3} seed={61} sway={20} spin={60} fps={1}/>
</Stage>; };

// ---------- 11. WATER ----------
export const Water:React.FC<P>=({dur})=>{ const t=useT();
  return <Stage dur={dur} from={1.0} to={1.12} ox={520} oy={1150}>
  <BgReveal scene="water" window={WIN(dur)}/>
  <Glow x={215} y={560} r={300} color="#cfe0ff" op={.5}/>
  <Glow x={250} y={1130} r={250} color="#ffd46a" op={.35} flicker pulse={.1}/>
  <Sprite scene="home" name="mother_lie" x={770} y={1310} scale={1} appear={Math.round(1.2*FPS)} fps={4}/>
  <Sprite scene="water" name="pour" x={470} y={1385} scale={1.12} appear={Math.round(1.8*FPS)} fps={5}/>
  <Floaters scene="props" name="sparkle" count={6} x={[240,340]} y={[1100,1180]} vy={-40} size={[.14,.26]} life={1.8} start={3} seed={71}/>
</Stage>; };

// ---------- 12. DUA ----------
export const Dua:React.FC<P>=({dur})=>{ const t=useT();
  const g=ramp(t,2.6,4.2);
  return <Stage dur={dur} from={1.0} to={1.14} ox={760} oy={1100}>
  <BgReveal scene="dua" window={WIN(dur)}/>
  <AbsoluteFill style={{opacity:.55*g,mixBlendMode:'screen'}}><div style={{position:'absolute',left:760-900,top:1000-900,width:1800,height:1800,background:'repeating-conic-gradient(from 0deg, rgba(255,226,140,.55) 0deg 6deg, rgba(255,226,140,0) 6deg 18deg)',WebkitMaskImage:'radial-gradient(circle, #000 0%, transparent 60%)',maskImage:'radial-gradient(circle, #000 0%, transparent 60%)',transform:`rotate(${t*6}deg)`}}/></AbsoluteFill>
  <Glow x={780} y={900} r={420} color="#ffe49a" op={.7*g} pulse={.1}/>
  <Sprite scene="dua" name="dua" x={630} y={1330} scale={1.12} seq fps={8} from={Math.round(1.3*FPS)} appear={Math.round(1.3*FPS)}/>
  <Floaters scene="props" name="sparkle" count={Math.round(16*g)+1} x={[640,900]} y={[900,1050]} vy={-120} size={[.2,.5]} life={3.4} start={2.8} seed={81} sway={30}/>
</Stage>; };

// ---------- 13. BLESSING ----------
export const Blessing:React.FC<P>=({dur})=>{ const t=useT();
  return <Stage dur={dur} from={1.0} to={1.1} ox={540} oy={1150}>
  <BgReveal scene="blessing" window={WIN(dur)}/>
  <AbsoluteFill style={{opacity:.35,mixBlendMode:'screen'}}><div style={{position:'absolute',left:540-1000,top:520-1000,width:2000,height:2000,background:'repeating-conic-gradient(from 0deg, rgba(255,236,160,.6) 0deg 5deg, rgba(255,236,160,0) 5deg 15deg)',WebkitMaskImage:'radial-gradient(circle, #000 0%, transparent 55%)',maskImage:'radial-gradient(circle, #000 0%, transparent 55%)',transform:`rotate(${t*4}deg)`}}/></AbsoluteFill>
  <Glow x={540} y={520} r={460} color="#fff0b8" op={.6}/>
  <Sprite scene="blessing" name="happy" x={540} y={1420} scale={1.45} appear={Math.round(2.0*FPS)} fps={5}/>
  <Floaters scene="props" name="bird" count={4} x={[-100,200]} y={[420,820]} vx={85} vy={-14} size={[.5,.75]} life={9} start={1.4} seed={91} sway={10} fps={8}/>
  <Floaters scene="props" name="petal" count={16} x={[0,1060]} y={[-60,200]} vy={120} vx={-22} size={[.5,1]} life={9} start={2} seed={93} sway={50} spin={120} fps={1}/>
  <Floaters scene="props" name="sparkle" count={20} x={[120,960]} y={[700,1300]} vy={-40} size={[.2,.5]} life={2.8} start={2.2} seed={95} sway={20}/>
</Stage>; };

// ---------- 14. HADITH ----------
export const Hadith:React.FC<P>=({dur})=>{ const t=useT(); const a=ease(ramp(t,1.0,2.2)), b=ease(ramp(t,2.0,3.0)), c=ease(ramp(t,3.0,4.0));
  return <Stage dur={dur} from={1.0} to={1.06} ox={540} oy={900}>
  <BgReveal scene="hadith" window={WIN(dur)}/>
  <Glow x={540} y={640} r={420} color="#ffe49a" op={.35+.15*Math.sin(t*1.5)}/>
  <AbsoluteFill style={{opacity:.5*b,mixBlendMode:'screen'}}><div style={{position:'absolute',left:540-80,top:820,width:160,height:540,background:'linear-gradient(0deg, rgba(255,226,140,.9), rgba(255,226,140,0))',filter:'blur(16px)',transform:`scaleY(${b})`,transformOrigin:'50% 100%'}}/></AbsoluteFill>
  <Sprite scene="hadith" name="seat" x={540} y={1420} scale={1.2} appear={Math.round(1.2*FPS)} fps={5}/>
  <Floaters scene="props" name="sparkle" count={16} x={[360,740]} y={[1000,1400]} vy={-90} size={[.2,.46]} life={3.2} start={2.4} seed={101} sway={26}/>
  <div style={{position:'absolute',left:240,width:600,top:470,height:360,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center'}}>
    <div style={{fontFamily:F.ui,fontWeight:600,fontSize:34,color:'#ffe9a8',opacity:a,letterSpacing:2,marginBottom:14}}>হাদিস</div>
    <div dir="rtl" style={{fontFamily:"'Noto Naskh Arabic',serif",fontWeight:700,fontSize:70,lineHeight:1.5,color:'#fff4dc',opacity:b,transform:`translateY(${(1-b)*18}px)`,textShadow:'0 0 22px rgba(255,214,120,.8), 0 3px 8px rgba(0,0,0,.6)'}}>الْزَمْهَا فَإِنَّ الْجَنَّةَ تَحْتَ رِجْلَيْهَا</div>
    <div style={{fontFamily:F.ui,fontWeight:600,fontSize:34,color:'#ffd25a',opacity:c,marginTop:16,textShadow:'0 2px 8px rgba(0,0,0,.6)'}}>— সুনান আন-নাসায়ী, ৩১০৪</div>
  </div>
</Stage>; };

// ---------- 15. END CARD ----------
export const EndCard:React.FC<P>=({dur})=>{ const t=useT(); const a=ease(ramp(t,.8,2.0)), bt=ease(ramp(t,2.0,3.0)); const pulse=1+.05*Math.sin(t*5);
  return <Stage dur={dur} from={1.0} to={1.05} ox={540} oy={900}>
  <BgReveal scene="endcard" window={2.6}/>
  <Glow x={540} y={420} r={360} color="#ffe49a" op={.55} pulse={.1}/>
  <Glow x={540} y={1440} r={240} color="#ffd46a" op={.5} flicker pulse={.1}/>
  <Floaters scene="props" name="sparkle" count={14} x={[60,1020]} y={[120,1000]} vy={-10} size={[.14,.34]} life={3} seed={111} sway={8}/>
  <div style={{position:'absolute',left:0,right:0,top:760,textAlign:'center'}}>
    <Wipe t={t} a={.8} b={2.0} style={{fontFamily:F.title,fontWeight:900,fontSize:150,color:'#ffd25a',textShadow:'0 0 34px rgba(255,196,60,.65),0 6px 14px rgba(0,0,0,.7)'}}>হৃদয়ে ইসলাম</Wipe>
    <svg width={640} height={30} viewBox="0 0 640 30" style={{marginTop:4}}><path d="M10 18 C 120 4, 240 28, 330 14 S 560 8, 630 16" fill="none" stroke="#f0b43a" strokeWidth={7} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700*(1-ease(ramp(t,1.8,2.8)))}/></svg>
  </div>
  <div style={{position:'absolute',left:0,right:0,top:1040,display:'flex',justifyContent:'center',opacity:bt,transform:`translateY(${(1-bt)*30}px) scale(${pulse})`}}>
    <svg width={0} height={0}><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={3}/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></svg>
    <div style={{position:'relative',padding:'26px 74px 30px 56px',borderRadius:70,background:'linear-gradient(180deg,#ffdc72,#f0a82a)',border:'6px solid #7a4a14',boxShadow:'0 0 40px rgba(255,200,80,.55),0 10px 0 #7a4a14',filter:'url(#rough)',display:'flex',alignItems:'center',gap:22}}>
      <svg width={54} height={54} viewBox="0 0 54 54"><path d="M27 6 V48 M6 27 H48" stroke="#5a2f0c" strokeWidth={9} strokeLinecap="round"/></svg>
      <span style={{fontFamily:F.ui,fontWeight:700,fontSize:84,color:'#4a2508',letterSpacing:1}}>Follow</span></div></div>
</Stage>; };

export const SCENE_MAP:Record<string,React.FC<P>>={title:Title,village:Village,road:Road,door:Door,farewell:Farewell,city:City,phone:Phone,rush:Rush,home:Home,medicine:Medicine,water:Water,dua:Dua,blessing:Blessing,hadith:Hadith,endcard:EndCard};
