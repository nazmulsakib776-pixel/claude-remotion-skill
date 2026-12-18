const SCENES = {};
const AX = 540, AY = 1400; // actor anchor (feet) on the working canvas
const TAU = Math.PI*2;
// ---- pose helpers ----
function walkPose(i,n,amp=26,arm=22){ const p=TAU*i/n, q=p+Math.PI;
  const leg=(ph)=>{ const a=amp*Math.sin(ph); return [a, a-amp*1.2*Math.max(0,Math.cos(ph))]; };
  const bob=-5*(1-Math.abs(Math.sin(p)))+0;
  return {legL:leg(p),legR:leg(q),armL:[-arm*Math.sin(p),-arm*Math.sin(p)+14],armR:[arm*Math.sin(p),arm*Math.sin(p)+14],bob:bob*1+3}; }
function runPose(i,n){ const p=TAU*i/n, q=p+Math.PI, amp=48;
  const leg=(ph)=>{ const a=amp*Math.sin(ph); return [a, a-amp*1.6*Math.max(0,Math.cos(ph))]; };
  return {legL:leg(p),legR:leg(q),armL:[-50*Math.sin(p)+10,-50*Math.sin(p)+95],armR:[50*Math.sin(p)+10,50*Math.sin(p)+95],lean:14,bob:-10*Math.abs(Math.sin(p))+8}; }
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const lerp=(a,b,t)=>a+(b-a)*t, lerpA=(a,b,t)=>a.map((v,k)=>lerp(v,b[k],t));

// ================= COMMON ACTORS =================
const COMMON = {
  son_walk:{w:640,h:700,ax:320,ay:640,n:8,draw:(i,n)=>figure({x:AX,y:AY,s:1,dir:1,kind:'son',bag:true,...walkPose(i,n)})},
  son_run:{w:760,h:700,ax:380,ay:640,n:8,draw:(i,n)=>figure({x:AX,y:AY,s:1,dir:1,kind:'son',bag:true,...runPose(i,n)})},
  son_stand:{w:560,h:700,ax:280,ay:640,n:6,draw:(i,n)=>{ const b=Math.sin(TAU*i/n); return figure({x:AX,y:AY,s:1,dir:1,kind:'son',bag:true,bob:b*2,legL:[2,0],legR:[-4,0],armL:[28,150],armR:[-6,12],lean:2,headTilt:-8}); }},
  mother_wave:{w:560,h:640,ax:280,ay:600,n:8,draw:(i,n)=>{ const p=TAU*i/n; return figure({x:AX,y:AY,s:1,dir:1,kind:'mother',lean:0,armL:[150+8*Math.sin(p*1),170+22*Math.sin(p)],armR:[-4,16],legL:[2,0],legR:[-2,0]}); }},
};

// ================= S1 TITLE =================
SCENES.title = { base:P.paper, seed:11,
 bg:[
  ()=>skyWash([[0,760,'#f7d08a',170],[380,1160,P.dawn,150],[760,1500,P.rose,120]]),
  ()=>{ sun(540,1010,200); },
  ()=>{ B.poly(ridge(1130,50,1),'#e29a72',190,P.brown,1.2); },
  ()=>{ B.poly(ridge(1260,55,3.4),'#b9a65e',210,P.brown,1.2); },
  ()=>{ B.poly(ridge(1390,40,6),P.green,225,P.greenDk,1.4); },
  ()=>{ tree(150,1420,380,1.05); palm(900,1430,520,1,-60); },
  ()=>{ grass(1400,1640,P.greenDk,60,1); lamp(0,0,0,false); },
 ],
 actors:{
  pair:{w:560,h:560,ax:280,ay:520,n:6,draw:(i,n)=>{ const p=TAU*i/n, b=Math.sin(p)*2;
     figure({x:AX-80,y:AY,s:.82,dir:1,kind:'mother',bob:b,lean:3,armL:[28,42],armR:[-4,12]});
     figure({x:AX+40,y:AY,s:1.0,dir:1,kind:'son',bob:b*-.7,armL:[-10,-26],armR:[-6,14]}); }}
 }};

