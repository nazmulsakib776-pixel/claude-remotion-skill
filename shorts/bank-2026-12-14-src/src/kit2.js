// kit2: cartoon actors (incl. clearly-female design), outlines, props and effects for the 2026-12-14 bank.
import * as K from './kit.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const { THREE, M, box, cyl, sph, cone, lerp, clamp, ease, easeOut, seg, V } = K;
export { K, THREE };

// ---------- cartoon ink outlines (inverted hull, constant pixel width) ----------
const hullMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: false, uniforms: { px: { value: 4.5 }, vp: { value: new THREE.Vector2(1080, 1920) } },
  vertexShader: `uniform float px; uniform vec2 vp; void main(){ vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); vec2 d = normalize((projectionMatrix*vec4(n,0.)).xy + 1e-5); p.xy += d * px / vp * 2. * p.w; gl_Position = p; }`,
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.07,0.04,0.09,1.); }',
});
const hullCache = new WeakMap();
export function outlineGroup(g) {
  const list = []; g.traverse(o => { if (o.isMesh && !o.userData.hull && !o.userData.noOutline) list.push(o); });
  for (const m of list) {
    const mat = m.material; if (!mat || mat.transparent || mat.side === THREE.DoubleSide || mat.isShaderMaterial || mat.isMeshBasicMaterial) continue;
    const geo = m.geometry; if (!geo.attributes.normal) continue;
    if (!geo.boundingSphere) geo.computeBoundingSphere(); if (geo.boundingSphere.radius > 22) continue;
    let h = hullCache.get(geo);
    if (!h) { h = geo.clone(); h.deleteAttribute('uv'); h.deleteAttribute('normal'); h = mergeVertices(h, 1e-3); h.computeVertexNormals(); hullCache.set(geo, h); }
    const hm = new THREE.Mesh(h, hullMat); hm.userData.hull = true; hm.userData.noOutline = true; m.add(hm);
  }
}

// ---------- Bengali world-space labels ----------
export function labelBN(text, o = {}) {
  const size = o.size ?? 84, c = document.createElement('canvas'); const g0 = c.getContext('2d'); g0.font = `800 ${size}px BN`;
  const tw = Math.ceil(g0.measureText(text).width) + 90; c.width = tw; c.height = size + 80;
  const g = c.getContext('2d'); g.font = `800 ${size}px BN`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.bubble) { g.fillStyle = o.bubble; g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.roundRect(8, 8, c.width - 16, c.height - 16, 40); g.fill(); g.stroke(); }
  else { g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = o.stroke ?? '#000'; g.strokeText(text, c.width / 2, c.height / 2 + 4); }
  g.fillStyle = o.color ?? '#fff'; g.fillText(text, c.width / 2, c.height / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false }));
  const sc = o.scale ?? 4; s.scale.set(sc * c.width / c.height, sc, 1); s.renderOrder = 20; return s;
}

