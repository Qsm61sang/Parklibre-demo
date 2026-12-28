const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-12-28T11:00:00Z'));
  const features=sites.map(({id,name,location:{lat,lon}})=>({properties:{
   id:id.slice(6),nom:name+' ',latitude:lat,longitude:lon,etat:'OUVERT',
   nbr_total:100,nbr_libre:25,dtdate:'2026-12-28T10:59:00Z'
  }}));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.lillemetropole.fr'?
   r.fulfill({json:{features,numberMatched:features.length},headers:{Date:'Mon, 28 Dec 2026 11:00:00 GMT'}}):r.abort());
  await page.goto(process.env.BASE);
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Lille');
  await page.waitForSelector('#live-best:enabled');
  const filter=(h,pmr)=>page.evaluate(([h,pmr])=>{
   byId('height-filter').value=h;
   byId('pmr-filter').checked=pmr;
   byId('height-filter').dispatchEvent(new Event('input'));
  },[h,pmr]);
  for(const [h,pmr] of [['2,31',false],['1,80',true]]){
   await filter(h,pmr);
   for(const id of ['live-best','live-near'])assert(await page.isDisabled('#'+id));
  }
  await filter('2,30',false);
  await page.tap('#live-best');
  assert.match(await page.innerText('#live-name'),/Nouveau Siècle/);
  assert.match(await page.innerText('#live-detail'),/2,30 m/);
  assert.doesNotMatch(await page.innerText('#live-detail'),/Places PMR répertoriées/);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
const {liveVehicle}=require('../beta/parklibre-live-map.mjs');
const {siteInventory}=require('../beta/parklibre-live.mjs');
const sites=siteInventory('Lille').map(p=>({...p,coords:[p.location.lat,p.location.lon]}));
const now=Date.parse('2026-12-28T11:00Z');
const cm={LIL0001:190,LIL0005:185,LIL0009:190,LIL0014:230};
assert.equal(sites.filter(p=>liveVehicle(p,now)).length,4);
for(const p of sites){
 assert.equal(liveVehicle(p,now)?.cm,cm[p.id.slice(6)]);
 assert.equal(liveVehicle(p,Date.parse('2027-01-26T00:00+01:00')),null);
 for(const change of [{name:'Autre'},{conflict:true},{coords:[0,0]}])assert.equal(liveVehicle({...p,...change},now),null);
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
