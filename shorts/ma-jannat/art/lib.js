// p5.brush drawing helpers — top-left coordinates on a 1080x1920 canvas
const W = 1080, H = 1920;
const P = { // warm palette
  paper:'#f6e6c4', cream:'#fff1d0', ink:'#2b1a14', brown:'#5b3a29', earth:'#8a5a3b',
  dawn:'#f2a65a', rose:'#e07a5f', maroon:'#8a2f3c', gold:'#f6c453', goldHi:'#ffe08a',
  teal:'#2a6f72', tealDk:'#1b4a55', indigo:'#1f2a4a', night:'#141a38', violet:'#4a3a6e',
  green:'#6b8f4e', greenDk:'#3f6140', skin:'#c98b62', white:'#f8efe0', saree:'#a63d4a', shawl:'#e8d9bd'
};
let _ox = W/2, _oy = H/2; // brush origin is canvas centre
function X(x){return x - _ox} function Y(y){return y - _oy}
function rnd(s){ s = Math.sin(s*127.1+311.7)*43758.5453; return s - Math.floor(s) }
const B = {
  init(){ brush.scaleBrushes(3.2); },
  seed(n){ brush.seed(n); brush.noiseSeed(n); },
  // watercolour polygon, optional outline
  // solid=true: opaque flat fill + charcoal outline (figures); otherwise watercolour fill
  poly(pts, color, op=200, line=null, lw=1, solid=false, curv=0){
    const q = pts.map(p=>[X(p[0]),Y(p[1])]);
    brush.noHatch();
    if(solid){ brush.noFill(); brush.wash(color, 255); } else { brush.noWash(); brush.fill(color, op); }
    if(line){ brush.set('charcoal', line, lw); } else brush.noStroke();
    if(curv>0){ brush.beginShape(curv); q.forEach(p=>brush.vertex(p[0],p[1])); brush.endShape(true); }
    else brush.polygon(q);
    brush.noWash();
  },
  flat(pts, color, op=255){ // flat opaque fill (no bleed)
    const q = pts.map(p=>[X(p[0]),Y(p[1])]);
    brush.noStroke(); brush.noFill(); brush.noHatch();
    brush.wash(color, op); brush.polygon(q); brush.noWash();
  },
  line(pts, color, w=1, name='2B', k=0.5){
    brush.noFill(); brush.noWash(); brush.noHatch();
    brush.set(name, color, w);
    brush.spline(pts.map(p=>[X(p[0]),Y(p[1])]), k);
  },
  seg(a,b,color,w=1,name='2B'){ brush.noFill(); brush.set(name,color,w); brush.line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1])); },
  circle(x,y,r,color,op=200,line=null,lw=1,solid=false){
    brush.noHatch();
    if(solid){brush.noFill(); brush.wash(color,255);} else {brush.noWash(); brush.fill(color,op);}
    if(line) brush.set('charcoal',line,lw); else brush.noStroke();
    brush.circle(X(x),Y(y),r); brush.noWash();
  },
  hatch(pts,color,dist=14,ang=45,w=0.6,name='2B'){
    const q = pts.map(p=>[X(p[0]),Y(p[1])]);
    brush.noFill(); brush.noStroke(); brush.hatch(dist, ang, {rand:0.3,continuous:false,gradient:false});
    brush.hatchStyle(name,color,w); brush.polygon(q); brush.noHatch();
  }
};
// capsule polygon between two points
function capsule(a,b,w0,w1,n=5){
  const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, pts=[];
  const ang=Math.atan2(dy,dx);
  for(let i=0;i<=n;i++){const t=ang-Math.PI/2+Math.PI*i/n; pts.push([b[0]+Math.cos(t)*w1/2, b[1]+Math.sin(t)*w1/2]);}
  for(let i=0;i<=n;i++){const t=ang+Math.PI/2+Math.PI*i/n; pts.push([a[0]+Math.cos(t)*w0/2, a[1]+Math.sin(t)*w0/2]);}
  return pts;
}
const rad = d=>d*Math.PI/180;
// angle: 0 = pointing down, + = toward facing direction
function endpoint(p, ang, len, dir){ return [p[0] + Math.sin(rad(ang))*len*dir, p[1] + Math.cos(rad(ang))*len]; }

