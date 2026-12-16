const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let partial=false,requests=0;
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 if(!process.env.REAL)await page.route('https://data.nantesmetropole.fr/**',route=>{
  requests++;
  const relay=route.request().url().includes('parcs-relais');
  if(relay&&partial)return route.abort();
  const results=(relay?[0]:[9,4,null,2,8,7]).map((n,i)=>({
   grp_identifiant:i,grp_nom:'Test '+n,grp_horodatage:new Date(Date.now()-(n===8?910000:n===7?6000:5000)).toISOString(),
   grp_statut:n===4?2:5,grp_disponible:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:relay?-1.534:-1.55+i*.001}
  }));
  return route.fulfill({json:{results}});
 });
 await page.goto(process.env.BASE||'http://127.0.0.1:8797/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#live-toggle');
 await page.tap('#nearby-button');
 await page.waitForSelector('#nearest-panel');
 await page.tap('#nearest-panel [data-map]');
 await page.selectOption('#live-city','Nantes');
 await page.waitForSelector('#nearby-button:enabled');
 await page.waitForTimeout(600);assert.equal(await page.locator('.toolbar').evaluate(el=>getComputedStyle(el).position),'absolute');
 await page.tap('#live-toggle');
 await page.waitForFunction(()=>document.querySelector('#live-toggle').textContent==='Places libres');
 await page.tap('#live-toggle');
 await page.waitForSelector('#nearby-button:enabled');
 assert.equal(await page.getAttribute('#live-only','aria-pressed'),'true');
 await page.tap('#nearby-button');
 await page.waitForSelector('#live-sheet[open]');
 assert.match(await page.innerText('#live-detail'),/9 places libres/);
 await page.tap('#live-close');
 await page.tap('#live-toggle');
 await page.tap('#nearby-button');
 await page.tap('#nearest-panel .primary');
 await page.waitForSelector('#nearby-button:enabled');
 assert.equal(await page.getAttribute('#live-only','aria-pressed'),'true');
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
