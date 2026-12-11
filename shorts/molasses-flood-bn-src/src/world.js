import * as THREE from 'three';
import { TANK, H, out, zf0, zfDot, frontTime, mulberry, clamp, sstep, N_PEOPLE, personAt, crowd } from './sim.js';
import * as TX from './tex.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0, ...o });
const rnd = mulberry(2024);
const tau = Math.PI * 2;

// ---------------- presets (sky / light / fog) ----------------
export const PRESETS = {
  overcast: { top: 0x5d86b6, mid: 0xa8bfd8, hor: 0xf3dfc0, sun: 0xffe0b8, sunI: 3.1, sunDir: [-0.55, 0.62, 0.45], hemi: [0xc2cfdd, 0x5a4e45, 0.9], fog: 0xcfc2b0, fogD: 0.0075, env: 0.75, lit: 0, sat: 0.82, tint: [1.04, 1.0, 0.93] },
  tense:    { top: 0x56708f, mid: 0x9aa9bb, hor: 0xe0c8a6, sun: 0xffd7a8, sunI: 2.7, sunDir: [-0.5, 0.5, 0.5], hemi: [0xb0bccb, 0x4f453d, 0.8], fog: 0xbfb09c, fogD: 0.009, env: 0.7, lit: 0, sat: 0.78, tint: [1.05, 1.0, 0.9] },
  flood:    { top: 0x536b88, mid: 0x93a0ae, hor: 0xe3c59b, sun: 0xffcf99, sunI: 2.9, sunDir: [-0.6, 0.42, 0.5], hemi: [0xe6cfb4, 0x5a4636, 0.8], fog: 0xb6a58f, fogD: 0.01, env: 0.7, lit: 0, sat: 0.98, tint: [1.06, 1.0, 0.9] },
  grief:    { top: 0x4c5560, mid: 0x7d7a78, hor: 0xb09d86, sun: 0xffbf8a, sunI: 1.5, sunDir: [-0.7, 0.3, 0.5], hemi: [0xcdb79e, 0x4a3b30, 0.6], fog: 0x6f5a47, fogD: 0.016, env: 0.55, lit: 0.5, sat: 0.78, tint: [1.06, 1.0, 0.9] },
  summer:   { top: 0x4f86c6, mid: 0x9bbbe0, hor: 0xffd9a2, sun: 0xffc27d, sunI: 3.4, sunDir: [-0.7, 0.32, 0.55], hemi: [0xbcd3ee, 0x6d5c47, 0.95], fog: 0xf0cf9c, fogD: 0.009, env: 0.9, lit: 0, sat: 1.12, tint: [1.08, 1.0, 0.9] },
  dusk:     { top: 0x161a3b, mid: 0x5a3c63, hor: 0xf2895a, sun: 0xff8a52, sunI: 1.5, sunDir: [-0.4, 0.12, 0.9], hemi: [0x6b6fa0, 0x2d2430, 0.75], fog: 0x6e4b5c, fogD: 0.013, env: 0.5, lit: 1, sat: 1.0, tint: [1.05, 0.98, 0.98] },
};

