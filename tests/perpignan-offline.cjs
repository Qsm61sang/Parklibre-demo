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
 await p.evaluate(()=>map.setView([42.6994,2.8947],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Wilson'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Wilson'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Central Parking', 'Parking Arago', 'Parking Saint-Martin', 'Parking Wilson', 'Place de Catalogne', 'Place de la République']);
 assert(await p.evaluate(()=>parkings.every(x=>x.fallbackCity==='Perpignan')));
 assert.equal(new Set(ids.map(x=>x[0])).size,6);
 assert.equal(ids.length,6);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/parking-wilson"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:1942360370,lat:42.7021227,lon:2.8960075,tags:{amenity:'parking',name:'Parking Wilson actualisé',access:'yes'}}
 ]}}));
 const links=await p.evaluate(()=>parkings.map(item=>{
  parkingDetails(item,map.getCenter());
  const link=document.querySelector('dialog[open] a[href^="https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/"]');
  sheet.close();
  return link?.href;
 }));
 assert.equal(new Set(links).size,6);
 assert.deepEqual(links.sort(),['https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/central-garage-parking', 'https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/parking-catalogne', 'https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/parking-republique', 'https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/parking-saint-martin', 'https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/parking-square-et-dalle-arago', 'https://www.mairie-perpignan.fr/proximite-securite/stationnement-sur-voirie/parkings/parking-wilson']);
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Wilson actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([42.79,2.8947],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Perpignan OK');
 }finally{await b.close()}
}})()
