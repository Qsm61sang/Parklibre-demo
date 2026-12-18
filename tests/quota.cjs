const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');

async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const now=Date.parse('2026-12-18T18:00:00Z'),delay=25*3600;
  let calls=0;
  await page.clock.setFixedTime(new Date(now));
  await page.route(/^https:/,route=>{
   if(!route.request().url().includes('tco-parcsrelais-star'))return route.abort();
   calls++;
   return route.fulfill({status:429,headers:{'Retry-After':String(delay),'Access-Control-Expose-Headers':'Retry-After'},body:'Quota'});
  });
  async function open(){
   await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
   await page.selectOption('#live-city','Rennes');
   await page.waitForFunction(()=>document.querySelector('#live-time').textContent.includes('Quota'));
   assert(await page.isDisabled('#live-best'));
  }
  await open();
  assert.equal(calls,1);
  assert.equal(await page.evaluate(()=>Number(localStorage.getItem('parklibre.quota.v1:Rennes'))),now+delay*1000);
  await page.clock.setFixedTime(new Date(now+3600000));
  await open();
  assert.equal(calls,1);
  await page.clock.setFixedTime(new Date(now+delay*1000));
  await open();
  assert.equal(calls,2);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
