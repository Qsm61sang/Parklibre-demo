const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-12-28T11:00:00Z'));
  const sites=[[2,'DECRE - BOUFFAY',47.216663,-1.554005],[44,'GARE SUD 2',47.216981,-1.536316],[36,'BACO 2',47.213151,-1.551604]];
  await page.route(/^https:/,r=>{
   if(new URL(r.request().url()).hostname!=='data.nantesmetropole.fr')return r.abort();
   const results=sites.map(([grp_identifiant,grp_nom,lat,lon])=>({grp_identifiant,grp_nom,location:{lat,lon},grp_statut:5,grp_disponible:12,grp_complet:2,grp_exploitation:100,grp_horodatage:'2026-12-28T10:59:00Z'}));
   return r.fulfill({json:{results:r.request().url().includes('parcs-relais')?[]:results}});
  });
  await page.goto(process.env.BASE);
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Nantes');
  await page.waitForSelector('#live-best:enabled');
  const filter=(h,pmr)=>page.evaluate(([h,pmr])=>{
   byId('height-filter').value=h;
   byId('pmr-filter').checked=pmr;
   byId('height-filter').dispatchEvent(new Event('input'));
  },[h,pmr]);
  await filter('1,81',true);
  assert(await page.isDisabled('#live-best'));
  await filter('1,80',true);
  await page.tap('#live-best');
  assert.match(await page.innerText('#live-detail'),/Places PMR répertoriées · 10/);
  await page.tap('#live-close');
  await filter('1,81',false);
  await page.tap('#live-best');
  assert.match(await page.innerText('#live-detail'),/2,15 m/);
  assert.doesNotMatch(await page.innerText('#live-detail'),/Places PMR répertoriées/);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
