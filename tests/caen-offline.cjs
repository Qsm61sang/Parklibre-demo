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
 await p.evaluate(()=>map.setView([49.1811,-0.3731],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Gardin'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Gardin'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Courtonne', 'Gardin', 'Plaisance 1', 'Plaisance 2']);
 assert.equal(new Set(ids.map(x=>x[0])).size,4);
 assert.equal(ids.length,4);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://caen.fr/centre-ville-les-bons-plans-stationnement"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:2026665477,lat:49.1794396,lon:-0.367609,tags:{amenity:'parking',name:'Gardin actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Gardin actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([49.28,-0.3731],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Caen OK');
 }finally{await b.close()}
}})()