// ---------- actors ----------
const EYE_BLACK = M(0x16121a), WHITE = M(0xffffff, { emissive: 0xffffff, ei: 0.15 });
export function actor(o = {}) {
  const cartoon = o.cartoon ?? K.cfg.toon;
  const fem = !!o.female;
  const P = K.person({ ...o, hat: o.hat === 'hijab' || o.hat === 'hair' ? null : o.hat, longRobe: o.longRobe ?? fem });
  const head = P.head;
  // replace default face with an expressive one
  head.children.forEach(c => { const gp = c.geometry && c.geometry.parameters; if (gp && ((gp.radius === 0.018) || (gp.width === 0.06 && gp.height === 0.012))) c.visible = false; });
  const skin = M(o.skin ?? 0xc99467);
  const eyes = new THREE.Group(); head.add(eyes); P.eyes = eyes;
  for (const sx of [1, -1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.052, 0.088, 0.118); const w = sph(0.036, WHITE, 0, 0, 0, 10, 8); w.scale.set(1, 1.18, 0.55); e.add(w);
    const pu = sph(0.019, EYE_BLACK, 0, -0.002, 0.016, 8, 6); e.add(pu); e.add(sph(0.007, WHITE, 0.007, 0.009, 0.026, 5, 4)); eyes.add(e);
    if (fem) { const l = box(0.05, 0.011, 0.012, EYE_BLACK, 0, 0.044, 0.01); l.rotation.z = sx * -0.25; e.add(l); const l2 = box(0.02, 0.008, 0.01, EYE_BLACK, sx * 0.03, 0.036, 0.012); l2.rotation.z = sx * -0.9; e.add(l2); }
    else { const b = box(0.05, 0.012, 0.012, M(o.brow ?? 0x2a1a10), 0, 0.058, 0.012); b.rotation.z = sx * 0.12; e.add(b); P['brow' + (sx > 0 ? 'L' : 'R')] = b; }
  }
  head.add(box(0.022, 0.034, 0.03, skin, 0, 0.058, 0.138));
  const mouth = sph(0.03, M(fem ? 0xc42a4a : 0x5a1a1a), 0, -0.018, 0.128, 8, 6); mouth.scale.set(1.4, 0.3, 0.45); head.add(mouth); P.mouth = mouth;
  if (fem) { for (const sx of [1, -1]) { const ch = sph(0.026, M(0xff8a9a, { opacity: 0.55 }), sx * 0.088, 0.03, 0.108, 6, 5); ch.scale.set(1, 0.7, 0.3); head.add(ch); head.add(sph(0.016, M(0xffd24a, { metal: 0.6 }), sx * 0.142, -0.02, 0.0, 6, 5)); head.add(sph(0.009, M(0xffd24a, { metal: 0.6 }), sx * 0.142, -0.045, 0.0, 5, 4)); } }
  // headwear for women
  if (fem) {
    const hc = M(o.hijab ?? o.hairColor ?? 0x1d1410);
    if (o.hat === 'hijab') {
      const cap = sph(0.168, hc, 0, 0.065, -0.03, 12, 10); cap.scale.set(1.02, 1.04, 1.0); head.add(cap);
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.034, 8, 22), hc); frame.position.set(0, 0.055, 0.045); frame.scale.set(0.92, 1.12, 1); head.add(frame);
      const dr = cone(0.3, 0.62, hc, 0, -0.24, -0.04, 12); dr.scale.z = 0.62; head.add(dr);
      head.add(cyl(0.16, 0.2, 0.22, hc, 0, -0.08, -0.03, 10));
      if (o.trim) head.add(box(0.2, 0.012, 0.012, M(o.trim, { metal: 0.5 }), 0, 0.2, 0.1));
    } else {
      const hair = sph(0.158, hc, 0, 0.085, -0.03, 12, 10); hair.scale.set(1.03, 1.0, 1.02); head.add(hair);
      head.add(box(0.25, 0.055, 0.04, hc, 0, 0.19, 0.095));                                  // fringe
      for (const sx of [1, -1]) head.add(box(0.045, 0.2, 0.09, hc, sx * 0.135, 0.02, 0.0));  // side locks
      head.add(box(0.26, 0.62, 0.08, hc, 0, -0.26, -0.115));                                 // long hair down the back
      if (o.hat === 'hair' || !o.hat || o.hat === 'tiara') {
        const tail = cone(0.07, 0.34, hc, 0, -0.62, -0.115, 8); tail.rotation.x = Math.PI; head.add(tail);
      }
      if (o.hat === 'tiara') { head.add(cyl(0.15, 0.15, 0.035, K.goldMat(), 0, 0.2, 0.0, 12)); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; head.add(cone(0.022, 0.08 + (i === 2 ? 0.04 : 0), K.goldMat(), Math.sin(a) * 0.14, 0.255, Math.cos(a) * 0.14, 4)); } head.add(sph(0.025, M(0xe03050, { emissive: 0xe03050, ei: 0.8 }), 0, 0.22, 0.152, 6, 5)); }
      if (o.hat === 'dupatta') { const v = sph(0.175, M(o.dupatta ?? 0xd0407a, { opacity: 0.9 }), 0, 0.09, -0.07, 10, 8); v.scale.set(1.0, 0.8, 0.9); head.add(v); }
    }
    // dress: nipped waist sash + subtle bust so the silhouette reads female
    const dc = M(o.sash ?? 0xffd24a, { metal: 0.3 });
    { const sb = cyl(0.178, 0.178, 0.07, dc, 0, 0.07, 0, 10); sb.scale.set(1, 1, 0.78); P.torso.add(sb); }
    for (const sx of [1, -1]) { const b = sph(0.075, M(o.robe ?? 0xaa3366), sx * 0.075, 0.43, 0.095, 8, 6); P.torso.add(b); }
    if (o.necklace) { const nk = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 5, 14), K.goldMat()); nk.rotation.x = Math.PI / 2 - 0.5; nk.position.set(0, 0.6, 0.06); P.torso.add(nk); }
    if (o.skirtFlare !== false && P.skirt) { P.skirt.geometry = new THREE.CylinderGeometry(0.17, o.skirtR ?? 0.42, 0.98, 14); }
  }
  if (!fem && o.hat === 'hair') head.add(sph(0.15, M(o.hairColor ?? 0x1d1410), 0, 0.1, -0.025, 10, 8));
  if (o.hat === 'chinese') {      // black official hat with wings
    head.add(cyl(0.13, 0.15, 0.2, M(0x151515), 0, 0.28, 0, 10));
    for (const sx of [1, -1]) head.add(box(0.2, 0.025, 0.07, M(0x151515), sx * 0.28, 0.3, 0));
  } else if (o.hat === 'emperor') {
    const b = box(0.46, 0.03, 0.36, M(0x1a1a1a), 0, 0.2, 0); head.add(b, cyl(0.12, 0.13, 0.12, M(0x1a1a1a), 0, 0.14, 0, 10));
    for (let i = 0; i < 7; i++) head.add(sph(0.018, M(0xf2e9c8), -0.18 + i * 0.06, 0.12, 0.2, 5, 4), sph(0.018, M(0xf2e9c8), -0.18 + i * 0.06, 0.12, -0.2, 5, 4));
  } else if (o.hat === 'doctor') {
    const h = sph(0.15, M(o.hatColor ?? 0xf2ede0), 0, 0.12, 0, 10, 8); h.scale.set(1.05, 0.7, 1.05); head.add(h);
  } else if (o.hat === 'eurocap') {
    head.add(cyl(0.16, 0.16, 0.05, M(0x1a1a1a), 0, 0.2, 0, 4), box(0.34, 0.025, 0.34, M(0x1a1a1a), 0, 0.23, 0)); const tas = sph(0.02, K.goldMat(), 0.17, 0.2, 0.17, 5, 4); head.add(tas);
  }
  if (cartoon && !o.noBigHead) { head.scale.setScalar(o.headScale ?? 1.42); head.position.y += 0.05; }
  P.blink = (t, ph = 0) => { const k = (t * 0.42 + ph) % 1; const s = k > 0.94 ? 0.12 : 1; eyes.scale.y = s; };
  P.talk = (t, on = true, amt = 1) => { mouth.scale.y = on ? 0.18 + Math.abs(Math.sin(t * 12)) * 0.75 * amt : 0.3; };
  P.mood = (m) => { mouth.scale.set(m === 'o' ? 0.8 : m === 'smile' ? 2.0 : 1.4, m === 'o' ? 2.8 : m === 'smile' ? 0.45 : 0.3, 0.45); };
  P.female = fem; return P;
}