// Faceless storybook figure. o={x,y(feet),s,dir,kind,lean,legL:[thigh,shin],legR,armL:[upper,fore],armR,crouch,bob,headTilt,sit}
function figure(o){
  const s=o.s||1, dir=o.dir||1, mother=(o.kind==='mother');
  const TH=88*s, SH=88*s, UA=72*s, FA=64*s, TOR=(mother?128:138)*s, HEAD=(mother?40:42)*s;
  const lean=o.lean||0, crouch=(o.crouch||0)*s, bob=(o.bob||0)*s;
  const hip=[o.x, o.y-(TH+SH)+crouch+bob];
  const sh=[hip[0]+Math.sin(rad(lean))*TOR*dir, hip[1]-Math.cos(rad(lean))*TOR];
  const neck=[sh[0]+Math.sin(rad(lean))*12*s*dir, sh[1]-Math.cos(rad(lean))*12*s];
  const tilt=o.headTilt||0;
  const head=[neck[0]+Math.sin(rad(lean+tilt))*HEAD*0.9*dir, neck[1]-Math.cos(rad(lean+tilt))*HEAD*0.9];
  const cloth=mother?P.saree:P.teal, clothDk=mother?P.maroon:P.tealDk, pants=mother?P.saree:'#efe0c0';
  const L=o.legL||[0,0], R=o.legR||[0,0], aL=o.armL||[8,10], aR=o.armR||[-8,10];
  const M=o.mono; const Q=(pts,c,lw=.9,curv=.35)=>B.poly(pts,M||c,255,M||P.ink,lw,true,curv);
  const C=(x,y,r,c)=>B.circle(x,y,r,M||c,255,M||P.ink,.8,true);
  const legPts=(l,off)=>{const h=[hip[0]+off*7*s*dir,hip[1]]; const k=endpoint(h,l[0],TH,dir); const f=endpoint(k,l[1],SH,dir); return [h,k,f];};
  const lp=[legPts(R,-1),legPts(L,1)];
  const leg=(p,back)=>{
    const col=back?(mother?clothDk:'#d9c8a4'):pants;
    Q(capsule(p[0],p[1],mother?44*s:34*s,mother?38*s:28*s),col);
    Q(capsule(p[1],p[2],mother?36*s:26*s,mother?28*s:20*s),col);
    Q(footShape(p[2],dir,s),mother?P.skin:'#3a251c',.8,.2);
  };
  const arm=(a,col)=>{
    const sp=[sh[0],sh[1]+12*s]; const e=endpoint(sp,a[0],UA,dir), h=endpoint(e,a[1],FA,dir);
    Q(capsule(sp,e,24*s,20*s),col); Q(capsule(e,h,19*s,15*s),mother?P.skin:col,.8); C(h[0],h[1],9*s,P.skin); return h;
  };
  const hB=arm(aR,clothDk);
  leg(lp[0],true);
  if(o.bag && !mother){ Q([[sh[0]-dir*40*s-30*s,sh[1]+70*s],[sh[0]-dir*40*s+30*s,sh[1]+70*s],[sh[0]-dir*40*s+34*s,sh[1]+160*s],[sh[0]-dir*40*s-34*s,sh[1]+160*s]],'#8a5a2b',1,.3); }
  if(mother){
    const w=48*s; Q([[sh[0]-34*s,sh[1]+4*s],[sh[0]+34*s,sh[1]+4*s],[hip[0]+w,hip[1]+10*s],[o.x+w*1.25,o.y-12*s],[o.x-w*1.25,o.y-12*s],[hip[0]-w,hip[1]+10*s]],cloth,1,.25);
    Q([[sh[0]-30*s,sh[1]+8*s],[sh[0]+6*s,sh[1]+4*s],[hip[0]+20*s,hip[1]+30*s],[hip[0]-30*s,hip[1]+40*s]],P.shawl,.6,.2); // pallu
  } else {
    leg(lp[1],false);
    Q([[sh[0]-38*s,sh[1]+2*s],[sh[0]+38*s,sh[1]+2*s],[hip[0]+46*s,hip[1]+TH*0.62],[hip[0]-46*s,hip[1]+TH*0.62]],cloth,1,.25);
    Q([[sh[0]-8*s,sh[1]+4*s],[sh[0]+8*s,sh[1]+4*s],[hip[0]+6*s,hip[1]+50*s],[hip[0]-6*s,hip[1]+50*s]],clothDk,.4,0); // placket
  }
  if(mother) leg(lp[1],false);
  Q(capsule(sh,neck,26*s,22*s,3),P.skin,.6);
  if(mother){
    Q([[head[0]-HEAD*1.15,head[1]+HEAD*0.2],[head[0]-HEAD*1.0,head[1]-HEAD*0.9],[head[0]+HEAD*0.05,head[1]-HEAD*1.3],[head[0]+HEAD*1.1,head[1]-HEAD*0.8],[head[0]+HEAD*1.15,head[1]+HEAD*0.5],[sh[0]+HEAD*1.2,sh[1]+40*s],[sh[0]-HEAD*1.3,sh[1]+60*s]],P.shawl,1,.5);
    C(head[0]+dir*HEAD*0.15,head[1]+HEAD*0.1,HEAD*0.68,P.skin);
  } else {
    C(head[0],head[1],HEAD,P.skin);
    Q([[head[0]-HEAD*0.98,head[1]-HEAD*0.1],[head[0]-HEAD*0.8,head[1]-HEAD*0.85],[head[0],head[1]-HEAD*1.12],[head[0]+HEAD*0.8,head[1]-HEAD*0.85],[head[0]+HEAD*0.98,head[1]-HEAD*0.1]],P.white,.9,.5);
  }
  if(o.bag && !mother){ B.line([[sh[0]-dir*30*s,sh[1]+6*s],[sh[0]+dir*10*s,sh[1]+60*s],[sh[0]-dir*34*s,sh[1]+110*s]],'#5a3a1c',1.6,'charcoal',.3); }
  const hF=arm(aL,cloth);
  return {hip,sh,neck,head,handF:hF,handB:hB};
}
function footShape(p,dir,s){ return [[p[0]-12*s*dir,p[1]-8*s],[p[0]+10*s*dir,p[1]-8*s],[p[0]+34*s*dir,p[1]+8*s],[p[0]-12*s*dir,p[1]+10*s]]; }

