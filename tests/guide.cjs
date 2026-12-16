const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 assert(await page.isHidden('#quick-guide'));
 for(const [width,height] of [[320,568],[390,844],[568,320],[540,360],[1280,800]]){
  await page.setViewportSize({width,height});
  await page.tap('#guide-open');
  assert(await page.evaluate(()=>['header','.top','#quick-guide'].every(sel=>{
   const el=document.querySelector(sel);
   return el.scrollWidth<=el.clientWidth+1;
  })),String(width));
  await page.tap('#guide-close');
 }
 await page.setViewportSize({width:320,height:568});
 for(const [step,target] of [['search','#search-panel'],['compare','#compare-panel'],['car','#car-sheet']]){
  await page.tap('#guide-open');
  await page.tap('#guide-'+step);
  await page.waitForSelector(target);
  assert(await page.isHidden('#quick-guide'));
  await page.tap(step==='car'?'#car-close':target+' [data-map]');
 }
 await page.tap('[data-view=settings]');
 await page.tap('#settings-panel [data-guide]');
 await page.keyboard.press('Escape');
 await page.waitForSelector('#quick-guide',{state:'hidden'});
 assert(await page.isVisible('#settings-panel'));
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
