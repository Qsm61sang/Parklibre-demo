const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Europe/Paris'});
   p.setDefaultTimeout(7500);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://**/*',r=>r.abort());
   await p.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition:(ok,fail)=>{window.fix=()=>ok({coords:{latitude:48.8576,longitude:2.3522,accuracy:8}});window.deny=fail}
   }}));
   const start=Date.parse('2026-12-15T22:30:00Z');
   await p.clock.setFixedTime(new Date(start));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.tap('#car-open');
   await p.tap('#car-center');
   await p.fill('#car-note','Niveau -2');
   for(const n of [30,120,60]){
    await p.tap('#car-presets button[value="'+n+'"]');
    assert.equal(await p.inputValue('#car-minutes'),String(n));
   }
   await p.tap('#car-save');
   assert.match(await p.innerText('#car-end'),/16\/12\/2026.*00:30/);
   const saved=await p.evaluate(()=>localStorage.getItem(carKey));
   await p.tap('#car-locate');
   await p.evaluate(()=>fix());
   assert.match(await p.innerText('#car-distance'),/11\d m.*± 8 m/);
   assert.equal(await p.evaluate(()=>localStorage.getItem(carKey)),saved);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+engine.name()+'.png'});
   await p.tap('#car-locate');
   await p.evaluate(()=>deny());
   assert.match(await p.innerText('#car-distance'),/indisponible/);
   await p.clock.setFixedTime(new Date(start+55*60000));
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
   assert.equal(await p.locator('#car-progress').evaluate(el=>el.value),300000);
   assert.match(await p.innerText('#car-time'),/5 min/);
   assert(await p.locator('#car-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.tap('#car-locate');
   await p.tap('#car-delete');
   await p.evaluate(()=>fix());
   assert.equal(await p.textContent('#car-distance'),'');
   assert.equal(await p.evaluate(()=>localStorage.getItem(carKey)),null);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
