const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
 const times=[];
 for(let i=0;i<3;i++){
  const page=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const modules=[];
  await page.route('**/*',async r=>{
   const url=new URL(r.request().url());
   if(url.origin!==new URL(process.env.BASE).origin)return r.abort();
   if(url.pathname.endsWith('.mjs')){
    modules.push(url.pathname);
    await new Promise(resolve=>setTimeout(resolve,100));
   }
   await r.continue();
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#live-toggle',{timeout:6000});
  times.push(await page.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)));
  assert.equal(await page.locator('link[rel="modulepreload"]').count(),4);
  assert.equal(modules.length,4);
  assert.equal(new Set(modules).size,4);
  await page.close();
 }
 console.log(engine.name(),times,'ms');
 }finally{await browser.close()}
}})()