// ================= S2 VILLAGE DREAM =================
SCENES.village = { base:P.paper, seed:21,
 bg:[
  ()=>skyWash([[0,820,'#ffe0a8',170],[300,1180,'#fdb98d',110]]),
  ()=>{ sun(840,330,86); B.poly(ridge(1000,45,2),'#c9b274',190,P.brown,1.1); },
  ()=>{ palm(880,1330,520,1.15,-70); B.poly(ridge(1200,36,4),'#8fae5a',220,P.greenDk,1.3); },
  ()=>{ hut(300,1290,1.05); },
  ()=>{ B.poly(ridge(1320,30,7),P.green,228,P.greenDk,1.4); grass(1330,1560,P.greenDk,50,2); },
  // log bench
  ()=>{ B.poly(capsule([480,1334],[760,1334],46,46),'#8a5a3b',255,P.ink,1.1,true,.2); B.circle(480,1334,23,'#d9a86e',255,P.ink,.9,true); },
  // dream bubble with city
  ()=>{ [[330,640,110],[470,560,140],[620,540,150],[770,580,130],[880,650,100],[600,700,150],[430,700,120]].forEach(([x,y,r])=>B.circle(x,y,r,'#fff3d8',210,P.brown,.8));
        B.circle(330,830,28,'#fff3d8',230,P.brown,.8); B.circle(380,900,16,'#fff3d8',230,P.brown,.8); },
  ()=>{ city(720,[[420,70,170],[500,60,230],[570,80,300],[660,64,210],[734,74,260]],[P.teal,'#c98a4a',P.rose,'#6a5aa0'],.7,3,P.goldHi); star(580,420,22); star(730,480,14); },
 ],
 actors:{
  son_sit:{w:520,h:560,ax:260,ay:520,n:8,draw:(i,n)=>{ const p=TAU*i/n;
     figure({x:AX,y:AY,s:1.05,dir:-1,kind:'son',crouch:88,legL:[90,2],legR:[88,-2],armL:[30,95],armR:[20,90],lean:2,headTilt:-18+4*Math.sin(p),bob:Math.sin(p)*1.5}); }}
 }};

// ================= S3 ROAD TO CITY =================
SCENES.road = { base:P.paper, seed:31,
 bg:[
  ()=>skyWash([[0,780,'#ffe3b0',170],[400,1100,'#f9b67e',130]]),
  ()=>{ sun(760,640,120,P.goldHi,'#fff0b8'); },
  ()=>{ city(980,[[600,70,150],[672,58,210],[734,84,280],[826,60,190],[894,72,240],[972,64,170],[470,60,120]],['#b7a2a0','#a99aa8','#c2a58f'],.35,5,'#ffe9a0'); B.poly(ridge(980,18,1.2),'#b6a77a',200,null,0); },
  ()=>{ B.poly(ridge(1080,32,3),'#a9b565',215,P.greenDk,1.2); },
  ()=>{ B.poly([[-40,1300],[300,1220],[640,1160],[1120,1090],[1120,1160],[660,1260],[320,1380],[-40,1470]],'#d9b786',235,P.brown,1.3); },
  ()=>{ B.poly(ridge(1250,22,9,-40,W+40,60,1640),P.green,0,null,0); B.poly([[-40,1480],[330,1400],[660,1280],[1120,1170],[1120,H],[-40,H]],P.green,225,P.greenDk,1.5); grass(1500,1700,P.greenDk,50,3); },
  ()=>{ tree(110,1280,330,.9); tree(980,1120,230,.6,'#7fa24f'); palm(300,1160,300,.7,30); },
 ],
 actors:{ }};

// ================= S4 DOOR =================
SCENES.door = { base:P.paper, seed:41,
 bg:[
  ()=>skyWash([[0,900,'#fbc796',190],[500,1400,'#f08f74',140]]),
  ()=>{ sun(200,520,110,'#ffd27a','#ffe9b0'); B.poly(ridge(1180,40,2),'#b78f68',170,P.brown,1); },
  ()=>{ hut(660,1400,2.5,{glow:'#ffd46a'}); },
  ()=>{ lamp(1000,1330,1.5); B.poly(ridge(1390,20,5,-40,W+40,60,1900),P.green,0,null,0); B.poly([[-40,1400],[W+40,1400],[W+40,H],[-40,H]],'#8c7a4a',225,P.brown,1.4); grass(1420,1640,P.greenDk,40,4); },
 ],
 actors:{
  door_pair:{w:1000,h:560,ax:500,ay:520,n:8,draw:(i,n)=>{ const p=TAU*i/n;
    figure({x:AX+150,y:AY,s:.76,dir:-1,kind:'mother',bob:Math.sin(p)*1.2,lean:-2,armL:[-150-20*Math.max(0,Math.sin(p)),-110-35*Math.sin(p)],armR:[6,16],legL:[2,0],legR:[-2,0],headTilt:-5});
    figure({x:AX-230,y:AY,s:.82,dir:1,kind:'son',bag:true,bob:Math.sin(p+1)*1.2,legL:[3,0],legR:[-6,0],armL:[18,28],armR:[-4,14],lean:3,headTilt:6}); }}
 }};

