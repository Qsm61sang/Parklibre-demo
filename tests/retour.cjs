const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const ctx=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   ctx.setDefaultTimeout(5000);
   const errors=[];
   ctx.on('page',p=>p.on('pageerror',err=>errors.push(err.message)));
   await ctx.route('https://tile.openstreetmap.org/**',r=>r.abort());
   await ctx.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition:ok=>ok({coords:{latitude:48.8576,longitude:2.3522,accuracy:window.precision||8}})
   }}));
   async function open(){
    const p=await ctx.newPage();
    await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
    await p.tap('#car-open');
    return p;
   }
   let p=await open();
   await p.tap('#car-center');
   await p.fill('#car-minutes','30');
   await p.tap('#car-save');
   const original=await p.evaluate(()=>JSON.parse(localStorage.getItem(carKey)));
   await p.tap('#car-edit');
   await p.fill('#car-landmark','Niveau -2 · B14');
   await p.tap('#car-edit-form .primary');
   await p.close();
   p=await open();
   assert.match(await p.innerText('#car-place'),/B14/);
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(carKey))),{...original,note:'Niveau -2 · B14'});
   await p.tap('#car-edit');
   await p.fill('#car-landmark','Erreur');
   await p.tap('#car-cancel');
   assert.match(await p.innerText('#car-place'),/B14/);
   await p.tap('#car-locate');
   assert.match(await p.innerText('#car-distance'),/vers le sud/);
   assert.match(await p.innerText('#car-estimate'),/Départ conseillé.*5 min de marge/);
   await p.tap('#timer-adjust summary');
   await p.fill('#timer-duration','1');
   await p.tap('#timer-form .primary');
   assert.match(await p.innerText('#car-estimate'),/ne pas suffire/);
   await p.tap('#timer-adjust summary');
   await p.tap('#timer-shortcuts button[value="30"]');
   assert.match(await p.innerText('#car-estimate'),/Départ conseillé/);
   await p.clock.setFixedTime(new Date(Date.now()+130000));
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
   assert.match(await p.innerText('#car-estimate'),/Mesure ancienne/);
   await p.evaluate(()=>window.precision=150);
   await p.tap('#car-locate');
   assert.match(await p.innerText('#car-distance'),/Direction incertaine/);
   assert.match(await p.innerText('#car-estimate'),/Précision insuffisante/);
   assert.equal(await p.locator('#car-links a').count(),2);
   assert(await p.locator('#car-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.tap('#car-delete');
   await p.close();
   p=await open();
   assert(await p.isHidden('#car-saved'));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'retour OK');
  }finally{await browser.close()}
 }
})();
