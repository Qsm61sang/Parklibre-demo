const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(5000);
   await p.clock.install();
   const days=Array.from({length:30},(_,i)=>({date:new Date(2026,10,i+1,12).toISOString().slice(0,10),oui:1,partiel:0,non:0}));
   await p.route('**/stats-avis',r=>r.fulfill({json:{days}}));
   await p.goto(process.env.BASE+'bilan.html');
   await p.fill('input','simulation locale');
   await p.click('form button');
   await p.waitForSelector('article div');
   await p.clock.fastForward(240000);
   await p.click('nav button:first-child');
   await p.clock.fastForward(70000);
   assert.equal(await p.innerText('strong'),'7 votes');
   await p.clock.fastForward(231000);
   assert(await p.isHidden('section'));
   assert.equal(await p.locator('tbody tr, article div').count(),0);
   assert.equal(await p.inputValue('input'),'');
   assert.match(await p.innerText('#msg'),/inactivité/);
   console.log(engine.name(),'bilan OK');
  }finally{await browser.close()}
 }
})();