// ================= S5 FAREWELL =================
SCENES.farewell = { base:P.paper, seed:51,
 bg:[
  ()=>skyWash([[0,820,'#f7c27a',190],[400,1250,'#ee8a6c',150],[900,1500,'#c5566a',100]]),
  ()=>{ sun(700,820,210,'#ffd77a','#ffe9b8'); },
  ()=>{ city(1010,[[560,70,140],[630,60,200],[690,90,260],[790,60,170],[860,80,220],[950,60,150]],['#a37b86','#8f6f86'],.3,7,'#ffe7a0'); B.poly(ridge(1020,16,1),'#9d8860',210,null,0); },
  ()=>{ B.poly(ridge(1110,34,3),'#a98f5e',215,P.brown,1.2); },
  ()=>{ B.poly([[-40,1350],[260,1290],[640,1220],[1120,1160],[1120,1230],[660,1300],[260,1380],[-40,1440]],'#e0b886',235,P.brown,1.3); },
  ()=>{ B.poly([[-40,1440],[300,1370],[640,1290],[1120,1220],[1120,H],[-40,H]],'#7f9a4a',225,P.greenDk,1.5); grass(1480,1700,P.greenDk,50,5); },
  ()=>{ hut(210,1330,.95,{glow:'#ffd46a'}); palm(80,1330,420,.8,60); },
 ],
 actors:{}};

// ================= S6 CITY =================
SCENES.city = { base:P.night, seed:61,
 bg:[
  ()=>skyWash([[0,900,'#2b2f6a',230],[500,1300,'#7a4a7a',170],[900,1700,'#e08a6a',110]]),
  ()=>{ city(1500,[[-20,150,520],[140,120,640],[270,100,420],[380,150,360],[540,110,560],[660,130,470],[800,120,700],[930,170,540]],[P.indigo,'#2a3566','#3a2f5c','#26305e'],.45,2,P.goldHi); },
  ()=>{ // office window frame
    B.poly([[130,700],[760,700],[760,1180],[130,1180]],'#3b2f56',250,P.goldHi,2.4);
    B.poly([[150,720],[740,720],[740,1160],[150,1160]],'#ffcf7a',235,null,0);
    B.poly([[150,720],[740,720],[740,1160],[150,1160]],'#ffdf9a',90,null,0); },
  ()=>{ B.poly([[-40,1500],[W+40,1500],[W+40,H],[-40,H]],'#3a2b45',235,P.ink,1.4); },
  ()=>{ B.line([[130,700],[130,1180]],P.goldHi,2,'charcoal'); B.line([[445,700],[445,1180]],P.goldHi,1.6,'charcoal'); B.line([[760,700],[760,1180]],P.goldHi,2,'charcoal'); },
 ],
 actors:{
  son_desk:{w:640,h:520,ax:320,ay:420,n:8,draw:(i,n)=>{ const p=TAU*i/n;
    figure({x:AX,y:AY,s:.8,dir:1,kind:'son',crouch:88,legL:[90,2],legR:[88,-2],armL:[52,68+10*Math.sin(p*2)],armR:[45,70+10*Math.sin(p*2+1.5)],lean:10,headTilt:10,bob:Math.sin(p)*1});
    // chair back + desk + laptop in front
    B.poly([[AX+60,AY-120],[AX+310,AY-120],[AX+310,AY-96],[AX+60,AY-96]],'#6a4a30',255,P.ink,1,true,.1);
    B.poly([[AX+90,AY-96],[AX+110,AY-96],[AX+110,AY],[AX+90,AY]],'#6a4a30',255,P.ink,1,true,0);
    B.poly([[AX+290,AY-96],[AX+310,AY-96],[AX+310,AY],[AX+290,AY]],'#6a4a30',255,P.ink,1,true,0);
    B.poly([[AX+100,AY-170],[AX+230,AY-170],[AX+250,AY-80],[AX+90,AY-80]],'#b9c7d8',255,P.ink,1,true,0);
    B.poly([[AX+70,AY-84],[AX+270,AY-84],[AX+270,AY-70],[AX+70,AY-70]],'#2f2f3f',255,P.ink,1,true,0); }}
 }};

