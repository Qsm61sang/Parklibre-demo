const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
  const apple=engine===webkit;
  const browser=await engine.launch(apple?{}:{executablePath:'/usr/bin/chromium'});
  try{
   const p=await browser.newPage({...devices[apple?'iPhone 13':'Pixel 5'],serviceWorkers:'block'});
   p.setDefaultTimeout(10000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&document.querySelector('#live-toggle'));
   assert.equal(await p.inputValue('#live-city'),'');
   assert.equal(await p.innerText('#live-toggle'),'Vérifier à Paris');
   await p.tap('#live-toggle');
   await p.waitForSelector('#paris-check[open]');
   const links=p.locator('#paris-options a');
   console.log(engine.name(),'fiches',await links.count());
   assert(await links.count()>0);
   assert.equal(await p.getAttribute('#live-toggle','aria-pressed'),'false');
   assert.match(await p.innerText('#paris-check'),/Disponibilités inconnues/);
   assert(await p.locator('#paris-check').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await p.locator('#paris-options button').filter({hasText:'BAUDOYER'}).tap();
   assert.equal(await p.getAttribute('#sheet-content .paris-operator','href'),'https://realpark.fr/parking/baudoyer.html');
   const facts=await p.innerText('#sheet-content dl');
   assert.equal(facts.match(/PMR/g)?.length,1);
   assert.match(facts,/Places PMR\s+6/);
   assert.match(facts,/317/);
   assert.equal(await p.innerText('#sheet-content .route.primary'),apple?'Apple Plans':'Google Maps');
   assert.equal(await p.locator('#sheet-content .route').count(),2);
   for(const width of [393,320]){
    await p.setViewportSize({width,height:width===320?568:660});
    assert(await p.locator('#sheet-content').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   }
   await p.tap('#parking-sheet .icon-button');
   await p.evaluate(()=>map.setView([47.2184,-1.5536],13,{animate:false}));
   assert.equal(await p.inputValue('#live-city'),'Nantes');
   assert(await p.isEnabled('#live-toggle'));
   await p.evaluate(()=>map.setView([48.8566,2.3522],13,{animate:false}));
   assert.equal(await p.inputValue('#live-city'),'');
   assert.equal(await p.innerText('#live-toggle'),'Vérifier à Paris');
   assert.deepEqual(errors,[]);
   console.log(engine.name(),facts,'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
