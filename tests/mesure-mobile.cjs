const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const options={executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH};
 const browser=await engine.launch(options);
 try{
 for(let i=0;i<5;i++){
  const mobile={viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'};
  // WebKit's ephemeral context can discard CacheStorage on reload.
  const context=i?await browser.newContext(mobile):await engine.launchPersistentContext('',{...options,...mobile});
  try{
  const p=await context.newPage();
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
   assert.deepEqual(trace.filter(([,path])=>path.startsWith('/data/')),[]);
   const missing=await p.evaluate(async()=>{
    const storage=await openTileRecovery();
    const [key]=await storage.keys();
    if(!await storage.delete(key))throw Error('Missing test tile');
    return new URL(key.url).pathname;
   });
   trace.length=0;
   await p.reload({waitUntil:'domcontentloaded'});
   await p.evaluate(async()=>{await firstArea});
   assert.deepEqual(trace.map(t=>t[1]).filter(path=>path.startsWith('/data/')),[missing+'.gz']);
   assert.deepEqual(errors,[]);
   assert(await p.evaluate(()=>parkingsLoaded&&parkings.length>0&&streets.length>0));
  }
  }finally{await context.close()}
 }
 }finally{await browser.close()}
}})();
