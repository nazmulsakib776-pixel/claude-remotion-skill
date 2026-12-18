const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>console.log('C:',m.text().slice(0,3000)));p.on('pageerror',e=>console.log('E:',e.message));
const t=Date.now();await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[window.__ok,window.__err]),Date.now()-t);
await p.screenshot({path:process.argv[3]});await b.close()})();
