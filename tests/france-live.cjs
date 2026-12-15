'use strict';
// Local fixtures only, frozen clock within the published Naolib tariff period.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  p.setDefaultTimeout(7500);
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  const now='2026-12-14T20:01:00Z';
  await p.clock.setFixedTime(new Date(now));
  await p.route('https://**/*',r=>r.abort());
  await p.route('https://data.nantesmetropole.fr/**',r=>r.fulfill({json:{results:[
   {grp_identifiant:1,grp_nom:'Date invalide',clock:'invalide',location:{lat:47.214,lon:-1.552}},
   {grp_identifiant:1,grp_nom:'Feydeau',location:{lat:47.214075295,lon:-1.552558781}},
   {grp_identifiant:888,grp_nom:'Sans tarif',location:{lat:47.2184,lon:-1.5536}}
   ,{grp_identifiant:888,grp_nom:'Date future',clock:'2026-12-15T20:01:00Z',location:{lat:47.2184,lon:-1.5536}}
  ].map(x=>({...x,grp_horodatage:x.clock||now,grp_statut:5,grp_disponible:4,grp_exploitation:10})).slice(0,r.request().url().includes('parcs-relais')?0:4)}}));
  await p.route('https://data.lillemetropole.fr/**',r=>r.abort());
  let loads=0;
  await p.route('https://download.data.grandlyon.com/**',r=>{
   loads++;
   return r.fulfill({json:[{'Parking_schema:identifier':'LPA0776','Parking_schema:name':'Test Lyon','dct:date':now,ferme:false,'mv:currentValue':0}]});
  });
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{gpsCoords=[47.2184,-1.5536];selectAddress({label:'Destination test',coords:[47.214075295,-1.552558781]})});
  await p.waitForFunction(()=>document.querySelector('#live-toggle').textContent==='Direct ici');
  await p.tap('#live-toggle');
  await p.waitForSelector('#live-picks button');
  assert.equal(await p.locator('#live-picks button').count(),2);
  assert.match(await p.locator('#live-counts').innerText(),/2 disponibles/);
  await p.tap('#live-key');
  assert.match(await p.locator('#live-diagnostics').innerText(),/Nantes.*Dernier relevé/);
  await p.tap('#legend-sheet button');
  assert.match(await p.locator('#live-picks button').first().innerText(),/Feydeau.*4 places libres/s);
  await p.tap('#compare-button');
  await p.selectOption('#compare-duration','60');
  await p.selectOption('#live-sort','distance');
  await p.waitForSelector('#live-list [data-choice]');
  assert.match(await p.locator('.live-card').first().innerText(),/Feydeau/);
  assert.match(await p.innerText('#live-origin'),/Destination test/);
  await p.selectOption('#live-sort','walk');
  assert.match(await p.innerText('#live-origin'),/4,5 km/);
  assert.match(await p.innerText('#live-list'),/min à pied/);
  assert.match(await p.innerText('#live-list [data-choice]'),/Feydeau/);
  assert.equal(await p.innerText("#live-balance"),"2 parkings avec places · 1 tarif vérifié");
  await p.selectOption('#live-radius','250');
  assert.equal(await p.locator('.live-card').count(),1);
  assert.equal(await p.innerText("#live-balance"),"1 parking avec places · 1 tarif vérifié");
  assert.equal(await p.locator('#live-picks button').count(),1);
  await p.tap('#destination-clear');
  assert.equal(await p.locator('#live-picks button').count(),0);
  assert.equal(await p.locator('.live-card').count(),1);
  assert.equal(await p.innerText("#live-balance"),"1 parking avec places · 0 tarifs vérifiés");
  await p.selectOption('#live-sort','price');
  assert(await p.isDisabled('#live-best'));
  await p.selectOption('#live-radius','0');
  await p.selectOption('#live-sort','distance');
  assert.match(await p.locator('.live-card').first().innerText(),/Sans tarif/);
  await p.selectOption('#live-sort','budget');
  await p.waitForSelector('#live-list [data-choice]');
  assert.equal(await p.locator('.live-card').count(),1);
  assert.match(await p.innerText('#live-list'),/Feydeau.*1,60/s);
  await p.tap('#compare-panel [data-map]');
  await p.tap('#live-best');
  await p.waitForSelector('#live-detail .why');
  assert.match(await p.innerText('#live-detail .trip'),/GPS/);
  assert.match(await p.innerText('#live-detail .why'),/Seul parking/);
  assert.match(await p.getAttribute('#live-detail .go','href'),/^https:\/\/(maps.apple.com|www.google.com)\//);
  await p.tap('#live-close');
  await p.evaluate(()=>map.setView([45.758,4.835],13,{animate:false}));
  await p.waitForFunction(()=>document.querySelector('#live-counts').textContent.includes('1 complet'));
  assert.equal(await p.inputValue('#live-city'),'Lyon');
  assert.equal(await p.inputValue('#live-sort'),'smart');
  assert(await p.isDisabled('#live-best'));
  assert.equal(loads,1);
  for(const [city,count] of [['Lille',29],['Poitiers',7],['Strasbourg',36]]){
   await p.selectOption('#live-city',city);
   await p.waitForFunction(n=>document.querySelector('#live-state').textContent===n+' parkings · flux indisponible',count);
   assert((await p.innerText('#live-counts')).includes(count+' inconnus'));
   assert(await p.isDisabled('#live-best'));
   assert(await p.isDisabled('#live-near'));
  }
  let attempts=0;
  await p.route('https://data.rennesmetropole.fr/**',route=>{
   attempts++;
   return route.fulfill({status:429,json:{reset_time:'2026-12-15T00:00:00Z'},headers:{'Access-Control-Allow-Origin':'*'}});
  });
  for(let i=0;i<2;i++){
   await p.selectOption('#live-city','Rennes');
   await p.waitForFunction(()=>document.querySelector('#live-time').textContent.includes('Quota'));
   assert.match(await p.innerText('#live-counts'),/8 inconnus/);
   assert(await p.isDisabled('#live-best'));
   assert(await p.isDisabled('#live-near'));
   await p.selectOption('#live-city','Lille');
   await p.waitForFunction(()=>document.querySelector('#live-state').textContent.startsWith('29 parkings'));
   assert.doesNotMatch(await p.innerText('#live-time'),/Quota/);
  }
  assert.equal(attempts,1);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'budget + changement de ville + complet OK');
 }finally{await browser.close()}
}
(async()=>{for(const e of [chromium,webkit])await run(e)})().catch(err=>{console.error(err);process.exitCode=1});
