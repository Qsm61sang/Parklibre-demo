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
 await p.evaluate(()=>map.setView([43.9493,4.8053],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Les Halles'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Les Halles'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Les Halles', 'P+R Parking des Italiens Université', 'Parking Oratoire', "Parking de l'Île Piot", 'Parking du Palais des Papes']);
 assert.equal(new Set(ids.map(x=>x[0])).size,5);
 assert.equal(ids.length,5);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://avignon-tourisme.com/informations-pratiques/ou-se-garer-a-avignon/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 for(const id of ['osm:relation:6543907','osm:way:79057778']){
  await p.evaluate(id=>parkingDetails(parkings.find(x=>x.id===id),map.getCenter()),id);
  assert.match(await p.locator('dialog[open]').innerText(),/Vérifie la hauteur/);
  await p.evaluate(()=>sheet.close());
 }
 await p.route(/\/interpreter\?/,r=>r.fulfill({json:{elements:[
  {type:'node',id:92897807,lat:43.9476394,lon:4.810267,tags:{amenity:'parking',name:'Les Halles actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Les Halles actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([44.05,4.8053],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Avignon OK');
 }finally{await b.close()}
}})()
