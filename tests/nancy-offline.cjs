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
 await p.evaluate(()=>map.setView([48.6929,6.1837],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Dom Calmet'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Dom Calmet'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Parking Charles III', 'Parking Dom Calmet', 'Parking Faubourg des III Maisons', 'Parking Joffre - Saint-Thiébaut', 'Parking Kennedy', 'Parking Place Stanislas', 'Parking Place des Vosges', 'Parking Saint-Dizier', 'Parking Saint-Léon', 'Parking Saint-Nicolas', 'Parking Saint-Sébastien', 'Parking Ville-Vieille Carnot', 'Parking de la Manufacture', 'Parking des Deux Rives']);
 assert.equal(new Set(ids.map(x=>x[0])).size,14);
 assert.equal(ids.length,14);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://www.nancy.fr/services/mobilites-et-stationnements/toutes-nos-offres-de-stationnement"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:747780444,lat:48.6916203,lon:6.1811266,tags:{amenity:'parking',name:'Parking Dom Calmet actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Dom Calmet actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([48.79,6.1837],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Nancy OK');
 }finally{await b.close()}
}})()
