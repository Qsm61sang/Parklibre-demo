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
 await p.evaluate(()=>map.setView([47.4675,-.5625],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking du Ralliement'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking du Ralliement'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 const rows=require('../beta/data/regions/angers.json').rows;
 assert.deepEqual(ids.map(([id])=>id).sort(),rows.map(x=>x.id).sort());
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.data.gouv.fr/datasets/angers-stationnement"]').count(),1);
 await p.evaluate(()=>sheet.close());
 if(process.env.TEST_ANGERS_SNAPSHOT_FAILURE || process.env.TEST_OVERPASS_FAILURE){
  await p.route('**/data/angers-osm.json',route=>route.abort());
  await require('./helpers/municipal-reconnect.cjs')(p,'angers:49007-P-006');
 }else{
  await p.context().setOffline(false);
  await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.id==='angers:49007-P-006'&&!x.fallbackCity));
  assert.equal(await p.evaluate(()=>parkings.filter(x=>x.id==='angers:49007-P-006').length),1);
 }
 await p.context().setOffline(true);
 await p.evaluate(()=>{map.setView([47.56,-.56],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Angers OK');
 }finally{await b.close()}
}})()
