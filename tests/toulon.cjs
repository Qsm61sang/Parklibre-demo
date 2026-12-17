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
 await page.route(/overpass/,r=>r.fulfill({json:{elements:[]}}));
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 const totals=await page.evaluate(async()=>{
  const center=[43.1258,5.93];
  const region=localInventories(center,false).find(r=>r.city==='tpm');
  const rows=await supplementRows(region,new AbortController().signal);
  map.setView(center,15,{animate:false});
  return [rows.length,new Set(rows.map(r=>r.id)).size,new Set(rows.map(r=>r.town)).size,
   rows.filter(r=>r.type==='Parc relais'&&r.restricted).length,
   rows.filter(r=>r.operatorUrl).length,rows.filter(r=>r.pmr).length,
   rows.filter(r=>matchesFree(r)||comparablePrice(r,60)!==null).length];
  function matchesFree(r){return PARKLIBRE_DATA.matchesFee(visibleTariff(r),'confirmed')}
 });
 assert.deepEqual(totals,[116,116,12,12,9,17,0]);
 await page.waitForFunction(()=>parkings.some(p=>p.id==='tpm:259'));
 await page.evaluate(()=>parkingDetails(parkings.find(p=>p.id==='tpm:259')));
 await page.waitForSelector('#parking-sheet[open]');
 const text=await page.innerText('#parking-sheet');
 assert.match(text,/Toulon Liberté/);
 assert.match(text,/Payant · à vérifier/);
 assert.match(text,/Vérifier les tarifs chez Q-Park/);
 assert(await page.locator('#parking-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth));
 await page.keyboard.press('Escape');
 await page.evaluate(()=>map.setView([43.12,6.13],15,{animate:false}));
 await page.waitForFunction(()=>parkings.some(p=>p.town==='Hyères'));
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
