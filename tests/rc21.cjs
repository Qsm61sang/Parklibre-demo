const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(7500);
   await p.route('https://**/*',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   const search=async(label,coords)=>{
    await p.evaluate(item=>selectAddress(item),{label,coords});
    await p.waitForFunction(()=>parkingsLoaded&&displayedArea===currentSector()&&!activeLoad);
   };
   await search('Paris',[48.859,2.347]);
   const cards=p.locator('#destination-picks button');
   assert.equal(await cards.count(),3);
   assert.match(await cards.first().innerText(),/Disponibilité inconnue/);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&byId('destination-picks').clientWidth<=innerWidth));
   await cards.first().tap();
   await p.waitForSelector('#sheet-distance');
   assert.match(await p.innerText('#sheet-distance'),/Paris/);
   await p.evaluate(()=>{sheet.close();filter('street')});
   assert.equal(await cards.count(),0);
   await p.evaluate(()=>filter('all'));
   await search('Nantes',[47.2184,-1.5536]);
   assert.match(await cards.first().getAttribute('aria-label'),/Nantes/);
   assert.equal(await p.inputValue('#live-city'),'Nantes');
   await p.tap('#live-toggle');
   await p.waitForSelector('#show-catalogue');
   await p.tap('#show-catalogue');
   await cards.first().waitFor();
   await p.evaluate(()=>resetDestination());
   assert.equal(await cards.count(),0);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
