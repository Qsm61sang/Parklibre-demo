const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  await p.goto(process.env.BASE);
  const start=await p.evaluate(async()=>{
   await firstArea;
   const {lat,lng}=map.getCenter();
   return {lat,lng,zoom:map.getZoom(),ids:[...displayedPins.keys()].sort()};
  });
  assert(start.ids.length);
  const cdp=engine===chromium?await p.context().newCDPSession(p):null;
  const samples=[];
  for(let block=0;block<(cdp?15:6);block++){
   await p.evaluate(async({lat,lng,zoom})=>{
    for(let i=1;i<=40;i++){
     const phase=i%8;
     map.setView([lat+(phase===4?0.003:phase*0.00005),lng],zoom+(phase%2),{animate:false});
     if(currentSector()!==displayedArea){
      clearTimeout(areaTimer);
      await loadCurrentArea();
     }
     await new Promise(resolve=>requestAnimationFrame(resolve));
    }
   },start);
   await p.waitForTimeout(350);
   if(cdp)await cdp.send('HeapProfiler.collectGarbage');
   const {ids,...sample}=await p.evaluate(()=>({
    ids:[...displayedPins.keys()].sort(),pins:markerLayer.getLayers().length,
    nodes:document.querySelectorAll('*').length,cache:cache.size,
    layers:Object.keys(map._layers).length
   }));
   if(cdp){
    sample.heap=(await cdp.send('Runtime.getHeapUsage')).usedSize;
    sample.listeners=(await cdp.send('Memory.getDOMCounters')).jsEventListeners;
   }
   console.log(engine.name(),(block+1)*40,JSON.stringify(sample));
   assert.deepEqual(ids,start.ids);
   assert.equal(sample.pins,ids.length);
   assert(sample.cache<=36);
   samples.push(sample);
  }
  const warm=samples[1];
  for(const sample of samples.slice(2)){
   assert.equal(sample.layers,warm.layers);
   assert.equal(sample.nodes,warm.nodes);
   if(cdp){
    assert.equal(sample.listeners,warm.listeners);
    // Allow runtime warm-up but catch sustained large increases.
    assert(sample.heap<warm.heap*1.25,"Croissance du tas JS supérieure à 25 %");
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}})();
