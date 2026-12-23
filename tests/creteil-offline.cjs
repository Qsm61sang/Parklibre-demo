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
 await p.evaluate(()=>map.setView([48.7778,2.4531],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Brossolette'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Brossolette'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Parking Brossolette','Parking Joly – Porte de Brie','Parking de la Brèche']);
 assert.equal(new Set(ids.map(x=>x[0])).size,3);
 assert.equal(ids.length,3);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.ville-creteil.fr/stationnement-reglemente"]').count(),1);
 assert.match(await p.locator('dialog[open]').innerText(),/sans abonnement/);
 assert(await p.evaluate(()=>parkings.every(x=>x.restricted)&&parkings.find(x=>x.id==='osm:way:80229109').updated==='2022-04-21'));
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:767272926,lat:48.7920303,lon:2.4620992,tags:{amenity:'parking',name:'Parking Brossolette actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Brossolette actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.context().setOffline(true);
 await p.evaluate(()=>map.setView([48.793,2.46],15,{animate:false}));
 await p.waitForFunction(()=>parkings.length===3&&parkings.every(x=>x.fallbackCity==='Créteil'));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.length>3&&parkings.every(x=>!x.fallbackCity),null,{timeout:25000});
 await p.context().setOffline(true);
 await p.evaluate(()=>{map.setView([48.71,2.4531],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Créteil OK');
 }finally{await b.close()}
}})()
