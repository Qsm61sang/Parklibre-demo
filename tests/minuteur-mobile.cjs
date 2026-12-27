const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  // Jump across a suspension without running any intermediate timer callbacks.
  const start=Date.now();
  await p.clock.setFixedTime(new Date(start));
  await p.goto(process.env.BASE);
  await p.evaluate(async()=>{await firstArea;dismissShortcuts()});
  await p.tap('#car-open');
  await p.tap('#car-manual');
  await p.fill('#car-note','Allée B');
  await p.fill('#car-minutes','30');
  await p.tap('#car-save');
  await p.tap('#car-close');
  const snapshot=()=>p.evaluate(()=>[
   byId('car-open').textContent,byId('car-progress').value,
   byId('car-alert').hidden?'':byId('car-alert').dataset.phase.split('-').pop(),
   byId('car-calendar-tools').hidden,parked.note
  ]);
  const visibility=hidden=>p.evaluate(hidden=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
   document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  const resume=async seconds=>{
   await visibility(true);
   await p.clock.setFixedTime(new Date(start+seconds*1000));
   await visibility(false);
  };
  assert.deepEqual(await snapshot(),['Auto · 30 min',1800000,'',false,'Allée B']);
  await resume(1200);
  assert.deepEqual(await snapshot(),['Auto · 10 min',600000,'soon',false,'Allée B']);
  await p.tap('#car-alert-hide');
  await resume(1260);
  assert.deepEqual(await snapshot(),['Auto · 9 min',540000,'',false,'Allée B']);
  await resume(1783);
  assert.deepEqual(await snapshot(),['Auto · 17 s',17000,'last',false,'Allée B']);
  await visibility(true);
  await p.clock.setFixedTime(new Date(start+1800000));
  await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  const expired=['Auto · Temps écoulé',0,'late',true,'Allée B'];
  assert.deepEqual(await snapshot(),expired);
  await visibility(false);
  await p.reload();
  assert.deepEqual(await snapshot(),expired);
  await resume(2100);
  await p.tap("#car-open");
  await p.tap("#timer-adjust summary");
  await p.tap("#timer-shortcuts button:first-child");
  await p.tap("#car-close");
  assert.deepEqual(await snapshot(),["Auto · 15 min",900000,"",false,"Allée B"]);
  await resume(2400);
  await p.reload();
  assert.deepEqual(await snapshot(),["Auto · 10 min",600000,"soon",false,"Allée B"]);
  await resume(3600);
  assert.deepEqual(await snapshot(),expired);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}})();
