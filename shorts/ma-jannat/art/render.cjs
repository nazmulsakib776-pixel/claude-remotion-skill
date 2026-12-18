// usage: node render.cjs [sceneId ...]   -> ../public/art/<id>/...
const {chromium}=require('playwright'); const fs=require('fs'), path=require('path');
const out=path.join(__dirname,'..','public','art'); fs.mkdirSync(out,{recursive:true});
const ids=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
 const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('pageerror',e=>console.log('E:',e.message));
 await p.goto('file://'+path.join(__dirname,'render.html')); await p.waitForFunction('window.__ready');
 const all=await p.evaluate(()=>Object.keys(SCENES));
 const manifestPath=path.join(out,'manifest.json'); let man=fs.existsSync(manifestPath)?JSON.parse(fs.readFileSync(manifestPath)):{};
 const sv=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 for(const id of (ids.length?ids:all)){
  const t0=Date.now(); const info=await p.evaluate(id=>sceneInfo(id),id); const dir=path.join(out,id); fs.mkdirSync(dir,{recursive:true});
  const png=await p.evaluate(id=>SCENES[id].base==='#00000000',id);
  for(let k=0;k<info.steps;k++){ try{ const d=await p.evaluate(([id,k])=>renderBg(id,k),[id,k]); sv(path.join(dir,`bg_${k}.${png?'png':'jpg'}`),d);}catch(e){console.log(id,'bg',k,e.message);} }
  for(const [name,A] of Object.entries(info.actors)) for(let i=0;i<A.n;i++){ const d=await p.evaluate(([id,n,i])=>renderActor(id,n,i),[id,name,i]); sv(path.join(dir,`${name}_${i}.png`),d); }
  man[id]={...info,ext:png?'png':'jpg'}; fs.writeFileSync(manifestPath,JSON.stringify(man,null,1));
  console.log(id,'done',((Date.now()-t0)/1000).toFixed(1)+'s');
 }
 await b.close();
})();
