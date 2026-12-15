'use strict';
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const url=new URL(process.env.BASE);
 assert.equal(url.hostname,'127.0.0.1');
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
   const requests=[],errors=[];
   await ctx.route('**/*',r=>{
    const req=r.request();
    requests.push(req.url()+' '+(req.postData()||''));
    return new URL(req.url()).origin===url.origin?r.continue():r.abort();
   });
   await ctx.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition:ok=>{window.deliver=()=>ok({coords:{latitude:48.85671234,longitude:2.35239876,accuracy:6}})}
   }}));
   const a=await ctx.newPage(),b=await ctx.newPage();
   for(const p of [a,b]){
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
   }
   await a.evaluate(()=>{
    if(rememberHistory.checked)throw Error('Historique activé');
    const target={label:'RechercheTestRC40',coords:[48.857,2.352]};
    selectAddress(target);
    if(localStorage.getItem(storageKeys.history))throw Error('Historique implicite');
    rememberHistory.click();
    selectAddress(target);
    rememberHistory.click();
   });
   await b.waitForFunction(()=>historyItems.length===1&&!rememberHistory.checked);
   await b.evaluate(()=>byId('clear-history').click());
   await a.waitForFunction(()=>!historyItems.length&&!localStorage.getItem(storageKeys.history));
   await a.evaluate(()=>{
    locate();byId('forget-gps').click();deliver();
    if(gpsCoords||positionMarker)throw Error('Réponse tardive');
    locate();deliver();
    if(!gpsCoords||!positionMarker)throw Error('GPS simulé');
    byId('forget-gps').click();
    if(gpsCoords||positionMarker)throw Error('Position résiduelle');
    openCar();byId('car-center').click();
    byId('car-note').value='NoteTestRC40';
    byId('car-save').click();
   });
   await b.waitForFunction(()=>parked?.note==='NoteTestRC40');
   await b.evaluate(()=>{openCar();byId('car-delete').click()});
   await a.waitForFunction(()=>!parked&&!readCar()&&!byId('car-place').textContent&&!byId('car-links').children.length);
   for(const p of [a,b]){
    const clean=await p.evaluate(()=>![localStorage,sessionStorage].some(s=>/48\.85671234|2\.35239876|NoteTestRC40|RechercheTestRC40/.test(JSON.stringify(s))));
    assert(clean);
   }
   assert(!requests.some(s=>/48\.85671234|2\.35239876|NoteTestRC40|RechercheTestRC40/.test(s)));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'GPS, historique, voiture, deux onglets OK');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
