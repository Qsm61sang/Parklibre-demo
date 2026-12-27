const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-12-28T11:00:00Z'));
  const sites=[['LPA0703','Parking LPA Les Halles'],['LPA0774','Jean Jaurès']];
  await page.route(/^https:/,r=>{
   if(new URL(r.request().url()).hostname!=='download.data.grandlyon.com')return r.abort();
   return r.fulfill({json:sites.map(([id,name])=>({'Parking_schema:identifier':id,'Parking_schema:name':name,
    'dct:date':'2026-12-28T10:59:00Z','mv:currentValue':25,ferme:false}))});
  });
  await page.goto(process.env.BASE);
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Lyon');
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
  assert.match(await page.innerText('#live-detail'),/Places PMR répertoriées · 10. Disponibilité inconnue/);
  await page.tap('#live-close');
  await filter('2',false);
  await page.tap('#live-best');
  assert.match(await page.innerText('#live-detail'),/2,00 m/);
  assert.doesNotMatch(await page.innerText('#live-detail'),/Places PMR répertoriées/);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