// ================= S7 PHONE NEWS =================
SCENES.phone = { base:P.night, seed:71,
 bg:[
  ()=>skyWash([[0,1000,'#1a2048',240],[700,1700,'#3a2850',180]]),
  ()=>{ B.poly([[170,420],[470,420],[470,960],[170,960]],'#0f1535',250,P.goldHi,2); B.poly([[470,420],[780,420],[780,960],[470,960]],'#0f1535',250,P.goldHi,2); moon(330,610,80); stars([[250,500,10],[400,540,8],[580,500,12],[690,640,9],[620,820,8]]); },
  ()=>{ B.poly([[-40,1400],[W+40,1400],[W+40,H],[-40,H]],'#4a3226',240,P.ink,1.4); B.line([[-40,1400],[W+40,1400]],P.goldHi,1.4,'charcoal'); },
  ()=>{ // cracked heart
    const hx=540,hy=300; B.poly([[hx,hy+120],[hx-110,hy+10],[hx-100,hy-70],[hx-40,hy-90],[hx,hy-40],[hx+40,hy-90],[hx+100,hy-70],[hx+110,hy+10]],'#d8505a',235,P.maroon,1.6,false,.55);
    B.line([[hx-10,hy-40],[hx+14,hy-10],[hx-14,hy+20],[hx+10,hy+55]],P.cream,2.2,'charcoal',.1); },
 ],
 actors:{
  son_phone:{w:560,h:720,ax:280,ay:660,n:26,draw:(i,n)=>{ const t=Math.min(1,Math.max(0,(i-14)/10)), e=ease(t); const up=[100,200], down=[12,30];
     const arm=lerpA(up,down,e); const wob=Math.sin(i*1.3)*1.5;
     return figure({x:AX,y:AY,s:1.12,dir:1,kind:'son',armL:arm,armR:[-6,14],headTilt:lerp(4,-28,e),lean:lerp(0,6,e),bob:wob*(1-e),legL:[2,0],legR:[-3,0]}); }}
 }};

// ================= S8 RUSH =================
SCENES.rush = { base:P.night, seed:81,
 bg:[
  ()=>skyWash([[0,900,'#1b2150',240],[600,1500,'#5a3a68',190],[1000,1700,'#c8604f',120]]),
  ()=>{ moon(790,430,120); stars([[140,300,12],[330,200,9],[540,330,12],[960,200,9],[220,560,8],[660,180,8]]); },
  ()=>{ B.poly(ridge(1130,50,2),'#2a2850',235,P.ink,1.1); },
  ()=>{ hut(870,1270,.62,{glow:'#ffd46a'}); lamp(780,1270,.9); },
  ()=>{ B.poly(ridge(1260,24,5),'#3a3a58',235,P.ink,1.2); B.poly([[-40,1380],[W+40,1380],[W+40,H],[-40,H]],'#6b4a3a',235,P.ink,1.5); B.line([[-40,1384],[W+40,1384]],P.goldHi,1.2,'charcoal'); },
 ],
 actors:{}};

// ================= interiors =================
function interior(kind){ // kind: 'warm' | 'night'
  const night = kind==='night';
  const wall=night?'#3b3052':'#e2b98a', floor=night?'#33261f':'#9a6a45', trim=night?'#6a5a8a':'#6a4a30';
  return [
   ()=>{ B.poly([[-40,-40],[W+40,-40],[W+40,1330],[-40,1330]],wall,235,P.brown,1.4); },
   ()=>{ B.poly([[-40,1330],[W+40,1330],[W+40,H],[-40,H]],floor,240,P.ink,1.5); for(let i=0;i<8;i++) B.line([[-20+i*0,1360+i*70],[W+20,1360+i*70+wob(i,6)]],P.ink,.8,'2B',.3); },
   ()=>{ // window
     B.poly([[70,380],[360,380],[360,860],[70,860]],night?'#10163a':'#bfe0e8',245,trim,2.2); if(night){ moon(215,560,66); stars([[120,450,9],[300,470,7],[150,740,8],[290,700,10]]); } else { sun(240,520,60); }
     B.line([[215,380],[215,860]],trim,2,'charcoal'); B.line([[70,620],[360,620]],trim,2,'charcoal'); },
   ()=>{ // bed
     B.poly([[560,1330],[560,1210],[1080,1210],[1080,1330]],'#7a4a2e',255,P.ink,1.4,true,.1);
     B.poly([[1000,1330],[1000,960],[1080,960],[1080,1330]],'#6a3e26',255,P.ink,1.4,true,.1);
     B.poly([[570,1250],[570,1190],[1000,1190],[1000,1250]],night?'#a9a4c4':'#f3e4c4',255,P.ink,1.2,true,.2); },
   ()=>{ // small table + lamp
     B.poly([[150,1330],[150,1190],[330,1190],[330,1330]],'#6a4a30',255,P.ink,1.3,true,.1); B.poly([[130,1190],[350,1190],[350,1166],[130,1166]],'#8a5a3b',255,P.ink,1.2,true,.1); lamp(250,1166,1.2); },
  ];
}
function quilt(x0,x1,topY,col=P.saree){ B.poly([[x0,topY+40],[x0+30,topY-10],[x1,topY-24],[x1,topY+60],[x0,topY+60]],col,255,P.ink,1.3,true,.3);
  for(let k=0;k<5;k++) B.line([[x0+40+k*60,topY-4+ (k%2)*4],[x0+40+k*60,topY+54]],P.goldHi,1.6,'charcoal',.2);
  B.line([[x0+20,topY+22],[x1-10,topY+8]],P.goldHi,2,'charcoal',.3); }