// ---------- scene props ----------
function wob(i,a=1){ return (rnd(i*3.17)-.5)*2*a }
function ridge(baseY, amp, seed, x0=-40, x1=W+40, step=60, bottom=H+40){
  const pts=[]; for(let x=x0;x<=x1;x+=step){ pts.push([x, baseY + Math.sin(x*0.004+seed)*amp + Math.sin(x*0.011+seed*2.1)*amp*0.45 + wob(x+seed,amp*0.12)]); }
  pts.push([x1,bottom]); pts.push([x0,bottom]); return pts;
}
function skyWash(bands){ bands.forEach(([y0,y1,c,op])=>B.poly([[-60,y0],[W+60,y0],[W+60,y1],[-60,y1]],c,op)); }
function sun(x,y,r,c=P.gold,glow=P.goldHi){ B.circle(x,y,r*1.55,glow,90); B.circle(x,y,r*1.2,glow,120); B.circle(x,y,r,c,230,P.dawn,.8); }
function moon(x,y,r,c='#fff3c4'){ B.circle(x,y,r*1.5,c,70); B.circle(x,y,r,c,245,'#c9b26a',.8); B.circle(x+r*0.35,y-r*0.15,r*0.82,'#141a38',0.0); }
function crescent(x,y,r,c=P.goldHi,bg=P.night){ B.circle(x,y,r,c,255,P.gold,.8,true); B.circle(x+r*0.42,y-r*0.1,r*0.86,bg,255,null,0,true); }
function star(x,y,r,c=P.goldHi,op=240){ B.poly([[x,y-r],[x+r*.25,y-r*.25],[x+r,y],[x+r*.25,y+r*.25],[x,y+r],[x-r*.25,y+r*.25],[x-r,y],[x-r*.25,y-r*.25]],c,op,null,0,true,0); }
function stars(list,c=P.goldHi){ list.forEach(([x,y,r])=>star(x,y,r,c)); }
function hut(x,y,s=1,o={}){ // x centre, y ground
  const w=360*s,h=210*s,wall=o.wall||'#c99a6a';
  B.poly([[x-w/2,y],[x-w/2+6*s,y-h],[x+w/2-6*s,y-h],[x+w/2,y]],wall,235,P.brown,1.2);
  B.poly([[x-w/2-50*s,y-h+16*s],[x,y-h-150*s],[x+w/2+50*s,y-h+16*s]],o.roof||'#b8893f',240,P.brown,1.4);
  for(let i=-5;i<=5;i++) B.seg([x+i*40*s,y-h-120*s+Math.abs(i)*14*s],[x+i*52*s,y-h+10*s],P.brown,.55);
  B.poly([[x-45*s,y],[x-45*s,y-125*s],[x+45*s,y-125*s],[x+45*s,y]],o.door||'#4a2c1e',250,P.ink,1.1);
  if(o.glow){ B.poly([[x-34*s,y],[x-34*s,y-112*s],[x+34*s,y-112*s],[x+34*s,y]],o.glow,230,null,0); }
  B.poly([[x+90*s,y-150*s],[x+150*s,y-150*s],[x+150*s,y-95*s],[x+90*s,y-95*s]],o.win||'#5a3a28',240,P.ink,.9);
}
function palm(x,y,h,s=1,lean=40){
  const pts=[[x,y],[x+lean*.25,y-h*.35],[x+lean*.7,y-h*.7],[x+lean,y-h]];
  B.line(pts,P.brown,3.4*s,'charcoal',0.5); B.line(pts.map(p=>[p[0]+12*s,p[1]]),P.earth,2*s,'charcoal',.5);
  const t=pts[3];
  for(let i=0;i<7;i++){ const a=-Math.PI*0.95+i*(Math.PI*0.95/3)*0.99; const L=(200+(i%2)*40)*s;
    const e=[t[0]+Math.cos(a)*L, t[1]+Math.sin(a)*L*0.55+L*0.4]; const m=[t[0]+Math.cos(a)*L*0.55,t[1]+Math.sin(a)*L*0.55-40*s];
    B.poly([t,[m[0],m[1]-14*s],e,[m[0],m[1]+16*s]],i%2?P.green:P.greenDk,215,P.greenDk,.9,false,0.4); }
}
function tree(x,y,h,s=1,c=P.green){
  B.poly(capsule([x,y],[x+6*s,y-h*.55],26*s,16*s),P.brown,255,P.ink,.9,true,.2);
  [[0,-h*.62,150],[ -90,-h*.5,105],[90,-h*.52,110],[ -40,-h*.86,115],[50,-h*.84,100]].forEach(([dx,dy,r],i)=>B.circle(x+dx*s,y+dy,r*s,i%2?c:P.greenDk,200,P.greenDk,.9));
}
function city(y,xs,colors,litChance=.5,seed=1,lit=P.goldHi){ // xs=[[x,w,h]...]
  xs.forEach(([x,w,h],i)=>{ B.poly([[x,y],[x,y-h],[x+w,y-h],[x+w,y]],colors[i%colors.length],235,P.ink,1.1);
    for(let wy=y-h+34;wy<y-30;wy+=46) for(let wx=x+16;wx<x+w-26;wx+=38){ if(rnd(wx*1.3+wy*.7+seed)<litChance) B.poly([[wx,wy],[wx+18,wy],[wx+18,wy+24],[wx,wy+24]],lit,255,null,0,true,0); } });
}
function dome(x,y,r,c=P.tealDk){ B.poly([[x-r,y],[x-r,y-r*.35],[x-r*.8,y-r*.8],[x-r*.4,y-r*1.15],[x,y-r*1.3],[x+r*.4,y-r*1.15],[x+r*.8,y-r*.8],[x+r,y-r*.35],[x+r,y]],c,240,P.ink,1.1,false,.6);
  B.seg([x,y-r*1.3],[x,y-r*1.7],P.gold,1.4); crescent(x,y-r*1.85,r*.16,P.gold,P.night); }
