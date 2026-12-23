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
 await p.evaluate(()=>map.setView([50.724,3.161],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Saint-Christophe'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Saint-Christophe'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['P+R Gare de Tourcoing','Parking Saint-Christophe','Parking de La Tossée','Place de la Résistance']);
 assert.equal(new Set(ids.map(x=>x[0])).size,4);
 assert.equal(ids.length,4);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.tourcoing.fr/developpement-durable/transports/"]').count(),1);
 assert.match(await p.locator('dialog[open]').innerText(),/conditions d’achat/);
 await p.evaluate(()=>sheet.close());
 assert(await p.evaluate(()=>parkings.find(x=>x.id==='osm:way:1271449581').restricted));
 assert.deepEqual(await p.evaluate(()=>[...new Set(localParkingFallback([50.706,3.17],()=>null).map(x=>x.fallbackCity))].sort()),['Roubaix','Tourcoing']);
 assert(await p.evaluate(()=>!localParkingFallback([50.724,3.161],key=>key==='static:lille'?{data:[{id:'lille:GDT1'}]}:null).some(x=>x.id==='osm:way:1271449581')));
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:8075160357,lat:50.7205703,lon:3.1600741,tags:{amenity:'parking',name:'Parking Saint-Christophe actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Saint-Christophe actualisé'));
 assert.equal(await p.evaluate(()=>parkings.filter(x=>x.id==='lille:GDT1'||x.id==='osm:way:1271449581').length),1);
 await p.evaluate(()=>{map.setView([50.95,3.161],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Tourcoing OK');
 }finally{await b.close()}
}})()
