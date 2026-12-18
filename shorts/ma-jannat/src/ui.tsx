import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import man from '../public/art/manifest.json';
import {W, H, FPS, clamp01, ramp, ease, easeOut, hash} from './theme';

const BN='U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+A8F1';
const LT='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const AR='U+0600-06FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE80-FEFC';
const faces:[string,string,string,string][]=[
 ['Hind Siliguri','hind-siliguri-bengali-500-normal.woff2','500',BN],['Hind Siliguri','hind-siliguri-bengali-600-normal.woff2','600',BN],['Hind Siliguri','hind-siliguri-bengali-700-normal.woff2','700',BN],
 ['Hind Siliguri','hind-siliguri-latin-600-normal.woff2','600',LT],['Hind Siliguri','hind-siliguri-latin-700-normal.woff2','700',LT],
 ['Noto Serif Bengali','noto-serif-bengali-bengali-700-normal.woff2','700',BN],['Noto Serif Bengali','noto-serif-bengali-bengali-800-normal.woff2','800',BN],['Noto Serif Bengali','noto-serif-bengali-bengali-900-normal.woff2','900',BN],['Noto Serif Bengali','noto-serif-bengali-latin-700-normal.woff2','700',LT],
 ['Noto Naskh Arabic','noto-naskh-arabic-arabic-700-normal.woff2','700',AR],
];
export const useFonts=()=>{ const [h]=React.useState(()=>delayRender('fonts')); React.useEffect(()=>{
  Promise.all(faces.map(([fam,file,w,ur])=>new FontFace(fam,`url(${staticFile('fonts/'+file)})`,{weight:w,unicodeRange:ur}).load().then(f=>document.fonts.add(f)))).then(()=>continueRender(h)).catch(e=>{console.error(e);continueRender(h);}); },[h]); };

export const art=(p:string)=>staticFile('art/'+p);
type Man=Record<string,{steps:number;ext:string;actors:Record<string,{w:number;h:number;ax:number;ay:number;n:number}>}>;
export const MAN=man as unknown as Man;

// ---- hand-painted background that is drawn on step by step (each step = a group of brush strokes) ----
const DIRS=['to bottom','to right','to top','to left','to right','to bottom','to left','to top'];
export const BgReveal:React.FC<{scene:string;window:number;gap?:number}>=({scene,window:win,gap=0.7})=>{
  const f=useCurrentFrame(); const t=f/FPS; const m=MAN[scene]; const K=m.steps;
  const stepDur=Math.max(0.5,win/K*1.35); const g=(win-stepDur)/Math.max(1,K-1);
  const prog=Array.from({length:K},(_,k)=>ease(ramp(t,k*g,k*g+stepDur)));
  let done=-1; for(let k=0;k<K;k++) if(prog[k]>=1) done=k;
  const layers:React.ReactNode[]=[];
  if(done>=0) layers.push(<Img key={'d'+done} src={art(`${scene}/bg_${done}.${m.ext}`)} style={{position:'absolute',inset:0,width:W,height:H}}/>);
  for(let k=done+1;k<K;k++){ if(prog[k]<=0) continue; const F=14, pos=prog[k]*(100+F);
    const mask=`linear-gradient(${DIRS[k%DIRS.length]}, #000 ${pos-F}%, transparent ${pos}%)`;
    layers.push(<Img key={'m'+k} src={art(`${scene}/bg_${k}.${m.ext}`)} style={{position:'absolute',inset:0,width:W,height:H,WebkitMaskImage:mask,maskImage:mask}}/>); }
  return <AbsoluteFill>{layers}</AbsoluteFill>;
};

