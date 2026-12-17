const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{for(const engine of [webkit,chromium]){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const p=await b.newPage({viewport:{width:320,height:640},hasTouch:true,isMobile:true});
  await p.route('**/*',r=>r.fulfill({path:'beta/analytics-purge.html'}));
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.test=text}}));
  await p.goto('https://park.test/analytics-purge'); await p.tap('button');
  assert.equal(await p.evaluate(()=>window.test),require('child_process').execFileSync('node',['analytics/mobile-purge.mjs','--worker'],{encoding:'utf8'}));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log(engine.name(),'OK');
 }finally{await b.close()}
}})()
