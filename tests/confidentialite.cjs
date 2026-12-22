const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(5000);
   await p.route('https://**',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   const result=await p.evaluate(async()=>{
    const sample={label:'Test local',coords:[48.86,2.35],postcode:'75001',street:'Test'};
    const before=rememberHistory.checked;
    selectAddress(sample);
    const disabled=localStorage.getItem(storageKeys.history);
    rememberHistory.checked=true;
    selectAddress(sample);
    const saved=JSON.parse(localStorage.getItem(storageKeys.history));
    suggestionCache.set('test',[sample]);
    byId('suggestions').textContent='Test local';
    const controller=searchAbort=new AbortController();
    byId('clear-history').click();
    return {before,disabled,saved,after:localStorage.getItem(storageKeys.history),
     cache:suggestionCache.size,field:address.value,list:byId('suggestions').textContent,
     aborted:controller.signal.aborted,active:destination.label};
   });
   assert.deepEqual(result,{before:false,disabled:null,saved:[{label:'Test local',coords:[48.86,2.35]}],
    after:null,cache:0,field:'',list:'',aborted:true,active:'Test local'});
   console.log(engine.name(),'historique OK');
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
