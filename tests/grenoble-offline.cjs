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
 await p.evaluate(()=>map.setView([45.190,5.721],15,{animate:false}));
 await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='Estacade'));
 const ids=await p.evaluate(()=>{
  parkingDetails(parkings.find(x=>x.name==='Estacade'),map.getCenter());
  return parkings.map(x=>[x.id,comparablePrice(x,60)]);
 });
 const {normalizeRegional}=await import('../beta/parklibre-live.mjs');
 const expected=Array.from({length:17},(_,i)=>{
  const x=normalizeRegional('Grenoble',{id:'38185-P-'+String(i+1).padStart(3,'0')});
  return [x.id,[x.location.lat,x.location.lon]];
 });
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>[x.id,x.coords]).sort()),expected.filter(([id])=>!id.endsWith('010')));
 assert.equal(ids.length,16);
 assert(ids.every(x=>x[1]===null));
 assert.match(await p.locator('dialog[open]').innerText(),/Disponibilité inconnue/);
 assert.equal(await p.locator('dialog[open] a[href="https://www.data.gouv.fr/datasets/parkings-6"]').count(),1);
 await p.evaluate(()=>sheet.close());
 await p.evaluate(()=>map.setView([45.162166,5.738663],15,{animate:false}));
 await p.waitForFunction(()=>parkings.some(x=>x.name==='Géants'));
 assert.deepEqual(await p.evaluate(()=>parkings.map(x=>[x.id,x.coords])),[expected[9]]);
 await p.evaluate(()=>map.setView([45.190,5.721],15,{animate:false}));
 await p.waitForFunction(()=>parkings.length===16&&!activeLoad);
 await p.route(/\/interpreter\?/,r=>r.fulfill({json:{elements:[
  {type:'node',id:999999999,lat:45.18878,lon:5.716033,tags:{amenity:'parking',name:'Estacade actualisé',access:'yes'}}
 ]}}));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>!activeLoad&&parkings.some(x=>x.name==='Estacade actualisé'));
 assert.equal(await p.evaluate(()=>parkings.length),1);
 await p.evaluate(()=>{map.setView([45.29,5.724],15,{animate:false})});
 await p.waitForFunction(()=>!parkings.length);
 console.log(engine.name(),'Grenoble OK');
 }finally{await b.close()}
}})()
