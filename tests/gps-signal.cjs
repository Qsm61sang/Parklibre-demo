const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  await p.goto(process.env.BASE);
  await p.evaluate(async()=>{
   await firstArea;
   dismissShortcuts();
   navigator.geolocation.getCurrentPosition=(ok,fail,options)=>{window.fix={ok,fail,options}};
  });
  for(const code of [2,3,1]){
   const result=await p.evaluate(code=>{
    const report=accuracy=>fix.ok({coords:{latitude:48.8566,longitude:2.3522,accuracy}});
    byId('gps').click();
    report(250);
    const coarse=byId('gpsStatus').textContent;
    byId('gps').click();
    const refine=fix.options.enableHighAccuracy&&fix.options.maximumAge===0;
    fix.fail({code});
    const lost=!gpsCoords&&!positionMarker&&!document.querySelector('.gps-dot')&&originLabel().includes('centre');
    const status=byId('gpsStatus').textContent;
    byId('gps').click();
    const fresh=fix.options.maximumAge===0;
    report(8);
    return {coarse,refine,lost,status,fresh,accuracy:gpsAccuracy,pins:document.querySelectorAll('.gps-dot').length};
   },code);
   assert.match(result.coarse,/250 m.*affiner/);
   assert(result.refine);
   assert.match(result.status,[null,/refusée/,/introuvable/,/dépassé/][code]);
   assert(result.lost,'Ancien repère GPS encore actif');
   assert(result.fresh);
   assert.equal(result.accuracy,8);
   assert.equal(result.pins,1);
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}})();
