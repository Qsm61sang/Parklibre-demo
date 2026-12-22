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
 await p.evaluate(()=>map.setView([47.3218,5.0416],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='DiviaPark Dauphine'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='DiviaPark Dauphine'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.equal(new Set(ids.map(x=>x[0])).size,10);
 assert.equal(ids.length,10);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://information.divia.fr/sinformer/voiture/parkings-en-ouvrage"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:5491259595,lat:47.3214888,lon:5.0378776,tags:{amenity:'parking',name:'DiviaPark Dauphine actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='DiviaPark Dauphine actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([47.43,5.04],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Dijon OK');
 }finally{await b.close()}
}})()
