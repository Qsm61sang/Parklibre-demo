const {webkit,chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({...devices[engine===webkit?'iPhone 13':'Pixel 5'],viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(9000);
   let lookups=0;
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>{
    if(r.request().url().includes('geocodage/search'))lookups++;
    return r.abort();
   });
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='BAUDOYER'));
   await p.context().setOffline(true);
   await p.tap('[data-view="search"]');
   await p.tap('#find-parking');
   await p.fill('#address','Baudoyer');
   await p.waitForTimeout(450);
   assert.equal(await p.locator('#suggestions button').count(),1);
   assert.equal(lookups,0);
   if(process.env.SHOTS)await p.screenshot({path:'/tmp/rc7/search-'+engine.name()+'.png'});
   await p.press('#address','ArrowDown');
   await p.keyboard.press('Enter');
   await p.waitForSelector('#parking-sheet[open]');
   assert.match(await p.innerText('.trip-summary'),/inconnues/);
   assert.equal(await p.locator('.routes a').count(),2);
   assert(await p.locator('#sheet-content').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(process.env.SHOTS){await p.waitForTimeout(500);await p.screenshot({path:'/tmp/rc7/sheet-'+engine.name()+'.png'})}
   await p.tap('#parking-sheet .icon-button');
   await p.tap('[data-view="search"]');
   assert.equal(await p.getAttribute('#find-address','aria-pressed'),'true');
   await p.tap('#find-parking');
   await p.fill('#address','zzzzz');
   assert.equal(await p.locator('#suggestions button').count(),0);
   assert.equal(lookups,0);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'recherche locale hors connexion OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
