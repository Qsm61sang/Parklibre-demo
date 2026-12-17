const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
 const url='https://park.test/analytics-cle';
 let extra=0;
 await p.route('**/*',route=>{
  if(route.request().url()===url)return route.fulfill({path:'beta/analytics-cle.html'});
  extra++;return route.abort();
 });
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.ok=v===document.querySelector('input').value}}}));
 await p.clock.install();
 await p.goto(url);
 p.setDefaultTimeout(3000);
 await p.tap('#generate');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&/^[a-f0-9]{64}$/.test(document.querySelector('input').value)));
 await p.tap('#copy');
 assert(await p.evaluate(()=>window.ok));
 await p.tap('#show');
 await p.tap('#clear');
 assert(!await p.inputValue('#value'));
 await p.tap('#generate');
 await p.clock.fastForward(121000);
 assert(!await p.inputValue('#value'));
 assert(await p.evaluate(()=>!localStorage.length&&!sessionStorage.length&&!document.cookie));
 assert.equal(extra,0);
 console.log(engine.name(),'OK');
 }finally{await b.close()}
 }
})();
