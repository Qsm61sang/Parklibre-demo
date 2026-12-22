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
 await p.evaluate(()=>map.setView([43.8367,4.3602],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking des Halles'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking des Halles'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Parking de la Coupole','Parking des Arènes','Parking des Halles']);
 assert.equal(new Set(ids.map(x=>x[0])).size,3);
 assert.equal(ids.length,3);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://nimes-tourisme.com/parkings-ou-stationnement/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:462855836,lat:43.8394321,lon:4.3588838,tags:{amenity:'parking',name:'Parking des Halles actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking des Halles actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([43.94,4.36],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Nîmes OK');
 }finally{await b.close()}
}})()
