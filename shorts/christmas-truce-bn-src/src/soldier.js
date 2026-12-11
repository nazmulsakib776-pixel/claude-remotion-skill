import * as THREE from 'three';
import { torsoShell } from './human.js';
import { fabricTexture } from './textures.js';

const FAB = fabricTexture();
const cache = new Map();
function M(hex, o = {}) {
  const k = hex + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.9, ...o }));
  return cache.get(k);
}
const cloth = hex => M(hex, { bumpMap: FAB, bumpScale: 1.0 });
const SKINS = [0xe8b595, 0xdca07e, 0xd09470, 0xefc4a6, 0xc4845c];
const HAIRS = [0x2a1a10, 0x4a3020, 0x6a4a2a, 0x8a6a3a, 0x15110e, 0x7a5a38];
const PAL = {
  brit: { coat: 0x7f7b58, trou: 0x726d4d, cap: 0x7a7652, puttee: 0x8c8760, boot: 0x2e2018, belt: 0x4a3a22 },
  germ: { coat: 0x7d8780, trou: 0x6f7872, cap: 0x7a847d, puttee: 0x2a2420, boot: 0x1b1411, belt: 0x251c14 },
};

function sph(r, mat, pos = [0, 0, 0], scl = [1, 1, 1], seg = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat);
  m.position.set(...pos); m.scale.set(...scl); m.castShadow = true; return m;
}
function cap(r, len, mat, seg = 10) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, seg), mat);
  m.position.y = -len / 2; m.castShadow = true; return m;
}
function box(w, h, d, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; return m;
}

function buildHat(kind, side, P) {
  const hat = new THREE.Group();
  if (kind === 'cap') { // soft peaked service cap
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.128, 0.075, 18), cloth(P.cap)); crown.position.set(0, 0.2, 0); crown.rotation.x = -0.12; hat.add(crown);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.126, 0.122, 0.02, 18), cloth(P.cap)); top.position.set(0, 0.24, -0.004); top.rotation.x = -0.12; hat.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18), M(0x3a3326)); band.position.set(0, 0.16, 0); hat.add(band);
    const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.008, 14, 1, false, -1.2, 2.4), M(0x2a2218)); peak.position.set(0, 0.158, 0.075); peak.rotation.x = 0.1; hat.add(peak);
    const badge = sph(0.012, M(0xcaa54a, { metalness: 0.7, roughness: 0.4 }), [0, 0.2, 0.123]); hat.add(badge);
  } else if (kind === 'pickel') { // pickelhaube with grey cloth cover
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 10, 0, 6.283, 0, 1.5), cloth(P.cap)); dome.scale.set(0.95, 1.12, 1.08); dome.position.set(0, 0.13, -0.003); hat.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.132, 0.012, 20), M(0x141418, { roughness: 0.4 })); brim.position.set(0, 0.145, 0.0); hat.add(brim);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.008, 14, 1, false, -1.0, 2.0), M(0x141418, { roughness: 0.4 })); vis.position.set(0, 0.145, 0.09); vis.rotation.x = 0.14; hat.add(vis);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.075, 8), M(0xc8a24c, { metalness: 0.8, roughness: 0.3 })); sp.position.set(0, 0.32, 0); hat.add(sp);
    const base = sph(0.022, M(0xc8a24c, { metalness: 0.8, roughness: 0.3 }), [0, 0.275, 0]); hat.add(base);
    const cock = sph(0.014, M(0xd8d8d0), [0, 0.2, 0.128], [1, 1, 0.5]); hat.add(cock);
  } else if (kind === 'fcap') { // german field cap with coloured band
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.122, 0.09, 18), cloth(P.cap)); c.position.set(0, 0.18, -0.004); c.rotation.x = -0.1; hat.add(c);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.012, 18), cloth(P.cap)); top.position.set(0, 0.228, -0.012); top.rotation.x = -0.1; hat.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.124, 0.022, 18), M(0x9a2f2a)); band.position.set(0, 0.147, 0); hat.add(band);
    const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.007, 14, 1, false, -1.1, 2.2), M(0x1c1612)); peak.position.set(0, 0.145, 0.078); peak.rotation.x = 0.1; hat.add(peak);
  } else { // wool balaclava / hat
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 10, 0, 6.283, 0, 1.9), M(0x4a4a50, { bumpMap: FAB, bumpScale: 3 })); h.scale.set(0.96, 1.1, 1.06); h.position.set(0, 0.1, -0.02); h.rotation.x = -0.35; hat.add(h);
    const pom = sph(0.03, M(0x4a4a50), [0, 0.235, -0.02]); hat.add(pom);
  }
  hat.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return hat;
}

