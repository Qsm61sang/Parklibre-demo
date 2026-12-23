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
 await p.evaluate(()=>map.setView([50.691,3.1741],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Grand Rue'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Grand Rue'),map.getCenter());
  return parkings.filter(x=>x.fallbackCity==='Roubaix').map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.filter(x=>x.fallbackCity==='Roubaix').map(x=>x.name).sort()),['Parking Churchill', 'Parking Gare Roubaix', 'Parking Grand Rue', 'Parking Lannoy-Gambetta', 'Parking Liberté']);
 assert(await p.evaluate(()=>parkings.length===6&&parkings.some(x=>x.name==='Parking de La Tossée')));
 assert.equal(new Set(ids.map(x=>x[0])).size,5);
 assert.equal(ids.length,5);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/grande-rue-roubaix/"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:8627045202,lat:50.6929567,lon:3.1774588,tags:{amenity:'parking',name:'Parking Grand Rue actualisé',access:'yes'}}
 ]}}));
 const links=await p.evaluate(()=>parkings.filter(x=>x.fallbackCity==='Roubaix').map(item=>{
  parkingDetails(item,map.getCenter());
  const link=document.querySelector('dialog[open] a[href^="https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/"]');
  sheet.close();
  return link?.href;
 }));
 assert.equal(new Set(links).size,5);
 assert.deepEqual(links.sort(),['https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/gare-roubaix/', 'https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/grande-rue-roubaix/', 'https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/lannoy-gambetta-roubaix/', 'https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/parking-liberte/', 'https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/winston-churchill-roubaix/']);
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Grand Rue actualisé'));
 assert.equal(await p.evaluate(()=>parkings.filter(x=>x.id==='osm:node:8627045202').length),1);
 assert(await p.evaluate(()=>parkings.every(x=>!x.fallbackCity)&&new Set(parkings.map(x=>x.id)).size===parkings.length));
 await p.evaluate(()=>{map.setView([50.95,3.1741],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Roubaix OK');
 }finally{await b.close()}
}})()
