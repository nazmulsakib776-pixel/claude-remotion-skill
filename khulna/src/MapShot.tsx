import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {geoGraticule, geoMercator, geoPath} from 'd3-geo';
import bd from './bd.json';
import {C, SANS, SERIF, sec} from './theme';
import {LowerPanel, Reveal, ShotFrame, Vignette, clamp, ease} from './ui';

export type LL = [number, number];
export const RIVERS: Record<string, LL[]> = {
  bhairab: [[89.28, 23.08], [89.36, 23.02], [89.43, 22.96], [89.48, 22.9], [89.505, 22.86], [89.525, 22.83], [89.552, 22.8]],
  mayur: [[89.62, 23.12], [89.58, 23.02], [89.545, 22.95], [89.52, 22.9], [89.505, 22.865]],
  rupsha: [[89.552, 22.8], [89.575, 22.74], [89.588, 22.67], [89.572, 22.6], [89.545, 22.55]],
  pasur: [[89.545, 22.55], [89.56, 22.5], [89.585, 22.44], [89.605, 22.37], [89.62, 22.28]],
  mongla: [[89.72, 22.53], [89.66, 22.505], [89.605, 22.485]],
  bhadra: [[89.23, 23.08], [89.205, 22.97], [89.19, 22.86], [89.175, 22.75], [89.14, 22.62]],
};
export const PLACES: Record<string, LL> = {
  dhaka: [90.41, 23.81], khulna: [89.54, 22.83], shiromoni: [89.52, 22.915], daulatpur: [89.495, 22.875],
  khalishpur: [89.505, 22.84], tutpara: [89.545, 22.84], boyra: [89.575, 22.825], gallamari: [89.548, 22.795],
  shipyard: [89.565, 22.775], rupsha: [89.585, 22.745], batiaghata: [89.52, 22.72], dumuria: [89.42, 22.785],
  phultala: [89.47, 22.975], chukngr: [89.19, 22.82], mongla: [89.605, 22.485], jessore: [89.2, 23.165],
  chakrakhali: [89.535, 22.69], chittagong: [91.83, 22.34], chandpur: [90.65, 23.23], narayanganj: [90.5, 23.62],
};

