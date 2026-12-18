const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-19T19:00:00Z'));
  const results=[['005','Verdun (surface)',46.1627085,-1.1541917],['007','Verdun',46.1625275,-1.1533092]].map(([id,name,lat,lon])=>({
   id:'17300-P-'+id,name,location:{lat,lon},updatedAt:'2026-12-19T18:58:00Z',capacity:200,free:20
  }));
  await page.route(/^https:/,r=>r.abort());
  await page.route('**/larochelle.json',r=>r.fulfill({json:{results,total_count:2}}));
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','La Rochelle');
  await page.waitForSelector('#live-best:enabled');
  await page.evaluate(()=>{
   for(const [id,value] of [['live-duration','120'],['live-cap','0']]){
    const el=document.getElementById(id);
    el.value=value;el.dispatchEvent(new Event('change'));
   }
  });
  await page.tap('.live-pin.group');
  const list=page.locator('#group-list');
  await list.waitFor();
  assert.equal(await list.locator('button').count(),2);
  assert.match(await list.locator('[data-choice]').innerText(),/surface[\s\S]*0,00/);
  const underground=list.locator('button').filter({hasText:'souterrain'});
  assert.match(await underground.innerText(),/1,00.*min à pied.*hors budget/);
  assert(await list.evaluate(el=>el.scrollWidth<=el.clientWidth));
  await underground.tap();
  await page.waitForSelector('#live-detail .facts');
  assert.match(await page.innerText('#live-detail'),/Simulation municipale/);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