// ---- brush-drawn animated character / prop (sprite sequence; each frame is a fresh stroke pass = line boil) ----
export const Sprite:React.FC<{scene:string;name:string;x:number;y:number;scale?:number;fps?:number;seq?:boolean;from?:number;appear?:number;rot?:number;op?:number;flip?:boolean;frame?:number;bob?:number}>=
({scene,name,x,y,scale=1,fps=8,seq=false,from=0,appear,rot=0,op=1,flip=false,frame,bob=0})=>{
  const f=useCurrentFrame(); const a=MAN[scene].actors[name]; const loc=Math.max(0,f-from);
  const idx=frame!==undefined?frame:(seq?Math.min(a.n-1,Math.floor(loc*fps/FPS)):Math.floor(loc*fps/FPS)%a.n);
  const ap=appear===undefined?1:easeOut(ramp(f,appear,appear+14)); if(f<(appear??0)&&appear!==undefined) return null;
  const w=a.w*scale,h=a.h*scale;
  return <div style={{position:'absolute',left:x-a.ax*scale,top:y-a.ay*scale+bob+(1-ap)*30*scale,width:w,height:h,opacity:op*ap,transform:`${rot?`rotate(${rot}deg)`:''} ${flip?'scaleX(-1)':''}`,transformOrigin:`${a.ax*scale}px ${a.ay*scale}px`,clipPath:ap<1?`inset(${(1-ap)*100}% 0 0 0)`:undefined}}>
    <Img src={art(`${scene}/${name}_${idx}.png`)} style={{width:w,height:h,display:'block'}}/></div>;
};

// ---- gently drifting props: sparkles, petals, clouds, birds ----
export const Floaters:React.FC<{scene:string;name:string;count:number;x:[number,number];y:[number,number];vx?:number;vy?:number;size?:[number,number];life?:number;start?:number;seed?:number;sway?:number;spin?:number;fps?:number}>=
({scene,name,count,x,y,vx=0,vy=-60,size=[.4,.9],life=3.2,start=0,seed=1,sway=30,spin=0,fps=6})=>{
  const f=useCurrentFrame(); const t=f/FPS-start; if(t<0) return null; const a=MAN[scene].actors[name];
  return <>{Array.from({length:count}).map((_,i)=>{ const L=life*(.7+hash(i+seed)*.6); const ph=(t+hash(i*3+seed)*L*3)%L; const p=ph/L;
    const x0=x[0]+hash(i*5+seed)*(x[1]-x[0]), y0=y[0]+hash(i*7+seed)*(y[1]-y[0]); const sc=size[0]+hash(i*11+seed)*(size[1]-size[0]);
    const px=x0+vx*ph+Math.sin(ph*2+i)*sway, py=y0+vy*ph; const o=Math.sin(Math.PI*p)**.8;
    const idx=Math.floor(f*fps/FPS+i)%a.n; const w=a.w*sc,h=a.h*sc;
    return <Img key={i} src={art(`${scene}/${name}_${idx}.png`)} style={{position:'absolute',left:px-a.ax*sc,top:py-a.ay*sc,width:w,height:h,opacity:o,transform:spin?`rotate(${ph*spin+i*40}deg)`:undefined}}/>; })}</>;
};

export const Glow:React.FC<{x:number;y:number;r:number;color:string;op?:number;pulse?:number;speed?:number;blend?:string;flicker?:boolean}>=({x,y,r,color,op=.6,pulse=.12,speed=1.4,blend='screen',flicker=false})=>{
  const f=useCurrentFrame()/FPS; const k=1+pulse*Math.sin(f*speed*Math.PI*2/ (flicker?1.3:3))+(flicker?pulse*.6*Math.sin(f*17.3)*Math.sin(f*5.1):0);
  return <div style={{position:'absolute',left:x-r*k,top:y-r*k,width:r*2*k,height:r*2*k,borderRadius:'50%',background:`radial-gradient(circle, ${color} 0%, ${color}00 68%)`,opacity:op,mixBlendMode:blend as any}}/>;
};

export const Stage:React.FC<{children:React.ReactNode;from?:number;to?:number;ox?:number;oy?:number;dur:number;panX?:number;panY?:number}>=({children,from=1,to=1.07,ox=540,oy=1100,dur,panX=0,panY=0})=>{
  const f=useCurrentFrame()/FPS; const p=easeOut(clamp01(f/dur)); const s=from+(to-from)*p;
  return <AbsoluteFill style={{transform:`translate(${panX*p}px,${panY*p}px) scale(${s})`,transformOrigin:`${ox}px ${oy}px`}}>{children}</AbsoluteFill>;
};

export const Grain:React.FC=()=>{ const f=useCurrentFrame(); const k=Math.floor(f/4)%4; const off=[[0,0],[-140,90],[90,-160],[-60,200]][k];
  return <><AbsoluteFill style={{backgroundImage:`url(${staticFile('grain.png')})`,backgroundSize:'1200px 2000px',backgroundPosition:`${off[0]}px ${off[1]}px`,mixBlendMode:'overlay',opacity:.32}}/>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(40,16,10,.38) 100%)'}}/></>; };
