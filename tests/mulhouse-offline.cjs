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
 await p.evaluate(()=>map.setView([47.7505,7.336],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Maréchaux'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Maréchaux'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Centre', 'Gare Porte de Bâle', 'Maréchaux', 'Parking Gare Centrale P1', 'Porte Haute']);
 assert(await p.evaluate(()=>parkings.every(x=>x.updated==='2026-12-22')&&localParkingFallback([47.2377,6.0239],()=>null)[0].updated==='2026-12-21'));
 assert.equal(new Set(ids.map(x=>x[0])).size,5);
 assert.equal(ids.length,5);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.mulhouse.fr/deplacements-et-stationnements/stationnement/zones-et-parkings-de-stationnement-et-tarifs-de-stationnement/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:339395761,lat:47.7484599,lon:7.3360426,tags:{amenity:'parking',name:'Maréchaux actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Maréchaux actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([47.85,7.336],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Mulhouse OK');
 }finally{await b.close()}
}})()
