'use strict';
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const server=http.createServer((req,res)=>{
 const sw=req.url==='/sw.js';
 res.setHeader('content-type',sw?'application/javascript':'text/html');
 res.end(sw?`self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
 self.addEventListener('fetch',e=>e.respondWith(Promise.resolve(new Response('offline',{headers:{'Content-Type':'text/html'}}))))`:
 '<script>navigator.serviceWorker.register("/sw.js")</script>');
});
(async()=>{
 const b=await webkit.launch();
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const p=await b.newPage({isMobile:true,hasTouch:true});
  p.setDefaultTimeout(6000);
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>navigator.serviceWorker.controller && parkingsLoaded);
  for(let i=0;i<10;i++){
   for(const [width,height] of [[1101,800],[1024,768],[768,1024],[1100,800]]){
    await p.setViewportSize({width,height});
    if(width<=1100)await p.tap('#open-filters');
    await p.locator('#fee-all').waitFor({state:'visible'});
    if(width<=1100)await p.tap('#close-filters');
   }
  }
  console.log('40 layouts OK');
  const q=await b.newPage();
  await q.goto('http://127.0.0.1:'+server.address().port+'/');
  await q.waitForFunction(()=>navigator.serviceWorker.controller);
  await q.reload();
  assert.equal(await q.innerText('body'),'offline');
  for(const [label,page] of [['minimal',q],['ParkLibre',p]]){
   await page.context().setOffline(true);
   try{
    await page.reload({waitUntil:'domcontentloaded'});
    assert(await page.evaluate(()=>document.body.textContent==='offline'||(offline&&parkings.length>0)));
    console.log(label,'offline OK');
   }catch(e){console.error(label,e.message.slice(0,120));process.exitCode=1}
  }
 }finally{server.close();await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
