const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'));
  let minute=59;
  await page.route(/^https:/,r=>{
   const url=new URL(r.request().url());
   if(url.hostname!=='data.ampmetropole.fr')return r.abort();
   const results=[{nom:'Monthyon',commune:'MARSEILLE',tempsreel:'True',pointgeo:{lat:43.290933678662,lon:5.3752835750873},
    voitureplacesoccupees:'80',voitureplacescapacite:100,voitureplacesdisponibles:20,datemajpy:'2026-12-21 09:'+minute+':00'}];
   return r.fulfill({json:url.pathname.endsWith('/records')?{results,total_count:1}:{metas:{default:{data_processed:'2026-12-21T08:59:00Z'}}}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Marseille');
  await page.tap('#compare-button');
  const cards=page.locator('.live-card');
  await cards.first().waitFor();
  assert.match(await cards.first().innerText(),/2,40/);
  assert.match(await cards.first().innerText(),/20 places libres/);
  assert(await page.isDisabled('#live-best'));
  await page.selectOption('#live-cap','0');
  assert.equal(await cards.count(),0);
  await page.selectOption('#compare-duration','30',{force:true});
  assert.equal(await cards.count(),1);
  const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('online')));
  minute=57;await refresh();
  await page.waitForFunction(()=>document.querySelector('#live-list').textContent.includes('plus ancien'));
  assert.doesNotMatch(await cards.first().innerText(),/20 places libres/);
  minute=59;await refresh();
  await page.waitForFunction(()=>document.querySelector('#live-list').textContent.includes('20 places libres'));
  await page.clock.setFixedTime(new Date('2026-12-21T09:14:01Z'));
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  assert.match(await cards.first().innerText(),/Relevé expiré/);
  assert.doesNotMatch(await cards.first().innerText(),/20 places libres/);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
