const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine,mode){
 const lille=mode==='Lille',evening=mode==='soirée',free=mode==='gratuit';
 const amount=lille?/5[,.]70/:evening?/2[,.]00/:free?/0[,.]00/:/1[,.]00/;
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date(evening?'2026-12-21T21:00:00Z':'2026-12-21T09:00:00Z'));
  const results=[['1375_DEP_1','Parking Austerlitz',48.57796,7.7518],['1390_DEP_16','Parking Centre historique Petite France',48.5792,7.73526]].map(([idsurfs,nom_parking,lat,lon])=>({
   idsurfs,nom_parking,position:{lat,lon},libre:12,total:50,etat:1,etat_descriptif:'Ouvert',ts:evening?'2026-12-21T20:59:00Z':'2026-12-21T08:59:00Z'
  }));
  const features=[['LIL0014','Nouveau Siècle',50.6373,3.05940],['LIL0009','Opéra',50.63930,3.06655]].map(([id,nom,latitude,longitude])=>({
   properties:{id,nom,latitude,longitude,nbr_total:50,nbr_libre:12,etat:'OUVERT',dtdate:'2026-12-21T08:59:00Z'}
  }));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.lillemetropole.fr'?r.fulfill({json:{features,numberMatched:2}}):new URL(r.request().url()).hostname==='data.strasbourg.eu'?r.fulfill({json:{total_count:2,results}}):r.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city',lille?'Lille':'Strasbourg');
  await page.waitForSelector('#live-best:enabled');
  await page.selectOption('#compare-duration',lille||evening?'180':free?'30':'60',{force:true});
  await page.tap('#compare-button');
  await page.selectOption('#live-sort','price');
  for(const selector of ['.live-card','.compact-row']){
   if(selector==='.compact-row')await page.tap('#live-compact');
   const choice=page.locator(selector+' [data-choice],'+selector+'[data-choice]').first();
   assert.match(await choice.innerText(),lille?/Nouveau Siècle/i:evening?/Austerlitz|Petite France/i:/Petite France/i);
   assert.match(await choice.innerText(),amount);
   if(selector==='.compact-row')await choice.tap();
  }
  assert.match(await page.innerText('#live-detail'),amount);
  const link=page.getByText(lille?'Grille EFFIA sans réservation':evening?'Forfait soirée Parcus':'Grille de jour Parcus');
  const href=await link.getAttribute('href');
  if(lille)assert.equal(href,'https://www.effia.com/parking/parking-lille-nouveau-siecle-effia');
  else if(evening)assert.match(href,/^https:\/\/www\.parcus\.com\/parkings\//);
  else assert.equal(href,'https://www.parcus.com/parkings/centre-historique-petite-france/');
  console.log(engine.name(),mode,'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])for(const mode of ['Lille','soirée','gratuit','jour'])await run(engine,mode)})();
