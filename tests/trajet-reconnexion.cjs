const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  p.setDefaultTimeout(12000);
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&parkingsLoaded&&!activeLoad);
  const paris=await p.evaluate(()=>{
   const {lat,lng}=map.getCenter();
   return {center:[lat,lng],ids:parkings.map(row=>row.id).sort()};
  });
  assert(paris.ids.length);
  await p.evaluate(()=>{map.setView([47.4675,-.5625],15,{animate:false})});
  await p.waitForFunction(()=>!activeLoad&&parkings.some(row=>row.id.startsWith('angers:')));
  await p.context().setOffline(true);
  await p.waitForFunction(()=>offline);
  await p.evaluate(center=>{
   const request=window.fetch;
   window.probes=0;
   const load=loadCurrentArea;
   window.refreshes=[];
   loadCurrentArea=async force=>{
    const sector=currentSector();
    const result=await load(force);
    if(force)window.refreshes.push(sector);
    return result;
   };
   window.fetch=(url,options)=>{
    if(options?.method==='HEAD' && String(url).includes('manifest.json') && ++window.probes===1)
     return Promise.resolve(new Response(null,{status:503}));
    return request.call(window,url,options);
   };
   map.setView(center,15,{animate:false});
  },paris.center);
  const ids=()=>p.evaluate(()=>parkings.map(row=>row.id).sort());
  await p.waitForFunction(()=>displayedArea===currentSector()&&parkingsLoaded);
  assert.deepEqual(await ids(),paris.ids);
  await p.context().setOffline(false);
  await p.waitForFunction(()=>window.probes===1&&probeTimer);
  assert(await p.evaluate(()=>offline));
  assert.deepEqual(await ids(),paris.ids);
  await p.waitForFunction(()=>window.probes>=2&&!offline&&!refreshPending&&!activeLoad&&parkingsLoaded);
  await p.waitForFunction(()=>window.refreshes.length>0);
  assert(await p.evaluate(()=>window.refreshes.length===1&&window.refreshes[0]===currentSector()&&displayedArea===currentSector()));
  assert.deepEqual(await ids(),paris.ids);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK',paris.ids.length);
 }finally{await browser.close()}
}})();
