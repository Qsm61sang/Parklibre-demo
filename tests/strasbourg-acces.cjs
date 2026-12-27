const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-12-28T11:00:00Z'));
  const results=[
   ['1378_DEP_4','Parking Centre Opéra Broglie',48.58569,7.74927],
   ['1377_DEP_3','Parking Bateliers',48.581,7.75605]
  ].map(([idsurfs,nom_parking,lat,lon])=>({idsurfs,nom_parking,position:{lat,lon},etat:1,etat_descriptif:'Ouvert',libre:25,total:100,ts:'2026-12-28T10:59:00Z'}));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.strasbourg.eu'?
   r.fulfill({json:{results,total_count:results.length},headers:{Date:'Mon, 28 Dec 2026 11:00:00 GMT'}}):r.abort());
  await page.goto(process.env.BASE);
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Strasbourg');
  await page.waitForSelector('#live-best:enabled');
  const filter=(h,pmr)=>page.evaluate(([h,pmr])=>{
   byId('height-filter').value=h;
   byId('pmr-filter').checked=pmr;
   byId('height-filter').dispatchEvent(new Event('input'));
  },[h,pmr]);
  await page.evaluate(()=>{map.setView([48.58569,7.74927],16,{animate:false})});
  await filter('1,90',false);
  await page.tap('#live-near');
  assert.match(await page.innerText('#live-name'),/Broglie/);
  assert.match(await page.innerText('#live-detail'),/1,90 m/);
  assert.doesNotMatch(await page.innerText('#live-detail'),/Places PMR répertoriées/);
  await page.tap('#live-close');
  await filter('1,90',true);
  await page.tap('#live-near');
  assert.match(await page.innerText('#live-name'),/Bateliers/);
  assert.match(await page.innerText('#live-detail'),/Places PMR répertoriées · 6/);
  await page.tap('#live-close');
  await filter('2,01',false);
  assert(await page.isDisabled('#live-best'));
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
const {liveVehicle}=require('../beta/parklibre-live-map.mjs');
const {siteInventory}=require('../beta/parklibre-live.mjs');
const sites=siteInventory('Strasbourg').map(p=>({...p,coords:[p.location.lat,p.location.lon]}));
const now=Date.parse('2026-12-28T11:00Z');
const rows=sites.map(p=>liveVehicle(p,now)).filter(Boolean);
assert.equal(rows.length,9);
assert.equal(rows.filter(r=>r.bays).length,5);
for(const p of sites){
 assert.equal(liveVehicle(p,Date.parse('2027-01-26T00:00+01:00')),null);
 for(const change of [{name:'Autre'},{conflict:true},{coords:[0,0]}])assert.equal(liveVehicle({...p,...change},now),null);
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