function buildHead(P, o) {
  const skinM = M(o.skinC, { roughness: 0.6 });
  const hairM = M(o.hairC, { roughness: 0.9 });
  const head = new THREE.Group();
  const jaw = new THREE.Group(); jaw.position.set(0, 0.06, 0); head.add(jaw);
  head.add(sph(0.1, skinM, [0, 0.095, 0], [0.88, 1.1, 1.0], 18));
  head.add(sph(0.08, skinM, [0, 0.06, 0.022], [1.05, 0.85, 1.0], 14));
  jaw.add(sph(0.05, skinM, [0, -0.04, 0.06], [1, 0.9, 0.85], 12));
  jaw.add(sph(0.07, skinM, [0, -0.02, 0.02], [1.08, 0.75, 1], 14));
  head.add(sph(0.012, skinM, [0, 0.074, 0.106], [1, 1.9, 1.2], 8));
  const eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.036, 0.11, 0.082);
    e.add(sph(0.02, M(0xf2eee8, { roughness: 0.3 }), [0, 0, 0], [1.15, 1, 0.8], 10));
    e.add(sph(0.0105, M(0x2a1a12, { roughness: 0.2 }), [0, 0, 0.012], [1, 1, 0.5], 8));
    head.add(e); eyes.push(e);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0046, 0.034, 3, 6), hairM); b.scale.z = 0.6; b.rotation.z = Math.PI / 2 + s * 0.1; b.position.set(s * 0.037, 0.136, 0.092); head.add(b); brows.push(b);
    head.add(sph(0.024, skinM, [s * 0.087, 0.098, -0.005], [0.38, 1, 0.7], 8));
  }
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.106, 18, 10, 0, 6.283, 0, 1.2), hairM);
  hair.scale.set(0.9, 1.1, 1.02); hair.position.set(0, 0.103, -0.012); hair.rotation.x = -0.45; head.add(hair);
  const mouth = sph(0.02, M(0x2a0d0b), [0, 0.026, 0.098], [1.1, 0.1, 0.45], 10); head.add(mouth);
  const lipU = sph(0.02, M(0xa85e52), [0, 0.032, 0.099], [1.1, 0.17, 0.42], 10); head.add(lipU);
  let mst = null;
  if (o.mustache) { mst = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.05, 3, 6), M(o.mustC)); mst.scale.z = 0.6; mst.rotation.z = Math.PI / 2; mst.position.set(0, 0.046, 0.104); head.add(mst); }
  if (o.beard) { const st = sph(0.071, M(o.hairC, { transparent: true, opacity: 0.55 }), [0, -0.02, 0.022], [1.09, 0.76, 1.01], 12); jaw.add(st); }
  const hat = buildHat(o.hat, o.side, P); head.add(hat);
  head.traverse(c => { if (c.isMesh) c.castShadow = true; });
  const api = {
    head, jaw, hat, eyes, brows,
    face(mouthV = 0, brow = 0, smile = 0, sad = 0) {
      jaw.rotation.x = mouthV * 0.2;
      mouth.scale.set(1.1 + mouthV * 0.3 + smile * 0.5, 0.1 + mouthV * 1.5 + smile * 0.25, 0.45);
      mouth.position.y = 0.026 - mouthV * 0.012 + smile * 0.004;
      lipU.visible = mouthV < 0.2;
      brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.136 + brow * 0.014; b.rotation.z = Math.PI / 2 + s * (0.1 + sad * 0.4 - brow * 0.05); });
    },
    blink(v) { eyes.forEach(e => e.scale.y = 1 - 0.92 * v); },
  };
  return api;
}

