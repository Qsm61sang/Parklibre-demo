const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'America/New_York'});
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  await p.clock.install({time:new Date('2026-12-31T21:58:00Z')});
  await p.goto(process.env.BASE);
  await p.evaluate(async()=>{await firstArea});
  await p.clock.pauseAt(new Date('2026-12-31T21:59:59Z'));
  await p.evaluate(()=>{
   const row=parkings.find(x=>Date.parse(x.tariffExpiry)===Date.parse('2026-12-31T23:00Z')&&comparablePrice(x,60)>0);
   if(!row)throw Error('Fiche parisienne manquante');
   parkingDetails(row);
  });
  const price=()=>p.evaluate(()=>document.querySelector('#sheet-content .trip-summary strong').textContent);
  assert.match(await price(),/€/);
  await p.clock.fastForward(1000);
  assert.match(await price(),/toute la durée/);
  await p.clock.fastForward(3600001);
  assert.doesNotMatch(await price(),/€/);
  assert(await p.evaluate(()=>sheet.open&&selectedParking.tariffState==='expired'));
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}})();