// ---------- body language (all additive on resetPose) ----------
export const A = {
  idle(p, t, ph = 0) { K.resetPose(p); const b = Math.sin(t * 2 + ph); p.torso.rotation.x = b * 0.015; p.head.rotation.y = Math.sin(t * 0.8 + ph) * 0.12; p.armL.sh.rotation.z = 0.14 + b * 0.02; p.armR.sh.rotation.z = -0.14 - b * 0.02; p.blink && p.blink(t, ph * 0.3); },
  talk(p, t, ph = 0) { A.idle(p, t, ph); p.talk(t); p.armR.sh.rotation.x = -0.5 - Math.sin(t * 3.1) * 0.3; p.armR.el.rotation.x = -0.9 + Math.sin(t * 5) * 0.2; p.head.rotation.x = Math.sin(t * 4) * 0.04; },
  point(p, t, dir = 1, side = 'R') { A.idle(p, t); const a = side === 'R' ? p.armR : p.armL; a.sh.rotation.x = -1.35; a.sh.rotation.z = side === 'R' ? -0.15 * dir : 0.15 * dir; a.el.rotation.x = -0.1 + Math.sin(t * 4) * 0.06; p.torso.rotation.y = 0.2 * dir * (side === 'R' ? 1 : -1); },
  cheer(p, t, ph = 0) { K.resetPose(p); const b = Math.abs(Math.sin(t * 5 + ph)); K.armsUp(p, 0.8 + 0.2 * Math.sin(t * 10 + ph)); p.hips.position.y = 0.95 + b * 0.18; p.legL.th.rotation.x = -b * 0.3; p.legR.th.rotation.x = -b * 0.3; p.legL.kn.rotation.x = b * 0.5; p.legR.kn.rotation.x = b * 0.5; p.mood('smile'); p.blink && p.blink(t, ph); },
  shock(p, t, ph = 0, a = 1) { K.resetPose(p); p.armL.sh.rotation.z = 0.9 * a; p.armR.sh.rotation.z = -0.9 * a; p.armL.el.rotation.x = -1.2 * a; p.armR.el.rotation.x = -1.2 * a; p.armL.sh.rotation.x = -0.6 * a; p.armR.sh.rotation.x = -0.6 * a; p.torso.rotation.x = -0.12 * a; p.head.rotation.x = -0.1; p.mood('o'); p.hips.position.y = 0.95 + Math.max(0, Math.sin(t * 20 + ph)) * 0.02; },
  laugh(p, t, ph = 0) { K.resetPose(p); const s = Math.sin(t * 14 + ph); p.torso.rotation.x = -0.25 + s * 0.06; p.head.rotation.x = -0.4; p.armL.sh.rotation.x = -0.3; p.armR.sh.rotation.x = -0.3; p.armL.el.rotation.x = -1.4; p.armR.el.rotation.x = -1.4; p.hips.position.y = 0.95 + Math.abs(s) * 0.025; p.mouth.scale.set(1.8, 0.8 + Math.abs(s) * 0.3, 0.45); },
  write(p, t, ph = 0) { A.idle(p, t, ph); p.torso.rotation.x = 0.22; p.head.rotation.x = 0.35; p.armR.sh.rotation.x = -0.95; p.armR.el.rotation.x = -1.0 + Math.sin(t * 9) * 0.12; p.armR.sh.rotation.y = Math.sin(t * 3.5) * 0.1; p.armL.sh.rotation.x = -0.7; p.armL.el.rotation.x = -0.9; },
  bow(p, t, a = 1) { K.resetPose(p); p.torso.rotation.x = 0.7 * a; p.head.rotation.x = 0.3 * a; p.armL.sh.rotation.x = 0.2; p.armR.sh.rotation.x = 0.2; },
  wave(p, t) { A.idle(p, t); p.armR.sh.rotation.z = -2.5; p.armR.el.rotation.z = Math.sin(t * 8) * 0.5; p.mood('smile'); },
  pull(p, t, ph = 0) { K.resetPose(p); const s = Math.sin(t * 3.2 + ph); p.torso.rotation.x = 0.42 + s * 0.12; p.armL.sh.rotation.x = -1.2 + s * 0.35; p.armR.sh.rotation.x = -1.2 + s * 0.35; p.armL.el.rotation.x = -0.3 - s * 0.3; p.armR.el.rotation.x = -0.3 - s * 0.3; p.legL.th.rotation.x = -0.55 + s * 0.2; p.legR.th.rotation.x = 0.4 - s * 0.2; p.legR.kn.rotation.x = 0.4; p.hips.position.y = 0.9; p.mouth.scale.set(1.5, 0.7, 0.45); },
  clap(p, t, ph = 0) { A.idle(p, t, ph); const s = Math.abs(Math.sin(t * 7 + ph)); p.armL.sh.rotation.x = -1.0; p.armR.sh.rotation.x = -1.0; p.armL.sh.rotation.z = 0.05 + s * 0.2; p.armR.sh.rotation.z = -0.05 - s * 0.2; p.armL.el.rotation.x = -0.9; p.armR.el.rotation.x = -0.9; p.mood('smile'); },
  think(p, t) { A.idle(p, t); p.armR.sh.rotation.x = -1.2; p.armR.el.rotation.x = -1.9; p.head.rotation.z = 0.12; p.head.rotation.x = 0.1; },
  hold(p, t, side = 'both', h = 1.0) { A.idle(p, t); if (side !== 'R') { p.armL.sh.rotation.x = -h; p.armL.el.rotation.x = -0.6; } if (side !== 'L') { p.armR.sh.rotation.x = -h; p.armR.el.rotation.x = -0.6; } },
  sit(p, t) { A.idle(p, t); K.seat(p); },
  walkTo(p, x0, z0, x1, z1, u, t, amp = 1) { const dx = x1 - x0, dz = z1 - z0; const k = ease(u); p.root.position.x = x0 + dx * k; p.root.position.z = z0 + dz * k; p.root.rotation.y = Math.atan2(dx, dz); K.walk(p, t * 7, amp); },
};
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const addAll = (g, ...xs) => { xs.forEach(x => g.add(x.root || x)); return g; };

