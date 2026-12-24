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
  const results=(relay?[0]:[7,4,null,2,8,12]).map((n,i)=>({
   grp_identifiant:i,grp_nom:'Test '+n,grp_horodatage:new Date(Date.now()-(n===8?910000:n===7?6000:5000)).toISOString(),
   grp_statut:n===4?2:5,grp_disponible:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:relay?-1.534:-1.55+i*.001}
  }));
  return route.fulfill({json:{results}});
 });
 await page.goto(process.env.BASE||'http://127.0.0.1:8797/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#live-toggle');
 await page.selectOption('#live-city','Nantes');
 await page.waitForSelector('#nearby-button:enabled');
 await page.tap('#compare-button');
 assert.match(await page.innerText('#live-compact'),/2 parkings disponibles/);
 await page.tap('#live-compact');
 const cards=page.locator('.compact-row');
 assert.equal(await cards.count(),2);
 assert(await page.locator('#live-list').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth));
 assert.equal(await page.locator('#live-compact').evaluate(el=>getComputedStyle(el).position),'sticky');
 const metrics=page.locator('#live-list .live-metrics');
 assert.equal(await metrics.count(),2);
 assert.deepEqual(await metrics.first().locator('small').allTextContents(),['Places libres','Marche estimée','Prix du séjour']);
 assert.match(await metrics.first().innerText(),/min/);
 assert.match(await cards.first().innerText(),/à vol d.oiseau/);
 if(process.env.CAPTURE)await cards.first().screenshot({path:'/tmp/pl-card-'+engine.name()+'.png'});
 await page.selectOption('#live-sort','free');
 assert.match(await cards.first().innerText(),/Test 12/);
 assert.match(await cards.first().innerText(),/Inconnu/);
 assert.equal(await cards.filter({hasText:'Test 8'}).count(),0);
 assert.equal(await cards.filter({hasText:'Test 2'}).count(),0);
 assert(await cards.first().evaluate(el=>el.scrollWidth<=el.clientWidth));
 await page.selectOption('#live-sort','distance');
 await page.selectOption('#live-minimum','10');
 assert.equal(await cards.count(),1);
 assert.match(await cards.first().innerText(),/Test 12/);
 assert.match(await cards.first().innerText(),/7 places/);
 await page.selectOption('#live-minimum','20');
 assert.match(await page.innerText('#live-list'),/Réduis le minimum/);
 assert(await page.isDisabled('#live-best'));
 assert(await page.isDisabled('#live-near'));
 await page.selectOption('#live-minimum','0');
 assert(await page.isEnabled('#live-best'));
 assert.match(await cards.first().innerText(),/Test 7/);
 await page.tap('#live-compact');
 assert(await page.locator('.live-card').count()>3);
 assert.equal(await metrics.count(),2);
 assert(await metrics.evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth)));
 assert.equal(await page.locator('.live-card:has(.live-metrics) a.go').count(),2);
 const preference=()=>page.evaluate(()=>localStorage.getItem('parklibre.beta.liveSort'));
 assert.equal(await preference(),null);
 await page.tap('#remember-sort');
 assert.equal(await preference(),'distance');
 await page.selectOption('#live-sort','free');
 assert.equal(await preference(),'free');
 await page.route('https://data.rennesmetropole.fr/**',route=>route.abort());
 await page.evaluate(()=>{const city=document.querySelector('#live-city');city.value='Rennes Citédia';city.dispatchEvent(new Event('change'))});
 assert.equal(await page.inputValue('#live-sort'),'price');
 assert.match(await page.textContent('#sort-feedback'),/temporaire/);
 assert.equal(await preference(),'free');
 await page.selectOption('#live-city','Nantes');
 assert.equal(await page.inputValue('#live-sort'),'free');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForSelector('#live-toggle');
 await page.selectOption('#live-city','Nantes');
 await page.waitForSelector('#nearby-button:enabled');
 await page.tap('#compare-button');
 assert(await page.isChecked('#remember-sort'));
 assert.equal(await page.inputValue('#live-sort'),'free');
 assert.match(await page.locator('.live-card').first().innerText(),/Test 12/);
 await page.tap('#remember-sort');
 assert.equal(await preference(),null);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
