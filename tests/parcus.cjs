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
for(const [city,count,host] of [['Lille',4,'www.effia.com'],['Poitiers',6,'www.grandpoitiers.fr']]){
 const links=siteInventory(city).map(p=>checkParkingUrl({...p,coords:[p.location.lat,p.location.lon]},true)).filter(Boolean);
 assert.equal(links.length,count);
 assert(links.every(link=>new URL(link).hostname===host));
 if(city==='Poitiers')assert(links.every(link=>link.endsWith('#c22283')));
}
for(const [id,name,lat,lon,slug] of [
 [221,'Huit Mai 45',44.83629,-0.58577,'8-mai-1945'],
 [220,'Centre Commercial Meriadeck',44.83916,-0.58397,'centre-commercial-meriadeck'],
 [593,'Grand Parc',44.86320,-0.57851,'grand-parc'],
 [225,'Republique',44.83459,-0.58004,'republique'],
 [231,'Porte De Bordeaux',44.83307,-0.59781,'porte-de-bordeaux'],
 [222,'Gambetta',44.84001,-0.58301,'gambetta']
]){
 const p={id:'bordeaux:'+id,name,coords:[lat,lon],status:'unknown',operatorUrl:'https://example.invalid/'};
 assert.equal(checkParkingUrl(p,true),'https://www.mtpk.fr/parking/parking-'+slug+'/');
 assert.equal(checkParkingUrl(p,false),null);
 assert.equal(checkParkingUrl({...p,conflict:true},true),null);
}
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https:/,r=>{
   if(/parcus\.com|effia\.com|www\.grandpoitiers\.fr|mtpk\.fr/.test(r.request().url()))errors.push('Contact externe automatique');
   if(new URL(r.request().url()).hostname==='datahub.bordeaux-metropole.fr'){
    return r.fulfill({json:{total_count:1,results:[{gid:'222',nom:'Gambetta',connecte:1,libres:12,total:50,etat:'LIBRE',mdate:new Date(Date.now()-1000000).toISOString(),
     geo_point_2d:{lat:44.84001,lon:-0.58301},url:'https://example.invalid/'}]}});
   }
   if(new URL(r.request().url()).hostname!=='data.strasbourg.eu')return r.abort();
   return r.fulfill({json:{total_count:1,results:[{idsurfs:'1375_DEP_1',nom_parking:'Parking Austerlitz',
    position:{lat:48.57796,lon:7.7518},total:482,libre:280,etat:1,etat_descriptif:'Ouvert',
    ts:new Date(Date.now()-1000000).toISOString()}]}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#live-toggle');
  await page.waitForFunction(()=>typeof document.querySelector('#live-city').onchange==='function');
  await page.selectOption('#live-city','Bordeaux');
  await page.locator('.live-pin[title^="Gambetta"]').tap();
  const metpark=page.getByRole('link',{name:/Gambetta · METPARK/});
  assert.equal(await metpark.getAttribute('href'),'https://www.mtpk.fr/parking/parking-gambetta/');
  assert(await page.locator('#live-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await page.tap('#live-close');
  await page.selectOption('#live-city','Strasbourg');
  await page.waitForFunction(()=>document.querySelectorAll('.live-pin').length>0);
  await page.evaluate(()=>{map.setView([48.57796,7.7518],18,{animate:false})});
  await page.waitForSelector('.live-pin.expired[aria-label*="expiré"] svg');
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
  console.log(engine.name(),'Liens des parkings OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
