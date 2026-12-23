const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  for(const date of ['2026-12-21','2027-01-04']){
   const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   page.setDefaultTimeout(6000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.clock.setFixedTime(new Date(date+'T09:00:00Z'));
   const stamp=date+'T08:59:00Z';
   const results=[[0,'BLOSSAC TISON','46.57505,0.33713'],[1,'NOTRE DAME','46.58350,0.34500']].map(([Id,Nom,_geopoint])=>({
    Id,Nom,_geopoint,Places:12,Capacite:50,taux_doccupation:76,Dernière_mise_à_jour_Base:stamp,_updatedAt:stamp
   }));
   await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.grandpoitiers.fr'?r.fulfill({json:{total:2,results}}):r.abort());
   await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
   await page.selectOption('#live-city','Poitiers');
   await page.waitForSelector('#live-best:enabled');
   await page.tap('#compare-button');
   await page.selectOption('#live-sort','price');
   if(date.startsWith('2027')){
    assert.match(await page.textContent('#live-method'),/attente de vérification/);
    assert.doesNotMatch(await page.innerText('#live-list'),/€/);
   }else{
    const choice=page.locator('.live-card [data-choice]');
    assert.match(await choice.innerText(),/NOTRE DAME/i);
    assert.match(await choice.innerText(),/1,60/);
    await page.selectOption('#live-cap','1');
    assert(await page.isDisabled('#nearby-button'));
    assert(await page.isDisabled('#live-best'));
    await page.selectOption('#live-cap','2');
    assert(await page.isEnabled('#nearby-button'));
    await choice.tap();
    await page.waitForSelector('#live-detail .facts');
    assert.match(await page.innerText('#live-detail'),/Grille 2025/);
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(engine.name(),date,'OK');
  }
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
