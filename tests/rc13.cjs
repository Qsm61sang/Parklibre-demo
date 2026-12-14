const {webkit,chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({...devices[engine===webkit?'iPhone 13':'Pixel 5'],viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(9000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>r.abort());
   await p.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition:ok=>ok({coords:{latitude:48.8566,longitude:2.3522,accuracy:9}})
   }}));
   const base=process.env.BASE;
   await p.goto(base,{waitUntil:'domcontentloaded'});
   await p.tap('#car-open');
   await p.tap('#car-gps');
   await p.fill('#car-note','Niveau -2');
   await p.fill('#car-minutes','1');
   await p.tap('#car-save');
   assert.match(await p.innerText('#car-time'),/1 min/);
   assert.match(await p.innerText('#car-info'),/48.85660/);
   assert.equal(await p.locator('#car-links a').count(),2);
   for(const a of await p.locator('#car-links a').all()){
    const u=new URL(await a.getAttribute('href'));
    assert.equal(u.searchParams.get('dirflg')||u.searchParams.get('travelmode'),u.hostname==='maps.apple.com'?'w':'walking');
    assert.equal(u.searchParams.get('destination')||u.searchParams.get('daddr'),'48.8566,2.3522');
   }
   assert(await p.locator('#car-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.tap('#car-map');
   await p.waitForSelector('.car-pin');
   await p.clock.setFixedTime(new Date(Date.now()+120000));
   await p.reload({waitUntil:'domcontentloaded'});
   await p.tap('#car-open');
   assert.match(await p.innerText('#car-place'),/Niveau -2/);
   assert.match(await p.innerText('#car-time'),/écoulé/);
   await p.tap('#car-delete');
   assert(await p.isHidden('#car-saved'));
   assert.equal(await p.evaluate(()=>localStorage.getItem(carKey)),null);
   await p.tap('#car-center');
   await p.tap('#car-save');
   assert.match(await p.innerText('#car-place'),/Centre/);
   await p.tap('#car-delete');
   await p.tap('#car-close');
   await p.reload({waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='BAUDOYER'));
   await p.evaluate(()=>parkingDetails(parkings.find(x=>x.name==='BAUDOYER')));
   await p.tap('#parking-sheet .car-here');
   assert.match(await p.innerText('#car-point'),/BAUDOYER/);
   assert(await p.isHidden('#car-saved'));
   await p.evaluate(()=>Object.defineProperty(Storage.prototype,'setItem',{value(){throw Error('blocked')}}));
   await p.tap('#car-save');
   assert.match(await p.innerText('#car-status'),/session uniquement/);
   await p.tap('#car-delete');
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'GPS simulé, retour, minuteur, carte, suppression, fiche et stockage bloqué OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
