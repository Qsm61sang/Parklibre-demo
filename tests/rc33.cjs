const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(7500);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://**/*',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&streetsLoaded&&!activeLoad);
   await p.waitForSelector('#basemapStatus:not(:empty)');
   assert.match(await p.innerText('#parkingStatus'),/Paris/);
   assert.equal(await p.innerText('#status'),'');
   assert(await p.locator('.map-status').evaluate(el=>el.scrollHeight<=el.clientHeight+1));
   console.log(engine.name(),await p.locator('#map').boundingBox());
   for(const [width,height] of [[320,568],[568,320],[390,844]]){
    await p.setViewportSize({width,height});
    await p.tap('#catalogue-key');
    const guide=p.locator('#catalogue-guide');
    assert(await guide.isVisible());
    assert(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await guide.locator('button').tap();
    assert(await guide.isHidden());
   }
   await p.selectOption('#live-city','Nantes');
   await p.waitForSelector('#live-key');
   assert(await p.isHidden('#catalogue-key'));
   await p.tap('#live-key');
   assert(await p.isVisible('#legend-sheet'));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
