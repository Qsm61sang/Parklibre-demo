const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const results=require('./rennes-fixtures.json').map(([id,key,lat,lon])=>({id,key,geo:{lat,lon},status:'OUVERT',free:20,max:100}));
async function run(engine,january=false){
 const date=january?'2027-01-04':'2026-12-21';
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date(date+'T09:00:00Z'));
  await page.route(/^https:/,r=>{
   const url=new URL(r.request().url());
   if(url.hostname!=='data.rennesmetropole.fr')return r.abort();
   return r.fulfill({json:url.pathname.endsWith('/records')?{results,total_count:results.length}:{metas:{default:{data_processed:date+'T08:59:00Z'}}}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Rennes Citédia');
  await page.tap('#compare-button');
  const cards=page.locator('.live-card');
  await cards.first().waitFor();
  if(january){
   await page.selectOption('#live-cap','2');
   assert.equal(await cards.count(),1);
   assert.match(await page.innerText('#live-balance'),/8 hors budget · 1 tarif inconnu/);
   assert.match(await cards.first().innerText(),/Arsenal/);
   await page.selectOption('#live-cap','0');
   await page.selectOption('#compare-duration','30',{force:true});
   assert.equal(await cards.count(),0);
   assert(await page.isDisabled('#live-best'));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),date,'OK');
   return;
  }
  assert.equal(await cards.count(),10);
  assert.match(await cards.first().innerText(),/Kennedy/);
  assert(await page.isDisabled('#live-best'));
  await page.selectOption('#live-cap','2');
  assert.equal(await cards.count(),2);
  await page.selectOption('#live-sort','walk');
  assert.match(await cards.first().innerText(),/Arsenal/);
  await page.selectOption('#live-cap','0');
  assert.equal(await cards.count(),0);
  await page.selectOption('#compare-duration','30',{force:true});
  assert.equal(await cards.count(),1);
  assert.match(await cards.first().innerText(),/Kennedy/);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])for(const jan of [false,true])await run(engine,jan)})();
