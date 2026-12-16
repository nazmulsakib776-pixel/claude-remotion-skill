import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {geoGraticule, geoMercator, geoPath} from 'd3-geo';
import geo from './geo.json';
import {C, SANS, sec} from './theme';
import {Vignette, clamp, ease, Grain} from './ui';

export type LL = [number, number];
export const RIVERS: Record<string, {pts: LL[]; label: string; at: LL; rot: number}> = {
  padma: {pts: [[87.93, 24.8], [88.2, 24.62], [88.4, 24.45], [88.6, 24.37], [88.85, 24.2], [89.03, 24.06], [89.4, 23.9], [89.75, 23.76], [90.25, 23.45], [90.65, 23.23]], label: 'পদ্মা', at: [89.45, 23.93], rot: -18},
  jamuna: {pts: [[89.67, 25.6], [89.7, 25.2], [89.72, 24.8], [89.74, 24.45], [89.78, 24.05], [89.78, 23.78]], label: 'যমুনা', at: [89.62, 24.7], rot: 84},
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
export type Marker = {at: number; ll: LL; label: string; sub?: string; dx?: number; dy?: number; anchor?: 'start' | 'end' | 'middle'; big?: boolean; color?: string};
export type Route = {pts: LL[]; at: number; dur: number; color?: string; dashed?: boolean; label?: string; lx?: number; ly?: number};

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

/** Quiet schematic map: outlines are Natural Earth (public domain); rivers/places are approximate. */
export const MapView: React.FC<{cams: Cam[]; markers?: Marker[]; routes?: Route[]; rivers?: string[]; regionLabels?: {text: string; ll: LL; at?: number}[]; note?: string}> = ({cams, markers = [], routes = [], rivers = [], regionLabels = [], note = 'প্রতীকী মানচিত্র — নদী ও স্থানের অবস্থান আনুমানিক'}) => {
  const f = useCurrentFrame();
  const cam = camAt(cams, f);
  const proj = geoMercator().center([cam.lon, cam.lat]).scale(cam.scale).translate([640, 360]);
  const path = geoPath(proj);
  const P = (ll: LL) => proj(ll) as [number, number];
  const k = Math.max(0.6, Math.min(1.6, Math.sqrt(cam.scale / 20000)));
  const g = geoGraticule().step(cam.scale > 30000 ? [0.5, 0.5] : [2, 2]);
  const G: any = geo;
  return (
    <AbsoluteFill style={{background: '#0c1214'}}>
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0}}>
        {['india', 'nepal', 'bhutan', 'myanmar', 'pakistan', 'china'].map((n) => <path key={n} d={path(G[n]) || ''} fill="#18201c" stroke="#34413a" strokeWidth={1.2} />)}
        <path d={path(g()) || ''} fill="none" stroke="#27312c" strokeWidth={0.7} opacity={0.6} />
        <path d={path(G.bd) || ''} fill="#26312a" stroke="#6a7b70" strokeWidth={1.8} />
        {rivers.map((r) => <path key={r} d={'M' + smooth(RIVERS[r].pts).map((p) => P(p).join(',')).join('L')} fill="none" stroke={C.river} strokeWidth={Math.max(2.5, 4.5 * k)} strokeLinecap="round" opacity={0.8} />)}
        {rivers.map((r) => { const [x, y] = P(RIVERS[r].at); return <text key={r + 'l'} x={x} y={y} transform={`rotate(${RIVERS[r].rot} ${x} ${y})`} fill={C.river} fontFamily={SANS} fontStyle="italic" fontWeight={600} fontSize={22} textAnchor="middle" style={{paintOrder: 'stroke', stroke: C.bg, strokeWidth: 4}}>{RIVERS[r].label}</text>; })}
        {regionLabels.map((r, i) => { const [x, y] = P(r.ll); const o = interpolate(f, [sec(r.at ?? 0), sec((r.at ?? 0) + 1)], [0, 1], clamp); return <text key={i} x={x} y={y} opacity={o * 0.55} fill={C.dim} fontFamily={SANS} fontWeight={600} fontSize={26} letterSpacing={3} textAnchor="middle">{r.text}</text>; })}
        {routes.map((rt, i) => {
          const pts = smooth(rt.pts, 12).map(P);
          let L = 0; for (let j = 1; j < pts.length; j++) L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
          const p = interpolate(f, [sec(rt.at), sec(rt.at + rt.dur)], [0, 1], {...clamp, easing: ease});
          if (p <= 0) return null;
          const col = rt.color ?? C.gold;
          const lo = rt.label ? interpolate(f, [sec(rt.at + rt.dur * 0.5), sec(rt.at + rt.dur * 0.5 + 0.8)], [0, 1], clamp) : 0;
          const mid = P(rt.pts[Math.floor(rt.pts.length / 2)]);
          return (<g key={i}>
            <path d={'M' + pts.map((q) => q.join(',')).join('L')} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" strokeDasharray={rt.dashed ? '14 11' : `${L * p} ${L}`} opacity={rt.dashed ? p : 0.95} />
            {rt.label && <text x={mid[0] + (rt.lx ?? 0)} y={mid[1] + (rt.ly ?? -16)} opacity={lo} fill={C.paper} fontFamily={SANS} fontWeight={600} fontSize={22} textAnchor="middle" style={{paintOrder: 'stroke', stroke: C.bg, strokeWidth: 5}}>{rt.label}</text>}
          </g>);
        })}
        {markers.map((m, i) => {
          const p = interpolate(f, [sec(m.at), sec(m.at + 0.7)], [0, 1], {...clamp, easing: ease});
          if (p <= 0) return null;
          const [x, y] = P(m.ll); const col = m.color ?? C.redHi ?? '#e0584a'; const pulse = ((f - sec(m.at)) % 75) / 75;
          return (<g key={i} opacity={p}>
            {m.big && <circle cx={x} cy={y} r={8 + pulse * 30} fill="none" stroke={col} strokeWidth={2} opacity={1 - pulse} />}
            <circle cx={x} cy={y} r={m.big ? 10 : 7} fill={col} stroke="#0a0c0b" strokeWidth={2.5} />
            <text x={x + (m.dx ?? 16)} y={y + (m.dy ?? 7)} fill={C.paper} fontFamily={SANS} fontWeight={600} fontSize={24} textAnchor={m.anchor ?? 'start'} style={{paintOrder: 'stroke', stroke: C.bg, strokeWidth: 5, strokeLinejoin: 'round'}}>
              {m.label}{m.sub && <tspan x={x + (m.dx ?? 16)} dy={24} fontWeight={400} fontSize={19} fill={C.dim}>{m.sub}</tspan>}
            </text>
          </g>);
        })}
      </svg>
      <Grain o={0.06} /><Vignette s={0.55} />
      <div style={{position: 'absolute', left: 58, bottom: 20, fontFamily: SANS, fontSize: 15, color: C.mute}}>{note}</div>
    </AbsoluteFill>
  );
};
