const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 let valid=false;
 await page.route('https://data.orleans-metropole.fr/**',route=>{
  const results=[0,1,2].map(i=>({
   id_equipement:'491ede71-cedf-4140-b7c8-34a4706f24e'+i,insee:i===2?'45234':'45232',
   nom:'Test '+i,geo:{lat:47.85,lon:1.9+i*.01},type_usagers:'tous',etat_equipement:'en service',
   nb_places:'100',nb_places_disponibles:valid?'25':'105',taux_disponibilite:valid?25:105,
   places_disponibles_temps_reel:'oui',horodatage_maj_places_disponibles:new Date(Date.now()-(valid&&i===1?910000:5000)).toISOString()
  }));
  return route.fulfill({json:{results,total_count:3}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.selectOption('#live-city','Olivet');
 await page.waitForFunction(()=>document.querySelector('#live-time').textContent.includes('2 comptages écartés'));
 assert(await page.isDisabled('#live-best'));
 assert.match(await page.innerText('#live-counts'),/2 inconnus/);
 valid=true;
 await page.dispatchEvent('#live-city','change');
 await page.waitForSelector('#live-best:enabled');
 assert.match(await page.innerText('#live-counts'),/1 disponible.*0 inconnus.*1 expiré/s);
 await page.tap('#live-best');
 await page.waitForSelector('#live-sheet[open]');
 assert.match(await page.innerText('#live-sheet'),/25 places libres/);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