// ---------- environment pieces ----------
export function waterPlane(w = 120, d = 120, col = 0x2a7fc4, amp = 0.25, y = 0) {
  const geo = new THREE.PlaneGeometry(w, d, 60, 60); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, M(col, { rough: 0.2, metal: 0.1, opacity: 0.93 })); m.position.y = y; m.userData.noOutline = true;
  const base = geo.attributes.position.array.slice();
  m.userData.update = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, Math.sin(x * 0.35 + t * 1.8) * amp + Math.cos(z * 0.3 + t * 1.3) * amp * 0.8); } p.needsUpdate = true; geo.computeVertexNormals(); };
  return m;
}
export function clouds(n = 8, seed = 4, y = 40, spread = 160, col = 0xffffff) {
  const r = K.rng(seed), g = new THREE.Group(); const items = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); const m = M(col, { emissive: 0xffffff, ei: 0.35 }); for (let k = 0; k < 4; k++) { const s = sph(3 + r() * 2.5, m, (k - 1.5) * 3.2, r() * 1.2, r() * 1.5, 8, 6); s.scale.y = 0.65; s.userData.noOutline = true; c.add(s); } c.position.set((r() - 0.5) * spread, y + r() * 14, -60 - r() * 90); g.add(c); items.push([c, c.position.x, 0.6 + r()]); }
  g.userData.update = (t) => items.forEach(([c, x0, sp]) => { c.position.x = ((x0 + t * sp * 2 + spread / 2) % spread + spread) % spread - spread / 2; });
  return g;
}
export function fire(size = 1, seed = 3) {
  const g = new THREE.Group(); const r = K.rng(seed); const fl = [];
  for (let i = 0; i < 7; i++) { const c = [0xff5a10, 0xff8a1a, 0xffc030, 0xfff0a0][i % 4]; const s = K.glow(c, size * (1.5 - i * 0.12), 0.9); s.userData.ph = r() * 6; s.userData.i = i; g.add(s); fl.push(s); }
  const light = new THREE.PointLight(0xff9040, 18 * size, 16 * size); light.position.y = size; g.add(light);
  g.userData.update = (t) => { fl.forEach(s => { const i = s.userData.i, p = s.userData.ph; s.position.set(Math.sin(t * 9 + p) * 0.08 * size, size * (0.25 + i * 0.16) + Math.sin(t * 13 + p) * 0.06 * size, 0); s.scale.setScalar(size * (1.4 - i * 0.12) * (0.9 + 0.15 * Math.sin(t * 15 + p))); }); light.intensity = (16 + Math.sin(t * 17) * 4) * size; };
  return g;
}
export function torchLit(o = {}) { const g = K.torch({ i: o.i ?? 12, d: o.d ?? 12 }); g.children.forEach(c => { if (c === g.userData.flame) c.visible = false; }); const f = fire(0.45, o.seed ?? 1); f.position.y = 1.45; g.add(f); g.userData.update = f.userData.update; return g; }
export function smokePuffs(n = 10, rate = 0.3, size = 2, col = 0xd8d8d8, rise = 3) {
  const g = new THREE.Group(); const items = []; for (let i = 0; i < n; i++) { const s = K.glow(col, 1, 0.6); s.material.blending = THREE.NormalBlending; g.add(s); items.push(s); }
  g.userData.update = (t) => items.forEach((s, i) => { const life = n * rate; const a = (((t - i * rate) % life) + life) % life / life; s.position.set(Math.sin(i * 3.1) * 0.4 * a * 3, a * rise, Math.cos(i * 1.7) * 0.4); s.scale.setScalar(size * (0.4 + a * 1.8)); s.material.opacity = 0.55 * (1 - a) * Math.min(1, a * 6); });
  return g;
}
export function impact(color = 0xffe070, size = 6) {   // flash star + ring; call .userData.fire(t0) timeline via update(t)
  const g = new THREE.Group(); const f = K.glow(color, size, 1); const ring = K.ring(0.6, 0.12, color, 1); ring.rotation.x = -Math.PI / 2 + 0.0; const rays = [];
  g.add(f, ring); for (let i = 0; i < 8; i++) { const r = box(0.12, size * 0.5, 0.05, M(color, { emissive: color, ei: 1 }), 0, 0, 0); r.rotation.z = i / 8 * Math.PI * 2; r.userData.noOutline = true; g.add(r); rays.push(r); }
  g.userData.show = (a) => { g.visible = a > 0 && a < 1; if (!g.visible) return; f.scale.setScalar(size * (0.4 + a * 1.4)); f.material.opacity = 1 - a; ring.scale.setScalar(0.3 + a * size * 1.2); ring.material.opacity = 1 - a; rays.forEach((r, i) => { const ang = i / 8 * Math.PI * 2; const d = a * size * 0.9; r.position.set(Math.sin(ang) * d, Math.cos(ang) * d, 0); r.scale.set(1, 1 - a, 1); }); };
  g.visible = false; return g;
}
export function speedLines(n = 14, len = 8, area = [14, 8], seed = 2, col = 0xffffff, dirZ = 1) {
  const r = K.rng(seed), g = new THREE.Group(); const items = [];
  for (let i = 0; i < n; i++) { const b = box(0.06, 0.06, len * (0.5 + r()), M(col, { emissive: col, ei: 1, opacity: 0.55 }), 0, 0, 0); b.userData.noOutline = true; b.position.set((r() - 0.5) * area[0], (r() - 0.5) * area[1], 0); b.userData.sp = 18 + r() * 18; b.userData.o = r() * 40; g.add(b); items.push(b); }
  g.userData.update = (t) => items.forEach(b => { b.position.z = (((t * b.userData.sp + b.userData.o) % 40) - 20) * dirZ; });
  return g;
}
export function rope(a, b, r = 0.04, col = 0x8a6a3a) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 5), M(col)); m.userData.noOutline = true; m.userData.set = (A, B) => { const d = B.clone().sub(A); m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }; m.userData.set(a, b); return m; }
export function birds(n = 6, seed = 3, y = 14) { const r = K.rng(seed), g = new THREE.Group(); const it = []; for (let i = 0; i < n; i++) { const b = new THREE.Group(); const w1 = box(0.8, 0.04, 0.3, M(0xffffff), -0.4, 0, 0), w2 = box(0.8, 0.04, 0.3, M(0xffffff), 0.4, 0, 0); b.add(w1, w2); b.userData = { w1, w2, ph: r() * 6, x: r() * 40 - 20, z: -10 - r() * 30, y: y + r() * 6, sp: 2 + r() }; g.add(b); it.push(b); } g.userData.update = (t) => it.forEach(b => { const d = b.userData; b.position.set(((d.x + t * d.sp + 30) % 60) - 30, d.y + Math.sin(t + d.ph), d.z); const f = Math.sin(t * 9 + d.ph) * 0.6; d.w1.rotation.z = f; d.w2.rotation.z = -f; d.w1.position.set(-0.4 * Math.cos(f), 0.4 * Math.sin(f), 0); d.w2.position.set(0.4 * Math.cos(f), 0.4 * Math.sin(f), 0); }); return g; }
export function ground(col, size = 400, o = {}) { const m = K.ground(col, size, o.amp ?? 0, o.freq ?? 0.03, o.seed ?? 3, o.flat ?? 0); if (o.y) m.position.y = o.y; return m; }
export function floor(w, d, col, y = 0, x = 0, z = 0) { return box(w, 0.2, d, M(col), x, y - 0.1, z); }

