const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 await page.route(/overpass/,r=>r.fulfill({json:{elements:[]}}));
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 const totals=await page.evaluate(async()=>{
  const center=[48.39,-4.485];
  const region=localInventories(center,false).find(r=>r.city==='brest');
  const rows=await supplementRows(region,new AbortController().signal);
  map.setView(center,15,{animate:false});
  return [rows.length,new Set(rows.map(r=>r.id)).size,rows.filter(r=>r.restricted).length,
   rows.filter(r=>r.rateConditions).length,rows.filter(r=>comparablePrice(r,60)===1.8).length,
   rows.filter(r=>comparablePrice(PARKLIBRE_DATA.display(r,Date.parse('2027-03-18')),60)!==null).length];
 });
 assert.deepEqual(totals,[21,21,7,4,5,0]);
 await page.waitForFunction(()=>parkings.some(p=>p.name==='Liberté'&&p.id.startsWith('brest:')));
 await page.tap('#compare-button');
 await page.selectOption('#compare-duration','60');
 await page.selectOption('#compare-budget','2');
 assert.equal(await page.locator('#comparison-results .quote').count(),5);
 await page.locator('#comparison-results .quote').filter({hasText:'Liberté'}).tap();
 await page.waitForSelector('#parking-sheet[open]');
 assert.match(await page.innerText('#parking-sheet'),/Tarifs Brest Park/);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
