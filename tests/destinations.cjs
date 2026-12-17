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
 let calls=0;
 const label='Place de l’Hôtel de Ville – Esplanade de la Libération, Paris';
 await page.route('https://data.geopf.fr/geocodage/search?*',r=>{
  calls++;
  return r.fulfill({json:{features:[{geometry:{type:'Point',coordinates:[2.3522,48.8566]},properties:{label,type:'street'}}]}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.tap('[data-view=search]');
 await page.fill('#address','Hotel de ville Paris');
 await page.tap('#search button');
 await page.waitForSelector('#place-star');
 assert.equal(await page.evaluate(()=>localStorage.getItem(storageKeys.places)),null);
 await page.tap('#place-star');
 assert.equal(await page.getAttribute('#place-star','aria-pressed'),'true');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem(storageKeys.places))),[{label,coords:[48.8566,2.3522]}]);
 assert.equal(await page.evaluate(()=>localStorage.getItem(storageKeys.history)),null);
 assert(await page.evaluate(()=>document.querySelector('header').scrollWidth<=innerWidth));
 await page.tap('#place-clear');
 assert(await page.isHidden('#active-place'));
 await page.reload({waitUntil:'domcontentloaded'});
 const before=calls;
 await page.tap('[data-view=favorites]');
 assert.match(await page.innerText('#saved-places'),/Hôtel/);
 assert.match(await page.innerText('#favorites'),/Aucun parking/);
 if(process.env.CAPTURE)await page.screenshot({path:'/tmp/fav-'+engine.name()+'.png'});
 await page.tap('#saved-places button:first-child');
 assert.equal(await page.getAttribute('#place-star','aria-pressed'),'true');
 await page.tap('#place-center');
 assert.equal(calls,before);
 await page.tap('[data-view=search]');
 await page.fill('#address','hotel');
 await page.tap('#place-shortcuts button');
 await page.tap('[data-view=favorites]');
 await page.tap('#saved-places button:last-child');
 assert.equal(await page.locator('#saved-places button').count(),0);
 await page.tap('[data-view=map]');
 assert.equal(await page.getAttribute('#place-star','aria-pressed'),'false');
 assert.equal(await page.innerText('#place-center'),label);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem(storageKeys.places))),[]);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
