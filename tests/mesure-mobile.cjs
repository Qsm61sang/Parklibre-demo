const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
 for(let i=0;i<5;i++){
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const trace=[],errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const start=Date.now();
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin!==new URL(process.env.BASE).origin)return r.abort();
   trace.push([Date.now()-start,u.pathname]);
   await new Promise(resolve=>setTimeout(resolve,120));
   await r.continue();
  });
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  const times=await p.evaluate(async()=>{await firstArea;return [performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,performance.now()].map(Math.round)});
  assert.deepEqual(errors,[]);
  assert.equal(trace.filter(([,path])=>path.startsWith("/data/initial-")).length,1);
  console.log(engine.name(),...times);
  assert(await p.evaluate(()=>parkingsLoaded&&parkings.length>0&&streets.length>0));
  if(!i){
   await p.evaluate(async()=>{await Promise.allSettled([...tileWrites])});
   assert(await p.evaluate(async()=> (await (await openTileRecovery()).keys()).length>0));
   await p.addInitScript(()=>{
    const request=window.fetch;
    window.earlyRequests=0;
    window.fetch=(url,options)=>{
     if(options?.priority==="low" && String(url).includes("/data/initial-"))window.earlyRequests++;
     return request.call(window,url,options);
    };
   });
   trace.length=0;
   await p.reload({waitUntil:'domcontentloaded'});
   await p.evaluate(async()=>{await firstArea});
   assert.equal(await p.evaluate(()=>window.earlyRequests),0);
   // WebKit can request the batch during normal recovery even before this optimization.
   assert(trace.filter(([,path])=>path.startsWith('/data/initial-')).length <= (engine===webkit?1:0));
   assert(await p.evaluate(()=>parkingsLoaded&&parkings.length>0&&streets.length>0));
  }
  await p.close();
 }
 }finally{await browser.close()}
}})();
