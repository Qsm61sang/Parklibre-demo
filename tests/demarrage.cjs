const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 let server;
 try{
 const base='http://127.0.0.1:18794/';
 server=require('node:child_process').spawn('python3',['-m','http.server','18794','--bind','127.0.0.1'],{cwd:__dirname+'/../beta',stdio:'ignore'});
 for(let i=0;i<50;i++){
  try{if((await fetch(base)).ok)break}catch{}
  await new Promise(resolve=>setTimeout(resolve,50));
 }
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 page.setDefaultTimeout(18000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>navigator.serviceWorker.controller&&parkingsLoaded);
 const saved=()=>page.evaluate(async()=>{
  const shell=(await caches.keys()).find(n=>n.startsWith('parklibre-shell:'));
  return (await (await caches.open(shell)).keys()).filter(r=>r.url.includes('angers')).length;
 });
 assert.equal(await saved(),0);
 assert(await page.evaluate(()=>parkings.length>0&&streets.length>0));
 await page.evaluate(()=>map.setView([47.4675,-.5625],15,{animate:false}));
 await page.waitForFunction(()=>parkings.some(p=>p.id.startsWith("angers:")));
 for(let i=0;i<100&&await saved()!==2;i++)await page.waitForTimeout(50);
 assert.equal(await saved(),2);
 await page.waitForFunction(()=>!activeLoad);
 await page.evaluate(()=>selectAddress({label:'Place du Ralliement',coords:[47.4675,-.5625]}));
 await page.tap('#place-star');
 await page.waitForFunction(()=>!activeLoad);
 const stopped=require('node:events').once(server,'exit');
 server.kill();
 await stopped;
 assert.equal(await page.evaluate(async()=>(await (await fetch('./data/angers-osm.json')).json()).elements.length),4159);
 await page.goto(base,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>loadedFromOfflineShell&&parkings.some(p=>p.id.startsWith("angers:")));
 await page.tap('[data-view=favorites]');
 await page.tap('#saved-places button:first-child');
 assert.equal(await page.innerText('#place-center'),'Place du Ralliement');
 assert.equal(await page.getAttribute('#place-star','aria-pressed'),'true');
 assert.equal(await page.locator('link[rel="modulepreload"]').count(),0);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{server?.kill();await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
