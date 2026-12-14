'use strict';
// Close the persistent browser profile, stop the server, reopen the same profile.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const http=require('node:http'),assert=require('node:assert/strict');
async function run(engine){
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'pl-restart-'));
 const server=http.createServer(async(req,res)=>{
  try{
   const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   if(!/^[a-zA-Z0-9_./-]+$/.test(file)||file.includes('..'))throw Error();
   const body=await fs.readFile(file);
   res.setHeader('content-type',({html:'text/html',css:'text/css',js:'application/javascript',mjs:'application/javascript',json:'application/json'})[file.split('.').pop()]||'application/octet-stream');
   res.end(body);
  }catch{res.writeHead(404).end()}
 });
 const open=()=>engine.launchPersistentContext(dir,engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 let ctx;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  ctx=await open();
  const p=await ctx.newPage();
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>parkingsLoaded && streetsLoaded && navigator.serviceWorker.controller);
  const ids=()=>({
   parkings:parkings.map(x=>x.id).sort(), streets:streets.map(x=>x.id).sort()
  });
  if(process.env.ANGERS){
   await p.evaluate(()=>map.setView([47.4675,-.5625],17,{animate:false}));
   await p.waitForFunction(()=>!activeLoad && parkings.some(x=>x.id.startsWith('angers:')));
   await p.evaluate(()=>map.setView([47.4674737564614,-.5616116523742677],17,{animate:false}));
   await p.waitForFunction(()=>parkings.some(x=>x.id==='osm:way:1546894708'));
  }
  const before=await p.evaluate(ids);
  await p.click('#car-open');
  await p.click('#car-center');
  await p.fill('#car-note','Test hors ligne');
  await p.fill('#car-minutes','30');
  await p.click('#car-save');
  const saved=await p.evaluate(()=>readCar());
  assert.equal(saved.minutes,30);
  await p.waitForTimeout(1200);
  if(process.env.ANGERS)console.log('boundary in memory / disk',await p.evaluate(()=>{
   const disk=JSON.parse(localStorage.getItem(sectorPrefix+currentSector()));
   return [sectorView(currentSector()),new Map(disk.entries).get('osm').view]
    .map(v=>v.ids.includes('osm:way:1546894708'));
  }));
  await ctx.close();
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  ctx=await open();
  const q=await ctx.newPage();
  await q.goto(url,{waitUntil:'domcontentloaded',timeout:12000});
  const after=await q.evaluate(ids);
  assert(await q.evaluate(()=>offline));
  assert.deepEqual(await q.evaluate(()=>readCar()),saved);
  await q.click('#car-open');
  assert.match(await q.innerText('#car-place'),/Test hors ligne/);
  await q.click('#car-delete');
  assert.equal(await q.evaluate(()=>localStorage.getItem(carKey)),null);
  console.log(engine.name(),'voiture restaurée puis effacée hors ligne');
  for(const kind of ['parkings','streets']){
   const lost=before[kind].filter(id=>!after[kind].includes(id));
   const added=after[kind].filter(id=>!before[kind].includes(id));
   console.log(engine.name(),kind,before[kind].length,after[kind].length,{lost,added});
   assert.deepEqual(after[kind],before[kind]);
  }
 }finally{
  await ctx?.close(); server.close();
  await fs.rm(dir,{recursive:true,force:true});
 }
}
(async()=>{for(const engine of (process.env.WEBKIT?[webkit]:[chromium,webkit]))try{await run(engine)}catch(e){console.error(engine.name(),e);process.exitCode=1}})();
