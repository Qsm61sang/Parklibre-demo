const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(7500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let partial=false,requests=0;
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 if(!process.env.REAL)await page.route('https://data.nantesmetropole.fr/**',route=>{
  requests++;
  const relay=route.request().url().includes('parcs-relais');
  if(relay&&partial)return route.abort();
  const results=(relay?[0]:[9,4,null,2,8,7]).map((n,i)=>({
   grp_identifiant:i,grp_nom:'Test '+n,grp_horodatage:new Date(Date.now()-(n===8?910000:n===7?896000:5000)).toISOString(),
   grp_statut:n===4?2:5,grp_disponible:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:relay?-1.534:-1.55+i*.001}
  }));
  return route.fulfill({json:{results}});
 });
 await page.goto(process.env.BASE||'http://127.0.0.1:8797/',{waitUntil:'domcontentloaded'});
 const toggle=page.locator('#live-toggle');
 assert.equal(await page.inputValue('#live-city'),'');
 assert.equal(await toggle.innerText(),'Vérifier à Paris');
 await page.selectOption('#live-city','Nantes');
 await page.locator('#live-state').filter({hasText:'relevés'}).waitFor();
 await page.waitForTimeout(600);
 console.log(engine.name(),await page.locator('#live-info').innerText(),errors);
 assert(await page.locator('.live-pin.group').count());
 for(const [width,height] of [[320,568],[568,320],[375,667],[390,844],[844,390]]){
  await page.setViewportSize({width,height});
  await page.waitForTimeout(240);
  const sizes=await page.evaluate(()=>{
   const bar=document.querySelector('.map-status');
   return [document.documentElement.scrollWidth-innerWidth,bar.scrollHeight-bar.clientHeight,document.querySelector('#map').clientHeight];
  });
  console.log(width,sizes);
  assert(sizes[0]<=0&&sizes[2]>85);
  assert(sizes[1]<=1);
 }
 await page.setViewportSize({width:320,height:568});
 if(!process.env.REAL){
  assert(await page.locator('.live-pin.group b').count());
  await page.locator('#live-only').tap();
  assert.equal(await page.locator('#live-only').getAttribute('aria-pressed'),'true');
  await page.locator('#compare-button').tap();
  await page.waitForFunction(()=>document.querySelector('#live-list button'));
  const visible=await page.locator('#live-list button').allTextContents();
  assert(visible.length&&visible.every(row=>row.includes('places libres')));
  await page.locator('#compare-panel [data-map]').tap();
  await page.locator('#live-only').tap();
  await page.locator('#live-near').tap();
  await page.locator('#live-detail').waitFor();
  assert.match(await page.locator('#live-detail').innerText(),/9 places libres/);
  await page.locator("#live-close").tap();
 }
 await page.locator('#compare-button').tap();
 assert(await page.locator('#live-compare').evaluate(x=>x.open));
 await page.selectOption('#live-sort','price');
 console.log('price',await page.locator('#live-list button').first().innerText());
 await page.selectOption('#live-sort','free');
 const buttons=page.locator('#live-list button');
 await buttons.first().waitFor();
 if(!process.env.REAL){
  assert.equal(await buttons.count(),7);
  assert.match(await buttons.first().innerText(),/9 places libres/);
  const list=page.locator('#live-list');
  for(const s of ['Complet','Accès restreint','Disponibilité inconnue','Seuil de saturation'])assert((await list.innerText()).includes(s));
  await page.waitForTimeout(4100);
  assert(!(await list.innerText()).includes('7 places libres'));
  assert.equal(requests,2);
  if(process.env.TIMER){await page.waitForTimeout(62000);assert.equal(requests,4)}
 }
 await page.selectOption('#live-sort','distance');
 await buttons.first().tap();
 await page.locator('#live-detail').waitFor();
 console.log(await page.locator('#live-detail').innerText());
 await page.context().setOffline(true);
 await page.getByText('Hors ligne',{exact:true}).first().waitFor();
 assert.equal(await page.locator('.live-pin').count(),0);
 partial=true;
 await page.context().setOffline(false);
 await page.locator('#live-state').filter({hasText:process.env.REAL?'relevés':'flux partiel'}).waitFor();
 await toggle.tap();
 assert.equal(await page.evaluate(()=>map.hasLayer(markerLayer)),true);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