function smooth(pts: LL[], n = 10): LL[] {
  if (pts.length < 3) return pts;
  const out: LL[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export type Cam = {t: number; lon: number; lat: number; scale: number};
export type Marker = {id?: string; at: number; ll: LL; label?: string; sub?: string; color?: string; kind?: 'dot' | 'pulse' | 'x' | 'star' | 'big'; dx?: number; dy?: number; anchor?: 'start' | 'end' | 'middle'; fs?: number};
export type Route = {pts: LL[]; at: number; dur: number; color?: string; width?: number; dashed?: boolean; head?: boolean; label?: string; labelAt?: number; lx?: number; ly?: number; curve?: boolean};

const camAt = (cams: Cam[], f: number): Cam => {
  const t = f / 30;
  if (t <= cams[0].t) return cams[0];
  for (let i = 0; i < cams.length - 1; i++) {
    const a = cams[i], b = cams[i + 1];
    if (t <= b.t) {
      const p = ease((t - a.t) / (b.t - a.t));
      return {t, lon: a.lon + (b.lon - a.lon) * p, lat: a.lat + (b.lat - a.lat) * p, scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * p)};
    }
  }
  return cams[cams.length - 1];
};

export const MapShot: React.FC<{
  frames: number; cams: Cam[]; markers?: Marker[]; routes?: Route[]; rivers?: string[]; riverLabels?: {name: string; ll: LL; rot?: number; at?: number}[];
  panel?: {kicker?: string; title?: string; lines: {t: number; text: string; strong?: boolean}[]; width?: number; left?: number; bottom?: number};
  heading?: string; rings?: {at: number; ll: LL; r0: number; r1: number; dur: number; color?: string}[]; note?: string; panelRight?: boolean;
}> = ({frames, cams, markers = [], routes = [], rivers = [], riverLabels = [], panel, heading, rings = [], note = 'পরিকল্পিত মানচিত্র — নদী ও স্থানের অবস্থান আনুমানিক', panelRight}) => {
  const f = useCurrentFrame();
  const cam = camAt(cams, f);
  const proj = geoMercator().center([cam.lon, cam.lat]).scale(cam.scale).translate([640, 360]);
  const path = geoPath(proj);
  const P = (ll: LL) => proj(ll) as [number, number];
  const k = Math.sqrt(cam.scale / 48000); // line/ marker scale factor
  const step = cam.scale > 30000 ? 0.1 : 1;
  const grat = geoGraticule().step([step, step]);
  const bdp = path(bd as any) || '';
  const riverPath = (pts: LL[]) => 'M' + smooth(pts).map((p) => P(p).join(',')).join('L');

  return (
    <ShotFrame frames={frames}>
      <AbsoluteFill style={{background: '#0d1517'}} />
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0}}>
        <path d={bdp} fill={C.land} stroke={C.landEdge} strokeWidth={1.6} />
        <path d={path(grat()) || ''} fill="none" stroke="#2a3530" strokeWidth={0.7} opacity={0.65} />
        {rivers.map((r) => (
          <path key={r} d={riverPath(RIVERS[r])} fill="none" stroke={C.river} strokeWidth={Math.max(2, 5 * k)} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        ))}
        {riverLabels.map((rl) => {
          const [x, y] = P(rl.ll);
          const o = interpolate(f, [sec(rl.at ?? 0), sec((rl.at ?? 0) + 0.8)], [0, 1], clamp);
          return <text key={rl.name} x={x} y={y} transform={`rotate(${rl.rot ?? 0} ${x} ${y})`} fill={C.river} opacity={o * 0.95} fontFamily={SANS} fontStyle="italic" fontSize={20} fontWeight={600} textAnchor="middle" style={{paintOrder: 'stroke', stroke: C.bg, strokeWidth: 4}}>{rl.name}</text>;
        })}
        {rings.map((r, i) => {
          const p = interpolate(f, [sec(r.at), sec(r.at + r.dur)], [0, 1], {...clamp, easing: ease});
          const [x, y] = P(r.ll);
          return <circle key={i} cx={x} cy={y} r={r.r0 + (r.r1 - r.r0) * p} fill={r.color ?? C.red} fillOpacity={0.07 * p} stroke={r.color ?? C.red} strokeWidth={2.5} strokeDasharray="10 8" opacity={p} />;
        })}
        {routes.map((rt, i) => {
          const pts = (rt.curve === false ? rt.pts : smooth(rt.pts, 12)).map(P);
          let L = 0; const cum = [0];
          for (let j = 1; j < pts.length; j++) { L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); cum.push(L); }
          const p = interpolate(f, [sec(rt.at), sec(rt.at + rt.dur)], [0, 1], {...clamp, easing: ease});
          if (p <= 0) return null;
          const d = 'M' + pts.map((q) => q.join(',')).join('L');
          const target = L * p; let idx = 1; while (idx < cum.length - 1 && cum[idx] < target) idx++;
          const a = pts[idx - 1], b = pts[idx]; const seg = cum[idx] - cum[idx - 1] || 1; const u = Math.min(1, Math.max(0, (target - cum[idx - 1]) / seg));
          const hx = a[0] + (b[0] - a[0]) * u, hy = a[1] + (b[1] - a[1]) * u; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
          const col = rt.color ?? C.ally, w = rt.width ?? 5;
          const lo = rt.label ? interpolate(f, [sec(rt.labelAt ?? rt.at + rt.dur * 0.6), sec((rt.labelAt ?? rt.at + rt.dur * 0.6) + 0.7)], [0, 1], clamp) : 0;
          const lp = rt.label ? P(rt.pts[Math.floor(rt.pts.length / 2)]) : [0, 0];
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={rt.dashed ? `${12} ${10}` : `${L * p} ${L}`} opacity={rt.dashed ? p : 0.95} style={rt.dashed ? {clipPath: undefined} : undefined} />
              {rt.head !== false && <polygon points="0,0 -16,-8 -16,8" fill={col} transform={`translate(${hx} ${hy}) rotate(${ang})`} />}
              {rt.label && <text x={lp[0] + (rt.lx ?? 0)} y={lp[1] + (rt.ly ?? -14)} opacity={lo} fill={C.paper} fontFamily={SANS} fontWeight={600} fontSize={20} textAnchor="middle" style={{paintOrder: 'stroke', stroke: C.bg, strokeWidth: 5}}>{rt.label}</text>}
            </g>
          );
        })}
        {markers.map((m, i) => {
          const p = interpolate(f, [sec(m.at), sec(m.at + 0.6)], [0, 1], {...clamp, easing: ease});
          if (p <= 0) return null;
          const [x, y] = P(m.ll); const col = m.color ?? C.redHi; const kind = m.kind ?? 'dot';
          const pulse = ((f - sec(m.at)) % 60) / 60;
          const fs = m.fs ?? 22;
          return (
            <g key={i} opacity={p}>
              {(kind === 'pulse' || kind === 'big') && <circle cx={x} cy={y} r={8 + pulse * 34} fill="none" stroke={col} strokeWidth={2.5} opacity={1 - pulse} />}
              {kind === 'x' ? (<g stroke={col} strokeWidth={4.5} strokeLinecap="round"><line x1={x - 9} y1={y - 9} x2={x + 9} y2={y + 9} /><line x1={x - 9} y1={y + 9} x2={x + 9} y2={y - 9} /></g>)
                : <circle cx={x} cy={y} r={kind === 'big' ? 11 : 7.5} fill={col} stroke="#0a0c0b" strokeWidth={2.5} />}
              {m.label && (
                <text x={x + (m.dx ?? 14)} y={y + (m.dy ?? 7)} fill={C.paper} fontFamily={SANS} fontWeight={600} fontSize={fs} textAnchor={m.anchor ?? 'start'} style={{paintOrder: 'stroke', stroke: C.bg, strokeWidth: 5, strokeLinejoin: 'round'}}>
                  {m.label}
                  {m.sub && <tspan x={x + (m.dx ?? 14)} dy={fs * 1.2} fontWeight={400} fontSize={fs * 0.82} fill={C.dim}>{m.sub}</tspan>}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <Vignette strength={0.5} />
      {heading && <Reveal t={0.2} style={{position: 'absolute', top: 34, left: 56, fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: C.paper, textShadow: '0 2px 6px rgba(0,0,0,.8)'}}>{heading}</Reveal>}
      {panel && <LowerPanel {...panel} left={panelRight ? undefined : panel.left} />}
      <div style={{position: 'absolute', left: 58, bottom: 20, fontFamily: SANS, fontSize: 15, color: C.mute}}>{note}</div>
    </ShotFrame>
  );
};
