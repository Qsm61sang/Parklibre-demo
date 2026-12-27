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
   navigator.geolocation.getCurrentPosition=ok=>{window.report=(accuracy,latitude=48.8566)=>ok({coords:{latitude,longitude:2.3522,accuracy}})};
  });
  await p.tap('#car-open');
  await p.tap('#car-gps');
  await p.evaluate(()=>report(8));
  await p.tap('#car-save');
  const saved=()=>p.evaluate(()=>localStorage.getItem(carKey));
  const original=await saved();
  assert.equal(JSON.parse(original).accuracy,8);
  for(const accuracy of [250,50.1,0,null,NaN,Infinity,-1]){
   await p.tap('#car-gps');
   await p.evaluate(a=>report(a),accuracy);
   assert(await p.isHidden('#car-form'));
   assert.match(await p.innerText('#car-status'),/50 m/);
   await p.evaluate(()=>byId('car-form').requestSubmit());
   assert.equal(await saved(),original);
  }
  await p.tap('#car-gps');
  await p.evaluate(()=>report(5,91));
  assert.match(await p.innerText('#car-status'),/indisponible/);
  await p.tap('#car-gps');
  await p.tap('#car-manual');
  await p.evaluate(()=>report(5));
  assert(await p.isVisible('#car-level'));
  await p.tap('#car-gps');
  await p.evaluate(()=>report(50));
  assert.equal(await saved(),original);
  await p.tap('#car-save');
  assert.equal(JSON.parse(await saved()).accuracy,50);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}})();
