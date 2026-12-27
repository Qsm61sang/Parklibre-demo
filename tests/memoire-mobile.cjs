const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
// Optional Chromium diagnostics. Keep snapshots in memory and report only totals.
async function profile(cdp){
 const chunks=[];
 const collect=({chunk})=>chunks.push(chunk);
 cdp.on('HeapProfiler.addHeapSnapshotChunk',collect);
 try{await cdp.send('HeapProfiler.takeHeapSnapshot')}
 finally{cdp.off('HeapProfiler.addHeapSnapshotChunk',collect)}
 const {nodes,snapshot:{meta}}=JSON.parse(chunks.join(''));
 const fields=meta.node_fields,type=fields.indexOf('type'),size=fields.indexOf('self_size');
 const totals={code:0,object:0,array:0,closure:0};
 for(let i=0;i<nodes.length;i+=fields.length){
  const key=meta.node_types[type][nodes[i+type]];
  if(Object.hasOwn(totals,key))totals[key]+=nodes[i+size];
 }
 return totals;
}
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
   if(new URL(r.request().url()).origin===new URL(process.env.BASE).origin)return r.continue();
   if(r.request().resourceType()==='image' && !process.env.FAIL_TILES){
    return r.fulfill({path:require('node:path').join(__dirname,'../beta/park-192.png'),contentType:'image/png'});
   }
   return r.abort();
  });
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
   if(cdp && process.env.PROFILE_HEAP && [1,7,14].includes(block)){
    sample.bytes=await profile(cdp);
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
