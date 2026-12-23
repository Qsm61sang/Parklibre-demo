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
 await p.evaluate(()=>map.setView([45.8263,1.2605],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Tribunal'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Tribunal'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Hôtel de Ville', 'Jourdan', 'Les Halles', 'République', 'Tribunal', 'Winston Churchill']);
 assert(await p.evaluate(()=>parkings.every(x=>x.fallbackCity==='Limoges')));
 assert.equal(new Set(ids.map(x=>x[0])).size,6);
 assert.equal(ids.length,6);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.effia.com/parking/parking-limoges-tribunal-effia"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:344723013,lat:45.8302309,lon:1.2548996,tags:{amenity:'parking',name:'Tribunal actualisé',access:'yes'}}
 ]}}));
 const links=await p.evaluate(()=>parkings.map(item=>{
  parkingDetails(item,map.getCenter());
  const link=document.querySelector('dialog[open] a[href^="https://www.effia.com/parking/parking-limoges-"]');
  sheet.close();
  return link?.href;
 }));
 assert.equal(new Set(links).size,6);
 assert(links.every(link=>link?.endsWith('-effia')));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Tribunal actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([45.93,1.2605],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Limoges OK');
 }finally{await b.close()}
}})()
