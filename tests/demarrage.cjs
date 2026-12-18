const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 let server;
 try{
 const base='http://127.0.0.1:18794/';
 server=require('node:child_process').spawn('python3',['-m','http.server','18794','--bind','127.0.0.1'],{cwd:process.argv[2]||__dirname+'/../beta',stdio:'ignore'});
 for(let i=0;i<50;i++){
  try{if((await fetch(base)).ok)break}catch{}
  await new Promise(resolve=>setTimeout(resolve,50));
 }
 const context=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 let page=await context.newPage();
 context.setDefaultTimeout(18000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>navigator.serviceWorker.controller&&parkingsLoaded);
 const saved=()=>page.evaluate(async()=>{
  const shell=(await caches.keys()).find(n=>n.startsWith('parklibre-shell:'));
  return (await (await caches.open(shell)).keys()).filter(r=>r.url.includes('angers')).length;
 });
 if(process.argv[2])assert.equal(await page.locator('#audience').count(),1);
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
 const charge=async()=>{
  await page.tap('[data-view=search]');
  await page.tap('#find-charge');
  await page.waitForSelector('#charge-list article');
  assert.match(await page.innerText('#charge-ready'),/disponible hors connexion/);
 };

 await charge();
 await page.locator('.charge-save').first().tap();
 await page.close();
 page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 const stopped=require('node:events').once(server,'exit');
 server.kill();
 await stopped;
 await page.goto(base,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>loadedFromOfflineShell&&parkings.some(p=>p.id.startsWith("angers:")));
 assert.equal(await page.locator('#audience').count(),0);
 assert.equal(await page.evaluate(async()=>(await (await fetch('./data/angers-osm.json')).json()).elements.length),4159);
 await page.tap('[data-view=favorites]');
 await page.tap('#saved-places button:first-child');
 assert.equal(await page.innerText('#place-center'),'Place du Ralliement');
 assert.equal(await page.getAttribute('#place-star','aria-pressed'),'true');
 assert.equal(await page.locator('link[rel="modulepreload"]').count(),0);
 await charge();
 await page.selectOption('#charge-sort','power');
 assert(await page.locator('#charge-list article').count()>0);
 await page.tap('#charge-remove');
 await page.waitForSelector('#charge-remove',{state:'hidden'});
 assert.equal(await page.evaluate(()=>new Promise(resolve=>{
  const open=indexedDB.open('parklibre-irve:/');
  open.onsuccess=()=>{
   const request=open.result.transaction('catalogue').objectStore('catalogue').count();
   request.onsuccess=()=>{open.result.close();resolve(request.result)};
  };
 })),0);
 await page.tap('#charge-close');
 await page.tap('[data-view=favorites]');
 assert.equal(await page.locator('#charge-saved .favorite-row').count(),1);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{server?.kill();await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
