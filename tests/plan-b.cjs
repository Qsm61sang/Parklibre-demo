const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let centreTime,relayStatus=5;
  let delay=180000,main=5,spaces=9,other=0,missing=false,lon=-1.556;
  await page.route(/^https:/,route=>{
   const url=new URL(route.request().url());
   if(url.hostname!=='data.nantesmetropole.fr')return route.abort();
   const relay=url.pathname.includes('parcs-relais');
   if(!relay&&missing)return route.fulfill({status:503,body:''});
   return route.fulfill({json:{results:[{grp_identifiant:1,grp_nom:relay?'Relais':'Centre',
    grp_horodatage:new Date(!relay&&centreTime?centreTime:Date.now()-delay-(relay?1000:0)).toISOString(),grp_statut:relay?relayStatus:main,
    grp_disponible:relay?other:spaces,grp_complet:2,grp_exploitation:15,
    location:{lat:47.2184,lon:relay?lon:-1.5512}}]}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Nantes');
  await page.waitForSelector('#live-best:enabled');
  await page.evaluate(()=>{
   map.setView([47.2184,-1.553],16,{animate:false});
   for(const [id,value] of [['live-radius','250'],['live-minimum','5']]){
    const el=document.getElementById(id);
    el.value=value;el.dispatchEvent(new Event('change'));
   }
  });
  const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('online')));
  const replacement=page.locator('#live-replace');
  delay=120000;spaces=7;await refresh();
  await page.waitForFunction(()=>document.querySelector('.live-pin.available')?.textContent.includes('7')||document.querySelector('#live-time').textContent.includes('2 min'));
  assert.equal(await page.textContent('#live-change'),'');
  // Centre est le plus proche. Les deux parkings ont le même score.
  await page.evaluate(()=>{map.setView([47.2184,-1.553],16,{animate:false})});
  centreTime=Date.now()-60000;
  delay=60000;spaces=5;other=6;await refresh();
  await page.waitForFunction(()=>document.querySelector('#live-counts').textContent.includes('2 disponibles'));
  await page.tap('#live-best');
  await page.waitForSelector('#live-sheet[open]');
  assert.equal(await page.innerText('#live-name'),'Relais');
  const why=page.locator('#live-detail .why summary');
  assert(await page.isHidden('#live-detail .choice-gap'));
  await page.locator("#live-sheet").evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  assert(await page.locator('#live-detail .facts').evaluate(el=>{
   const rect=el.getBoundingClientRect();
   return rect.bottom<=innerHeight&&rect.bottom<=document.querySelector('#live-detail .why').getBoundingClientRect().top;
  }));
  await why.tap();
  assert.match(await page.innerText('#live-detail'),/baisse rapide à Centre/);
  const gap=page.locator('#live-detail .choice-gap');
  assert.match(await gap.innerText(),/Centre.*plus loin à vol d’oiseau.*1 place de plus.*Prix non comparables/);
  assert(await page.locator('#live-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  delay=30000;other=7;await refresh();
  await page.waitForFunction(()=>document.querySelector('.choice-gap')?.textContent.includes('2 places de plus'));
  assert.doesNotMatch(await gap.innerText(),/1 place de plus/);
  delay=25000;other=5;await refresh();
  await page.waitForFunction(()=>document.querySelector('#live-detail').textContent.includes('5 places libres'));
  assert.equal(await page.locator('#live-detail .why').count(),0);
  delay=20000;other=7;await refresh();
  await why.tap();
  await gap.waitFor();
  await page.tap('#live-close');
  await page.evaluate(()=>{
   map.setView([47.2184,-1.553],16,{animate:false});
   const sort=document.getElementById('live-sort');
   sort.value='distance';sort.dispatchEvent(new Event('change'));
  });
  await page.waitForFunction(()=>document.querySelector('#live-change').textContent.includes('9 à 5'));
  await page.tap('#live-best');
  await page.waitForSelector('#live-sheet[open]');
  assert.match(await page.innerText('#live-detail'),/Risque de saturation/);
  await why.tap();
  assert.match(await gap.innerText(),/Relais.*plus près.*2 places de moins/);
  await page.tap('#live-close');
  await page.evaluate(()=>{map.setView([47.2184,-1.553],16,{animate:false})});
  centreTime=undefined;
  delay=5000;spaces=0;other=6;
  await refresh();
  await replacement.waitFor();
  assert.match(await page.innerText('#live-change'),/Centre est complet/);
  assert.match(await replacement.innerText(),/Relais.*6 places/);
  other=4;await refresh();
  await replacement.waitFor({state:'hidden'});
  assert.match(await page.innerText('#live-change'),/Aucune alternative/);
  other=7;await refresh();
  await replacement.tap();
  await page.waitForSelector('#live-sheet[open]');
  assert.equal(await page.innerText('#live-name'),'Relais');
  await page.tap('#live-close');
  await page.context().setOffline(true);
  await replacement.waitFor({state:'hidden'});
  assert.equal(await page.textContent('#live-change'),'');
  main=5;spaces=9;other=0;
  // Revenir au centre initial pour retrouver le même rayon de 250 m après le zoom.
  await page.evaluate(()=>{map.setView([47.2184,-1.553],16,{animate:false})});
  await page.context().setOffline(false);
  await page.waitForSelector('#live-best:enabled');
  await page.tap('#live-best');
  await page.waitForSelector('#live-sheet[open]');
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
  // The selected backup closes, despite a positive count. No other lot is eligible.
  for(const [status,count,label] of [[1,7,'Fermé'],[2,7,'Accès restreint'],[5,0,'Complet'],[5,2,'Seuil de saturation atteint']]){
   relayStatus=status;other=count;
   await refresh();
   await page.waitForFunction(text=>document.querySelector('#live-detail').textContent.includes(text),label);
   assert(await page.isDisabled('#live-best'),label);
   assert.equal(await plan.count(),0,label);
   assert.equal(await page.locator('#live-detail a.go').count(),0,label);
  }
  other=8;
  await refresh();
  await page.waitForFunction(()=>document.querySelector('#live-detail').textContent.includes('8 places libres'));
  await page.tap('#live-close');
  await page.tap('#live-best');
  assert.equal(await page.innerText('#live-name'),'Relais');
  await page.evaluate(()=>{
   const input=document.querySelector('#height-filter');
   input.value='1,90';
   input.dispatchEvent(new Event('input'));
  });
  assert(await page.isDisabled('#live-best'));
  assert(await page.isDisabled('#live-near'));
  await page.evaluate(()=>{
   const pmr=document.querySelector('#pmr-filter');
   pmr.checked=true;
   pmr.dispatchEvent(new Event('change'));
  });
  assert(await page.isVisible('#live-access-detail'));
  assert.match(await page.innerText('#live-access-detail'),/hauteur et places PMR/);
  await page.tap('#live-close');
  assert(await page.isVisible('#live-access'));
  assert(await page.locator('#live-info').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'Plan B OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
