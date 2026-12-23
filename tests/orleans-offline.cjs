const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
 const p=await b.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(10000);
 await p.route(/^https:/,r=>r.abort());
 await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
 await p.context().setOffline(true);
 await p.evaluate(()=>map.setView([47.9028,1.9093],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Hôtel de Ville'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Hôtel de Ville'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 const rows=require('../beta/data/regions/orleans.json').rows;
 assert.deepEqual(ids.map(([id])=>id).sort(),rows.filter(x=>Math.hypot((x.coords[0]-47.9028)*111.2,(x.coords[1]-1.9093)*74.5)<2.5).map(x=>x.id).sort());
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://data.orleans-metropole.fr/explore/dataset/om-mobilite-parcs-stationnement/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 const covered=await p.evaluate(points=>points.map(coords=>localParkingFallback(coords,()=>null)
  .map(x=>[x.id,x.type,!!x.accessWarning,comparablePrice(x,60)])),rows.map(x=>x.coords));
 assert.equal(rows.length,30);
 rows.forEach((row,i)=>assert.deepEqual(covered[i].find(([id])=>id===row.id),
  [row.id,row.type,row.type.includes('Relais'),null]));
 // Keep Overpass pending until the municipal results are usable.
 let release;
 const held=new Promise(resolve=>{release=resolve});
 let requests=0;
 await p.route(/\/interpreter\?/,async route=>{
  requests++;
  await held;
  if(process.env.TEST_OVERPASS_FAILURE)return route.abort();
  await route.fulfill({json:{elements:[]}});
 });
 const id='orleans:ce01667284aff48a5326';
 const start=Date.now();
 try{
  await p.context().setOffline(false);
  await p.waitForFunction(id=>parkings.some(x=>x.id===id&&!x.fallbackCity),id);
  console.log(engine.name(),'Orléans, données municipales en',Date.now()-start,'ms');
  assert(await p.evaluate(()=>!!activeLoad));
  assert.match(await p.locator('#parkingStatus').innerText(),/Parkings affichés/);
  assert.equal(await p.locator('#parkingStatus.loading').count(),0);
  assert.equal(await p.evaluate(id=>parkings.filter(x=>x.id===id).length,id),1);
 }finally{release()}
 await p.waitForFunction(()=>!activeLoad);
 if(process.env.TEST_OVERPASS_FAILURE){
  assert(requests>0);
  assert.match(await p.locator('#parkingStatus').innerText(),/Sources indisponibles/);
 }else assert.equal(requests,1);
 assert.equal(await p.evaluate(id=>parkings.filter(x=>x.id===id).length,id),1);
 assert.doesNotMatch(await p.locator('#parkingStatus').innerText(),/en cours/);
 await p.context().setOffline(true);
 await p.evaluate(()=>{map.setView([48.05,1.9093],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Orléans OK');
 }finally{await b.close()}
}})()