// ================= S9 HOME ARRIVAL =================
SCENES.home = { base:P.night, seed:91, bg:interior('night').concat([
   ()=>{ B.circle(300,1340,260,'#2b3a7a',70,null,0); B.line([[120,1332],[500,1332]],'#6a7ac0',1.4,'charcoal',.3); },
 ]),
 actors:{
  mother_lie:{w:640,h:360,ax:320,ay:300,n:6,draw:(i,n)=>{ const b=Math.sin(TAU*i/n)*3;
     const hx=AX+160, hy=AY-110+b;
     quilt(AX-260,AX+120,AY-120+b,P.saree);
     B.poly([[hx-70,hy-20],[hx+80,hy-20],[hx+90,hy+40],[hx-80,hy+40]],P.shawl,255,P.ink,1,true,.4);
     B.poly([[hx-60,hy-84],[hx+52,hy-84],[hx+70,hy-6],[hx-70,hy-6]],P.shawl,255,P.ink,1.2,true,.6);
     B.circle(hx-8,hy-34,40,P.skin,255,P.ink,.9,true);
     B.poly(capsule([AX+10,AY-118+b],[AX-60,AY-92+b],24,20),P.skin,255,P.ink,.8,true,.3); } }
 }};

// ================= S10 MEDICINE =================
SCENES.medicine = { base:P.paper, seed:101, bg:interior('warm').concat([
   ()=>{ // medicine on table
     B.poly([[196,1166],[196,1100],[236,1100],[236,1166]],'#3a7a52',255,P.ink,1,true,.2); B.poly([[200,1100],[232,1100],[232,1084],[200,1084]],'#f3e4c4',255,P.ink,.9,true,0);
     B.poly([[262,1166],[262,1110],[302,1110],[302,1166]],'#d7eef4',200,P.ink,1,true,.2); } ]),
 actors:{
  serve:{w:1000,h:640,ax:500,ay:600,n:8,draw:(i,n)=>{ const p=TAU*i/n, k=(1-Math.cos(p))/2;
    // mother sitting up in bed
    figure({x:AX+210,y:AY-96,s:.96,dir:-1,kind:'mother',crouch:176,legL:[90,90],legR:[90,90],lean:-6,armL:[40,70],armR:[30,60],headTilt:2+3*k});
    quilt(AX-110,AX+330,AY-130,P.saree);
    // stool + son
    B.poly([[AX-250,AY-96],[AX-130,AY-96],[AX-130,AY-78],[AX-250,AY-78]],'#8a5a3b',255,P.ink,1,true,.1); B.seg([AX-240,AY-78],[AX-250,AY],P.ink,2); B.seg([AX-140,AY-78],[AX-130,AY],P.ink,2);
    const arm=lerpA([68,112],[96,150],k);
    const sp=figure({x:AX-190,y:AY,s:1.0,dir:1,kind:'son',crouch:88,legL:[88,2],legR:[86,-4],armL:arm,armR:[50,100],lean:6,headTilt:6});
    B.line([[sp.handF[0],sp.handF[1]],[sp.handF[0]+30,sp.handF[1]-14]],P.cream,2.4,'charcoal',.2); B.circle(sp.handF[0]+34,sp.handF[1]-16,8,'#d9d9e8',255,P.ink,.8,true); } }
 }};

// ================= S11 WATER AT NIGHT =================
SCENES.water = { base:P.night, seed:111, bg:interior('night').concat([
   ()=>{ B.circle(520,640,86,'#fff3d8',255,P.ink,1.6,true); for(let k=0;k<12;k++){ const a=k*TAU/12; B.seg([520+Math.cos(a)*68,640+Math.sin(a)*68],[520+Math.cos(a)*78,640+Math.sin(a)*78],P.ink,1.3); } B.seg([520,640],[520,586],P.ink,2.4); B.seg([520,640],[558,656],P.ink,2.4); },
   ()=>{ B.poly([[256,1166],[256,1110],[296,1110],[296,1166]],'#a8d8e8',210,P.goldHi,1.2,false,.2); } ]),
 actors:{
  mother_lie:COMMON_ML(),
  pour:{w:620,h:700,ax:300,ay:660,n:12,draw:(i,n)=>{ const t=Math.min(1,i/6), tilt=lerp(0,1,ease(t)); const w=(i>=6)?(i-6)/6:0;
    const f=figure({x:AX,y:AY,s:1.02,dir:-1,kind:'son',legL:[4,0],legR:[-4,0],armL:lerpA([40,70],[75,110],tilt),armR:[25,50],lean:4,headTilt:-6});
    const hx=f.handF[0], hy=f.handF[1];
    B.poly([[hx-24,hy-8],[hx+22,hy-8],[hx+26,hy-74],[hx-20,hy-74]],'#b86a3d',255,P.ink,1.1,true,.3);
    if(i>=4){ B.line([[hx-26,hy-8],[hx-52,hy+60],[hx-56,hy+110]],'#bfe6f4',2.4,'charcoal',.3); } } }
 }};
