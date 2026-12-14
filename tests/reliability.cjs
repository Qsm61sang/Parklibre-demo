'use strict';
const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
const baseline=!!process.env.BEFORE;
async function audit(engine,device){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
  const p=await browser.newPage({...devices[device],serviceWorkers:'block'});
  const errors=[];
  let overpass=0;
  p.on('pageerror',e=>errors.push(String(e)));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.pathname.endsWith('/api/interpreter')){overpass++;return r.fulfill({status:502,body:''})}
   if(u.hostname!=='127.0.0.1')return r.abort();
   return r.continue();
  });
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>parkingsLoaded);
  for(const [city,lat,lng] of [['Paris',48.859,2.347],['Lyon',45.758,4.835],['Nantes',47.2394,-1.5553],['Angers',47.4675,-.5616]]){
   const start=Date.now();
   await p.evaluate(([label,a,b])=>{
    announce('searchStatus','Recherche d’adresses…',true);
    selectAddress({label,coords:[a,b]});
   },[city,lat,lng]);
   await p.waitForFunction(([a,b])=>map.distance([a,b],map.getCenter())<10 && displayedArea===currentSector() && !activeLoad && parkingsLoaded && map.getZoom()>=15,[lat,lng],{timeout:15000});
   const result=await p.evaluate(()=>{
    const rows=[...parkings,...streets].filter(matchesFilters).map(x=>visibleTariff(x));
    return {p:parkings.length,s:streets.length,expired:rows.filter(x=>x.tariffState==='expired').length,conflicts:rows.filter(x=>x.tariffState==='conflict').length,
     direct:rows.filter(x=>comparablePrice(x,60)!==null).length,search:byId('searchStatus').textContent};
   });
   console.log(device,city,Date.now()-start,result,overpass);
   if(!baseline)assert.equal(result.search,'');
   if(city==='Paris'){
    await p.locator('#compare-button').click();
    await p.selectOption('#compare-duration','120');
    const row=p.locator('#comparison-results button').filter({hasText:/NOTRE DAME/i}).first();
    const label=await row.innerText();
    await row.click();
    await p.waitForTimeout(650);
    const dist=await p.innerText('#sheet-distance');
    console.log(label,dist);
    if(!baseline)assert.equal(dist.split(' ·')[0],label.match(/\d+ m\b/)[0]);
    await p.evaluate(()=>sheet.close());
   }
   if(!baseline && city==='Angers'){
    assert.equal(overpass,0);
    assert(result.p>300 && result.s>90);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
(async()=>{for(const [e,d] of [[chromium,'Pixel 5'],[webkit,'iPhone 13']])await audit(e,d)})().catch(e=>{console.error(e);process.exitCode=1});
