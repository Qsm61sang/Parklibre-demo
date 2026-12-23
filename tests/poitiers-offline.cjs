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
 await p.evaluate(()=>map.setView([46.581,0.34],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Notre-Dame'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Notre-Dame'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 const {siteInventory}=await import('../beta/parklibre-live.mjs');
 const expected=siteInventory('Poitiers').filter(x=>x.id!=='Poitiers:11').map(x=>[x.id,[x.location.lat,x.location.lon]]);
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>[x.id,x.coords]).sort()),expected.sort());
 assert.equal(ids.length,6);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://data.grandpoitiers.fr/datasets/mobilites-stationnement-des-parkings-en-temps-reel"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route(/\/interpreter\?/,r=>r.fulfill({json:{elements:[
  {type:'node',id:999999999,lat:46.5835,lon:0.345,tags:{amenity:'parking',name:'Notre-Dame actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Notre-Dame actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([46.68,0.34],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Poitiers OK');
 }finally{await b.close()}
}})()
