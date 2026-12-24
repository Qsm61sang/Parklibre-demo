const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await b.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(6000);
  await p.clock.setFixedTime(new Date('2026-12-24T00:45:00Z'));
  await p.route(/^https:/,r=>r.abort());
  let ready=false;
  await p.route('**/avis',r=>{
   assert.equal(r.request().method(),'GET');
   return r.fulfill({status:ready?200:503,json:{code:ready?'ready':'unconfigured'}});
  });
  await p.route('**/larochelle.json',r=>r.fulfill({json:{total_count:1,results:[
   {id:'17300-P-007',name:'Verdun',location:{lat:46.1625,lon:-1.1533},updatedAt:'2026-12-23T13:51:10Z',capacity:200,free:20}
  ]}}));
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await p.selectOption('#live-city','La Rochelle');
  await p.waitForFunction(()=>document.querySelector('#live-time').textContent.includes('14:51'));
  assert.match(await p.textContent('#live-time'),/23\/12\/2026.*disponibilité inconnue/);
  assert(await p.isDisabled('#live-best'));
  await p.tap('[data-view=settings]');
  await p.tap('#feedback summary');
  await p.waitForFunction(()=>document.querySelector('#feedback-status').textContent.includes('Aucun vote'));
  assert(await p.isHidden('#feedback-form'));
  ready=true;
  await p.tap('#feedback summary');
  await p.tap('#feedback summary');
  await p.waitForSelector('#feedback-send:enabled');
  console.log(engine.name(),'Avis et relevés expirés OK');
 }finally{await b.close()}
}})()
