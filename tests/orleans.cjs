const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const sites=require('./orleans-sites.json');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-24T09:00:00Z'));
  const results=sites.map(([id_equipement,nom,lat,lon])=>({
   id_equipement,nom,geo:{lat,lon},insee:nom.startsWith('Gare des Aubrais')?'45147':'45234',
   nb_places:'100',nb_places_disponibles:'20',type_usagers:'tous',places_disponibles_temps_reel:nom.endsWith('enclos')?'non':'oui',
   etat_equipement:nom==='Halles Charpenterie'?'fermé pour travaux':'en service',taux_disponibilite:20,
   horodatage_maj_places_disponibles:'2026-12-24T08:59:00Z'
  }));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.orleans-metropole.fr'?r.fulfill({json:{results,total_count:results.length}}):r.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Orléans');
  await page.waitForSelector('#live-best:enabled');
  await page.tap('#compare-button');
  const zero=page.locator('#live-zero'),cards=page.locator('.live-card');
  assert.match(await zero.innerText(),/2 avec places/);
  assert(await zero.evaluate(el=>el.offsetHeight>=44&&el.getBoundingClientRect().right<=innerWidth));
  assert.equal(await cards.filter({hasText:'Halles Charpenterie'}).locator('[data-choice]').count(),0);
  await page.selectOption('#live-cap','3');
  await zero.tap();
  assert.equal(await cards.count(),2);
  assert.match(await page.innerText('#live-list'),/Carmes/);
  await page.selectOption('#live-duration','90');
  assert.equal(await cards.count(),0);
  assert(await page.isDisabled('#live-best'));
  await page.selectOption('#live-duration','20');
  assert.match(await zero.innerText(),/4 avec places/);
  assert.equal(await cards.count(),5);
  await page.selectOption('#live-duration','30');
  assert.equal(await cards.count(),2);
  await zero.tap();
  assert.equal(await page.inputValue('#live-cap'),'3');
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
