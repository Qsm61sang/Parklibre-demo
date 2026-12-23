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
 await p.evaluate(()=>map.setView([49.1196,6.1764],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Parking Saint Jacques'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Parking Saint Jacques'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>x.name).sort()),['Gare de Metz - Lafayette', 'Gare-Centre Pompidou Metz', 'Gare-Charles De Gaulle', "Maud'huy", 'Paixhans', 'Parking Château d’eau', 'Parking Mazelle', 'Parking Muse', 'Parking Saint Jacques', 'Parking de la République', 'Parking des Messageries', 'Place Coislin', 'Saint-Thiébault', 'Théâtre-Comédie']);
 assert(await p.evaluate(()=>parkings.every(x=>x.fallbackCity==='Metz')));
 assert.equal(new Set(ids.map(x=>x[0])).size,14);
 assert.equal(ids.length,14);
 assert(ids.every(x=>x[1]===null));
 assert.equal(await p.locator('dialog[open] a[href="https://metz.fr/lieux/lieu-363.php"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.route('**/interpreter?*',r=>r.fulfill({json:{elements:[
  {type:'node',id:11139719598,lat:49.1177216,lon:6.1788915,tags:{amenity:'parking',name:'Parking Saint Jacques actualisé',access:'yes'}}
 ]}}));
 const links=await p.evaluate(()=>parkings.map(item=>{
  parkingDetails(item,map.getCenter());
  const link=document.querySelector('dialog[open] a[href^="https://metz.fr/lieux/lieu-"]');
  sheet.close();
  return link?.href;
 }));
 assert.equal(new Set(links).size,14);
 assert.deepEqual(links.sort(),['https://metz.fr/lieux/lieu-276.php', 'https://metz.fr/lieux/lieu-360.php', 'https://metz.fr/lieux/lieu-363.php', 'https://metz.fr/lieux/lieu-364.php', 'https://metz.fr/lieux/lieu-365.php', 'https://metz.fr/lieux/lieu-366.php', 'https://metz.fr/lieux/lieu-367.php', 'https://metz.fr/lieux/lieu-368.php', 'https://metz.fr/lieux/lieu-369.php', 'https://metz.fr/lieux/lieu-370.php', 'https://metz.fr/lieux/lieu-371.php', 'https://metz.fr/lieux/lieu-4086.php', 'https://metz.fr/lieux/lieu-4225.php', 'https://metz.fr/lieux/lieu-4273.php']);
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Parking Saint Jacques actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([49.21,6.1764],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Metz OK');
 }finally{await b.close()}
}})()
