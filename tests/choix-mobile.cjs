const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https:/,route=>{
   if(new URL(route.request().url()).hostname!=='data.nantesmetropole.fr')return route.abort();
   const relay=route.request().url().includes('parcs-relais');
   return route.fulfill({json:{results:[{grp_identifiant:1,grp_nom:relay?'Relais':'Centre',
    grp_horodatage:new Date(Date.now()-(relay?60000:720000)).toISOString(),
    grp_statut:5,grp_disponible:relay?6:15,grp_complet:2,grp_exploitation:30,
    location:{lat:47.2184,lon:relay?-1.5515:-1.5536}}]}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  const ready=await page.evaluate(()=>Math.round(performance.now()));
  await page.selectOption('#live-city','Nantes');
  await page.waitForSelector('#live-best:enabled');
  for(const mode of ['smart','distance','free']){
   await page.evaluate(mode=>{
    map.setView([47.2184,-1.5536],16,{animate:false});
    const sort=document.getElementById('live-sort');
    sort.value=mode;
    sort.dispatchEvent(new Event('change'));
   },mode);
   await page.tap('#live-best');
   await page.waitForSelector('#live-sheet[open]');
   assert.equal(await page.innerText('#live-name'),mode==='smart'?'Relais':'Centre');
   const why=page.locator('#live-detail details.why');
   if(!await why.evaluate(el=>el.open))await why.locator('summary').tap();
   await why.locator('div').waitFor({state:'visible'});
   assert.equal((await why.innerText()).includes('Relevé plus récent privilégié'),mode==='smart');
   await page.tap('#live-close');
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'Classement mobile OK',ready,'ms avant activation du sélecteur de ville');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
