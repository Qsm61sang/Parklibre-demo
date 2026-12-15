// Diagnostic only. Show whether the static recovery cache follows the sector TTL.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const url=new URL(process.env.BASE);
 assert.equal(url.hostname,'127.0.0.1');
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({serviceWorkers:'block'});
   await p.route('https://**/*',r=>r.abort());
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
   const report=await p.evaluate(async()=>{
    await Promise.allSettled([...tileWrites]);
    const storage=await openTileRecovery();
    const before=(await storage.keys()).map(k=>k.url);
    const sectors=sectorRecords().length;
    const original=Date.now;
    try{
     const future=original()+25*3600000;
     Date.now=()=>future;
     const valid=readSavedAreas().size;
     const after=new Set((await storage.keys()).map(k=>k.url));
     return {sectors,valid,tiles:before.length,retained:before.filter(k=>after.has(k)).length};
    }finally{Date.now=original}
   });
   assert(report.sectors>0&&report.tiles>0);
   assert.equal(report.valid,0);
   console.log(engine.name(),report);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