function hand(mat) {
  const g = new THREE.Group();
  g.add(sph(0.043, mat, [0, -0.055, 0.005], [0.85, 1.05, 0.62], 10));
  for (let i = 0; i < 4; i++) g.add(sph(0.013, mat, [-0.027 + i * 0.018, -0.1, 0.02], [1, 1.3, 1.1], 6));
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 3, 6), mat); th.position.set(0.0, -0.065, 0.034); th.rotation.set(0.6, 0, 0.3); g.add(th);
  g.traverse(c => { if (c.isMesh) c.castShadow = true; });
  return g;
}

export function rifle() {
  const g = new THREE.Group();
  const wood = M(0x6b4527, { roughness: 0.7 }), steel = M(0x2a2c30, { metalness: 0.8, roughness: 0.4 });
  g.add(box(0.045, 0.07, 0.42, wood, [0, 0, -0.2]));
  g.add(box(0.035, 0.04, 0.5, wood, [0, 0.01, 0.3]));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.7, 8), steel); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.025, 0.55); g.add(barrel);
  const bayo = box(0.008, 0.012, 0.28, M(0xb0b4b8, { metalness: 0.9, roughness: 0.25 }), [0, 0.0, 1.05]); g.add(bayo);
  g.traverse(c => { if (c.isMesh) c.castShadow = true; });
  return g;
}

