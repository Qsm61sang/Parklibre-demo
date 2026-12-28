const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(7000);
  let mode='normal';
  await page.route(/^https:/,route=>{
   if(new URL(route.request().url()).hostname!=='data.lillemetropole.fr')return route.abort();
   if(mode==='panne')return route.abort();
   const features=mode==='vide'?[]:[{properties:{id:'LIL0014',nom:'Nouveau Siècle',latitude:50.6373,longitude:3.0594,
    nbr_total:50,nbr_libre:mode==='retour'?6:12,etat:'OUVERT',dtdate:new Date(Date.now()+(mode==='futur'?3600000:mode==='retour'?-1000:-60000)).toISOString()}}];
   return route.fulfill({json:{features,numberMatched:features.length,timeStamp:new Date().toISOString()}});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Lille');
  await page.waitForSelector('#live-best:enabled');
  await page.tap('#compare-button');
  const refresh=async value=>{
   mode=value;
   await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  };
  for(const [state,text] of [['vide','Aucun relevé transmis'],['panne','Flux indisponible'],['futur','Places masquées · relevés postérieurs à leur publication']]){
   await refresh(state);
   await page.waitForFunction(t=>document.querySelector('#live-state').textContent.includes(t)||document.querySelector('#live-time').textContent.includes(t),text);
   assert(await page.isDisabled('#live-best'));
   assert.equal(await page.locator('#live-list [data-choice],#live-list a.go').count(),0);
   assert.match(await page.innerText('#live-list'),/Nouveau Siècle/);
   assert.doesNotMatch(await page.innerText('#live-list'),/12 places libres/);
  }
  await refresh('retour');
  await page.waitForSelector('#live-best:enabled',{state:'attached'});
  assert.doesNotMatch(await page.textContent('#live-time'),/masquées|écarté/);
  assert.equal(await page.locator('#live-list [data-choice] .live-metrics b').first().innerText(),'6');
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
