const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(6000);
   const mdate='2026-12-31T21:59:00Z';
   await p.clock.setFixedTime(new Date(mdate));
   await p.route('https://**/*',r=>r.abort());
   const results=[
    {gid:224,nom:'Camille Jullian',url:'https://www.mtpk.fr/parking/parking-camille-jullian/'},
    {gid:663,nom:'Bassins A Flots',adresse:'1 quai Armand Lalande',url:'https://www.effia.com/parking/parking-bordeaux-bassins-flot-effia'}
   ].map((site,i)=>({...site,mdate,connecte:1,etat:'LIBRE',libres:3,total:10,geo_point_2d:{lat:44.84+i*.01,lon:-.57}}));
   await p.route('https://datahub.bordeaux-metropole.fr/**',r=>r.fulfill({json:{results,total_count:2}}));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.selectOption('#live-city','Bordeaux');
   await p.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('relevés'));
   await p.tap('#compare-button');
   for(const minutes of [60,30,90]){
    await p.selectOption('#compare-duration',String(minutes));
    for(const site of results){
     await p.locator('#live-list button').filter({hasText:site.nom}).first().tap();
     const facts=p.locator('#live-detail .facts');
     assert.equal(await facts.locator('details').count(),minutes===30?1:0);
     if(minutes!==30){
      assert.match(await facts.innerText(),/séjour non couvert/);
      assert.doesNotMatch(await facts.textContent(),/€/);
     }
     await p.tap('#live-close');
     await p.tap('#compare-button');
    }
   }
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
