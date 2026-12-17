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
 await page.selectOption('#live-city','Nantes');
 const group=page.locator('.live-pin.group').first();
 await page.waitForSelector('.live-pin.group.preferred[aria-label]');
 assert.match(await group.getAttribute('aria-label'),/parkings.*places libres.*premier choix/);
 await group.tap();
 const list=page.locator('#group-list button');
 await list.first().waitFor();
 assert.match(await list.first().innerText(),/Premier choix.*[\s\S]*places libres/);
 assert.match(await page.innerText('#group-list'),/2 parkings avec des places/);
 assert(await page.evaluate(()=>document.querySelector('#group-list').scrollWidth<=document.querySelector('#group-list').clientWidth));
 assert.match(await list.filter({hasText:'Test 8'}).innerText(),/inconnue/);
 const names=await list.evaluateAll(nodes=>nodes.map(node=>node.innerText.match(/Test (?:null|\d+)/)[0]));
 assert(names.length>=6);
 for(const [index,name] of names.entries()){
  if(index)await group.tap();
  await list.filter({hasText:name}).tap();
  await page.waitForSelector('#live-sheet[open]');
  assert.equal(await page.innerText('#live-name'),name);
  await page.tap('#live-close');
 }
 await page.tap('#live-only');
 await group.tap();
 await list.first().waitFor();
 assert.equal(await list.filter({hasText:'Test 8'}).count(),0);
 assert.equal(await list.filter({hasText:'Test 4'}).count(),0);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
