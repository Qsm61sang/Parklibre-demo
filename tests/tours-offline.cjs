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
 await p.evaluate(()=>map.setView([47.3908,0.6894],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Napoléon'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Napoléon'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Beaujardin', 'Bords de Loire - Bibliothèque', 'Botanique', 'Coty', 'Mirabeau', 'Napoléon', 'Parking le Corbusier', 'Paul Bert', 'Preuilly', 'Rabelais', 'Saint-Paul', 'Strasbourg', 'Velpeau']);
 assert.equal(new Set(ids.map(x=>x[0])).size,13);
 assert.equal(ids.length,13);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://data.tours-metropole.fr/explore/dataset/parking-gratuit-tours/"]').count(),1);
 assert.match(await p.locator('dialog[open]').innerText(),/Zone inondable/);
 await p.evaluate(()=>sheet.close());
 assert.equal(await p.evaluate(()=>new Set(toursSites.flatMap(([, ,coords])=>
  localParkingFallback(coords,()=>null).map(x=>x.id))).size),19);
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:7574504956,lat:47.39,lon:0.69,tags:{amenity:'parking',name:'Gambetta actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Gambetta actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([47.49,0.69],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Tours OK');
 }finally{await b.close()}
}})()
