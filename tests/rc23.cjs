// Synthetic data only. No user coordinates or external requests.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(7500);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const now=new Date('2026-12-15T10:00:00Z');
   await p.clock.setFixedTime(now);
   let count=0;
   await p.route('https://**/*',r=>r.abort());
   await p.route('https://data.nantesmetropole.fr/**',r=>r.fulfill({json:{results:r.request().url().includes('parcs-relais')?[]:
    [47.219,47.220,47.222,47.223].map((lat,i)=>({grp_identifiant:900+i,grp_nom:'Test '+i,location:{lat,lon:-1.55},grp_statut:5,grp_disponible:4,grp_exploitation:10,grp_horodatage:now.toISOString()}))}}));
   await p.route('https://data.geopf.fr/navigation/**',r=>{
    count++;
    const start=new URL(r.request().url()).searchParams.get('start').split(',').map(Number);
    const distance=start[1]===47.22?250:600;
    return r.fulfill({json:{profile:'pedestrian',resource:'bdtopo-osrm',distanceUnit:'meter',timeUnit:'second',distance,duration:distance,geometry:{type:'LineString',coordinates:[start,[-1.55,47.218]]}}});
   });
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.evaluate(()=>selectAddress({label:'Destination',coords:[47.218,-1.55]}));
   await p.tap('#live-toggle');
   await p.waitForSelector('#live-walk button');
   assert.equal(count,0);
   await p.tap('#live-walk button');
   await p.locator('#live-walk small').filter({hasText:'Du plus court'}).waitFor();
   await p.tap('#compare-button');
   await p.waitForSelector('#walk-only');
   const choice=()=>p.innerText('#live-list [data-choice]');
   assert.match(await choice(),/Test 0/);
   await p.check('#walk-only');
   assert.match(await choice(),/Test 1/);
   assert.match(await choice(),/IGN/);
   assert.equal(await p.locator('.live-card').count(),3);
   await p.selectOption('#live-radius','250');
   assert.equal(await p.locator('.live-card').count(),2);
   assert.match(await choice(),/Test 1/);
   assert.match(await p.innerText('#live-origin'),/Distances à pied IGN/);
   assert.equal(count,3);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
