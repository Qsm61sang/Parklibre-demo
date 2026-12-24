const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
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
  if(!relay){
   const conflict={...results[0],grp_identifiant:32,grp_nom:'Test 32'};
   results.push(conflict,{...conflict,grp_disponible:0},conflict);
   const reverse={...conflict,grp_identifiant:33,grp_nom:'Test 33'};
   results.push({...reverse,grp_disponible:0},reverse);
   results.push({...results[0]},{...results[5],grp_disponible:0,grp_horodatage:new Date(Date.now()-120000).toISOString()});
  }
  return route.fulfill({json:{results}});
 });
 await page.goto(process.env.BASE||'http://127.0.0.1:8797/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#live-toggle');
 await page.selectOption('#live-city','Nantes');
 const group=page.locator('.live-pin.group').first();
 await page.waitForSelector('.live-pin.group.preferred[aria-label]');
 assert.match(await group.getAttribute('aria-label'),/parkings.*places libres.*premier choix/);
 assert.match(await group.getAttribute('aria-label'),/1 relevé expiré/);
 assert.match(await page.innerText('#live-counts'),/1 expiré/);
 await group.tap();
 const list=page.locator('#group-list button');
 await list.first().waitFor();
 assert.match(await list.first().innerText(),/Premier choix.*[\s\S]*places libres/);
 assert.match(await page.innerText('#group-list'),/2 parkings avec des places/);
 assert(await page.evaluate(()=>document.querySelector('#group-list').scrollWidth<=document.querySelector('#group-list').clientWidth));
 assert.match(await list.filter({hasText:'Test 8'}).innerText(),/inconnue/);
 for(const id of [32,33])assert.match(await list.filter({hasText:'Test '+id}).innerText(),/contradictoires.*inconnue/);
 const delta=page.locator('#group-list .live-difference');
 assert.equal(await delta.count(),1);
 assert.match(await delta.innerText(),/à vol d’oiseau.*2 places de (plus|moins)/);
 assert.doesNotMatch(await delta.innerText(),/€|à pied/);
 assert((await delta.locator('..').getAttribute('aria-label')).includes(await delta.innerText()));
 const total=await list.count();
 const search=page.locator('#group-search');
 await search.fill('TÉST-32');
 assert.equal(await list.count(),1);
 assert.match(await list.innerText(),/Test 32/);
 await page.tap('#group-free');
 assert.equal(await list.count(),0);
 assert.match(await page.innerText('#group-list'),/Essaie/);
 await page.tap('#group-all');
 await search.fill('');
 assert.equal(await list.count(),total);
 assert.equal(await page.innerText('#group-free'),'Disponibles (2)');
 await page.tap('#group-free');
 assert.equal(await list.count(),2);
 assert.equal(await page.getAttribute('#group-free','aria-pressed'),'true');
 assert.equal(await page.getAttribute('#live-only','aria-pressed'),'false');
 assert.doesNotMatch(await page.innerText('#group-list'),/inconnue|expiré|complet/i);
 assert(await page.locator('#group-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await search.fill('Tést');
 await list.last().tap();
 await page.tap('#live-back-group');
 assert.equal(await search.inputValue(),'Tést');
 assert.equal(await page.getAttribute('#group-free','aria-pressed'),'true');
 assert.equal(await list.count(),2);
 assert(await list.last().evaluate(el=>el===document.activeElement));
 await search.fill('');
 await page.tap('#group-all');
 assert.equal(await list.count(),total);
 await list.last().scrollIntoViewIfNeeded();
 const scroll=await page.locator('#group-list').evaluate(el=>el.scrollTop);
 assert(scroll>0);
 await list.last().tap();
 await page.tap('#live-back-group');
 assert(Math.abs(await page.locator('#group-list').evaluate(el=>el.scrollTop)-scroll)<2);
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
 assert.equal(await list.filter({hasText:/Test 3[23]/}).count(),0);
 assert(await page.isHidden('#group-filter'));
 await page.context().setOffline(true);
 await page.waitForFunction(()=>!navigator.onLine&&!document.querySelector('.live-pin.preferred,.live-pin.available'));
 assert.doesNotMatch(await page.innerText('#group-list'),/Premier choix|[1-9] places? libres?/i);
 assert.equal(await delta.count(),0);
 assert.match(await page.innerText('#group-list'),/inconnue/i);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
