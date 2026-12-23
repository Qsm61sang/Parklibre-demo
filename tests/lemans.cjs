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
 await p.evaluate(()=>map.setView([48.0075,0.1974],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking de la République'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking de la République'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Gare Nord', 'Gare Sud Souterrain (P2)', 'Gare Sud aérien Courte durée (P1)', 'Médiathèque', 'Parking de la République', 'Parking des Halles', 'Parking des Jacobins', 'Quinconces P2', 'Quinconces aérien P1', 'Rabelais']);
 assert(await p.evaluate(()=>parkings.every(x=>x.fallbackCity==='Le Mans')));
 assert.equal(new Set(ids.map(x=>x[0])).size,10);
 assert.equal(ids.length,10);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.cenoviapark.fr/parkings/republique/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:9059539592,lat:48.0040959,lon:0.196694,tags:{amenity:'parking',name:'Parking de la République actualisé',access:'yes'}}
 ]}}));
 const links=await p.evaluate(()=>parkings.map(item=>{
  parkingDetails(item,map.getCenter());
  const link=document.querySelector('dialog[open] a[href^="https://www.cenoviapark.fr/parkings/"]');
  sheet.close();
  return link?.href;
 }));
 assert.equal(new Set(links).size,10);
 assert(links.every(link=>link?.endsWith('/')));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking de la République actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([48.11,0.1974],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Le Mans OK');
 }finally{await b.close()}
}})()