// ---------- props ----------
export function sailShip(o = {}) {
  const g = new THREE.Group(); const hullC = M(o.hull ?? 0x7b4b26), deck = M(o.deck ?? 0xb88a55), s = o.scale ?? 1;
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.9, 8, 7, 1), hullC); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.5); hull.position.y = 0.55; g.add(hull);
  const bow = cone(0.95, 2.2, hullC, 0, 0.7, 4.6, 7); bow.rotation.x = Math.PI / 2; bow.scale.set(1, 1, 0.5); g.add(bow);
  g.add(box(2.6, 0.12, 7.2, deck, 0, 1.12, 0)); g.add(box(0.1, 0.5, 7.2, hullC, 1.3, 1.4, 0), box(0.1, 0.5, 7.2, hullC, -1.3, 1.4, 0));
  const masts = [];
  for (const z of (o.masts ?? [-1.4, 1.4])) { g.add(cyl(0.08, 0.11, 7.2, M(0x4a2c14), 0, 4.7, z, 6)); const sg = new THREE.PlaneGeometry(3.4, 4.2, 6, 4); const sail = new THREE.Mesh(sg, M(o.sail ?? 0xf5eedd, { side: THREE.DoubleSide })); sail.position.set(0, 5.0, z + 0.2); g.add(sail); masts.push({ sg, sail }); if (o.emblem) { const em = sph(0.55, M(o.emblem), 0, 0, 0.06, 8, 6); em.scale.z = 0.05; sail.add(em); } }
  const fl = K.flag(1.2, o.flag ?? 0xc02a2a, 1.4, 0.8); fl.position.set(0, 8.2, -1.4); g.add(fl); g.userData.flag = fl;
  g.userData.sailUpdate = (t) => masts.forEach(({ sg }, k) => { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos((p.getY(i) + 2.1) / 4.2 * 1.5 - 0.7) * 0.5 + Math.sin(t * 2 + k) * 0.07); p.needsUpdate = true; sg.computeVertexNormals(); });
  g.userData.update = (t) => { g.userData.sailUpdate(t); fl.userData.wave(t); };
  g.scale.setScalar(s); return g;
}
export function warship(o = {}) { return sailShip({ hull: 0x5a3a20, masts: [-1.8, 0, 1.8], sail: o.sail ?? 0xe8e0c8, flag: o.flag ?? 0xb01818, emblem: o.emblem ?? 0xd8a020, scale: o.scale ?? 0.55, ...o }); }
export function giraffe(o = {}) {
  const col = M(o.color ?? 0xe8b23a), spot = M(0x8a4a1a); const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 2.6; root.add(body);
  const tr = sph(0.8, col, 0, 0, 0, 10, 8); tr.scale.set(0.8, 0.9, 1.5); body.add(tr);
  const neck = new THREE.Group(); neck.position.set(0, 0.5, 0.8); body.add(neck); neck.rotation.x = -0.25; neck.add(cyl(0.2, 0.34, 3.2, col, 0, 1.6, 0, 8));
  const head = new THREE.Group(); head.position.set(0, 3.25, 0.05); neck.add(head); head.rotation.x = 0.55;
  head.add(box(0.42, 0.72, 0.46, col, 0, 0.18, 0.1)); head.add(sph(0.12, M(0x3a2410), 0, 0.28, 0.4, 6, 5));
  for (const sx of [1, -1]) { head.add(cyl(0.035, 0.035, 0.34, col, sx * 0.14, 0.7, -0.05, 5), sph(0.06, M(0x4a2c14), sx * 0.14, 0.9, -0.05, 6, 5), sph(0.075, EYE_BLACK, sx * 0.22, 0.38, 0.22, 6, 5), box(0.08, 0.04, 0.14, M(0xd8a030), sx * 0.2, 0.72, -0.12)); head.add(sph(0.025, WHITE, sx * 0.25, 0.4, 0.27, 4, 4)); }
  for (let i = 0; i < 7; i++) { const s2 = sph(0.15, spot, (i % 2 ? 0.17 : -0.17), 0.4 + i * 0.42, 0.07, 6, 5); s2.scale.z = 0.4; neck.add(s2); }
  for (let i = 0; i < 6; i++) { const s2 = sph(0.2, spot, (i % 2 ? 0.3 : -0.3) * 1.0, (i % 3 - 1) * 0.2, (i - 2.5) * 0.35, 6, 5); s2.scale.x = 0.4; body.add(s2); }
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -1.1); body.add(tail); tail.add(cyl(0.03, 0.03, 0.9, col, 0, -0.45, 0, 4), sph(0.1, M(0x3a2410), 0, -0.95, 0, 5, 4));
  const mk = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.5, z); t.add(cyl(0.14, 0.11, 1.2, col, 0, -0.6, 0, 6)); const k = new THREE.Group(); k.position.y = -1.2; k.add(cyl(0.1, 0.09, 1.2, col, 0, -0.6, 0, 6), box(0.2, 0.14, 0.3, M(0x3a2410), 0, -1.2, 0.04)); t.add(k); body.add(t); return { t, k }; };
  const legs = [mk(0.32, 0.8), mk(-0.32, 0.8), mk(0.32, -0.8), mk(-0.32, -0.8)];
  root.add(K.blob(1.8, 0.3));
  const G = { root, body, neck, head, tail, legs };
  G.walk = (ph, amp = 1) => { legs.forEach((l, i) => { const p = ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI * 0.5 : 0); l.t.rotation.x = Math.sin(p) * 0.45 * amp; l.k.rotation.x = Math.max(0, -Math.cos(p)) * 0.5 * amp; }); body.position.y = 2.6 + Math.abs(Math.sin(ph)) * 0.06 * amp; neck.rotation.x = -0.25 + Math.sin(ph) * 0.07 * amp; head.rotation.x = 0.55 + Math.sin(ph * 0.5) * 0.08; tail.rotation.z = Math.sin(ph * 1.5) * 0.4; };
  return G;
}
export function bookshelf(w = 6, h = 5, rows = 5, seed = 2) {
  const r = K.rng(seed), g = new THREE.Group(); const wood = M(0x6a3e1e);
  g.add(box(w, h, 0.2, M(0x4a2a14), 0, h / 2, -0.4)); g.add(box(0.2, h, 0.9, wood, -w / 2, h / 2, 0), box(0.2, h, 0.9, wood, w / 2, h / 2, 0)); g.add(box(w + 0.2, 0.2, 0.9, wood, 0, h, 0));
  const cols = [0xb02a2a, 0x2a5ab0, 0x2a8a4a, 0xd8a020, 0x7a2a8a, 0xe8e0c8, 0x1a6a7a];
  for (let k = 0; k < rows; k++) { const y = k * h / rows; g.add(box(w, 0.12, 0.9, wood, 0, y + 0.06, 0)); let x = -w / 2 + 0.3; while (x < w / 2 - 0.4) { const bw = 0.18 + r() * 0.16, bh = h / rows * (0.55 + r() * 0.3); g.add(box(bw, bh, 0.55, M(cols[(r() * cols.length) | 0]), x + bw / 2, y + 0.12 + bh / 2, 0.05)); x += bw + 0.02; } }
  return g;
}
export function desk(w = 3, d = 1.6, col = 0x6a3e1e) { const g = new THREE.Group(); g.add(box(w, 0.14, d, M(col), 0, 1.0, 0)); for (const sx of [1, -1]) for (const sz of [1, -1]) g.add(box(0.14, 1.0, 0.14, M(col), sx * (w / 2 - 0.15), 0.5, sz * (d / 2 - 0.15))); return g; }
export function inkwell() { const g = new THREE.Group(); g.add(cyl(0.1, 0.12, 0.16, M(0x222233), 0, 0.08, 0, 8)); const q = cyl(0.01, 0.015, 0.55, M(0xf2ede0), 0.1, 0.4, 0, 4); q.rotation.z = -0.5; g.add(q); return g; }
export function scrollPaper(w = 0.9, h = 0.6) { const g = new THREE.Group(); g.add(box(w, 0.015, h, M(0xf5ecd0), 0, 0, 0)); for (const s of [1, -1]) { const c = cyl(0.035, 0.035, h + 0.05, M(0xc9a56a), s * w / 2, 0.01, 0, 6); c.rotation.x = Math.PI / 2; g.add(c); } return g; }
export function coinMesh(r = 1, tex = null) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.14, 32), [K.goldMat(), tex ? new THREE.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.4 }) : K.goldMat(), tex ? new THREE.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.4 }) : K.goldMat()]); c.rotation.x = Math.PI / 2; c.userData.noOutline = true; g.add(c); return g; }
export function gear(r = 1, teeth = 10, col = 0xb0b4bc, th = 0.25) { const g = new THREE.Group(); const m = M(col, { metal: 0.7, rough: 0.4 }); const c = cyl(r, r, th, m, 0, 0, 0, 20); c.rotation.x = Math.PI / 2; g.add(c); for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; const t = box(r * 0.28, r * 0.3, th, m, Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, 0); t.rotation.z = a; g.add(t); } const h = cyl(r * 0.25, r * 0.25, th * 1.3, M(0x555a62), 0, 0, 0, 8); h.rotation.x = Math.PI / 2; g.add(h); return g; }
export function robot(o = {}) {
  const metal = M(o.color ?? 0xc9a24a, { metal: 0.6, rough: 0.35 }), dark = M(0x40454d, { metal: 0.5 }), glowM = M(0x5adfff, { emissive: 0x20c0ff, ei: 1.2 });
  const root = new THREE.Group(); const hips = new THREE.Group(); hips.position.y = o.seated ? 0.65 : 1.0; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso); torso.add(box(0.62, 0.78, 0.4, metal, 0, 0.5, 0)); torso.add(box(0.3, 0.3, 0.05, dark, 0, 0.55, 0.22), gearIcon());
  function gearIcon() { const g2 = gear(0.1, 6, 0xffffff, 0.04); g2.position.set(0, 0.55, 0.26); g2.userData.spin = true; return g2; }
  const head = new THREE.Group(); head.position.y = 1.05; torso.add(head); head.add(box(0.46, 0.4, 0.4, metal, 0, 0.12, 0)); head.add(box(0.34, 0.12, 0.05, dark, 0, 0.16, 0.2), sph(0.05, glowM, 0.08, 0.16, 0.23, 6, 5), sph(0.05, glowM, -0.08, 0.16, 0.23, 6, 5)); head.add(cyl(0.02, 0.02, 0.25, dark, 0, 0.4, 0, 4), sph(0.06, M(0xff4040, { emissive: 0xff2020, ei: 1 }), 0, 0.55, 0, 6, 5));
  const arm = (sx) => { const sh = new THREE.Group(); sh.position.set(sx * 0.42, 0.78, 0); sh.add(cyl(0.08, 0.07, 0.4, dark, 0, -0.2, 0, 6)); const el = new THREE.Group(); el.position.y = -0.4; el.add(cyl(0.07, 0.06, 0.4, metal, 0, -0.2, 0, 6), box(0.14, 0.14, 0.14, dark, 0, -0.45, 0)); sh.add(el); torso.add(sh); return { sh, el }; };
  const armL = arm(1), armR = arm(-1);
  const leg = (sx) => { const th = new THREE.Group(); th.position.set(sx * 0.18, 0, 0); th.add(cyl(0.1, 0.09, 0.5, dark, 0, -0.25, 0, 6)); const kn = new THREE.Group(); kn.position.y = -0.5; kn.add(cyl(0.09, 0.08, 0.45, metal, 0, -0.22, 0, 6), box(0.18, 0.08, 0.28, dark, 0, -0.5, 0.05)); th.add(kn); hips.add(th); return { th, kn }; };
  const legL = leg(1), legR = leg(-1); if (o.seated) { for (const l of [legL, legR]) { l.th.rotation.x = -1.5; l.kn.rotation.x = 1.4; } }
  return { root, hips, torso, head, armL, armR, legL, legR };
}
export function flute() { const g = new THREE.Group(); const f = cyl(0.025, 0.025, 0.55, M(0x6a3e1e), 0, 0, 0, 6); f.rotation.z = Math.PI / 2; g.add(f); for (let i = 0; i < 4; i++) g.add(sph(0.012, EYE_BLACK, -0.15 + i * 0.1, 0.02, 0, 4, 3)); return g; }
export function drum(r = 0.35) { const g = new THREE.Group(); g.add(cyl(r, r * 0.9, r * 1.1, M(0xb03a2a), 0, 0, 0, 14)); g.add(cyl(r * 1.02, r * 1.02, 0.04, M(0xf2ead6), 0, r * 0.55, 0, 14)); return g; }
export function drumstick() { const s = cyl(0.015, 0.015, 0.4, M(0xf2ead6), 0, 0, 0, 4); return s; }
export function oud() { const g = new THREE.Group(); const b = sph(0.3, M(0xc08a4a), 0, 0, 0, 10, 8); b.scale.set(1, 0.5, 1.15); g.add(b); g.add(sph(0.06, EYE_BLACK, 0, 0.14, 0.05, 6, 4)); const n = box(0.08, 0.04, 0.6, M(0x4a2c14), 0, 0.08, 0.55); g.add(n); const hd = box(0.1, 0.05, 0.18, M(0x4a2c14), 0, 0.02, 0.9); hd.rotation.x = 0.5; g.add(hd); for (let i = 0; i < 3; i++) g.add(box(0.005, 0.005, 1.1, M(0xf0f0f0), -0.02 + i * 0.02, 0.115, 0.4)); return g; }
export function plate(r = 0.32, col = 0xf2ead6) { const g = new THREE.Group(); g.add(cyl(r, r * 0.7, 0.06, M(col), 0, 0.03, 0, 14)); return g; }
export function bowl(col = 0xd88a2a) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0xf2ead6, { side: THREE.DoubleSide }))); const s = cyl(0.25, 0.25, 0.02, M(col), 0, -0.1, 0, 12); g.add(s); g.children[0].rotation.x = Math.PI; g.children[0].position.y = 0.2; s.position.y = 0.12; return g; }
export function glassCup(col = 0xff8a3a) { const g = new THREE.Group(); g.add(cyl(0.11, 0.08, 0.28, M(0xcfeaff, { opacity: 0.45 }), 0, 0.14, 0, 10), cyl(0.095, 0.07, 0.2, M(col), 0, 0.1, 0, 10)); g.userData.noOutline = true; return g; }
export function tableSet(len = 5) { const g = new THREE.Group(); const t = box(len, 0.14, 2, M(0x6a3e1e), 0, 1.0, 0); g.add(t); for (const sx of [1, -1]) for (const sz of [1, -1]) g.add(box(0.16, 1.0, 0.16, M(0x4a2a14), sx * (len / 2 - 0.2), 0.5, sz * 0.8)); g.userData.top = t; return g; }
export function tablecloth(len = 5.4, col = 0xf2f2ea) { const m = box(len, 0.04, 2.2, M(col), 0, 1.09, 0); const e1 = box(len, 0.6, 0.04, M(col), 0, 0.8, 1.1), e2 = box(len, 0.6, 0.04, M(col), 0, 0.8, -1.1); const g = new THREE.Group(); g.add(m, e1, e2); const st = box(len, 0.045, 0.2, M(0xd04a5a), 0, 1.115, 0); g.add(st); return g; }
export function seasonTree(h = 5) { const g = new THREE.Group(); g.add(cyl(0.3, 0.45, h * 0.5, M(0x5a3d22), 0, h * 0.25, 0, 6)); const leaves = []; for (let i = 0; i < 4; i++) { const l = sph(h * 0.3, M(0x3aa050), (i % 2 - 0.5) * h * 0.25, h * 0.55 + (i > 1 ? h * 0.2 : 0), (i % 3 - 1) * h * 0.15, 8, 6); g.add(l); leaves.push(l); } g.userData.setColor = (c) => leaves.forEach(l => { l.material = M(c); }); return g; }
export function galata() { const g = new THREE.Group(); g.add(cyl(3.4, 4.2, 22, M(0xd8c9a8), 0, 11, 0, 20)); g.add(cyl(4.6, 4.6, 1.2, M(0xb8a888), 0, 22.6, 0, 20)); g.add(cyl(3.9, 3.9, 3.4, M(0xd8c9a8), 0, 24.8, 0, 20)); const roof = cone(4.4, 5.6, M(0x6a7a7a), 0, 29.2, 0, 20); g.add(roof); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(box(0.8, 1.6, 0.4, M(0x4a3a2a), Math.sin(a) * 3.5, 24.8, Math.cos(a) * 3.5)).rotation.y = a; } for (let i = 0; i < 6; i++) { const a = i * 1.05; g.add(box(0.5, 1.2, 0.3, M(0x4a3a2a), Math.sin(a) * 3.8, 9 + (i % 3) * 4, Math.cos(a) * 3.8)).rotation.y = a; } return g; }
export function wings(span = 3.2, col = 0xc8a060) { const g = new THREE.Group(); const L = new THREE.Group(), R = new THREE.Group(); for (const [grp, s] of [[L, 1], [R, -1]]) { for (let i = 0; i < 8; i++) { const f = box(0.28, 0.02, 1.0 + (7 - i) * 0.05 + 0.5 * Math.sin(i * 0.4), M(i % 2 ? col : 0xe8dcc0), s * (0.35 + i * span / 8 * 0.9), 0, -0.5); f.rotation.y = s * (-0.1 + i * 0.03); grp.add(f); } grp.add(cyl(0.03, 0.03, span, M(0x4a2c14), s * span / 2, 0.02, 0, 5)).rotation.z = Math.PI / 2; } g.add(L, R); g.userData.flap = (a) => { L.rotation.z = a; R.rotation.z = -a; }; return g; }
export function bigCoin(txt) { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#e8b030'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#8a5a00'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.stroke(); g.fillStyle = '#6a4200'; g.font = '800 92px BN'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(256, 256); g.rotate(-Math.PI / 2); g.fillText(txt, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function calendarPage(n = '১') { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c02a2a'; g.fillRect(0, 0, 256, 60); g.fillStyle = '#222'; g.font = '800 130px BN'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 128, 150); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); m.userData.noOutline = true; return m; }
export function pagesText(txt, w = 1.6, h = 1.1, col = '#f5ecd0', ink = '#222') { const c = document.createElement('canvas'); c.width = 640; c.height = 440; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 640, 440); g.strokeStyle = '#b8a070'; g.lineWidth = 10; g.strokeRect(5, 5, 630, 430); g.fillStyle = ink; g.font = '800 100px BN'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 320, 220); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.userData.noOutline = true; return m; }
export function pieChart(parts, r = 1.2, cols = [0xd8402a, 0x2a8ad8, 0x3aa050, 0xe8b030]) { const g = new THREE.Group(); let a0 = 0; parts.forEach((p, i) => { const a1 = a0 + p * Math.PI * 2; const sh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 24, 1, false, a0, a1 - a0), M(cols[i % cols.length])); sh.rotation.x = Math.PI / 2; g.add(sh); sh.userData.piece = i; a0 = a1; }); return g; }
export function chinaPillar(h = 10) { const g = new THREE.Group(); g.add(cyl(0.5, 0.55, h, M(0xb81e1e), 0, h / 2, 0, 12), cyl(0.7, 0.7, 0.4, M(0xd8a020), 0, 0.2, 0, 12), cyl(0.7, 0.7, 0.4, M(0xd8a020), 0, h - 0.2, 0, 12)); return g; }
export function lantern(col = 0xe03030) { const g = new THREE.Group(); const b = sph(0.5, M(col, { emissive: col, ei: 0.6 }), 0, 0, 0, 10, 8); b.scale.y = 0.85; g.add(b, cyl(0.15, 0.15, 0.1, M(0xd8a020), 0, 0.5, 0, 6), cyl(0.15, 0.15, 0.1, M(0xd8a020), 0, -0.5, 0, 6)); g.add(box(0.03, 0.6, 0.03, M(0xd8a020), 0, -0.85, 0)); return g; }
export function easel() { const g = new THREE.Group(); const w = M(0x6a3e1e); g.add(box(0.1, 3, 0.1, w, -0.8, 1.5, 0), box(0.1, 3, 0.1, w, 0.8, 1.5, 0), box(0.1, 2.6, 0.1, w, 0, 1.3, -0.6)); g.add(box(1.9, 0.1, 0.12, w, 0, 0.9, 0.08)); const cv = box(1.5, 1.9, 0.06, M(0xf5ecd0), 0, 1.9, 0.12); g.add(cv); g.userData.canvas = cv; return g; }
export function hospitalBuilding(o = {}) { const g = new THREE.Group(); const wall = M(o.wall ?? 0xf0e4c8), tr = M(0xb0a078); g.add(box(14, 6, 6, wall, 0, 3, 0)); for (let i = 0; i < 5; i++) { const x = -5.6 + i * 2.8; const a = K.arch(2, 3.6, 0.5, 0xe8dcc0); a.position.set(x, 0, 3.2); g.add(a); } g.add(box(14.6, 0.5, 6.6, tr, 0, 6.2, 0)); const d = K.dome(3.2, M(0x2a9a8a)); d.position.set(0, 6.4, 0); g.add(d); for (const s of [-1, 1]) { const m = K.minaret(10); m.position.set(s * 8, 0, 0); g.add(m); } return g; }
export function bag(r = 0.3) { return K.sack(0xc9a56a, r); }
export function cross(col = 0xe02a2a) { const g = new THREE.Group(); g.add(box(0.6, 0.2, 0.1, M(col, { emissive: col, ei: 0.6 })), box(0.2, 0.6, 0.1, M(col, { emissive: col, ei: 0.6 }))); return g; }
export function bigFlag(col, h = 5) { const f = K.flag(h, col, 2.6, 1.6); return f; }
export function stoneWall(len = 40, h = 8, col = 0xc8b48a) { const g = new THREE.Group(); g.add(box(len, h, 3, M(col), 0, h / 2, 0)); for (let i = 0; i < len / 2; i++) g.add(box(1.1, 1.0, 3.2, M(col), -len / 2 + 1 + i * 2, h + 0.5, 0)); return g; }
export function fortTower(h = 12, col = 0xc8b48a) { const g = new THREE.Group(); g.add(cyl(2.6, 3.0, h, M(col), 0, h / 2, 0, 10), cyl(3.2, 3.2, 0.8, M(col), 0, h + 0.4, 0, 10)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; g.add(box(0.9, 0.9, 0.9, M(col), Math.sin(a) * 2.9, h + 1.2, Math.cos(a) * 2.9)); } g.add(cone(3.0, 3, M(0x8a3a2a), 0, h + 2.4, 0, 10)); return g; }

