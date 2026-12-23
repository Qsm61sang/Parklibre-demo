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
 await page.route('https://data.nantesmetropole.fr/**',route=>{
  requests++;
  const relay=route.request().url().includes('parcs-relais');
  if(relay&&partial)return route.abort();
  const results=(relay?[0]:[9,7]).map((n,i)=>({
   grp_identifiant:i,grp_nom:'Test '+n,grp_horodatage:new Date(Date.now()-(n===8?910000:n===7?6000:5000)).toISOString(),
   grp_statut:n===4?2:5,grp_disponible:n,grp_complet:2,grp_exploitation:15,location:{lat:47.2184,lon:relay?-1.534:-1.55+i*.001}
  }));
  return route.fulfill({json:{results}});
 });
 const start=[-1.55,47.2184],end=[-1.54165,47.21771];
 await page.route('https://data.geopf.fr/geocodage/search?*',r=>r.fulfill({json:{features:[
  {geometry:{type:'Point',coordinates:end},properties:{toponym:'Gare de Nantes',city:['Nantes']}}]}}));
 let calls=0;
 await page.route('https://data.geopf.fr/navigation/itineraire?*',r=>{
  const from=new URL(r.request().url()).searchParams.get('start').split(',').map(Number);
  const farther=from[0]===start[0];
  if(++calls===1)return r.abort();
  return r.fulfill({json:{geometry:{type:'LineString',coordinates:[from,end]},
   distance:farther?850:800,duration:farther?660:900,profile:'pedestrian',
   resource:'bdtopo-osrm',distanceUnit:'meter',timeUnit:'second'}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#live-toggle');
 await page.tap('[data-view=search]');
 await page.tap('#find-place');
 await page.fill('#address','Gare de Nantes');
 await page.tap('#search button');
 await page.waitForFunction(()=>document.querySelector('#live-city').value==='Nantes');
 await page.tap('#live-toggle');
 const first=page.locator('#live-picks button').first();
 await first.waitFor();
 assert.match(await first.innerText(),/Test 7/);
 const go=page.locator('#live-picks a.route').first();
 async function checkRoute(name,coords){
  assert.match(await go.getAttribute('aria-label'),new RegExp(name));
  const url=new URL(await go.getAttribute('href'));
  assert.deepEqual((url.searchParams.get('destination')||url.searchParams.get('daddr')).split(',').map(x=>Number(Number(x).toFixed(7))),coords.split(',').map(Number));
  const box=await go.boundingBox();
  assert(box.height>=44&&box.x>=0&&box.x+box.width<=320);
 }
 await checkRoute('Test 7','47.2184,-1.549');
 assert.equal(calls,0);
 await page.tap('#live-walk button');
 await page.waitForSelector('#live-walk button:text("Réessayer")');
 assert.match(await first.innerText(),/Test 7/);
 assert.equal(await page.locator('[data-fastest]').count(),0);
 await page.tap('#live-walk button');
 await page.waitForSelector('#live-picks [data-fastest]');
 assert.match(await first.innerText(),/Test 9/);
 await checkRoute('Test 9','47.2184,-1.55');
 assert.match(await page.innerText('#live-walk'),/4 min de moins/);
 assert.equal(calls,3);
 await page.tap('#compare-button');
 await page.selectOption('#live-sort','walk');
 assert.match(await page.innerText('#live-list [data-choice]'),/Test 9/);
 assert.match(await page.innerText('#live-list [data-choice] .live-metrics'),/Marche IGN/);
 assert.match(await page.innerText('#live-list'),/4 min de marche en plus/);
 await page.tap('#live-compact');
 assert.match(await page.innerText('.compact-row[data-choice]'),/11 min/);
 await page.tap('[data-view=map]');
 // Un parking à environ 15 m peut nécessiter un détour à pied.
 end.splice(0,2,-1.5488,47.2184);
 await page.route('https://data.geopf.fr/navigation/itineraire?*',r=>{
  const from=new URL(r.request().url()).searchParams.get('start').split(',').map(Number);
  const close=from[0]===-1.549;
  if(close&&++shortCalls===1)from[1]-=.0003;
  return r.fulfill({json:{geometry:{type:'LineString',coordinates:[from,end]},
   distance:close?230:110,duration:close?180:90,profile:'pedestrian',
   resource:'bdtopo-osrm',distanceUnit:'meter',timeUnit:'second'}});
 });
 let shortCalls=0;
 await page.evaluate(()=>selectAddress({label:'Sur place',coords:[47.2184,-1.55]}));
 assert.match(await page.innerText('#live-walk'),/au point de destination/);
 assert.equal(await page.locator('#live-walk button').count(),0);
 await page.evaluate(coords=>selectAddress({label:'Entrée',coords}),[end[1],end[0]]);
 await page.tap('#live-walk button');
 await page.waitForSelector('#live-walk button:text("Réessayer")');
 assert.equal(shortCalls,1);
 assert.match(await first.innerText(),/Test 7/);
 await page.tap('#live-walk button');
 await page.waitForSelector('#live-picks [data-fastest]');
 assert.equal(shortCalls,2);
 assert.match(await first.innerText(),/Test 9/);
 // Simulate an expired reading before the next refresh without opening Maps.
 assert.equal(await go.evaluate(link=>{
  const now=Date.now;
  let blocked=false;
  link.addEventListener('click',event=>{
   blocked=event.defaultPrevented;
   event.preventDefault();
  },{once:true});
  try{
   Date.now=()=>now()+16*60000;
   link.click();
   return blocked&&!link.isConnected;
  }finally{Date.now=now}
 }),true);
 await first.tap();
 await page.waitForSelector('#live-sheet[open]');
 assert.equal(await page.innerText('#live-name'),'Test 9');
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