let seedN = 1;
export function makeSoldier(opts = {}) {
  const side = opts.side || 'brit';
  const P = PAL[side];
  const r = (n => { let s = (opts.seed ?? seedN++) * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
  const o = {
    side, skinC: SKINS[Math.floor(r() * SKINS.length)], hairC: HAIRS[Math.floor(r() * HAIRS.length)],
    hat: opts.hat || (side === 'brit' ? (r() < 0.75 ? 'cap' : 'wool') : (r() < 0.55 ? 'pickel' : 'fcap')),
    mustache: opts.mustache ?? (r() < (side === 'germ' ? 0.7 : 0.45)), beard: opts.beard ?? r() < 0.2,
    scarf: opts.scarf ?? [0x9a3a2e, 0x35507a, 0xcfc8b0, 0x4b6b45, null][Math.floor(r() * 5)],
  };
  o.mustC = o.hairC;
  const root = new THREE.Group();
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const chest = new THREE.Group(); chest.position.y = 0.2; spine.add(chest);
  const j = { root, pelvis, spine, chest };
  const coat = cloth(P.coat), trou = cloth(P.trou);
  const lower = new THREE.Mesh(torsoShell(-0.18, 0.2, 0.02, { segs: 24, rows: 8 }), coat); spine.add(lower);
  const ug = torsoShell(0.18, 0.58, 0.018, { segs: 28, rows: 12 }); ug.translate(0, -0.2, 0);
  chest.add(new THREE.Mesh(ug, coat));
  // greatcoat skirt on the pelvis
  const sk = torsoShell(-0.52, -0.1, y => 0.03 + Math.max(0, -0.1 - y) * 0.2, { segs: 24, rows: 8 }); sk.scale(1, 1, 1.35);
  pelvis.add(new THREE.Mesh(sk, coat));
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 6, 24), M(P.belt, { roughness: 0.6 })); belt.rotation.x = Math.PI / 2; belt.scale.set(1.13, 0.66 * 1.0, 1); belt.position.y = -0.02; belt.rotation.x = Math.PI / 2; spine.add(belt);
  // collar / scarf
  const neck = new THREE.Group(); neck.position.y = 0.36; chest.add(neck);
  neck.add((() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.12, 12), M(o.skinC)); m.position.y = 0.04; return m; })());
  if (o.scarf) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 8, 18), cloth(o.scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = 0.0; neck.add(sc); const tail = box(0.05, 0.2, 0.025, cloth(o.scarf), [0.05, -0.1, 0.085], [0.1, 0, 0.1]); neck.add(tail); }
  else { const col = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 16), coat); col.rotation.x = Math.PI / 2; col.position.y = 0.0; neck.add(col); }
  const H = buildHead(P, o); H.head.position.y = 0.085; H.head.scale.setScalar(1.12); neck.add(H.head);
  j.neck = neck; j.head = H.head;
  const skinM = M(o.skinC, { roughness: 0.6 });
  for (const s of [1, -1]) {
    const k = s > 0 ? 'l' : 'r';
    const sh = new THREE.Group(); sh.position.set(s * 0.205, 0.26, -0.005); chest.add(sh);
    sh.add(sph(0.064, coat, [0, -0.01, 0], [1, 1, 1], 10)); sh.add(cap(0.054, 0.24, coat));
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    el.add(sph(0.047, coat, [0, 0, 0], [1, 1, 1], 10)); el.add(cap(0.044, 0.21, coat));
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.04, 10), M(P.belt)); cuff.position.y = -0.24; el.add(cuff);
    const wr = new THREE.Group(); wr.position.y = -0.27; el.add(wr); wr.add(hand(skinM));
    j[k + 'Sh'] = sh; j[k + 'El'] = el; j[k + 'Wr'] = wr;
    const hip = new THREE.Group(); hip.position.set(s * 0.095, -0.06, 0); pelvis.add(hip);
    hip.add(cap(0.08, 0.34, trou));
    const kn = new THREE.Group(); kn.position.y = -0.44; hip.add(kn);
    kn.add(sph(0.062, trou, [0, 0, 0], [1, 1, 1], 10)); kn.add(cap(0.057, 0.36, trou));
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.26, 10), cloth(P.puttee)); pt.position.y = -0.27; kn.add(pt);
    const an = new THREE.Group(); an.position.y = -0.45; kn.add(an);
    an.add(sph(0.05, M(P.boot, { roughness: 0.6 }), [0, -0.035, 0.05], [0.95, 0.66, 2.3], 10));
    an.add((() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.1, 10), M(P.boot, { roughness: 0.6 })); m.castShadow = true; return m; })());
    j[k + 'Hip'] = hip; j[k + 'Kn'] = kn; j[k + 'An'] = an;
  }
  // haversack
  chest.add(box(0.26, 0.22, 0.1, M(0x5a5238), [0, 0.12, -0.14]));
  root.traverse(c => { if (c.isMesh) c.castShadow = true; });

  const hatHome = H.hat.parent;
  const sol = {
    root, j, side, face: H.face, blink: H.blink, hat: H.hat, headApi: H,
    setPose(p = {}) {
      for (const k of ['pelvis', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn']) {
        const v = p[k] || [0, 0, 0]; j[k].rotation.set(v[0], v[1], v[2], 'YXZ');
      }
      j.pelvis.position.y = 0.95 + (p.drop || 0);
      j.pelvis.position.x = p.sway || 0;
    },
    // hat: 'on' | 'hand' (right hand) | 'raised'
    hatMode(m) {
      if (m === 'on') { if (H.hat.parent !== hatHome) { hatHome.add(H.hat); H.hat.position.set(0, 0, 0); H.hat.rotation.set(0, 0, 0); } }
      else { if (H.hat.parent !== j.rWr) j.rWr.add(H.hat); H.hat.position.set(0, -0.14, 0.04); H.hat.rotation.set(-1.2, 0, 0); }
    },
    ground(x, z, gh) { root.position.set(x, gh + 0.06, z); },
  };
  return sol;
}
