const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
  try{
   const ctx=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   ctx.setDefaultTimeout(5000);
   const errors=[];
   ctx.on('page',p=>p.on('pageerror',err=>errors.push(err.message)));
   await ctx.route('https://tile.openstreetmap.org/**',r=>r.abort());
   let calls=0;
   let release;
   const pending=new Promise(resolve=>{release=resolve});
   await ctx.route('https://data.geopf.fr/navigation/itineraire?*',async r=>{
    const params=new URL(r.request().url()).searchParams;
    const start=params.get('start').split(',').map(Number);
    const end=params.get('end').split(',').map(Number);
    calls++;
    if(calls===1)return r.abort();
    if(calls===3){
     await pending;
     return r.fulfill({status:503,body:'Unavailable'});
    }
    if(start.join(',')!=='2.3522,48.8576'||end.join(',')!==original.coords.slice().reverse().map(n=>Number(n.toFixed(5))).join(','))errors.push('Sens incorrect');
    return r.fulfill({json:{geometry:{type:'LineString',coordinates:[start,calls===2?[0,0]:end]},
     distance:480,duration:390,profile:'pedestrian',resource:'bdtopo-osrm',distanceUnit:'meter',timeUnit:'second'}});
   });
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
   await ctx.setOffline(true);
   await p.tap('#car-locate');
   assert(await p.isVisible('#car-sketch'));
   const axis=await p.locator('#car-axis').evaluate(el=>['x1','y1','x2','y2'].map(k=>Number(el.getAttribute(k))));
   assert(axis[3]>axis[1],'La voiture est au sud');
   assert(Math.abs(axis[2]-axis[0])<2);
   assert(await p.locator('#car-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await ctx.setOffline(false);
   assert.match(await p.innerText('#car-distance'),/vers le sud/);
   assert.match(await p.innerText('#car-estimate'),/Départ conseillé.*5 min de marge/);
   assert.equal(calls,0);
   for(let i=1;i<=2;i++){
    await p.tap('#return-route');
    await p.waitForFunction(()=>document.querySelector('#return-result').textContent.includes('indisponible'));
    assert.match(await p.innerText('#car-estimate'),/ligne droite/);
   }
   await p.tap('#return-route');
   await p.waitForFunction(()=>returnButton.disabled);
   // Simulate a delayed failure before the suspended expiry timer gets a turn.
   await p.evaluate(()=>{returnEstimate.at-=121000});
   release();
   await p.waitForFunction(()=>!returnRequest);
   assert.match(await p.innerText('#car-estimate'),/Mesure ancienne/);
   assert(await p.isHidden('#car-sketch'));
   assert(await p.isHidden('#return-ign'));
   await p.tap('#car-locate');
   await p.tap('#return-route');
   await p.waitForSelector('#car-estimate:text("Retour IGN")');
   assert.match(await p.innerText('#car-estimate'),/480 m.*7 min/);
   assert.equal(calls,4);
   await p.tap('#timer-adjust summary');
   await p.fill('#timer-duration','6');
   await p.tap('#timer-form .primary');
   assert.match(await p.innerText('#car-estimate'),/ne pas suffire/);
   await p.tap('#timer-adjust summary');
   await p.tap('#timer-shortcuts button[value="30"]');
   assert.match(await p.innerText('#car-estimate'),/Départ conseillé/);
   await p.clock.setFixedTime(new Date(Date.now()+130000));
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
   assert.match(await p.innerText('#car-estimate'),/Mesure ancienne/);
   assert(await p.isHidden('#return-ign'));
   assert(await p.isHidden('#car-sketch'));
   await p.evaluate(()=>window.precision=150);
   await p.tap('#car-locate');
   assert.match(await p.innerText('#car-distance'),/Direction incertaine/);
   assert(await p.isHidden('#car-sketch'));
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
