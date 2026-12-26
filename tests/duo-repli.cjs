const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 let full=false;
 await page.route(/^https:/,route=>{
  const url=route.request().url();
  if(!url.includes('data.nantesmetropole.fr'))return route.abort();
  const counts=url.includes('parcs-relais')?[0]:[full?0:9,8,7];
  const results=counts.map((n,i)=>({
   grp_identifiant:i,grp_nom:'Parc '+i,grp_horodatage:new Date(Date.now()-(full?1000:60000)).toISOString(),
   grp_statut:5,grp_disponible:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:-1.55+i*.001}
  }));
  return route.fulfill({json:{results}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
 await page.selectOption('#live-city','Nantes');
 await page.waitForSelector('#live-best:enabled');
 await page.tap('#compare-button');
 await page.selectOption('#live-sort','free');
 await page.tap('#live-pair summary');
 const pair=page.locator('#pair-result');
 await pair.locator('table').waitFor();
 full=true;
 await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 const button=pair.locator('button');
 await button.waitFor({timeout:8000});
 assert.match(await button.innerText(),/Remplacer A par Parc 2/);
 assert.equal(await pair.locator('a').count(),1);
 assert.match(await pair.locator('a').innerText(),/Parc 1/);
 await button.tap();
 assert.deepEqual(await pair.locator('tr:first-child th').allTextContents(),['Parking','Parc 2','Parc 1']);
 assert.equal(await pair.locator('a').count(),2);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
