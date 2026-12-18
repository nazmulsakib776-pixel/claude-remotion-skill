const { chromium } = require('playwright');
const fs = require('fs');
const [,, a, b, mode] = process.argv;
(async () => {
  const br = await chromium.launch({args:['--allow-file-access-from-files']});
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('E', e.message));
  await p.goto('file://' + __dirname + '/reel.html');
  await p.evaluate(() => window.ready);
  const grab = async (fn, file, q) => { const d = await p.evaluate(([fn, q]) => { eval(fn); return document.getElementById('out').toDataURL('image/jpeg', q); }, [fn, q]); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  fs.mkdirSync(__dirname + '/frames', { recursive: true });
  if (mode === 'thumb') { await grab('renderThumb()', __dirname + '/thumb.jpg', .96); }
  else if (mode === 'times') { for (const t of a.split(',')) await grab(`renderFrame(${t})`, `${__dirname}/frames/t_${t}.jpg`, .9); }
  else for (let i = +a; i < +b; i++) await grab(`renderFrame(${i}/30)`, `${__dirname}/frames/${String(i).padStart(5, '0')}.jpg`, .95);
  await br.close();
})();
