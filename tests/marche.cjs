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
 await page.route('https://data.nantesmetropole.fr/**',route=>{
  requests++;
  const relay=route.request().url().includes('parcs-relais');
  if(relay&&partial)return route.abort();
  const results=(relay?[0]:[9]).map((n,i)=>({
   grp_identifiant:i,grp_nom:'Test '+n,grp_horodatage:new Date(Date.now()-(n===8?910000:n===7?6000:5000)).toISOString(),
   grp_statut:n===4?2:5,grp_disponible:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:relay?-1.534:-1.55+i*.001}
  }));
  return route.fulfill({json:{results}});
 });
 const start=[-1.55,47.2184],end=[-1.54165,47.21771];
 const fixture=process.env.IGN_SAMPLE?require(process.env.IGN_SAMPLE):{
  geometry:{type:'LineString',coordinates:[start,end]},distance:870,duration:870,
  profile:'pedestrian',resource:'bdtopo-osrm',distanceUnit:'meter',timeUnit:'second',
  portions:[{steps:[{distance:200,instruction:{type:'depart'}},
   {distance:670,instruction:{type:'turn',modifier:'left'}},{distance:0,instruction:{type:'arrive'}}]}]};
 await page.route('https://data.geopf.fr/geocodage/search?*',r=>r.fulfill({json:{features:[
  {geometry:{type:'Point',coordinates:end},properties:{toponym:'Gare de Nantes',city:['Nantes']}}]}}));
 let calls=0;
 await page.route('https://data.geopf.fr/navigation/itineraire?*',r=>{
  const q=new URL(r.request().url()).searchParams;
  assert.equal(q.get('profile'),'pedestrian');
  assert.equal(q.get('start'),start.join(','));
  assert.equal(q.get('end'),end.join(','));
  if(++calls===1)return r.fulfill({status:503,body:''});
  if(calls===2)return r.fulfill({json:{...fixture,geometry:{type:'LineString',coordinates:[start,[0,0]]}}});
  return r.fulfill({json:fixture});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#live-toggle');
 await page.tap('[data-view=search]');
 await page.tap('#find-place');
 await page.fill('#address','Gare de Nantes');
 await page.tap('#search button');
 await page.waitForFunction(()=>document.querySelector('#live-city').value==='Nantes');
 await page.tap('#live-toggle');
 await page.tap('#nearby-button');
 const panel=page.locator('#live-sheet .foot-panel');
 await panel.waitFor();
 assert.equal(calls,0);
 const links=await panel.locator('a').evaluateAll(nodes=>nodes.map(a=>a.href));
 assert.equal(links.length,2);
 for(const [i,href] of links.entries()){
  const params=new URL(href).searchParams;
  assert.equal(params.get(i?'origin':'saddr'),'47.2184,-1.55');
  assert.equal(params.get(i?'destination':'daddr'),'47.21771,-1.54165');
  assert.equal(params.get(i?'travelmode':'dirflg'),i?'walking':'w');
 }
 const control=panel.locator('button');
 await page.context().setOffline(true);
 await page.waitForFunction(()=>!navigator.onLine);
 await page.context().setOffline(false);
 await page.waitForFunction(()=>navigator.onLine);
 if(!await panel.isVisible())await page.tap('#nearby-button');
 for(let i=1;i<=2;i++){
  await control.tap();
  await panel.locator('output').filter({hasText:'indisponible'}).waitFor();
  assert.equal(await panel.locator('li').count(),0);
  assert.equal(await panel.locator('a').count(),2);
 }
 await control.tap();
 await panel.locator('summary').tap();
 assert.equal(await panel.locator('li').count(),fixture.portions[0].steps.length);
 assert.match(await panel.innerText(),/Tourne à gauche/);
 assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth));
 await page.tap('#live-sheet .car-here');
 await page.tap('#car-save');
 const walk=page.locator('#car-walk');
 assert.match(await walk.innerText(),/Gare de Nantes/);
 assert.equal(calls,3);
 assert.deepEqual(await walk.locator('a').evaluateAll(nodes=>nodes.map(a=>a.href)),links);
 assert(!await page.evaluate(()=>localStorage.getItem(carKey).includes('Gare de Nantes')));
 assert(await walk.evaluate(el=>el.scrollWidth<=el.clientWidth));
 await walk.locator('button').tap();
 await walk.locator('summary').waitFor();
 await page.tap('#car-close');
 await page.tap('#live-close');
 await page.tap('#car-open');
 assert(await walk.isVisible());
 assert.equal(await walk.locator('.foot-map').count(),0);
 await page.tap('#car-delete');
 assert(await walk.isHidden());
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK',calls,fixture.portions[0].steps.length);
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