function COMMON_ML(){ return SCENES.home.actors.mother_lie; }

// ================= S12 DUA =================
SCENES.dua = { base:P.paper, seed:121, bg:interior('warm').concat([
   ()=>{ B.circle(800,880,340,'#ffe49a',120,null,0); B.circle(800,880,240,'#fff0b8',140,null,0); } ]),
 actors:{
  dua:{w:1000,h:700,ax:500,ay:660,n:24,draw:(i,n)=>{ const t=Math.min(1,i/10), e=ease(t), s=Math.sin(i*.5)*(t>=1?1.5:0);
    const arm=lerpA([40,70],[138,192],e);
    figure({x:AX+210,y:AY-96,s:.96,dir:-1,kind:'mother',crouch:176,legL:[90,90],legR:[90,90],lean:-4,armL:[arm[0]+s,arm[1]+s],armR:[arm[0]-26*e,arm[1]-34*e+s],headTilt:lerp(2,-10,e)});
    quilt(AX-110,AX+330,AY-130,P.saree);
    B.poly([[AX-250,AY-96],[AX-130,AY-96],[AX-130,AY-78],[AX-250,AY-78]],'#8a5a3b',255,P.ink,1,true,.1); B.seg([AX-240,AY-78],[AX-250,AY],P.ink,2); B.seg([AX-140,AY-78],[AX-130,AY],P.ink,2);
    figure({x:AX-190,y:AY,s:1.0,dir:1,kind:'son',crouch:88,legL:[88,2],legR:[86,-4],armL:[34,120],armR:[28,110],lean:lerp(6,22,e),headTilt:lerp(4,22,e)}); } }
 }};

// ================= S13 BLESSINGS =================
SCENES.blessing = { base:P.paper, seed:131,
 bg:[
  ()=>skyWash([[0,820,'#ffe7ac',185],[400,1200,'#fdb98d',100],[700,1400,'#f7d39a',80]]),
  ()=>{ sun(540,520,130,P.gold,'#fff2b8'); for(let k=0;k<14;k++){ const a=Math.PI*(1+k/13); B.seg([540+Math.cos(a)*190,520+Math.sin(a)*190*0.0+Math.sin(a)*190],[540+Math.cos(a)*290,520+Math.sin(a)*290],P.gold,1.6); } },
  ()=>{ [['#e0705a',560],['#f0a45a',590],['#f7d35a',620],['#8fb85a',650],['#5aa0b8',680]].forEach(([c,r],k)=>B.line(Array.from({length:9},(_,j)=>{const a=Math.PI+j*Math.PI/8; return [540+Math.cos(a)*r,1120+Math.sin(a)*r*1.0];}),c,2.4,'charcoal',.5)); },
  ()=>{ B.poly(ridge(1170,38,2),'#a9c26a',215,P.greenDk,1.2); },
  ()=>{ B.poly(ridge(1280,28,5),P.green,228,P.greenDk,1.4); for(let r=0;r<5;r++) B.line([[-20,1330+r*50],[W+20,1310+r*50+wob(r,12)]],P.greenDk,1.2,'charcoal',.4); },
  ()=>{ hut(230,1300,.95,{wall:'#e5c493',roof:'#c9654a',glow:'#ffd46a'}); tree(900,1330,380,1.1,'#7fb15a'); },
  ()=>{ [[860,1000],[800,950],[940,980],[900,1060],[820,1070],[960,1100]].forEach(([x,y])=>B.circle(x,y,16,'#f7a7b8',235,P.maroon,.7)); },
  ()=>{ B.poly([[-40,1420],[W+40,1380],[W+40,H],[-40,H]],'#7fa24f',225,P.greenDk,1.5); for(let k=0;k<26;k++){ const x=rnd(k+5)*W,y=1450+rnd(k*3)*220; B.circle(x,y,9,k%2?'#f7d35a':'#f7a7b8',255,P.ink,.5,true); B.seg([x,y+8],[x,y+34],P.greenDk,1.2);} },
 ],
 actors:{
  happy:{w:620,h:560,ax:310,ay:520,n:8,draw:(i,n)=>{ const p=TAU*i/n;
     figure({x:AX-70,y:AY,s:.86,dir:1,kind:'mother',lean:-3,bob:Math.sin(p)*1.5,armL:[20,40],armR:[-6,14]});
     figure({x:AX+60,y:AY,s:1.04,dir:-1,kind:'son',bob:-Math.sin(p)*1.5,armL:[-18,-40-14*Math.sin(p)],armR:[10,30],headTilt:-6}); } }
 }};

