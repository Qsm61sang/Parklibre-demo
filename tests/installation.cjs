const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const ios=engine===webkit;
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block',userAgent:ios?'Mozilla/5.0 (iPhone) Safari/605.1':'Mozilla/5.0 (Linux; Android 14) Chrome/133'});
  p.setDefaultTimeout(6000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://tile.openstreetmap.org/**',r=>r.abort());
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.tap('[data-view=settings]');
  await p.tap('#install-guide>summary');
  assert(await p.isVisible(ios?'#install-ios ol':'#install-android ol'));
  assert(await p.isHidden('#install-now'));
  assert(await p.evaluate(()=>document.querySelector('#settings-panel').scrollWidth<=innerWidth));
  for(const outcome of ['dismissed','error','accepted']){
   await p.evaluate(outcome=>{
    const event=new Event('beforeinstallprompt',{cancelable:true});
    event.prompt=()=>{window.calls=(window.calls||0)+1;if(outcome==='error')throw Error()};
    event.userChoice=Promise.resolve({outcome});
    window.dispatchEvent(event);
   },outcome);
   await p.tap('#install-now');
   assert(await p.isHidden('#install-now'));
   assert.match(await p.innerText('#install-status'),outcome==='accepted'?/demandée/:outcome==='error'?/indisponible/:/annulée/);
  }
  assert.equal(await p.evaluate(()=>window.calls),3);
  await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  assert(await p.isHidden('#install-guide'));
  await p.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
  await p.reload({waitUntil:'domcontentloaded'});
  await p.tap('[data-view=settings]');
  assert(await p.isHidden('#install-guide'));
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}})()
