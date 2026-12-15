const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of process.env.WEBKIT?[webkit]:process.env.CHROMIUM_ONLY?[chromium]:[chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
   const errors=[];
   if(process.env.RENNES_QUOTA)await p.route('https://data.rennesmetropole.fr/**',route=>route.fulfill({status:429,json:{}}));
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(20000);
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>navigator.serviceWorker.controller);
   const city=p.locator('#live-city');
   for(const name of process.env.LIVE_CITIES?process.env.LIVE_CITIES.split(','):process.env.COAST_ONLY?['Cassis','La Ciotat']:process.env.AIX_ONLY?['Aix-en-Provence']:process.env.ORLEANS_ONLY?['Orléans']:['Cassis','La Ciotat','Aix-en-Provence','Orléans','Lille','Marseille','La Rochelle','Poitiers','Grenoble','Lyon','Rennes','Strasbourg','Bordeaux','Nantes']){
    await city.selectOption(name);
    console.log(engine.name(),name);
    if(name==='Rennes'&&process.env.RENNES_QUOTA){
     await p.locator('#live-state').filter({hasText:'Quota du fournisseur'}).waitFor();
     assert(await p.isDisabled('#live-best'));
     assert.match(await p.locator('#live-state').innerText(),/nouvel essai/);
     console.log(engine.name(),'Rennes 429 simulé OK');
     continue;
    }
    await p.locator('#live-state').filter({hasText:/relevés? ·|flux indisponible|Quota du fournisseur|aucun relevé/}).waitFor();
    const status=await p.innerText('#live-state');
    if(!/^(?:[0-9]+ parkings · )?[0-9]+ relevés? ·/.test(status)){
     assert(await p.isDisabled('#live-best'));
     console.error(name,status);
     process.exitCode=1;
     continue;
    }
    console.log(engine.name(),await p.locator('#live-info').innerText());
    await p.locator('#compare-button').tap();
    const card=p.locator('.live-card').first();
    await card.waitFor();
    if(['Rennes Citédia','Cassis','La Ciotat','Aix-en-Provence'].includes(name)){assert(await p.isDisabled('#live-best'));assert.equal(await p.locator('#live-list [data-choice]').count(),0)}
    assert((await p.locator('#live-compare > summary').innerText()).includes(name));
    assert.equal(await p.locator('#live-sort option[value=price]').evaluate(el=>el.disabled),name!=='Nantes');
    if(await p.locator('.live-card a').count()){
     assert(await card.locator('[data-choice]').count());
     assert.match(await card.locator('a').getAttribute('href'),/^https:\/\/(www.google.com|maps.apple.com)\//);
    }
    for(const width of [320,390,568]){
     await p.setViewportSize({width,height:width===568?320:720});
     await p.waitForTimeout(300);
     assert(await p.locator('#live-list').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
     if(width===390&&process.env.SHOTS)await p.screenshot({path:'/tmp/'+name+engine.name()+'.png'});
    }
    await p.locator('#compare-panel [data-map]').tap();
    await p.setViewportSize({width:320,height:568});
   }
   await p.locator('#live-toggle').tap();
   await p.evaluate(()=>map.setView([44.84,-0.58],13,{animate:false}));
   await p.waitForFunction(()=>document.querySelector('#live-city').value==='Bordeaux');
   assert.deepEqual(errors,[]);
   console.log(engine.name(),process.exitCode?'Parcours terminé avec flux indisponible':'OK');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