// ================= S14 HADITH / PARADISE =================
SCENES.hadith = { base:P.night, seed:141,
 bg:[
  ()=>skyWash([[0,900,'#143a4a',240],[500,1400,'#1f5a5a',180],[1000,1750,'#2a7a62',140]]),
  ()=>{ geoRing(540,620,360,P.goldHi,1.6,4); },
  ()=>{ stars([[100,250,12],[960,300,10],[180,980,9],[900,960,12],[540,170,14],[330,330,8],[760,300,8]]); },
  ()=>{ B.poly([[470,1000],[470,860],[540,800],[610,860],[610,1000]],'#ffe9a0',140,P.goldHi,1.6,false,.5); },
  ()=>{ B.poly(ridge(1180,30,3),'#2f7a5a',225,P.goldHi,1.2); },
  ()=>{ B.poly(ridge(1290,24,6),'#3d9a62',232,P.goldHi,1.2); for(let k=0;k<30;k++){ const x=rnd(k+9)*W,y=1330+rnd(k*3)*300; const c=['#f7a7b8','#f7d35a','#ffffff','#f0a45a'][k%4]; for(let q=0;q<5;q++){ const a=q*TAU/5; B.circle(x+Math.cos(a)*9,y+Math.sin(a)*9,6,c,255,null,0,true);} B.circle(x,y,5,P.gold,255,null,0,true); B.seg([x,y+10],[x,y+40],'#1f5a3a',1.4);} },
  ()=>{ B.poly([[300,1500],[780,1500],[780,1560],[300,1560]],'#7a4a2e',0,null,0); },
 ],
 actors:{
  seat:{w:900,h:620,ax:450,ay:580,n:8,draw:(i,n)=>{ const p=TAU*i/n;
     // chair
     B.poly([[AX+130,AY-176],[AX+250,AY-176],[AX+250,AY-370],[AX+226,AY-370],[AX+226,AY-200],[AX+130,AY-200]],'#8a5a3b',255,P.ink,1.2,true,.1);
     B.poly([[AX+70,AY-92],[AX+270,AY-92],[AX+270,AY-70],[AX+70,AY-70]],'#8a5a3b',255,P.ink,1.2,true,.1); B.seg([AX+90,AY-70],[AX+84,AY],P.ink,3); B.seg([AX+250,AY-70],[AX+258,AY],P.ink,3);
     figure({x:AX+190,y:AY,s:.96,dir:-1,kind:'mother',crouch:88,legL:[90,0],legR:[88,0],lean:-3,armL:[20,62],armR:[10,50],headTilt:2+2*Math.sin(p)});
     figure({x:AX-130,y:AY,s:.9,dir:1,kind:'son',crouch:140,legL:[-10,-120],legR:[-20,-125],armL:[48,70],armR:[40,90],lean:16,headTilt:8+2*Math.sin(p)}); } }
 }};

// ================= S15 END CARD =================
SCENES.endcard = { base:P.night, seed:151,
 bg:[
  ()=>skyWash([[0,1000,'#10163a',245],[700,1500,'#1c3a5a',190],[1100,1800,'#2a6a62',150]]),
  ()=>{ stars(Array.from({length:30},(_,k)=>[rnd(k+3)*W,rnd(k*7+1)*1000,6+rnd(k)*10])); },
  ()=>{ crescent(540,420,130,P.goldHi,'#10163a'); },
  ()=>{ B.poly(ridge(1500,26,2,-40,W+40,60,1960),'#173042',245,P.goldHi,1.4); dome(540,1500,170,'#1a4a55'); minaret(330,1500,46,360,'#1a4a55'); minaret(750,1500,46,360,'#1a4a55'); },
  ()=>{ B.poly([[470,1500],[470,1400],[540,1360],[610,1400],[610,1500]],'#ffd46a',230,null,0); geoRing(540,1180,120,P.goldHi,1.2,2); },
 ],
 actors:{}};