export function createWorld(renderer) {
  const scene = new THREE.Scene();
  const W = {};
  // ---- sky ----
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, stars: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w; }',
    fragmentShader: `uniform vec3 top,mid,hor,sunDir,sunCol; uniform float stars; varying vec3 vD;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n2(p); p*=2.03; a*=.5; } return s; }
      void main(){ vec3 d=normalize(vD); float y=d.y;
        vec3 c = y>0. ? mix(mix(hor,mid,smoothstep(0.,.18,y)),top,smoothstep(.12,.9,y)) : mix(hor,hor*.6,smoothstep(0.,-.2,y));
        float cl=0.; if(y>0.){ vec2 cp=d.xz/(y+.25)*1.3+vec2(3.1,1.7); cl=smoothstep(.42,.78,fbm(cp))*smoothstep(0.,.25,y); }
        float s=max(dot(d,normalize(sunDir)),0.);
        vec3 ccol=mix(hor*1.05,vec3(1.),.35)*(.78+.45*pow(s,3.)); c=mix(c,ccol,cl*.85); c+=sunCol*(pow(s,6.)*.35+pow(s,64.)*.55+pow(s,900.)*3.);
        if(stars>0.){ vec2 q=floor(d.xz/(d.y+1.2)*180.); float r=h(q); c+=vec3(step(.9965,r))*stars*smoothstep(.15,.5,y)*(.6+.4*h(q+3.)); }
        gl_FragColor=vec4(c,1.); }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  // ---- lights ----
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -26; sc.right = sc.top = 26; sc.near = 1; sc.far = 140; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  scene.fog = new THREE.FogExp2(0xcccccc, 0.01);
  // env map (neutral warm studio so molasses and steel get reflections)
  const envScene = new THREE.Scene();
  const eSky = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: {}, vertexShader: 'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v; void main(){ float y=normalize(v).y; vec3 c=mix(vec3(.45,.40,.34),vec3(.95,.88,.78),smoothstep(-.1,.4,y)); c=mix(c,vec3(.55,.68,.85),smoothstep(.4,1.,y)); gl_FragColor=vec4(c,1.); }' }));
  envScene.add(eSky);
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.4, 2.7), side: THREE.DoubleSide })); sb.position.set(-10, 12, 8); sb.lookAt(0, 0, 0); envScene.add(sb);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.03).texture;

  // ---- ground / street ----
  const cob = TX.cobble([2.4, 30]);
  const streetMat = new THREE.MeshStandardMaterial({ map: cob.map, bumpMap: cob.bump, bumpScale: 2.2, roughness: .85, color: 0xcfc4b8 });
  const street = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 150), streetMat); street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 25); street.receiveShadow = true; scene.add(street);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x6f6a62, roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const walkTex = TX.concrete([1, 60]);
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(2.2, .18, 150), new THREE.MeshStandardMaterial({ map: walkTex, roughness: .9, color: 0xc9c2b6 }));
    w.position.set(sx * 5.9, .09, 25); w.receiveShadow = true; w.castShadow = true; scene.add(w);
  }
  // tank yard (dirt) around the tank
  const yard = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshStandardMaterial({ color: 0x5b4f43, roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, .005, -36); yard.receiveShadow = true; scene.add(yard);
  const snow = new THREE.Group(); scene.add(snow); // winter-only details
  const summer = new THREE.Group(); scene.add(summer);

  // ---- buildings ----
  const FAC = {}; const getFac = (Hm, v, s) => FAC[Hm + '_' + v + '_' + s] ||= TX.facade(Hm, v, s);
  const bricksPlain = M(0x6c4636, { roughness: .95 });
  const buildings = [];
  const bMats = [];
  function makeBuilding(side, z, Hm, variant, depth = 8, name = '') {
    const g = new THREE.Group(); const f = getFac(Hm, variant, Math.abs(z) | 0);
    const fm = new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: .9 });
    bMats.push(fm);
    const mats = [bricksPlain, bricksPlain, bricksPlain, bricksPlain, bricksPlain, bricksPlain];
    mats[side < 0 ? 0 : 1] = fm; // face toward the street (+x for left side, -x for right side)
    const body = new THREE.Mesh(new THREE.BoxGeometry(8, Hm, depth), mats); body.position.set(side * 10.5, Hm / 2, z); body.castShadow = body.receiveShadow = true;
    // BoxGeometry face UV: on x faces u runs along z; facade is 8 wide so depth = 8 matches
    g.add(body);
    const cor = new THREE.Mesh(new THREE.BoxGeometry(8.6, .5, depth + .6), M(0xcfc3ae)); cor.position.set(side * 10.5, Hm + .25, z); cor.castShadow = true; g.add(cor);
    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(7.6, .12, depth - .4), M(0xe9edf2, { roughness: 1 })); roofSnow.position.set(side * 10.5, Hm + .56, z); snow.add(roofSnow);
    for (let k = 0; k < 2; k++) { const ch = new THREE.Mesh(new THREE.BoxGeometry(.9, 2.2, .9), bricksPlain); ch.position.set(side * (9 + rnd() * 3), Hm + 1.1, z + (rnd() - .5) * 5); ch.castShadow = true; g.add(ch); }
    // awning over the shopfront
    const aw = new THREE.Mesh(new THREE.BoxGeometry(1.1, .08, 7.2), M([0x2c4a3a, 0x6b2a2a, 0x2c3a5a][variant % 3])); aw.position.set(side * 6.55, 3.3, z); aw.rotation.z = side * -0.25; g.add(aw);
    scene.add(g); const b = { g, body, fm, z, side, Hm, f }; buildings.push(b); return b;
  }
  const hitB = {};
  for (let k = 0; k < 9; k++) for (const side of [-1, 1]) {
    const z = -12 + k * 8.2; const Hm = [10, 12, 14][(k + (side > 0 ? 1 : 0)) % 3];
    if (side > 0 && Math.abs(z - 20.2) < 4.2) continue; // the house that collapses is built separately
    makeBuilding(side, z, Hm, (k * 2 + (side > 0 ? 1 : 0)), 8);
  }
  // the right-hand house that gets crushed (lower + upper facade separate so the upper part can fall)
  {
    const z = 20.2, Hm = 12, side = 1, f = getFac(Hm, 2, 33), yb = 4.4;
    const mk = (y0, y1, crack) => {
      const t = (crack ? f.mapCracked : f.map).clone(); t.needsUpdate = true; t.repeat.set(1, (y1 - y0) / Hm); t.offset.set(0, y0 / Hm);
      const e = f.emissive.clone(); e.needsUpdate = true; e.repeat.copy(t.repeat); e.offset.copy(t.offset);
      const fm = new THREE.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0, roughness: .9 }); bMats.push(fm);
      const mats = [bricksPlain, fm, bricksPlain, bricksPlain, bricksPlain, bricksPlain];
      const m = new THREE.Mesh(new THREE.BoxGeometry(8, y1 - y0, 8), mats); m.castShadow = m.receiveShadow = true; return { m, fm };
    };
    hitB.lowCrackTex = null;
    const lo = mk(0, yb, false), up = mk(yb, Hm, false);
    const pivot = new THREE.Group(); pivot.position.set(10.5 - 4, yb, z); // pivot at inner-bottom edge of the upper block
    up.m.position.set(4, (Hm - yb) / 2, 0); pivot.add(up.m);
    lo.m.position.set(10.5, yb / 2, z);
    scene.add(lo.m, pivot);
    const cor = new THREE.Mesh(new THREE.BoxGeometry(8.6, .5, 8.6), M(0xcfc3ae)); cor.position.set(4, Hm - yb + .25, 0); pivot.add(cor);
    Object.assign(hitB, { lo, up, pivot, z, Hm, yb, f });
    const rm = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 8), M(0x3a2c26)); rm.position.set(14.5, 2, z); scene.add(rm); // back lean-to so it is not hollow
    hitB.back = rm;
    // bricks
    const n = 160, ib = new THREE.InstancedMesh(new THREE.BoxGeometry(.32, .16, .16), M(0x8a4030, { roughness: .9 }), n); ib.castShadow = true; ib.frustumCulled = false; scene.add(ib);
    const r = mulberry(9); hitB.bricks = Array.from({ length: n }, () => ({ p: [10.2 - r() * 3.5, yb + r() * (Hm - yb), z + (r() - .5) * 8], v: [-(2 + r() * 7), 1.5 + r() * 5, (r() - .5) * 5], w: [r() * 6, r() * 6, r() * 6] })); hitB.ib = ib;
  }
  // lamps
  const lamps = [];
  for (let k = 0; k < 8; k++) for (const sx of [-1, 1]) {
    const z = -8 + k * 11 + (sx > 0 ? 5 : 0), g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 4.2, 8), M(0x1d1f22, { metalness: .6, roughness: .5 })); post.position.y = 2.1; post.castShadow = true; g.add(post);
    const lm = new THREE.MeshStandardMaterial({ color: 0xffe9b8, emissive: 0xffc46a, emissiveIntensity: 0, roughness: .3 });
    const lant = new THREE.Mesh(new THREE.BoxGeometry(.32, .45, .32), lm); lant.position.y = 4.4; g.add(lant);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.3, .25, 4), M(0x1d1f22)); cap.position.y = 4.8; cap.rotation.y = Math.PI / 4; g.add(cap);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowTex(), color: 0xffb35a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); gl.scale.set(3.2, 3.2, 1); gl.position.y = 4.4; g.add(gl);
    g.position.set(sx * 4.95, 0, z); scene.add(g); lamps.push({ lm, gl });
  }
  // trees (bare in winter, leafy in summer)
  const barkM = M(0x3b2e25), leafM = new THREE.MeshStandardMaterial({ color: 0x4f7a34, roughness: .9 });
  for (let k = 0; k < 7; k++) for (const sx of [-1, 1]) {
    const z = -2 + k * 12 + (sx > 0 ? 6 : 0), g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 3.4, 8), barkM); tr.position.y = 1.7; tr.castShadow = true; g.add(tr);
    for (let b = 0; b < 5; b++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(.03, .07, 1.8, 5), barkM); br.position.set(Math.cos(b * 1.3) * .4, 3.5, Math.sin(b * 1.3) * .4); br.rotation.set(Math.sin(b * 1.3) * .7, 0, -Math.cos(b * 1.3) * .7); g.add(br); }
    const lv = new THREE.Group(); for (let b = 0; b < 7; b++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + rnd() * .6, 1), leafM); s.position.set((rnd() - .5) * 2, 3.6 + rnd() * 1.6, (rnd() - .5) * 2); s.castShadow = true; lv.add(s); } g.add(lv); lv.userData.leaf = true;
    g.position.set(sx * 5.3, 0, z); scene.add(g); g.userData.lv = lv;
    (W.trees ||= []).push(g);
  }
  // plaque (memorial)
  const plaque = new THREE.Group();
  { const stone = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, .3), M(0x6d6a66, { roughness: .6 })); stone.position.y = .55; plaque.add(stone);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.0, .6, .06), M(0xb48a4a, { metalness: .8, roughness: .35 })); plate.position.set(0, .65, .17); plaque.add(plate); plaque.position.set(-6.2, .18, 5); plaque.rotation.y = .3; scene.add(plaque); }

  // ---- tank ----
  const steel = TX.steelTex();
  const tankMat = new THREE.MeshStandardMaterial({ map: steel, color: 0xd2d5d8, metalness: .55, roughness: .5, side: THREE.DoubleSide, envMapIntensity: 1.4, emissive: 0x2a2724, emissiveIntensity: 1.0 });
  const NP = 24, dth = tau / NP; const panels = [];
  const tankG = new THREE.Group(); tankG.position.set(TANK.x, 0, TANK.z); scene.add(tankG);
  for (let i = 0; i < NP; i++) {
    const th = i * dth, pivot = new THREE.Group();
    pivot.position.set(TANK.R * Math.sin(th), 0, TANK.R * Math.cos(th)); pivot.rotation.y = th;
    const geo = new THREE.CylinderGeometry(TANK.R, TANK.R, TANK.H, 4, 1, true, Math.PI / 2 * 0 - dth / 2 + Math.PI * 0, dth);
    const mesh = new THREE.Mesh(geo, tankMat); mesh.position.set(0, TANK.H / 2, -TANK.R); mesh.castShadow = mesh.receiveShadow = true;
    // CylinderGeometry thetaStart measured from +z toward +x: panel centred on local +z
    pivot.add(mesh); tankG.add(pivot);
    const r = mulberry(300 + i), ang = Math.abs(((th + Math.PI) % tau) - Math.PI); // 0 = street-facing
    const front = ang < 1.5;
    panels.push({ pivot, th, ang, front, delay: front ? 0.05 + ang * 0.12 + r() * 0.08 : 0.3 + (ang - 1.5) * 0.22 + r() * 0.2, vout: front ? 9 + r() * 9 : 3 + r() * 3, vup: 4 + r() * 6, tumble: (0.9 + r() * 0.6) * (r() < .5 ? 1 : 1), peel: 0.9 + r() * 0.5, sp: (r() - .5) * 1.2, base: pivot.position.clone() });
  }
  for (const y of [3, 6.5, 10, 12.9]) { const b = new THREE.Mesh(new THREE.TorusGeometry(TANK.R + .08, .12, 6, 64), M(0x4a4d51, { metalness: .8, roughness: .4 })); b.rotation.x = Math.PI / 2; b.position.y = y; b.castShadow = true; b.userData.band = y; tankG.add(b); (W.bands ||= []).push(b); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(TANK.R + .15, 1.6, 48), tankMat); roof.position.y = TANK.H + .8; roof.castShadow = true; tankG.add(roof);
  const ladder = new THREE.Mesh(new THREE.BoxGeometry(.5, TANK.H, .08), M(0x30343a, { metalness: .6 })); ladder.position.set(0, TANK.H / 2, TANK.R + .15); tankG.add(ladder);
  // leak stains on the intact tank
  const leaks = [];
  for (let k = 0; k < 16; k++) {
    const th = (-1.0 + k * 0.13) + 0.0; const g = new THREE.Group();
    const L = 2.5 + rnd() * 7; const st = new THREE.Mesh(new THREE.PlaneGeometry(.2 + rnd() * .38, L), new THREE.MeshStandardMaterial({ color: 0x4a2008, roughness: .12, metalness: .0, transparent: true, opacity: .95, side: THREE.DoubleSide }));
    st.position.set(0, -L / 2, 0); g.add(st);
    const dr = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0x4a2209, roughness: .1 })); dr.userData.L = L; g.add(dr);
    g.position.set((TANK.R + .03) * Math.sin(th), 3 + rnd() * 8, (TANK.R + .03) * Math.cos(th)); g.rotation.y = th; tankG.add(g); leaks.push({ g, st, dr, L, ph: rnd() * 6 });
  }
  W.leaks = leaks;

  // ---- molasses wave mesh ----
  const NX = 70, NZ = 230, XMIN = -17, XMAX = 17;
  const wgeo = new THREE.BufferGeometry();
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), col = new Float32Array((NX + 1) * (NZ + 1) * 3), nrm = new Float32Array(pos.length);
  const idx = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  wgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); wgeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); wgeo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); wgeo.setIndex(idx);
  const molM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, metalness: 0, clearcoat: .6, clearcoatRoughness: .14, envMapIntensity: .12, emissive: 0x200a02, emissiveIntensity: .4, specularIntensity: .6 });
  const wave = new THREE.Mesh(wgeo, molM); wave.castShadow = true; wave.receiveShadow = true; wave.frustumCulled = false; scene.add(wave);
  const cDeep = new THREE.Color(0x1f0b03), cMid = new THREE.Color(0x3a1606), cThin = new THREE.Color(0x9c531a), tmpC = new THREE.Color();
  function updateWave(S) {
    if (S <= 0) { wave.visible = false; return; } wave.visible = true;
    const zfront = zf0(S) + 4, zmin = -52, L = zfront - zmin;
    for (let j = 0; j <= NZ; j++) {
      const t = j / NZ, z0 = zfront - L * Math.pow(t, 1.35);
      for (let i = 0; i <= NX; i++) {
        const x = XMIN + (XMAX - XMIN) * i / NX; const h = H(x, z0, S); const head = out.head;
        const rip = h > 0.05 ? 0.16 * Math.sin(x * 1.3 + z0 * 0.7 - S * .8) * Math.min(1, head / 3) +  0.09 * Math.sin(x * 2.3 + z0 * 1.1 - S * 2.2) * Math.min(1, h) + 0.05 * Math.sin(x * 5.1 - z0 * 2.7 + S * 1.3) * Math.min(1, h) : 0;
        const vi = (j * (NX + 1) + i) * 3;
        pos[vi] = x + (h > .3 ? 0.18 * Math.sin(z0 * .8 + x) * head * .2 : 0); pos[vi + 1] = h + rip + (h > 0.01 ? 0.01 : -0.05); pos[vi + 2] = z0 + 0.16 * head + 0.1 * h * 0;
        const thin = 1 - clamp(h / 2.2); tmpC.copy(cDeep).lerp(cMid, clamp(h / 5)).lerp(cThin, thin * thin * 0.75 + clamp(head / 7) * 0.12);
        col[vi] = tmpC.r; col[vi + 1] = tmpC.g; col[vi + 2] = tmpC.b;
      }
    }
    wgeo.attributes.position.needsUpdate = true; wgeo.attributes.color.needsUpdate = true; wgeo.computeVertexNormals();
  }
  W.updateWave = updateWave;
  // contact skirt: darker wet ring is skipped; spray droplets
  const NS = 220, spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0x3a1a08, roughness: .12, clearcoat: 1, envMapIntensity: 1.6 }), NS); spray.castShadow = true; spray.frustumCulled = false; scene.add(spray);
  const sprayP = Array.from({ length: NS }, (_, i) => { const r = mulberry(500 + i); const ts = 0.1 + r() * 9; return { ts, x: (r() - .5) * 11, vx: (r() - .5) * 4, vy: 2.5 + r() * 6.5, vz: 4 + r() * 8, s: .03 + r() * r() * .16, life: 0.9 + r() * 1.1 }; });
  // rivets
  const NR = 70, riv = new THREE.InstancedMesh(new THREE.SphereGeometry(.14, 8, 6), M(0xb0b4b8, { metalness: .9, roughness: .3 }), NR); riv.frustumCulled = false; scene.add(riv);
  const rivP = Array.from({ length: NR }, (_, i) => { const r = mulberry(900 + i), th = (r() - .5) * 3.2; return { th, y: 1 + r() * 11, v: 14 + r() * 22, up: 2 + r() * 12, d: r() * .5 }; });
  const dummy = new THREE.Object3D();

  // ---- people ----
  const COATS = [0x3b4a5c, 0x5a3e2b, 0x4a4a46, 0x6b2f2a, 0x2f4a3b, 0x7a6a4a, 0x3a3340, 0x8a7f6c];
  const HATS = ['cap', 'bowler', 'none', 'cap', 'bowler', 'scarf'];
  const SKIN = [0xf0c8a0, 0xd9a273, 0xc58c5e, 0xf3d2b3];
  function limb(len, r0, mat) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(r0, len - 2 * r0, 4, 8), mat); m.position.y = -len / 2; m.castShadow = true; g.add(m); return g; }
  function person(i) {
    const r = mulberry(40 + i), coat = M(COATS[Math.floor(r() * COATS.length)], { roughness: .85 }), pants = M(0x2a2a2e, { roughness: .9 }), skin = M(SKIN[Math.floor(r() * 4)], { roughness: .65 });
    const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
    const sc = .93 + r() * .14; g.scale.setScalar(sc);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .42, 4, 10), coat); torso.position.y = 1.22; torso.scale.z = .72; torso.castShadow = true; root.add(torso);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.22, .27, .34, 10), coat); skirt.position.y = .98; skirt.castShadow = true; root.add(skirt);
    const neck = new THREE.Group(); neck.position.y = 1.55; root.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), skin); head.position.y = .2; head.castShadow = true; neck.add(head);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x111111 });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), eyeM); e.position.set(sx * .08, .23, .17); neck.add(e); const br = new THREE.Mesh(new THREE.BoxGeometry(.09, .016, .02), eyeM); br.position.set(sx * .075, .29, .185); br.rotation.z = -sx * .35; neck.add(br); }
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(.038, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3a0f10 })); mouth.position.set(0, .12, .185); mouth.scale.set(1.2, .35, .5); neck.add(mouth);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 5), skin); nose.position.set(0, .18, .2); neck.add(nose);
    const hat = HATS[Math.floor(r() * HATS.length)];
    if (hat === 'cap') { const c = new THREE.Mesh(new THREE.SphereGeometry(.215, 14, 8, 0, tau, 0, Math.PI / 2), M(0x34302c)); c.position.y = .27; neck.add(c); const b = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, .13), M(0x2a2622)); b.position.set(0, .28, .2); neck.add(b); }
    else if (hat === 'bowler') { const c = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 8, 0, tau, 0, Math.PI / 2), M(0x1d1c1c)); c.position.y = .32; neck.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .02, 16), M(0x1d1c1c)); b.position.y = .31; neck.add(b); }
    else if (hat === 'scarf') { const s = new THREE.Mesh(new THREE.TorusGeometry(.17, .05, 6, 14), M(0xb23a2a)); s.rotation.x = Math.PI / 2; s.position.y = .02; neck.add(s); }
    const sh = {}, el = {}, hip = {}, kn = {};
    for (const s of [-1, 1]) {
      const a = limb(.32, .06, coat); a.position.set(s * .27, 1.46, 0); root.add(a); const f = limb(.3, .05, skin); f.position.y = -.32; a.add(f); sh[s] = a; el[s] = f;
      const l = limb(.5, .085, pants); l.position.set(s * .1, .96, 0); root.add(l); const sk = limb(.48, .07, pants); sk.position.y = -.5; l.add(sk); const ft = new THREE.Mesh(new THREE.BoxGeometry(.11, .07, .26), M(0x1a1512)); ft.position.set(0, -.47, .06); sk.add(ft); hip[s] = l; kn[s] = sk;
    }
    return { g, root, neck, mouth, sh, el, hip, kn, sc };
  }
  function pose(P, mode, ph, h, S) {
    const { root, neck, sh, el, hip, kn, mouth } = P; let a = Math.sin(ph), b = Math.sin(ph + Math.PI);
    root.rotation.set(0, 0, 0); root.position.y = 0; neck.rotation.set(0, 0, 0); mouth.scale.y = .35;
    if (mode === 0) { // walk
      hip[-1].rotation.x = -a * .5; hip[1].rotation.x = -b * .5; kn[-1].rotation.x = Math.max(0, a) * .6; kn[1].rotation.x = Math.max(0, b) * .6;
      sh[-1].rotation.x = b * .45; sh[1].rotation.x = a * .45; el[-1].rotation.x = -.2; el[1].rotation.x = -.2; root.position.y = Math.abs(a) * .03;
    } else if (mode === 1) { // run
      hip[-1].rotation.x = -a * 1.0; hip[1].rotation.x = -b * 1.0; kn[-1].rotation.x = (Math.max(0, a) * 1.5 + .2); kn[1].rotation.x = (Math.max(0, b) * 1.5 + .2);
      sh[-1].rotation.x = b * 1.0; sh[1].rotation.x = a * 1.0; el[-1].rotation.x = -1.5; el[1].rotation.x = -1.5;
      root.rotation.x = .28; root.position.y = Math.abs(a) * .1; mouth.scale.y = 1.6; neck.rotation.x = -.15;
    } else { // stuck / struggling in the thick stuff
      const w = Math.sin(S * 3.2 + ph) * .5;
      hip[-1].rotation.x = -.5 + w * .3; hip[1].rotation.x = .3 - w * .3; kn[-1].rotation.x = .7; kn[1].rotation.x = .3 + w * .2;
      sh[-1].rotation.x = -2.5 + w; sh[1].rotation.x = -2.3 - w; sh[-1].rotation.z = -.3; sh[1].rotation.z = .3; el[-1].rotation.x = -.3; el[1].rotation.x = -.3;
      root.rotation.x = .45 + w * .1; mouth.scale.y = 2.2; neck.rotation.x = -.35;
    }
    if (mode !== 2) { sh[-1].rotation.z = 0; sh[1].rotation.z = 0; }
  }
  const people = []; for (let i = 0; i < N_PEOPLE; i++) { const P = person(i); scene.add(P.g); people.push(P); }
  const armUp = []; for (let i = 0; i < N_PEOPLE; i++) { const P = new THREE.Group(); const skinM = M(0xc99b74); const arm = limb(.85, .06, skinM); arm.rotation.z = 0; arm.position.y = .85; arm.children[0].position.y = -.425; arm.rotation.x = Math.PI; arm.position.y = 0; P.add(arm); const hand = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), skinM); hand.position.y = .88; P.add(hand); P.visible = false; scene.add(P); armUp.push(P); }

  // ---- horse + cart ----
  const HC = new THREE.Group(); scene.add(HC); const horse = {};
  {
    const hb = M(0x6a4128, { roughness: .8 }), mane = M(0x1f1510, { roughness: .9 }), wood = M(0x7a5a3a), iron = M(0x222222, { metalness: .7, roughness: .5 });
    const hg = new THREE.Group(); hg.position.set(0, 0, 1.9); HC.add(hg); horse.g = hg;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.5, 1.5, 6, 12), hb); body.rotation.x = Math.PI / 2; body.position.y = 1.5; body.castShadow = true; hg.add(body);
    const neck = new THREE.Group(); neck.position.set(0, 1.85, .95); hg.add(neck); horse.neck = neck;
    const nk = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .85, 4, 8), hb); nk.position.set(0, .35, .25); nk.rotation.x = .55; nk.castShadow = true; neck.add(nk);
    const hd = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .55, 4, 8), hb); hd.position.set(0, .85, .6); hd.rotation.x = 1.0; hd.castShadow = true; neck.add(hd);
    const mn = new THREE.Mesh(new THREE.BoxGeometry(.08, .75, .2), mane); mn.position.set(0, .48, .05); mn.rotation.x = .55; neck.add(mn);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 5), hb); e.position.set(sx * .1, 1.1, .35); neck.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0x050505 })); ey.position.set(sx * .15, .93, .6); neck.add(ey); }
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .7, 4, 6), mane); tail.position.set(0, 1.35, -1.1); tail.rotation.x = -.35; hg.add(tail); horse.tail = tail;
    horse.legs = [];
    for (const [sx, sz] of [[-1, .75], [1, .75], [-1, -.75], [1, -.75]]) { const lg = limb(1.15, .09, hb); lg.position.set(sx * .3, 1.2, sz); lg.castShadow = true; const lw = limb(.5, .07, hb); lw.position.y = -.62; lg.add(lw); const hf = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .1, 8), iron); hf.position.y = -.52; lw.add(hf); hg.add(lg); horse.legs.push(lg); }
    // shafts + cart
    for (const sx of [-1, 1]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 3.2), wood); sh.position.set(sx * .55, 1.1, -.3); HC.add(sh); }
    const cart = new THREE.Group(); cart.position.set(0, 0, -2.6); HC.add(cart); horse.cart = cart;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, .12, 2.6), wood); bed.position.y = 1.0; bed.castShadow = true; cart.add(bed);
    for (const [w, h, d, x, y, z] of [[.08, .6, 2.6, -.75, 1.35, 0], [.08, .6, 2.6, .75, 1.35, 0], [1.5, .6, .08, 0, 1.35, -1.3]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); s.position.set(x, y, z); s.castShadow = true; cart.add(s); }
    for (const sx of [-1, 1]) { const wh = new THREE.Group(); wh.position.set(sx * .85, .62, .1); const rim = new THREE.Mesh(new THREE.TorusGeometry(.6, .05, 8, 24), iron); rim.rotation.y = Math.PI / 2; wh.add(rim); for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.15, .05), wood); sp.rotation.x = k * Math.PI / 6; wh.add(sp); } wh.castShadow = true; cart.add(wh); (horse.wheels ||= []).push(wh); }
    for (let k = 0; k < 4; k++) { const cr = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .5), M(0x9a6b3c)); cr.position.set(((k % 2) - .5) * .6, 1.4 + (k > 1 ? .5 : 0), -.4 + (k > 1 ? 0 : 0.2)); cr.castShadow = true; cart.add(cr); const bar = new THREE.Mesh(new THREE.BoxGeometry(.52, .06, .52), wood); bar.position.copy(cr.position); cart.add(bar); }
    HC.userData.base = new THREE.Vector3(-2.2, 0, 11);
  }
  const cartTf = frontTime(11 + 1) ;

  // ---- orbs (memorial lights) ----
  const orbs = []; const gtex = TX.glowTex();
  for (let i = 0; i < 21; i++) {
    const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); g.add(core);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: 0xffb04a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); gl.scale.set(1.9, 1.9, 1); g.add(gl); g.visible = false; scene.add(g); orbs.push({ g, core, gl });
  }
  // golden motes (modern day "sweet air")
  const NM = 260, motes = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: .8, fog: false }), NM); motes.frustumCulled = false; scene.add(motes);
  const moteP = Array.from({ length: NM }, (_, i) => { const r = mulberry(1300 + i); return { x: (r() - .5) * 14, y: r() * 6, z: r() * 100 - 20, ph: r() * 6, sp: .1 + r() * .25 }; });
  // snow flurries (winter)
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 4, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .0 }), 1); flakes.visible = false; scene.add(flakes);

  // ============ state update ============
  const base = { sunDir: new THREE.Vector3(), c: new THREE.Color() };
  W.apply = function (opt) {
    const { S = 0, T = 0, preset = 'overcast', mode = '1919', orbMode = null, camPos } = opt;
    const P = PRESETS[preset];
    skyU.top.value.set(P.top); skyU.mid.value.set(P.mid); skyU.hor.value.set(P.hor); skyU.sunDir.value.set(...P.sunDir).normalize(); skyU.sunCol.value.set(P.sun).multiplyScalar(preset === 'dusk' ? .9 : .5); skyU.stars.value = preset === 'dusk' ? 0.9 : 0;
    sky.position.copy(camPos);
    hemi.color.set(P.hemi[0]); hemi.groundColor.set(P.hemi[1]); hemi.intensity = P.hemi[2];
    sun.color.set(P.sun); sun.intensity = P.sunI; scene.environmentIntensity = P.env;
    const sd = new THREE.Vector3(...P.sunDir).normalize(); const look = opt.lookAt || new THREE.Vector3(0, 0, 0);
    sun.target.position.copy(look); sun.position.copy(look).addScaledVector(sd, 70); sun.target.updateMatrixWorld();
    scene.fog.color.set(P.fog); scene.fog.density = P.fogD;
    groundMat.color.set(mode === '1919' ? 0x7a756e : 0x6f7a55);
    const modern = mode !== '1919';
    snow.visible = !modern; summer.visible = modern;
    for (const t of W.trees) { t.userData.lv.visible = modern; }
    plaque.visible = modern;
    for (const b of bMats) b.emissiveIntensity = P.lit * 0.9;
    for (const l of lamps) { l.lm.emissiveIntensity = 0.3 + P.lit * 2.5; l.gl.material.opacity = 0.18 + P.lit * 0.65; }
    // --- tank ---
    tankG.visible = !modern; tankG.position.set(TANK.x + (S < 0 && S > -2.2 ? Math.sin(T * 61) * .035 * sstep(-2.2, 0, S) : 0), 0, TANK.z + (S < 0 && S > -2.2 ? Math.cos(T * 53) * .03 * sstep(-2.2, 0, S) : 0));
    for (const p of panels) {
      const dt = Math.max(0, S - p.delay); const pv = p.pivot; pv.position.copy(p.base); pv.rotation.set(0, p.th, 0); pv.visible = !modern || true;
      if (S > p.delay) {
        if (p.front) {
          const k = 1.4, tl = (p.vup + Math.sqrt(p.vup * p.vup)) / 4.9; const t = Math.min(dt, tl);
          const hdist = p.vout * (1 - Math.exp(-k * dt)) / k, y = p.vup * t - 2.45 * t * t;
          const dirx = Math.sin(p.th), dirz = Math.cos(p.th);
          pv.position.set(p.base.x + dirx * hdist * 0.9, Math.max(0.02, y), p.base.z + dirz * hdist);
          pv.rotateX(clamp(dt / tl) * (1.2 + p.tumble) + 0.0); pv.rotateY(p.sp * clamp(dt / tl));
        } else { pv.rotateX(p.peel * sstep(0, 1.1, dt) * 0.95); }
      }
    }
    roof.visible = S < 0.35; roof.position.y = TANK.H + .8 + Math.max(0, S) * 6; roof.rotation.z = Math.max(0, S) * 1.2;
    for (const b of W.bands) { b.visible = S < 0.25; }
    ladder.visible = S < 0.5;
    // leaks only before burst
    for (const lk of leaks) { lk.g.visible = S < 0 && S > -300 && opt.leakVis; if (lk.g.visible) { const t = (T * .35 + lk.ph) % 1; lk.dr.position.y = -lk.L * t; lk.dr.scale.setScalar(.8 + .4 * Math.sin(T * 5 + lk.ph)); } }
    // wave
    if (modern) wave.visible = false; else updateWave(S);
    // spray
    spray.visible = !modern && S > .1;
    if (spray.visible) for (let i = 0; i < NS; i++) {
      const p = sprayP[i], t = S - p.ts; if (t < 0 || t > p.life) { dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.0001); } else {
        const zf = zf0(p.ts) , x = p.x * (0.4 + 0.6 * clamp(p.ts / 3)); const o = Math.max(0, 1 - t / p.life);
        dummy.position.set(x + p.vx * t, 0.8 + p.vy * t * 0.8 - 4.9 * t * t, zf + p.vz * t * (zfDot(p.ts) / 14 + .2) * 0.8); dummy.scale.setScalar(p.s * (0.4 + .6 * o)); }
      dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); spray.setMatrixAt(i, dummy.matrix);
    }
    spray.instanceMatrix.needsUpdate = true;
    // rivets
    riv.visible = !modern && S > 0 && S < 3;
    if (riv.visible) for (let i = 0; i < NR; i++) { const r = rivP[i], t = Math.max(0, S - r.d * .5); const th = r.th; dummy.position.set((TANK.R) * Math.sin(th) + Math.sin(th) * r.v * t, r.y + r.up * t - 4.9 * t * t, TANK.z + TANK.R * Math.cos(th) + Math.cos(th) * r.v * t); dummy.scale.setScalar(Math.max(.01, 1 - t * .3)); dummy.updateMatrix(); riv.setMatrixAt(i, dummy.matrix); }
    riv.instanceMatrix.needsUpdate = true;
    // people
    const show1919 = !modern;
    for (let i = 0; i < N_PEOPLE; i++) {
      const P = people[i], a = personAt(i, Math.max(S, -8)), g = P.g;
      let wz = a.z, wx = a.x; if (S < -8) { wz = ((a.z + (S + 8) * (crowd[i].rows[0] ? 1.3 : 0)) ); }
      g.visible = show1919 && S > -40 && S < 40 && a.mode !== 3 || (show1919 && a.mode === 3 && a.h < 2.6 && false);
      g.position.set(wx, 0, wz); g.rotation.y = a.yaw;
      // hide when buried; show people sunk as heads vanish under surface naturally
      g.visible = show1919 && S > -40;
      pose(P, a.mode === 3 ? 2 : a.mode, a.phase, a.h, S);
      // buried hand sign
      const au = armUp[i], bur = crowd[i].bur;
      au.visible = show1919 && bur > -.5 && S > bur + .3 && S < bur + 9 && (i % 2 === 0 || i === 0);
      if (au.visible) { H(wx, wz, S); const hs = out.h; const sink = sstep(bur + 4, bur + 9, S); au.position.set(wx, hs - .1 - sink * .9 + .2 + (1 - sstep(bur + .3, bur + 1.2, S)) * -.6, wz); au.rotation.set(0, i, .12 * Math.sin(S * 2 + i)); }
      if (a.mode === 3) { g.position.y = -0.02; }
    }
    // horse + cart
    HC.visible = show1919; if (show1919) {
      const tf = frontTime(HC.userData.base.z + 0.5), dt = S - tf; const b = HC.userData.base; const rear = sstep(tf - 2.4, tf - 1.4, S) * (1 - sstep(tf - 1.4, tf - .3, S));
      let zz = b.z, roll = 0, sink = 0;
      if (S > tf - .5) { const k = sstep(tf - .5, tf + 1.2, S); roll = k * 1.35; zz += 2.5 * k; sink = k * .55; }
      HC.position.set(b.x + (S > tf ? 0.5 * Math.min(1, dt) : 0), -sink, zz); HC.rotation.set(0, Math.PI, 0); // facing +z? model faces +z; rotate so horse faces +z? keep: horse at +z of cart
      HC.rotation.y = 0; HC.rotation.z = roll * .9; HC.rotation.x = 0;
      horse.g.rotation.x = -rear * .6; horse.neck.rotation.x = rear * .5 - (S > tf ? .4 : 0) + .05 * Math.sin(T * 2);
      const gallop = S > tf - 1.5 && S < tf + 1.6 ? Math.sin(S * 14) * .9 : 0; horse.legs.forEach((l, k) => l.rotation.x = (k % 2 ? 1 : -1) * gallop + (S > tf ? .4 : 0));
      horse.tail.rotation.x = -.35 - rear * .4 + .1 * Math.sin(T * 3);
      for (const w of horse.wheels) w.rotation.x = -(Math.max(0, S - (tf - 1.5)) * 2.6) * (S < tf + 1.6 ? 1 : 0);
      horse.cart.rotation.z = sstep(tf - .2, tf + 1.6, S) * .55; horse.cart.rotation.x = -sstep(tf, tf + 2, S) * .25;
    }
    // collapsing house
    {
      const tc = 5.6, k = sstep(tc, tc + 2.6, S), cracked = S > tc - 1.2;
      for (const part of [hitB.lo, hitB.up]) part.fm.map = part === hitB.lo ? cacheTex(part, cracked, 0) : cacheTex(part, cracked, 1);
      hitB.pivot.rotation.z = show1919 ? k * 1.05 : 0; hitB.pivot.position.y = hitB.yb - k * .8; hitB.pivot.position.x = 10.5 - 4 - k * 1.2;
      hitB.lo.m.rotation.z = k * .09; hitB.lo.m.position.y = hitB.yb / 2 - k * .25;
      hitB.ib.visible = show1919 && S > tc + .6;
      if (hitB.ib.visible) for (let i = 0; i < hitB.bricks.length; i++) { const b = hitB.bricks[i], t = Math.max(0, S - tc - .6); const y = Math.max(.12, b.p[1] + b.v[1] * t - 4.9 * t * t); const f = y > .13 ? 1 : 0; dummy.position.set(b.p[0] + b.v[0] * Math.min(t, 1.6), y, b.p[2] + b.v[2] * Math.min(t, 1.6)); dummy.rotation.set(b.w[0] * t * f, b.w[1] * t * f, b.w[2] * t * f); dummy.scale.setScalar(1); dummy.updateMatrix(); hitB.ib.setMatrixAt(i, dummy.matrix); }
      hitB.ib.instanceMatrix.needsUpdate = true;
    }
    // orbs
    for (let i = 0; i < orbs.length; i++) { const o = orbs[i]; if (!orbMode) { o.g.visible = false; continue; } const to = T - (orbMode.t0 + i * orbMode.dt); o.g.visible = to > 0; if (!o.g.visible) continue;
      const a = i * 2.399, rr = orbMode.spread * (.4 + ((i * 7) % 11) / 11 * .6), cx = orbMode.cx + Math.cos(a) * rr * orbMode.sx, cz = orbMode.cz + Math.sin(a) * rr + (i - 10) * orbMode.line;
      const rise = orbMode.y0 + orbMode.v * to + .08 * to * to; o.g.position.set(cx + Math.sin(to * .7 + i) * .4, rise, cz);
      const fi = clamp(to / .6), s = fi * (1 + .12 * Math.sin(T * 6 + i)); o.core.scale.setScalar(s); o.gl.scale.setScalar(1.9 * s * orbMode.size); o.gl.material.opacity = fi * .95; }
    // motes
    motes.visible = modern || (opt.motes === true);
    if (motes.visible) for (let i = 0; i < NM; i++) { const m = moteP[i]; dummy.position.set(m.x + Math.sin(T * m.sp + m.ph) * 1.2, (m.y + T * m.sp * .6) % 6.5 + .2, m.z + Math.cos(T * m.sp * .8 + m.ph) * 1.2); dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); motes.setMatrixAt(i, dummy.matrix); }
    motes.instanceMatrix.needsUpdate = true;
    return P;
  };
  const ctex = new Map();
  function cacheTex(part, cracked, which) {
    const key = which + (cracked ? 'c' : 'n'); if (!ctex.has(key)) { const t = (cracked ? hitB.f.mapCracked : hitB.f.map).clone(); t.needsUpdate = true; const old = part.fm.map; t.repeat.copy(old.repeat); t.offset.copy(old.offset); ctex.set(key, t); } return ctex.get(key);
  }
  W.scene = scene; W.hitB = hitB; W.people = people; W.sun = sun; W.lamps = lamps;
  return W;
}
