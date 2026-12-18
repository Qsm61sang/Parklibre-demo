const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine,free=false){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'));
  const results=[['1375_DEP_1','Parking Austerlitz',48.57796,7.7518],['1390_DEP_16','Parking Centre historique Petite France',48.5792,7.73526]].map(([idsurfs,nom_parking,lat,lon])=>({
   idsurfs,nom_parking,position:{lat,lon},libre:12,total:50,etat:1,etat_descriptif:'Ouvert',ts:'2026-12-21T08:59:00Z'
  }));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.strasbourg.eu'?r.fulfill({json:{total_count:2,results}}):r.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Strasbourg');
  await page.waitForSelector('#live-best:enabled');
  await page.selectOption('#compare-duration',free?'30':'60',{force:true});
  await page.tap('#compare-button');
  await page.selectOption('#live-sort','price');
  for(const selector of ['.live-card','.compact-row']){
   if(selector==='.compact-row')await page.tap('#live-compact');
   const choice=page.locator(selector+' [data-choice],'+selector+'[data-choice]').first();
   assert.match(await choice.innerText(),/Petite France/i);
   assert.match(await choice.innerText(),free?/0[,.]00/:/1[,.]00/);
   if(selector==='.compact-row')await choice.tap();
  }
  assert.match(await page.innerText('#live-detail'),free?/0[,.]00/:/1[,.]00/);
  assert.equal(await page.getByText('Grille de jour Parcus').getAttribute('href'),'https://www.parcus.com/parkings/centre-historique-petite-france/');
  console.log(engine.name(),free?'30 min':'1 h','OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])for(const free of [false,true])await run(engine,free)})();