// ---------- crowds ----------
export const SKINS = [0xc99467, 0xa9744a, 0x8a5a38, 0xe0b080, 0xb98354];
export const PALETTE = [0xd04a3a, 0x3a7ad0, 0x4aa04a, 0xe0a030, 0x9a4ad0, 0xe8e0c8, 0x2aa09a, 0xe06a9a];
export function walkers(n, o = {}) {
  const r = K.rng(o.seed ?? 5), g = new THREE.Group(), arr = [];
  for (let i = 0; i < n; i++) {
    const fem = o.fem != null ? r() < o.fem : false;
    const p = actor({ robe: PALETTE[(r() * PALETTE.length) | 0], robe2: PALETTE[(r() * PALETTE.length) | 0], skin: SKINS[(r() * SKINS.length) | 0], hat: fem ? 'hijab' : (r() > 0.4 ? 'turban' : 'cap'), hatColor: PALETTE[(r() * PALETTE.length) | 0], hijab: PALETTE[(r() * PALETTE.length) | 0], female: fem, longRobe: fem || r() > 0.5, scale: 0.92 + r() * 0.14 });
    const lane = o.z0 + (o.z1 - o.z0) * r(); p.userData = { x0: o.x0, x1: o.x1, z: lane, sp: (o.speed ?? 1.2) * (0.7 + r() * 0.6), off: r() * 100, dir: (o.dir ?? 1) * (o.mixed && r() > 0.5 ? -1 : 1) };
    g.add(p.root); arr.push(p);
  }
  g.userData.update = (t) => arr.forEach(p => { const d = p.userData, L = Math.abs(d.x1 - d.x0); const k = ((t * d.sp + d.off) % L + L) % L; const x = d.dir > 0 ? d.x0 + k : d.x1 - k; p.root.position.set(x, o.y ?? 0, d.z); p.root.rotation.y = d.dir > 0 ? Math.PI / 2 : -Math.PI / 2; K.walk(p, t * d.sp * 5 + d.off, 0.9); p.blink && p.blink(t, d.off); });
  g.userData.actors = arr; return g;
}
let _rt = null; const roundTex = () => { if (!_rt) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); _rt = new THREE.CanvasTexture(c); } return _rt; };
export function sparkles(n, radius, seed = 2, col = 0xffd870, size = 0.35) { const p = K.sparkleField(n, radius, seed, col); p.material.map = roundTex(); p.material.size = size; p.material.alphaTest = 0.02; return p; }
export function dust(n = 40, area = 14, h = 6, seed = 8, col = 0xfff2c0) {
  const p = sparkles(n, area, seed, col, 0.22); p.position.y = 0.5; p.scale.y = h / (area * 0.6); return p;
}
export function walkIn(p, t, x0, z0, x1, z1, T0, T1, amp = 1) { const u = clamp((t - T0) / (T1 - T0)); const moving = u > 0 && u < 1; if (moving) A.walkTo(p, x0, z0, x1, z1, u, t, amp); else { p.root.position.set(u <= 0 ? x0 : x1, p.root.position.y, u <= 0 ? z0 : z1); } return u; }
export const BRIGHT = { top: 0x4aa8f0, bot: 0xcdeeff, fogColor: 0xcdeeff, fogNear: 70, fogFar: 320, sun: 0xfff6dd, sunI: 2.0, hemiSky: 0xffffff, hemiGround: 0xa0b880, hemiI: 1.2 };
export const ZACH = { top: 0x2b78d6, bot: 0x92c3f2, fogColor: 0x92c3f2, fogNear: 60, fogFar: 300, sun: 0xfff3e6, sunI: 2.6, sunPos: [-10, 24, 14], hemiSky: 0xcfe4ff, hemiGround: 0x7f93ad, hemiI: 0.9 };