// ================= PROPS =================
SCENES.props = { base:'#00000000', seed:901, bg:[()=>{}],
 actors:{
  sparkle:{w:140,h:140,ax:70,ay:70,n:4,draw:(i)=>{ const r=34+i*3; star(AX,AY,r,P.goldHi,255); B.circle(AX,AY,r*.28,'#fff8e0',255,null,0,true); }},
  bird:{w:200,h:140,ax:100,ay:70,n:4,draw:(i)=>{ const a=[-26,-6,16,-6][i]; B.line([[AX-80,AY+a*-.2],[AX-40,AY-34-a],[AX,AY],[AX+40,AY-34-a],[AX+80,AY+a*-.2]],P.ink,1.5,'charcoal',.5); }},
  cloud:{w:460,h:220,ax:230,ay:110,n:3,draw:(i)=>{ [[-110,10,70],[-30,-26,90],[60,-10,80],[130,18,60],[10,24,80]].forEach(([x,y,r])=>B.circle(AX+x,AY+y,r,'#fff6e2',215,null,0)); }},
  treeSil:{w:520,h:700,ax:260,ay:680,n:3,draw:(i)=>{ const c='#1b1a3a'; B.poly(capsule([AX,AY],[AX+6,AY-300],36,22),c,255,c,1,true,.2);
    [[0,-380,150],[-90,-300,105],[90,-310,110],[-40,-500,115],[50,-480,100]].forEach(([dx,dy,r],k)=>B.circle(AX+dx+wob(i*9+k,8),AY+dy,r,c,255,c,1,true)); }},
  lampost:{w:240,h:640,ax:120,ay:620,n:2,draw:(i)=>{ B.poly(capsule([AX,AY],[AX,AY-420],12,8),'#1b1a3a',255,'#1b1a3a',1,true,0); lamp(AX,AY-420,1.4,false); }},
  petal:{w:80,h:80,ax:40,ay:40,n:3,draw:(i)=>{ B.poly([[AX,AY-22],[AX+16,AY],[AX,AY+22],[AX-16,AY]],['#f7a7b8','#fbc8d0','#f7d35a'][i],255,null,0,true,.8); }},
  page:{w:160,h:200,ax:80,ay:100,n:2,draw:(i)=>{ B.poly([[AX-50,AY-70],[AX+50,AY-70],[AX+50,AY+70],[AX-50,AY+70]],'#fff3d8',255,P.ink,1.2,true,0); B.poly([[AX-50,AY-70],[AX+50,AY-70],[AX+50,AY-40],[AX-50,AY-40]],P.saree,255,P.ink,1,true,0); B.line([[AX-30,AY],[AX+30,AY]],P.ink,1.2,'charcoal'); B.line([[AX-30,AY+24],[AX+20,AY+24]],P.ink,1.2,'charcoal'); }},
 }};
SCENES.common = { base:'#00000000', seed:777, bg:[()=>{}], actors:COMMON };

// ================= THUMBNAIL =================
SCENES.thumb = { base:P.paper, seed:171,
 bg:[
  ()=>skyWash([[0,700,'#8a3a5a',170],[250,1100,'#e0705a',170],[700,1500,'#f7b45a',160],[1000,1700,'#ffd77a',150]]),
  ()=>{ sun(540,1000,330,'#ffd35a','#ffe9a8'); },
  ()=>{ B.poly(ridge(1260,50,1.5),'#8a3a4a',215,P.ink,1.2); },
  ()=>{ B.poly(ridge(1400,36,4.5),'#3b1f2a',245,P.ink,1.4); },
  ()=>{ B.poly(ridge(1520,26,7),'#24121a',255,P.ink,1.4); },
  ()=>{ for(let k=0;k<14;k++){ const a=-Math.PI*(k/13); B.seg([540+Math.cos(a)*380,1000+Math.sin(a)*380],[540+Math.cos(a)*520,1000+Math.sin(a)*520],'#ffe9a8',1.8); } stars([[120,220,12],[960,340,10],[300,120,9],[820,150,12]],'#ffe9a8'); },
 ],
 actors:{
  pair:{w:1000,h:900,ax:500,ay:860,n:1,draw:(i)=>{ const m='#1c0e12';
    const so=figure({x:AX-130,y:AY,s:1.9,dir:1,kind:'son',mono:m,armL:[78,92],armR:[-8,12],lean:2,headTilt:6,legL:[3,0],legR:[-5,0]});
    figure({x:AX+170,y:AY,s:1.7,dir:-1,kind:'mother',mono:m,armL:[78,92],armR:[-6,14],lean:3,headTilt:-4,legL:[3,0],legR:[-3,0]}); }}
 }};
