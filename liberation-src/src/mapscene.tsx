import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F, FPS, W, H, ramp, eo3, eio, lerp, clamp01} from './theme';
import {OUTLINE, RIVERS, P, toScreen, Cam, LL} from './geo';
import {Shell, Flag, DateBlock, PlaceTitle, Tag, Embers} from './fx';
import type {Scene, Ref, Pt} from './types';

const ll = (r: Ref): LL => (typeof r === 'string' ? P[r] : r);
const KC = {free: C.green, allied: C.gold, enemy: C.red} as const;

export const MapScene: React.FC<{s: Extract<Scene, {type: 'map'}>}> = ({s}) => {
  const f = useCurrentFrame(), t = f / FPS;
  const e = eio(t / s.dur);
  const a = s.cam, b = s.cam2 ?? s.cam;
  const cam: Cam = {lon: lerp(a[0], b[0], e), lat: lerp(a[1], b[1], e), z: 0.78 * Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), e))};
  const sc = (r: Ref) => toScreen(ll(r), cam);
  const pathOf = (pts: [number, number][], close = false) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + (close ? 'Z' : '');
  const land = pathOf(OUTLINE.map((p) => toScreen(p, cam)), true);
  // graticule
  const grat: React.ReactNode[] = [];
  for (let lo = 87; lo <= 94; lo += 0.5) { const [x] = toScreen([lo, 24], cam); if (x > -50 && x < W + 50) grat.push(<line key={'v' + lo} x1={x} x2={x} y1={0} y2={H} stroke="rgba(228,211,171,.05)" strokeWidth={1} />); }
  for (let la = 20; la <= 28; la += 0.5) { const [, y] = toScreen([90, la], cam); if (y > -50 && y < H + 50) grat.push(<line key={'h' + la} y1={y} y2={y} x1={0} x2={W} stroke="rgba(228,211,171,.05)" strokeWidth={1} />); }
  const bw = (x: number) => x * (0.5 + 0.5 * Math.sqrt(cam.z));

  const routes = (s.routes ?? []).map((r, i) => {
    const pts = r.p.map(sc);
    const seg: number[] = [0];
    for (let k = 1; k < pts.length; k++) seg.push(seg[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const total = seg[seg.length - 1] || 1;
    const prog = eio(ramp(t, r.at, r.at + r.len)), L = prog * total;
    const drawn: [number, number][] = [pts[0]];
    for (let k = 1; k < pts.length; k++) {
      if (seg[k] <= L) drawn.push(pts[k]);
      else { const u = (L - seg[k - 1]) / (seg[k] - seg[k - 1]); drawn.push([lerp(pts[k - 1][0], pts[k][0], u), lerp(pts[k - 1][1], pts[k][1], u)]); break; }
    }
    const col = KC[r.kind ?? 'free'], head = drawn[drawn.length - 1], d = pathOf(drawn);
    if (prog <= 0) return null;
    return (
      <g key={i} opacity={Math.min(1, prog * 8)}>
        <path d={d} fill="none" stroke={col} strokeWidth={14} opacity={0.18} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={col} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.kind === 'enemy' ? '16 10' : undefined} />
        <circle cx={head[0]} cy={head[1]} r={22} fill={col} opacity={0.2 * (prog < 1 ? 1 : 0.4)} />
        <circle cx={head[0]} cy={head[1]} r={8.5} fill={prog < 1 ? '#fff6dd' : col} />
      </g>
    );
  });

  const pts = (s.pts ?? []).map((p, i) => {
    const at = p.at ?? 0, pr = eo3(ramp(t, at, at + 0.7));
    if (pr <= 0) return null;
    const [x, y] = sc(p.ll), kind = p.kind ?? 'dot';
    const col = kind === 'enemy' ? C.red : kind === 'hot' ? '#ff7a3a' : kind === 'flag' ? C.green : kind === 'free' ? C.green : C.paper;
    const rings = kind === 'dot' ? [] : [0, 0.5];
    const lx = p.side === 'l' ? x - 26 : x + 26;
    return (
      <g key={i}>
        {rings.map((o, k) => { const u = ((t - at) * 0.55 + o) % 1; return <circle key={k} cx={x} cy={y} r={14 + u * 90 * pr} fill="none" stroke={col} strokeWidth={3} opacity={(1 - u) * 0.7 * pr} />; })}
        {kind !== 'dot' && <circle cx={x} cy={y} r={34 * pr} fill={col} opacity={0.16} />}
        <circle cx={x} cy={y} r={(kind === 'dot' ? 7 : 11) * pr} fill={col} stroke="#0a0907" strokeWidth={2.5} />
        {kind === 'flag' && (
          <g opacity={pr}>
            <line x1={x} y1={y} x2={x} y2={y - 88 * pr} stroke={C.paper} strokeWidth={3} />
            <Flag x={x + 1.5} y={y - 88 * pr} w={72} t={t + i} amp={0.07} />
          </g>
        )}
        {p.label && (
          <foreignObject x={p.side === 'l' ? lx - 520 : lx} y={y - 26} width={520} height={60} style={{overflow: 'visible'}}>
            <div style={{textAlign: p.side === 'l' ? 'right' : 'left', fontFamily: F.ui, fontWeight: 600, fontSize: kind === 'dot' ? 32 : 40, color: C.paper, opacity: eo3(ramp(t, at + 0.2, at + 0.9)), whiteSpace: 'nowrap', textShadow: '0 0 6px #000,0 0 14px #000,0 2px 3px #000'}}>{p.label}</div>
          </foreignObject>
        )}
      </g>
    );
  });

  let ring: React.ReactNode = null;
  if (s.ring) {
    const r = s.ring, pr = ramp(t, r.at, r.at + r.len), [x, y] = sc(r.ll), rad = lerp(r.r0 ?? 520, 44, eio(pr));
    if (t >= r.at - 0.3) ring = (
      <g opacity={ramp(t, r.at - 0.3, r.at + 0.4)}>
        <circle cx={x} cy={y} r={rad} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="22 14" />
        <circle cx={x} cy={y} r={rad + 26} fill="none" stroke={C.red} strokeWidth={1.5} opacity={0.5} />
        {[0, 90, 180, 270].map((d) => { const an = (d * Math.PI) / 180 + pr * 0.6; return <line key={d} x1={x + Math.cos(an) * (rad - 24)} y1={y + Math.sin(an) * (rad - 24)} x2={x + Math.cos(an) * (rad + 40)} y2={y + Math.sin(an) * (rad + 40)} stroke={C.red} strokeWidth={4} />; })}
      </g>
    );
  }
  const dh = s.dhaka !== false ? sc('dhaka') : null;
  return (
    <Shell dur={s.dur}>
      <AbsoluteFill style={{background: '#060504'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="9" stroke="rgba(228,211,171,.09)" strokeWidth="2" /></pattern>
          <linearGradient id="landg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#38312a" /><stop offset="1" stopColor="#262019" /></linearGradient>
        </defs>
        {grat}
        <path d={land} fill="url(#landg)" />
        <path d={land} fill="url(#hatch)" />
        {RIVERS.map((r) => <path key={r.name} d={pathOf(r.p.map((p) => toScreen(p, cam)))} fill="none" stroke="rgba(80,112,124,.55)" strokeWidth={bw(r.w)} strokeLinecap="round" strokeLinejoin="round" />)}
        <path d={land} fill="none" stroke={C.paper} strokeWidth={16} opacity={0.06} strokeLinejoin="round" />
        <path d={land} fill="none" stroke={C.paper} strokeWidth={2.6} opacity={0.75} strokeLinejoin="round" />
        {dh && s.dhaka !== false && <g opacity={0.7}><circle cx={dh[0]} cy={dh[1]} r={6} fill="none" stroke={C.paper} strokeWidth={2} /><rect x={dh[0] - 3} y={dh[1] - 3} width={6} height={6} fill={C.paper} /></g>}
        {ring}
        {routes}
        {pts}
      </svg>
      {s.head && <PlaceTitle text={s.head} t={t} at={0.2} y={100} size={96} />}
      {s.date && <DateBlock day={s.date.day} month={s.date.month} year={s.date.year} t={t} at={s.dateAt ?? 0.4} x={64} y={1500} size={150} />}
    </Shell>
  );
};
