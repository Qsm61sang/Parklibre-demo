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
  const json=Object.fromEntries(['001','009','010','012'].map(id=>['38185-P-'+id,{
   time:Date.parse('2026-12-21T08:59:00Z'),nb_places_libres:15,nb_parking_libres:15,nb_pr_libres:0,nsv_id:1
  }]));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.mobilites-m.fr'?r.fulfill({json}):r.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Grenoble');
  await page.waitForSelector('#live-best:enabled');
  await page.tap('#compare-button');
  const stay=page.locator('#live-stay');
  assert(await stay.evaluate(el=>el.scrollWidth<=el.clientWidth&&[...el.querySelectorAll('select')].every(x=>x.offsetHeight>=44&&x.getBoundingClientRect().right<=innerWidth)));
  await page.selectOption('#live-cap','2');
  const cards=page.locator('.live-card');
  assert.equal(await cards.count(),15); // Le catalogue inclut aussi les sites sans comptage.
  assert.match(await page.innerText('#live-balance'),/prix indicatif/);
  await page.selectOption('#live-duration','180');
  assert.equal(await page.inputValue('#compare-duration'),'180');
  assert.equal(await cards.count(),2);
  await page.selectOption('#live-cap','0');
  assert.equal(await cards.count(),1);
  assert.match(await cards.first().innerText(),/STADE/);
  await page.selectOption('#live-duration','240');
  assert.equal(await cards.count(),0);
  await page.selectOption('#compare-duration','60',{force:true});
  assert.equal(await page.inputValue('#live-duration'),'60');
  await cards.first().locator('button').first().tap();
  await page.waitForSelector('#live-detail .facts');
  assert.match(await page.innerText('#live-detail'),/Gratuité de décembre/);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
