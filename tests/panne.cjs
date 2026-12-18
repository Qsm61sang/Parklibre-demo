const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let failure=false,n=9,backup=0,delay=5000,elapsed=0;
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 await page.route('https://data.nantesmetropole.fr/**',route=>{
  const relay=route.request().url().includes('parcs-relais');
  if(failure===true||(failure==='relay'&&relay)||(failure==='centre'&&!relay))return route.fulfill({status:503,body:''});
  const results=[{grp_identifiant:1,grp_nom:relay?'Relais':'Centre',grp_horodatage:new Date(Date.now()+elapsed-(relay?5000:delay)).toISOString(),
   grp_statut:5,grp_disponible:relay?backup:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:relay?-1.534:-1.55}}];
  return route.fulfill({json:{results}});
 });
 await page.route('https://data.orleans-metropole.fr/**',r=>r.abort());
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.selectOption('#live-city','Nantes');
 await page.waitForSelector('#live-best:enabled');
 await page.tap('#live-only');
 await page.tap('#live-best');
 await page.waitForSelector('#live-sheet[open]');
 assert.match(await page.innerText('#live-detail'),/9 places libres/);
 const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('online')));
 failure='relay';
 await refresh();
 await page.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('flux partiel'));
 assert.match(await page.innerText('#live-counts'),/1 disponible.*0 complets.*1 inconnu/s);
 assert.match(await page.innerText('#live-detail'),/9 places libres/);
 assert(await page.isEnabled('#live-best'));
 failure=true;
 await refresh();
 await page.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('Flux indisponible'));
 assert.match(await page.innerText('#live-counts'),/2 inconnus/);
 assert.doesNotMatch(await page.innerText('#live-detail'),/9 places libres/);
 assert(await page.isDisabled('#live-best'));
 assert(await page.isDisabled('#live-near'));
 assert(await page.isDisabled('#live-only'));
 await page.context().setOffline(true);
 await page.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('Hors ligne'));
 failure=false;n=5;
 await page.context().setOffline(false);
 await page.waitForSelector('#live-best:enabled');
 assert.equal(await page.getAttribute('#live-only','aria-pressed'),'true');
 assert.match(await page.innerText('#live-detail'),/5 places libres/);
 failure='centre';
 await refresh();
 await page.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('flux partiel'));
 assert.doesNotMatch(await page.innerText('#live-detail'),/5 places libres/);
 assert.match(await page.innerText('#live-detail'),/Aucun comptage actuel/);
 assert(await page.isDisabled('#live-best'));
 failure=false;
 n=0;
 await refresh();
 await page.waitForSelector('#live-detail .full');
 assert.match(await page.innerText('#live-detail'),/Aucune autre disponibilité/);
 assert.equal(await page.locator('#live-detail a.go').count(),0);
 backup=8;
 await refresh();
 await page.waitForSelector('#live-alternative');
 assert.match(await page.innerText('#live-alternative'),/Relais.*8 places/);
 backup=2;
 await refresh();
 await page.waitForSelector('#live-alternative',{state:'detached'});
 backup=6;
 await refresh();
 await page.tap('#live-alternative');
 await page.waitForFunction(()=>document.querySelector('#live-name').textContent==='Relais');
 assert.match(await page.innerText('#live-detail'),/6 places libres/);
 // Un retour en arrière du flux ne doit pas rouvrir le parking complet.
 delay=870000;n=9;
 await refresh();
 await page.waitForFunction(()=>document.querySelector('#live-time').textContent.includes('plus ancien'));
 assert.equal(await page.locator('.live-pin.available[title^=Centre]').count(),0);
 // Le temps passe, puis une mesure valide mais proche de l’expiration arrive.
 elapsed=875000;
 await page.evaluate(ms=>{
  const clock=Date.now;
  Date.now=()=>clock()+ms;
 },elapsed);
 await refresh();
 await page.waitForFunction(()=>document.querySelector('#live-counts').textContent.includes('2 disponibles'));
 await page.tap('#live-close');
 await page.evaluate(()=>map.setView([47.2184,-1.55],17,{animate:false}));
 await page.tap('#live-near');
 await page.waitForSelector('#live-detail :text("Expiration du relevé")');
 const wake=ms=>page.evaluate(ms=>{
  const now=Date.now();
  Date.now=()=>now+ms;
  window.dispatchEvent(new Event('pageshow'));
 },ms);
 await wake(40000);
 assert.match(await page.innerText('#live-detail'),/Relevé expiré/);
 assert.match(await page.innerText('#live-counts'),/1 expiré/);
 assert.equal(await page.locator(".live-pin.available[title^=Centre]").count(),0);
 assert.doesNotMatch(await page.innerText('#live-detail'),/9 places libres/);
 assert.equal(await page.locator('#live-detail a.go').count(),0);
 assert.match(await page.innerText('#live-alternative'),/Relais/);
 await wake(900000);
 assert(await page.isDisabled('#live-best'));
 assert(await page.isHidden('#live-alternative'));
 assert.match(await page.innerText('#live-state'),/Tous les relevés sont expirés/);
 assert.match(await page.innerText('#live-counts'),/2 expirés/);
 await page.tap('#live-close');
 await page.selectOption('#live-city','Olivet');
 await page.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('aucun relevé'));
 assert.equal(await page.locator('.live-pin').count(),0);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
