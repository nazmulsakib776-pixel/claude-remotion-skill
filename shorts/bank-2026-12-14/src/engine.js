import * as THREE from 'three';
import * as K from './kit.js';
import { outlineGroup } from './kit2.js';
const W = 1080, H = 1920;
const params = new URLSearchParams(location.search);
const slug = params.get('v');
const REN_SCALE = Number(params.get('s') || 1);

const data = await (await fetch(`./data/${slug}.json`)).json();
const mod = await import(`./videos/${slug}.js`);
const STYLE = mod.style || 'cartoon';          // 'cartoon' | 'zachd'
K.cfg.toon = STYLE === 'cartoon';
document.body.classList.add(STYLE);
await document.fonts.load("800 66px BN", 'আ');
await document.fonts.ready;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W * REN_SCALE, H * REN_SCALE);
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = STYLE === 'zachd' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
renderer.toneMappingExposure = 1.05;
if (STYLE === 'zachd') { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 2000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(30, 50, 25); scene.add(sun); scene.add(sun.target);
if (STYLE === 'zachd') {
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -24; c.right = c.top = 24; c.near = 1; c.far = 160;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
}
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x4a90d9) }, bot: { value: new THREE.Color(0xf6d8a0) } },
  vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.12,0.,1.); gl_FragColor = vec4(mix(bot, top, pow(h,.7)),1.0);} '
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), skyMat); scene.add(sky);

const ctx = { THREE, scene, data, W, H, STYLE };
const shots = mod.build(ctx);   // [{s0,g,env,update,cam,ripples,cta}]
const S = data.sentences, DUR = data.duration;
shots.forEach(sh => {
  sh.t0 = (sh.s0 === 0 ? 0 : S[sh.s0].start - 0.14) + (sh.off || 0); sh.g.visible = false; scene.add(sh.g);
  if (STYLE === 'cartoon') outlineGroup(sh.g);
  else sh.g.traverse(o => { if (o.isMesh && !o.userData.noShadow && o.material && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
});
for (let i = 0; i < shots.length - 1; i++) shots[i].t1 = shots[i + 1].t0;
shots[shots.length - 1].t1 = DUR;

// ---------- subtitles: one line, word-by-word gold highlight ----------
const subEl = document.getElementById('sub');
const meas = document.createElement('canvas').getContext('2d'); meas.font = "800 66px BN";
const MAXW = 900, SP = 0.32 * 66;
const chunks = [];
S.forEach((s) => {
  let cur = [], w = 0;
  s.words.forEach((wd) => {
    const lw = meas.measureText(wd.word).width + SP;
    if (cur.length && w + lw > MAXW) { chunks.push(cur); cur = []; w = 0; }
    cur.push(wd); w += lw;
  });
  if (cur.length) chunks.push(cur);
});
let lastChunk = -2;
function subtitles(t) {
  let ci = -1;
  for (let i = 0; i < chunks.length; i++) { if (t >= chunks[i][0].start - 0.02) ci = i; else break; }
  if (ci < 0) { subEl.innerHTML = ''; lastChunk = -2; return; }
  const ch = chunks[ci];
  if (t > ch[ch.length - 1].end + 0.9 || t > DUR - 0.35) { subEl.innerHTML = ''; lastChunk = -2; return; }
  let cw = -1;
  ch.forEach((w, i) => { if (t >= w.start - 0.02) cw = i; });
  const key = ci * 100 + cw;
  if (key === lastChunk) return; lastChunk = key;
  subEl.innerHTML = ch.map((w, i) => `<span class="${i === cw ? 'cur' : ''}">${w.word}</span>`).join('');
}

const fadeEl = document.getElementById('fade'), rip = document.getElementById('ripple'), cta = document.getElementById('cta');
const ctaT = S[S.length - 2].start - 0.1;   // "কমেন্টে জানান!" -> CTA card
window.DURATION = DUR;
window.renderAt = (t) => {
  let sh = shots[shots.length - 1];
  for (const s of shots) if (t >= s.t0 && t < s.t1) { sh = s; break; }
  shots.forEach(s => { s.g.visible = s === sh; });
  const u = Math.min(1, Math.max(0, (t - sh.t0) / (sh.t1 - sh.t0)));
  const e = sh.env || {};
  skyMat.uniforms.top.value.set(e.top ?? 0x4a90d9); skyMat.uniforms.bot.value.set(e.bot ?? 0xf6d8a0);
  scene.fog = e.fog === 0 ? null : new THREE.Fog(e.fogColor ?? e.bot ?? 0xf6d8a0, e.fogNear ?? 40, e.fogFar ?? 260);
  hemi.color.set(e.hemiSky ?? 0xffffff); hemi.groundColor.set(e.hemiGround ?? 0x886644); hemi.intensity = e.hemiI ?? 1.0;
  sun.color.set(e.sun ?? 0xfff0d0); sun.intensity = e.sunI ?? 2.0;
  sun.position.set(...(e.sunPos ?? [30, 50, 25]));
  if (STYLE === 'zachd') { const sc = e.shadowTarget ?? [0, 0, 0]; sun.target.position.set(...sc); sun.position.add(new THREE.Vector3(...sc)); }
  sh.update && sh.update(u, t - sh.t0, t);
  const c = sh.cam(u, t - sh.t0);
  camera.fov = c.fov ?? 42; camera.updateProjectionMatrix();
  camera.position.set(...c.pos);
  const sw = c.sway ?? 0.06;
  camera.position.x += Math.sin(t * 1.3) * sw; camera.position.y += Math.sin(t * 1.7 + 1) * sw * 0.7;
  camera.lookAt(...c.look);
  camera.rotation.z += (c.roll ?? 0) + Math.sin(t * 0.9) * 0.004;
  renderer.render(scene, camera);
  subtitles(t);
  // red force ripple (ZachD): sh.ripples = [[localT, x%, y%], ...]
  let rv = 0;
  if (sh.ripples) for (const [rt, rx = 50, ry = 50] of sh.ripples) { const a = (t - sh.t0 - rt) / 0.9; if (a >= 0 && a < 1) { rv = 1; rip.style.left = rx + '%'; rip.style.top = ry + '%'; rip.style.transform = `translate(-50%,-50%) scale(${0.15 + a * 3.2})`; rip.style.opacity = (1 - a) * 0.9; } }
  if (!rv) rip.style.opacity = 0;
  // CTA card
  if (t >= ctaT) { const a = Math.min(1, (t - ctaT) / 0.45); cta.style.opacity = a; cta.style.transform = `translateY(${(1 - a) * 60}px)`; const pu = 1 + 0.05 * Math.sin((t - ctaT) * 6); cta.querySelector('#follow').style.transform = `scale(${pu})`; } else cta.style.opacity = 0;
  const d0 = t - sh.t0, d1 = sh.t1 - t;
  let a = 0;
  if (sh === shots[0]) a = Math.max(a, 1 - t / 0.35); else a = Math.max(a, 1 - d0 / 0.14);
  if (sh === shots[shots.length - 1]) a = Math.max(a, 1 - (DUR - t) / 0.7); else a = Math.max(a, 1 - d1 / 0.1);
  fadeEl.style.opacity = Math.min(1, Math.max(0, a));
};
window.ready = true;
window.__dbg = { scene, camera, renderer, shots };
