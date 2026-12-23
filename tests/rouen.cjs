const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
 const p=await b.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(10000);
 await p.route('https://**',r=>r.abort());
 await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
 await p.context().setOffline(true);
 await p.evaluate(()=>map.setView([49.443,1.099],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Hotel de ville'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Hotel de ville'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 const rows=require('../beta/data/regions/rouen.json').rows;
 assert.deepEqual(ids.map(([id])=>id).sort(),rows.filter(x=>x.id.startsWith("rouen:76540-")).map(x=>x.id).sort());
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://data.metropole-rouen-normandie.fr/explore/dataset/parkings-en-ouvrage-metropole-rouen-normandie/"]').count(),1);
 await p.evaluate(()=>sheet.close());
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
 const id='rouen:76540-P-006';
 const start=Date.now();
 try{
  await p.context().setOffline(false);
  await p.waitForFunction(id=>parkings.some(x=>x.id===id&&!x.fallbackCity),id);
  console.log(engine.name(),'Rouen, données municipales en',Date.now()-start,'ms');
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
 await p.evaluate(()=>map.setView([49.2904,1.0046],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.fallbackCity==='Elbeuf'));
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.id)),['rouen:76231-P-001']);
 await p.evaluate(()=>{map.setView([49.36,1.05],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Rouen et Elbeuf OK');
 }finally{await b.close()}
}})()
