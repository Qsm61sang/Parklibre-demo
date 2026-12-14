const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.setDefaultTimeout(16000);
   await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await page.locator('#live-city').selectOption('Bordeaux');
   await page.locator('#live-state').filter({hasText:'relevés'}).waitFor();
   await page.locator('#compare-button').tap();
   await page.locator('#live-list button').filter({hasText:'Bassins A Flots'}).tap();
   const sheet=page.locator('#live-sheet');
   await sheet.waitFor();
   const text=await sheet.innerText();
   console.log(engine.name(),text);
   assert.match(text,/24 h\/24/);
   assert.match(text,/2,80/);
   assert.equal(await sheet.locator('.go').count(),Number(text.includes('places libres')||text.includes('place libre')));
   await sheet.locator('summary').tap();
   assert.match(await sheet.innerText(),/24,80/);
   for(const [width,height] of [[320,568],[568,320],[390,844]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(300);
    assert(await sheet.evaluate(el=>el.clientWidth>=el.scrollWidth-1&&el.getBoundingClientRect().bottom<=innerHeight+1));
   }
   if(process.env.SHOTS)await page.screenshot({path:'/tmp/sheet94'+engine.name()+'.png'});
   await page.locator('#live-close').tap();
   await page.locator('.live-pin[title^="Bassins A Flots"]').tap();
   await sheet.waitFor();
   await page.context().setOffline(true);
   await sheet.waitFor({state:'hidden'});
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
