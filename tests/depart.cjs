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
 await page.addInitScript(()=>{
  window.calls=0;
  Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok,fail){
   window.calls++;
   window.fix=()=>ok({coords:{latitude:48.8566,longitude:2.3522,accuracy:10}});
   window.deny=()=>fail({code:1});
  }}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 assert.equal(await page.evaluate(()=>window.calls),0);
 await page.tap('#start-gps');
 await page.evaluate(()=>window.deny());
 assert(await page.isVisible('#search-panel'));
 assert.match(await page.innerText('#searchStatus'),/GPS indisponible/);
 await page.tap('#search-panel [data-map]');
 await page.tap('#start-gps');
 await page.tap('#start-search');
 await page.fill('#address','Lyon');
 await page.evaluate(()=>window.fix());
 assert.equal(await page.inputValue('#address'),'Lyon');
 assert(await page.evaluate(()=>!gpsCoords));
 await page.reload({waitUntil:'domcontentloaded'});
 assert(await page.isHidden('#start-here'));
 await page.evaluate(()=>localStorage.removeItem(startKey));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.tap('#start-gps');
 await page.evaluate(()=>window.fix());
 await page.waitForSelector('#nearest button');
 assert.match(await page.innerText('#nearestOrigin'),/GPS/);
 await page.locator('#nearest button').first().tap();
 await page.waitForSelector('#parking-sheet[open]');
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
