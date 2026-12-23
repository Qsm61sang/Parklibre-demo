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
 await p.evaluate(()=>map.setView([48.892,2.2072],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Les Lumières'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Les Lumières'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Parking Docteur Pierre', 'Parking Hôtel de Ville', 'Parking La Croix', 'Parking Les Lumières', 'Parking Les Provinces Françaises', 'Parking des Chenevreux']);
 assert(await p.evaluate(()=>parkings.every(x=>x.fallbackCity==='Nanterre')));
 assert.equal(new Set(ids.map(x=>x[0])).size,6);
 assert.equal(ids.length,6);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://semna.fr/parkings/les-lumieres/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:693343388,lat:48.8922903,lon:2.1954697,tags:{amenity:'parking',name:'Parking Les Lumières actualisé',access:'yes'}}
 ]}}));
 const links=await p.evaluate(()=>parkings.map(item=>{
  parkingDetails(item,map.getCenter());
  const link=document.querySelector('dialog[open] a[href^="https://semna.fr/parkings/"]');
  sheet.close();
  return link?.href;
 }));
 assert.equal(new Set(links).size,6);
 assert(links.every(link=>link?.endsWith('/')));
 await p.evaluate(()=>map.setView([48.892,2.198],15,{animate:false}));
 await p.waitForFunction(()=>!pilotAt([map.getCenter().lat,map.getCenter().lng])&&parkingsLoaded&&parkings.length===6);
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Les Lumières actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>map.setView([48.892,2.2072],15,{animate:false}));
 await p.waitForFunction(()=>!activeLoad&&parkings.length>6&&parkings.every(x=>!x.fallbackCity),null,{timeout:25000});
 await p.context().setOffline(true);
 await p.evaluate(()=>{map.setView([48.99,2.16],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Nanterre OK');
 }finally{await b.close()}
}})()