function minaret(x,y,w,h,c=P.tealDk){ B.poly([[x-w/2,y],[x-w/2*.8,y-h],[x+w/2*.8,y-h],[x+w/2,y]],c,240,P.ink,1.1); B.poly([[x-w*.8,y-h],[x+w*.8,y-h],[x+w*.5,y-h-w*.5],[x-w*.5,y-h-w*.5]],P.gold,240,P.ink,.9); B.poly([[x-w*.45,y-h-w*.5],[x,y-h-w*1.9],[x+w*.45,y-h-w*.5]],c,240,P.ink,1.1); }
function lamp(x,y,s=1,glow=true){ if(glow){ B.circle(x,y-18*s,120*s,P.goldHi,70); B.circle(x,y-18*s,70*s,P.goldHi,110);} B.poly([[x-16*s,y],[x-22*s,y-22*s],[x+22*s,y-22*s],[x+16*s,y]],'#b86a2d',255,P.ink,.9,true,.3); B.poly([[x-5*s,y-22*s],[x,y-48*s],[x+5*s,y-22*s]],P.gold,255,null,0,true,0); }
function grass(y0,y1,c=P.greenDk,n=70,seed=1){ for(let i=0;i<n;i++){ const x=rnd(i+seed)*W, y=y0+rnd(i*2.3+seed)*(y1-y0); B.line([[x,y],[x+wob(i,10),y-18-rnd(i)*20],[x+wob(i+9,16),y-40-rnd(i)*20]],c,.7,'2B',.5);} }
function star8(cx,cy,R,c,lw=1.2){ // hand-drawn Islamic eight-point star
  const pts=[]; for(let i=0;i<16;i++){ const a=Math.PI*i/8-Math.PI/2, r=i%2?R*.62:R; pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]); }
  pts.push(pts[0]); B.line(pts,c,lw,'2B',0); }
function geoRing(cx,cy,R,c,lw=1.2,layers=3){ for(let k=0;k<layers;k++){ star8(cx,cy,R*(1-k*.16),c,lw); } B.circle(cx,cy,R*1.05,'#00000000',0,c,lw); }
