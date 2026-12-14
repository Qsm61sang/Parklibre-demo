const {webkit,chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({...devices[engine===webkit?'iPhone 13':'Pixel 5'],viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(9000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>{
    return r.abort();
   });
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='BAUDOYER'));
   await p.tap('#compare-button');
   await p.selectOption('#compare-duration','180');
   const line=p.locator('.trip-choice').first();
   const amount=await line.locator('strong').textContent();
   const link=await line.locator('a').getAttribute('href');
   assert.equal(new URL(link).hostname,engine===webkit?'maps.apple.com':'www.google.com');
   assert(await line.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await line.locator('button').tap();
   await p.waitForSelector('#parking-sheet[open]');
   assert.equal(await p.textContent('.trip-summary strong'),'3 h · '+amount);
   assert.equal(await p.locator('.routes a').first().getAttribute('href'),link);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'3 h, montant et itinéraire identiques OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
