const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block'});
   await p.route('https://**/*',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded);
   const result=await p.evaluate(()=>{
    const clock=Date.now;
    try{
     const limit=Date.parse('2027-01-01T00:00:00+01:00');
     Date.now=()=>limit-1000;
     const item=parkings.find(p=>Date.parse(p.tariffExpiry)===limit&&visibleTariff(p).prices?.[60]>0);
     if(!item)throw Error('Fiche parisienne absente');
     parkingDetails(item);
     const warning=document.querySelector('.rate-deadline')?.textContent;
     Date.now=()=>limit;
     reviewOpenViews();
     return [item.name,warning,!!document.querySelector('.rate-deadline'),!!selectedParking.prices,!!selectedParking.rates];
    }finally{Date.now=clock}
   });
   console.log(engine.name(),result);
   assert.match(result[1],/01.01.2027/);
   assert.deepEqual(result.slice(2),[false,false,false]);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
