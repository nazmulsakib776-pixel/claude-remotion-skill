import * as THREE from 'three';
import { mulberry } from './sim.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, rep = [1, 1], srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

export function cobble(rep) {
  const c = cv(1024, 1024), g = c.getContext('2d'), b = cv(1024, 1024), bg = b.getContext('2d'), r = mulberry(5);
  g.fillStyle = '#2b2622'; g.fillRect(0, 0, 1024, 1024); bg.fillStyle = '#000'; bg.fillRect(0, 0, 1024, 1024);
  const rows = 22, rh = 1024 / rows;
  for (let j = 0; j < rows; j++) {
    const cols = 15, cw = 1024 / cols, off = (j % 2) * cw / 2;
    for (let i = -1; i < cols + 1; i++) {
      const x = i * cw + off + (r() - .5) * 4, y = j * rh + (r() - .5) * 3, w = cw - 6 - r() * 4, h = rh - 5 - r() * 3, v = 62 + r() * 56;
      const hue = r() < .5 ? [v, v * .93, v * .86] : [v * .95, v * .95, v * .98];
      const rr = 12;
      for (const [ctx, col] of [[g, `rgb(${hue[0] | 0},${hue[1] | 0},${hue[2] | 0})`], [bg, `rgb(${180 + r() * 60 | 0},${180 + r() * 60 | 0},${180 + r() * 60 | 0})`]]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x + 3, y + 2.5, w, h, rr); ctx.fill();
      }
      const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.18)');
      g.fillStyle = gr; g.beginPath(); g.roundRect(x + 3, y + 2.5, w, h, rr); g.fill();
    }
  }
  const t = tex(c, rep); const bt = tex(b, rep, false); return { map: t, bump: bt };
}
export function concrete(rep, base = '#8d877d') {
  const c = cv(256, 256), g = c.getContext('2d'), r = mulberry(7);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < .5 ? 0 : 255},${r() < .5 ? 0 : 255},${r() < .5 ? 0 : 255},.04)`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
  return tex(c, rep);
}
// brick facade (day colour map + lit-window emissive map + cracked variant)
const PAL = [['#8a3f2e', '#6e2f22'], ['#7b5a43', '#5d4230'], ['#94603f', '#744a30'], ['#6b4a42', '#503630']];
export function facade(Hm, variant, seed) {
  const W = 8, PX = 56, w = W * PX, h = Hm * PX, r = mulberry(seed * 77 + variant);
  const mk = () => { const c = cv(w, h); return [c, c.getContext('2d')]; };
  const [c, g] = mk(), [e, eg] = mk();
  const [b1, b2] = PAL[variant % PAL.length];
  g.fillStyle = b2; g.fillRect(0, 0, w, h);
  const bh = 14, bw = 30;
  for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh, k = r();
    g.fillStyle = `hsl(${12 + variant * 6 + k * 8},${34 + k * 10}%,${26 + k * 14}%)`; g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
  }
  eg.fillStyle = '#000'; eg.fillRect(0, 0, w, h);
  // ground floor shopfront, upper window rows
  const floorH = 3.4 * PX;
  const cols = 3, ww = 1.15 * PX, wh = 1.9 * PX;
  const floors = Math.floor((Hm - 1) / 3.2);
  for (let f = 0; f < floors; f++) {
    const y = h - (f === 0 ? 0 : 0) - (f + 1) * floorH + (f === 0 ? 0 : 0) + 0.55 * PX;
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * (w / cols) - ww / 2, ytop = y + (f === 0 ? 0 : 0);
      if (f === 0) { // shopfront / door
        g.fillStyle = '#2a1d16'; g.fillRect(x - 6, h - 3.0 * PX, ww + 12, 3.0 * PX);
        const gr = g.createLinearGradient(0, h - 2.8 * PX, 0, h); gr.addColorStop(0, '#1a2128'); gr.addColorStop(1, '#0c0f12');
        g.fillStyle = gr; g.fillRect(x, h - 2.7 * PX, ww, 2.7 * PX);
        const lit = r() < .75; if (lit) { eg.fillStyle = `hsl(${34 + r() * 8},95%,${55 + r() * 12}%)`; eg.fillRect(x + 4, h - 2.5 * PX, ww - 8, 1.9 * PX); }
        continue;
      }
      g.fillStyle = '#d9cfbd'; g.fillRect(x - 5, ytop - 5, ww + 10, wh + 10); // stone surround
      const gr = g.createLinearGradient(0, ytop, 0, ytop + wh); gr.addColorStop(0, '#31414f'); gr.addColorStop(1, '#161d24');
      g.fillStyle = gr; g.fillRect(x, ytop, ww, wh);
      g.fillStyle = '#d9cfbd'; g.fillRect(x + ww / 2 - 2, ytop, 4, wh); g.fillRect(x, ytop + wh * .42, ww, 4);
      const lit = r() < .55; if (lit) { eg.fillStyle = `hsl(${32 + r() * 10},95%,${52 + r() * 14}%)`; eg.fillRect(x + 3, ytop + 3, ww - 6, wh - 6); g.fillStyle = 'rgba(255,200,120,.30)'; g.fillRect(x + 3, ytop + 3, ww - 6, wh - 6); }
      g.fillStyle = '#d9cfbd'; g.fillRect(x - 9, ytop + wh + 5, ww + 18, 6);
    }
  }
  const c2 = cv(w, h), g2 = c2.getContext('2d'); g2.drawImage(c, 0, 0);
  g2.strokeStyle = '#1b100c'; g2.lineCap = 'round';
  for (let k = 0; k < 7; k++) { let x = r() * w, y = h * (0.1 + r() * 0.5); g2.lineWidth = 2 + r() * 2; g2.beginPath(); g2.moveTo(x, y); for (let s = 0; s < 14; s++) { x += (r() - .5) * 60; y += 20 + r() * 40; g2.lineTo(x, y); } g2.stroke(); }
  return { map: tex(c), mapCracked: tex(c2), emissive: tex(e), W, Hm };
}
export function steelTex() {
  const c = cv(256, 512), g = c.getContext('2d'), r = mulberry(11);
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#6e7378'); gr.addColorStop(1, '#585c60'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() < .5 ? 20 : 220},${r() < .5 ? 20 : 220},${r() < .5 ? 20 : 220},.035)`; g.fillRect(r() * 256, r() * 512, 1 + r() * 2, 4 + r() * 18); }
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 509, 256, 3); g.fillRect(0, 0, 3, 512); g.fillRect(253, 0, 3, 512);
  for (let y = 12; y < 512; y += 26) for (const x of [10, 246]) { g.fillStyle = '#9aa0a6'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x + 1, y + 1.2, 3.4, 0, 7); g.fill(); g.fillStyle = '#a9afb5'; g.beginPath(); g.arc(x - .4, y - .4, 2.6, 0, 7); g.fill(); }
  for (let k = 0; k < 6; k++) { const x = 30 + r() * 190; g.fillStyle = 'rgba(70,40,22,.35)'; g.fillRect(x, 0, 6 + r() * 10, 40 + r() * 100); }
  const t = tex(c); return t;
}
export function glowTex() {
  const c = cv(128, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
