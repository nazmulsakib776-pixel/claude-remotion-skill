const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('E', e.message));
  await p.goto('file://' + __dirname + '/plates.html');
  const t = Date.now();
  const out = await p.evaluate(() => window.build(true));
  fs.mkdirSync(__dirname + '/plates', { recursive: true });
  for (const [k, v] of Object.entries(out)) fs.writeFileSync(`${__dirname}/plates/${k}.png`, Buffer.from(v.split(',')[1], 'base64'));
  console.log('plates', Object.keys(out).length, (Date.now() - t) / 1000 + 's');
  await br.close();
})();
