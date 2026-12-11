import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { createWorld, PRESETS } from './world.js';
import { SHOTS, DURATION, FADE_OUT, shotAt } from './shots.js';
const Wd = +(new URLSearchParams(location.search).get('w') || 720), Hd = Math.round(Wd * 16 / 9);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(Wd, Hd);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);
const world = createWorld(renderer);
const camera = new THREE.PerspectiveCamera(55, Wd / Hd, 0.05, 700);
const rt = new THREE.WebGLRenderTarget(Wd, Hd, { samples: 2, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(world.scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(Wd, Hd), 0.3, 0.5, 1.2); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uSat: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFade: { value: 0 }, uFlash: { value: 0 }, uVig: { value: .32 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uSat,uFade,uFlash,uVig; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){
      vec2 q=vUv-.5; float r=length(q*vec2(.5625,1.)); vec2 o=q*r*.012;
      vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat); c*=uTint;
      c=pow(c,vec3(1.04)); c*=1.-uVig*smoothstep(.2,.75,r*1.25);
      c+=(h(vUv*900.)-.5)*.022; c=mix(c,vec3(1.,.93,.8),uFlash); c*=1.-uFade;
      gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);
window.DURATION = DURATION;
const v = new THREE.Vector3();
window.renderAt = (T) => {
  const sh = shotAt(T), S = sh.S(T), cfg = sh.cam(T, S);
  const sk = (sh.shake ? sh.shake(T) : 0), tt = T * 1.0;
  const nz = (a, b) => Math.sin(tt * a) * .5 + Math.sin(tt * b + 1.7) * .5;
  const pos = new THREE.Vector3(...cfg.pos).add(new THREE.Vector3(nz(9.1, 17.3), nz(11.7, 19.9), nz(8.3, 13.1)).multiplyScalar(.035 * sk));
  camera.position.copy(pos); camera.up.set(Math.sin(cfg.roll || 0), Math.cos(cfg.roll || 0), 0); camera.lookAt(...cfg.look);
  camera.fov = cfg.fov; camera.aspect = Wd / Hd; camera.updateProjectionMatrix();
  const opt = { S, T, preset: sh.preset, mode: sh.mode || '1919', camPos: camera.position, lookAt: new THREE.Vector3(cfg.look[0], 0, THREE.MathUtils.clamp(cfg.look[2], -40, 60)), leakVis: !!sh.leak, motes: !!sh.motes };
  opt.orbMode = sh.orb || null;
  const P = world.apply(opt);
  // tank shaking before the burst
  world.tankShake?.(S);
  bloom.strength = (sh.bloom ?? .35); bloom.radius = .55; bloom.threshold = 1.0;
  renderer.toneMappingExposure = sh.exposure ?? 1.0;
  grade.uniforms.uTime.value = T; grade.uniforms.uSat.value = P.sat; grade.uniforms.uTint.value.set(...P.tint);
  let fl = 0; if (sh.flash && T >= sh.flash[0]) fl = Math.max(0, 1 - (T - sh.flash[0]) / (sh.flash[1] - sh.flash[0])) * .85;
  grade.uniforms.uFlash.value = fl;
  let fade = 0; if (sh.dip) { fade = Math.max(fade, 1 - clamp01((T - sh.t0) / sh.dip)); }
  const nxt = SHOTS[SHOTS.indexOf(sh) + 1]; if (nxt && nxt.dip) fade = Math.max(fade, 1 - clamp01((sh.t1 - T) / nxt.dip) ** 0.0 * 0 - 0) * 0;
  if (T > FADE_OUT[0]) fade = Math.max(fade, (T - FADE_OUT[0]) / (FADE_OUT[1] - FADE_OUT[0]));
  grade.uniforms.uFade.value = clamp01(fade);
  composer.render();
  return SHOTS.indexOf(sh);
};
const clamp01 = x => Math.min(1, Math.max(0, x));
window.ready = Promise.resolve(true);
const qs = new URLSearchParams(location.search);
if (qs.has('t')) window.renderAt(parseFloat(qs.get('t')));
