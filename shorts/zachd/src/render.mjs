// node render.mjs still <slug> <t1,t2,..> <outdir>
// node render.mjs video <slug> <out.mp4> [workers=4] [fps=30]    (video only, 1080x1920; audio is added by mux.sh)
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.resolve(ROOT, '.' + path.posix.normalize('/' + decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const port = server.address().port;
const [mode, ...a] = process.argv.slice(2);
async function open(slug) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text())) console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?v=${slug}&render=1`);
  await page.waitForFunction(() => window.renderAt && window.ready, null, { timeout: 180000 }); await page.evaluate(() => window.ready);
  return { browser, page };
}
const shot = (page, jpg) => page.screenshot(jpg ? { type: 'jpeg', quality: 93 } : { type: 'png' });
if (mode === 'still') {
  const [slug, ts, out] = a; fs.mkdirSync(out, { recursive: true }); const { browser, page } = await open(slug);
  for (const t of ts.split(',').map(Number)) { const t0 = Date.now(); await page.evaluate(t => window.renderAt(t), t); fs.writeFileSync(path.join(out, `${slug}_${t.toFixed(2)}.png`), await shot(page)); console.log('still', t, Date.now() - t0, 'ms'); }
  await browser.close();
} else if (mode === 'part') {
  const [slug, from, to, fps, file] = a; const { browser, page } = await open(slug);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const T0 = Date.now();
  for (let n = +from; n < +to; n++) { await page.evaluate(t => window.renderAt(t), n / +fps); const buf = await shot(page, true); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if ((n - +from) % 60 === 0) console.log(`[${from}-${to}] ${n} ${((Date.now() - T0) / (n - +from + 1)).toFixed(0)} ms/frame`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
} else if (mode === 'video') {
  const [slug, out, workers = '4', fps = '30'] = a;
  const dur = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', slug + '.json'))).duration; const N = Math.floor(dur * +fps);
  const tmp = path.join(ROOT, 'tmp', slug); fs.mkdirSync(tmp, { recursive: true }); const per = Math.ceil(N / +workers); const parts = [];
  await Promise.all(Array.from({ length: +workers }, (_, i) => new Promise((res, rej) => { const from = i * per, to = Math.min(N, from + per); if (from >= to) return res(); const f = path.join(tmp, `p${i}.mp4`); parts.push([i, f]); spawn('node', [process.argv[1], 'part', slug, from, to, fps, f], { stdio: 'inherit' }).on('close', c => c ? rej(new Error('part ' + i)) : res()); })));
  parts.sort((x, y) => x[0] - y[0]); fs.writeFileSync(path.join(tmp, 'list.txt'), parts.map(p => `file '${p[1]}'`).join('\n'));
  await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', out], { stdio: 'inherit' }).on('close', c => c ? rej(new Error('concat')) : res()));
  console.log('video done', out, N);
}
server.close();
