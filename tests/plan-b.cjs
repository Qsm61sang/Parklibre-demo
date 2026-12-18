const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let main=5,other=0,missing=false,lon=-1.556;
  await page.route(/^https:/,route=>{
   const url=new URL(route.request().url());
   if(url.hostname!=='data.nantesmetropole.fr')return route.abort();
   const relay=url.pathname.includes('parcs-relais');
   if(!relay&&missing)return route.fulfill({status:503,body:''});
   return route.fulfill({json:{results:[{grp_identifiant:1,grp_nom:relay?'Relais':'Centre',
    grp_horodatage:new Date(Date.now()-5000).toISOString(),grp_statut:relay?5:main,
    grp_disponible:relay?other:9,grp_complet:2,grp_exploitation:15,
    location:{lat:47.2184,lon:relay?lon:-1.5512}}]}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Nantes');
  await page.waitForSelector('#live-best:enabled');
  await page.evaluate(()=>{
   map.setView([47.2184,-1.5536],16,{animate:false});
   for(const [id,value] of [['live-radius','250'],['live-minimum','5']]){
    const el=document.getElementById(id);
    el.value=value;el.dispatchEvent(new Event('change'));
   }
  });
  await page.tap('#live-best');
  await page.waitForSelector('#live-sheet[open]');
  const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('online')));
  const plan=page.locator('#live-alternative');
  main=2;other=6;
  await refresh();
  await plan.waitFor();
  assert.match(await plan.innerText(),/Plan B.*Relais.*6 places/);
  assert.match(await page.innerText('#live-alternative-info'),/centre avant zoom/);
  assert.equal(await page.locator('#live-detail a.go').count(),0);
  other=4;await refresh();
  await plan.waitFor({state:'detached'});
  other=7;missing=true;await refresh();
  await plan.waitFor();
  assert.match(await page.innerText('#live-detail'),/Aucun comptage actuel/);
  assert.equal(await page.innerText('#live-name'),'Centre');
  lon=-1.5485;await refresh();
  await plan.waitFor({state:'detached'});
  lon=-1.556;await refresh();
  await plan.waitFor();
  await plan.tap();
  await page.waitForFunction(()=>document.querySelector('#live-name').textContent==='Relais');
  assert.match(await page.innerText('#live-detail'),/7 places libres/);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'Plan B OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
