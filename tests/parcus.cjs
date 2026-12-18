const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {checkParkingUrl}=require('../beta/parklibre-live-map.mjs');
const {siteInventory}=require('../beta/parklibre-live.mjs');
const sites=siteInventory('Strasbourg').map(p=>({...p,coords:[p.location.lat,p.location.lon]}));
const urls=sites.map(p=>checkParkingUrl(p,true)).filter(Boolean);
assert.equal(new Set(urls).size,10);
for(const p of sites){
 assert.equal(checkParkingUrl(p,false),null);
 for(const change of [{name:'Autre'},{coords:[0,0]},{status:'available'},{status:'full'},{status:'closed'},{conflict:true}]){
  assert.equal(checkParkingUrl({...p,...change},true),null);
 }
}
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>{
   if(r.request().url().includes('parcus.com'))errors.push('Contact externe automatique');
   if(new URL(r.request().url()).hostname!=='data.strasbourg.eu')return r.abort();
   return r.fulfill({json:{total_count:1,results:[{idsurfs:'1375_DEP_1',nom_parking:'Parking Austerlitz',
    position:{lat:48.57796,lon:7.7518},total:482,libre:280,etat:1,etat_descriptif:'Ouvert',
    ts:new Date(Date.now()-1000000).toISOString()}]}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#live-toggle');
  await page.selectOption('#live-city','Strasbourg');
  await page.waitForFunction(()=>document.querySelectorAll('.live-pin').length>0);
  await page.evaluate(()=>{map.setView([48.57796,7.7518],18,{animate:false})});
  await page.locator('.live-pin[title^="Parking Austerlitz"]').tap();
  const link=page.getByRole('link',{name:/Vérifier auprès du parking/});
  await link.waitFor();
  assert.equal(await link.getAttribute('href'),'https://www.parcus.com/parkings/austerlitz/');
  assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
  assert.equal(await link.getAttribute('target'),'_blank');
  assert(await page.locator('#live-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await page.context().setOffline(true);
  await link.waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'Parcus OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
