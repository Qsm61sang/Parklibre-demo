const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  for(const [date,future] of [['2026-12-21',false],['2027-01-04',false],['2026-12-21',true]]){
   const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   page.setDefaultTimeout(6000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.clock.setFixedTime(new Date(date+'T09:00:00Z'));
   const stamp=date+'T08:59:00Z';
   const results=[[0,'BLOSSAC TISON','46.57505,0.33713'],[1,'NOTRE DAME','46.58350,0.34500']].map(([Id,Nom,_geopoint])=>({
    Id,Nom,_geopoint,Places:12,Capacite:50,taux_doccupation:76,Dernière_mise_à_jour_Base:future?date+"T09:05:00Z":stamp,_updatedAt:stamp
   }));
   if(!future)results.push({...results[0],Id:99,Nom:'Parking de test',_geopoint:'46.58100,0.34200'});
   await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='data.grandpoitiers.fr'?r.fulfill({json:{total:results.length,results}}):r.abort());
   await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
   await page.selectOption('#live-city','Poitiers');
   if(!future)await page.waitForSelector('#live-best:enabled');
   await page.tap('#compare-button');
   await page.selectOption('#live-sort','price');
   if(!future){
    await page.tap('#live-pair summary');
    const names=page.locator('#pair-result tr:first-child th');
    await names.last().waitFor();
    async function checkRoutes(){
     const headers=await names.allTextContents();
     const links=page.locator('#pair-result a');
     assert.equal(await links.count(),2);
     for(const i of [0,1]){
      const link=links.nth(i),name=headers[i+1];
      assert((await link.getAttribute('aria-label')).includes(name));
      const url=new URL(await link.getAttribute('href'));
      const point=url.searchParams.get('destination')||url.searchParams.get('daddr');
      assert.deepEqual(point.split(',').map(Number),results.find(r=>r.Nom===name)._geopoint.split(',').map(Number));
      const box=await link.boundingBox();
      assert(box.height>=44&&box.x>=0&&box.x+box.width<=320);
     }
    }
    await checkRoutes();
    const before=await names.allTextContents();
    const third=results.find(r=>!before.includes(r.Nom));
    const a=page.locator('#live-pair select').first();
    await a.selectOption({label:third.Nom});
    await checkRoutes();
    assert.deepEqual(await names.allTextContents(),['Parking',third.Nom,before[2]]);
    assert.equal(await page.locator('#live-pair select').last().locator('option').filter({hasText:third.Nom}).count(),0);
    if(!date.startsWith('2027')){
     if(before[2]!=='NOTRE DAME')await a.selectOption({label:'NOTRE DAME'});
     assert.match(await page.innerText('#pair-result'),/1,60/);
    }
    await page.tap('#live-pair summary');
   }
   if(future){
    assert(await page.isDisabled('#live-best'));
    const card=page.locator('.live-card button').filter({hasText:'NOTRE DAME'}).first();
    assert.match(await card.innerText(),/1,60/);
    assert.doesNotMatch(await card.innerText(),/12 places libres/);
    await card.tap();
    const plan=page.locator('#live-detail .route-preview');
    assert(await plan.locator('a').isHidden());
    await plan.locator('summary').tap();
    assert.match(await plan.innerText(),/ouverture à vérifier/);
    const link=plan.locator('a');
    const url=new URL(await link.getAttribute('href'));
    assert.equal(url.searchParams.get('destination')||url.searchParams.get('daddr'),'46.5835,0.345');
    const box=await link.boundingBox();
    assert(box.height>=44&&box.x>=0&&box.x+box.width<=320);
   }else if(date.startsWith('2027')){
    assert.match(await page.innerText('#live-expiry'),/attente de vérification/);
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
    await page.tap('#live-close');
    await page.tap('#compare-button');
    await page.selectOption('#live-cap','');
    await page.selectOption('#compare-duration','60');
    const resume=async time=>{
     await page.clock.setFixedTime(new Date(time));
     await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
    };
    await resume('2026-12-31T21:58:00Z');
    assert(await page.isHidden('#live-expiry'));
    await resume('2026-12-31T21:59:00Z');
    assert.match(await page.innerText('#live-expiry'),/durée/);
    assert.doesNotMatch(await page.innerText('#live-list'),/€/);
    await resume('2026-12-31T23:00:00Z');
    assert.match(await page.innerText('#live-expiry'),/vérification/);
    assert.doesNotMatch(await page.innerText('#live-list'),/€/);
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(engine.name(),date,'OK');
  }
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
