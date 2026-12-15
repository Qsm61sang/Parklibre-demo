const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
   const errors=[];
   await ctx.route('https://**/*',r=>r.request().url().startsWith('https://data.geopf.fr/geocodage/')?
    r.fulfill({json:{features:[]},headers:{'Access-Control-Allow-Origin':'*'}}):r.abort());
   const a=await ctx.newPage(),b=await ctx.newPage();
   for(const p of [a,b]){
    p.setDefaultTimeout(9000);
    p.on('pageerror',err=>errors.push(err.message));
    await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>parkingsLoaded&&parkings.length>1);
   }
   const id=await a.evaluate(()=>parkings[0].id);
   for(const p of [a,b])await p.evaluate(id=>parkingDetails(parkings.find(row=>row.id===id)),id);
   await a.click('#sheet-favorite');
   await b.waitForSelector('#sheet-favorite[aria-pressed=true]');
   await b.click('#sheet-favorite');
   await a.waitForSelector('#sheet-favorite[aria-pressed=false]');
   await a.evaluate(id=>parkingDetails(parkings.find(row=>row.id!==id)),id);
   await a.click('#sheet-favorite');
   assert.equal(await a.evaluate(()=>readLocal('favorites').length),1);
   const options=await b.evaluate(async()=>{
    const orig=window.fetch;
    let seen;
    window.fetch=(url,options)=>{
     if(String(url).includes('/geocodage/'))seen=[options.cache,options.credentials,options.referrerPolicy];
     return orig(url,options);
    };
    try{await fetchJSON('https://data.geopf.fr/geocodage/search?q=Paris',new AbortController().signal)}
    finally{window.fetch=orig}
    return seen;
   });
   assert.deepEqual(options,['no-store','omit','no-referrer']);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