export function tiger() {
  const o = M(0xe8821e), d = M(0x1a1208), w = M(0xf5ead0); const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 0.9; root.add(body);
  const tr = sph(0.6, o, 0, 0, 0, 10, 8); tr.scale.set(0.8, 0.8, 1.8); body.add(tr); for (let i = 0; i < 5; i++) { const s = box(0.5, 0.06, 0.12, d, 0, 0.45 - Math.abs(i - 2) * 0.05, -0.7 + i * 0.35); body.add(s); }
  const head = new THREE.Group(); head.position.set(0, 0.2, 1.1); body.add(head); head.add(sph(0.38, o, 0, 0, 0, 10, 8), sph(0.18, w, 0, -0.12, 0.3, 6, 5), sph(0.05, d, 0, -0.06, 0.47, 5, 4), sph(0.07, M(0xffffff), 0.16, 0.1, 0.3, 5, 4), sph(0.07, M(0xffffff), -0.16, 0.1, 0.3, 5, 4), sph(0.035, d, 0.17, 0.1, 0.36, 4, 4), sph(0.035, d, -0.17, 0.1, 0.36, 4, 4), sph(0.1, o, 0.25, 0.3, -0.05, 5, 4), sph(0.1, o, -0.25, 0.3, -0.05, 5, 4));
  const tail = new THREE.Group(); tail.position.set(0, 0.1, -1.0); body.add(tail); const tc = cyl(0.05, 0.05, 1.0, o, 0, 0.3, -0.2, 5); tc.rotation.x = -0.6; tail.add(tc);
  const mk = (x, z) => { const t = new THREE.Group(); t.position.set(x, -0.2, z); t.add(cyl(0.12, 0.09, 0.7, o, 0, -0.35, 0, 6), box(0.2, 0.1, 0.28, w, 0, -0.72, 0.05)); body.add(t); return t; };
  const legs = [mk(0.25, 0.6), mk(-0.25, 0.6), mk(0.25, -0.6), mk(-0.25, -0.6)];
  return { root, body, head, tail, legs, run(ph) { legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i % 2 ? 1.5 : 0) + (i > 1 ? 1 : 0)) * 0.9); body.position.y = 0.9 + Math.abs(Math.sin(ph)) * 0.12; body.rotation.x = Math.sin(ph) * 0.06; tail.rotation.z = Math.sin(ph * 0.5) * 0.4; } };
}
