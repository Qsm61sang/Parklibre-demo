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
 await page.waitForSelector('.marker-cluster');
 for(const width of [320,390]){
  await page.setViewportSize({width,height:700});
  await page.waitForTimeout(500);
  const target=await page.evaluate(()=>{
   for(const node of document.querySelectorAll('.marker-cluster')){
    const box=node.getBoundingClientRect(),x=box.x+20,y=box.y+20;
    if(+node.innerText<=15 && node.contains(document.elementFromPoint(x,y)))return {x,y,n:+node.innerText};
   }
  });
  assert(target);
  await page.touchscreen.tap(target.x,target.y);
  await page.waitForSelector('#group-sheet[open]');
  const rows=page.locator('#group-list button');
  assert.equal(await rows.count(),target.n);
  assert(await page.evaluate(()=>document.querySelector('#group-sheet').scrollWidth<=innerWidth));
  if(width===320){
   await rows.last().tap();
   await page.waitForSelector('#parking-sheet[open]');
   await page.keyboard.press('Escape');
  }else{
   await page.tap('#group-zoom');
   await page.waitForSelector('#group-sheet',{state:'hidden'});
  }
 }
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
