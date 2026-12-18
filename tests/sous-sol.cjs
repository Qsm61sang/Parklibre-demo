const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of (process.env.BASE?[chromium]:[chromium,webkit])){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  let server;
  const local=!process.env.BASE;
  const url=process.env.BASE||'http://127.0.0.1:18792/';
  async function start(){
   server=require('node:child_process').spawn('python3',['-m','http.server','18792','--bind','127.0.0.1'],{cwd:__dirname+'/../beta',stdio:'ignore'});
   for(let i=0;i<50;i++){
    try{if((await fetch(url)).ok)return}catch{}
    await new Promise(resolve=>setTimeout(resolve,50));
   }
   throw Error('Serveur local indisponible');
  }
  try{
   if(local)await start();
   const ctx=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
   ctx.setDefaultTimeout(12000);
   const errors=[];
   ctx.on('page',p=>p.on('pageerror',err=>errors.push(err.message)));
   await ctx.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{get(){throw Error('GPS demandé')}}));
   async function open(){
    const p=await ctx.newPage();
    await p.goto(url,{waitUntil:'domcontentloaded'});
    await p.tap('#car-open');
    await p.waitForSelector('#car-ready[data-ready=true]');
    return p;
   }
   let p=await open();
   if(local){
    const stopped=require('node:events').once(server,'exit');
    server.kill();
    await stopped;
   }else await ctx.setOffline(true);
   await p.tap('#car-manual');
   await p.fill('#car-note','   ');
   await p.tap('#car-save');
   assert(await p.isHidden('#car-saved'));
   await p.fill('#car-level','-2');
   await p.fill('#car-zone','B');
   await p.fill('#car-space','0214');
   await p.fill('#car-note','Ascenseur bleu');
   assert(await p.locator('#car-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.fill('#car-minutes','60');
   await p.tap('#car-save');
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(carKey)).coords),null);
   await p.close();
   p=await open();
   assert(await p.evaluate(()=>loadedFromOfflineShell));
   await p.tap("#car-close");
   // Une connexion Wi-Fi peut rester active alors que le serveur ne répond plus.
   const external=[];
   await p.route(/^https:/,route=>{
    if(route.request().resourceType()==='fetch')external.push(route.request().url());
    return route.abort();
   });
   await p.selectOption('#live-city','Lille');
   await p.fill('#offline-name','republique');
   assert.deepEqual(external,[]);
   assert.match(await p.innerText('#live-state'),/Hors ligne/);
   await p.tap('#offline-results button');
   await p.waitForSelector('#live-sheet[open]');
   assert.match(await p.innerText('#live-sheet'),/République/);
   assert.equal(await p.locator('#live-detail a.go').count(),0);
   await p.tap('#live-close');
   await p.tap('#live-toggle');
   await p.tap("#guide-open");
   await p.tap("#guide-car");
   assert.equal(await p.locator("#live-city").count(),1);
   assert.match(await p.innerText('#car-place'),/Niveau -2 · Zone B · Place 0214 · Ascenseur bleu/);
   assert(await p.isVisible('#car-clock'));
   assert(await p.isHidden('#car-map'));
   assert(await p.isHidden('#car-links'));
   await p.tap('#car-edit');
   await p.fill('#car-landmark','Niveau B · 215');
   await p.tap('#car-edit-form .primary');
   await p.reload({waitUntil:'domcontentloaded'});
   await p.tap('#car-open');
   assert.match(await p.innerText('#car-place'),/215/);
   await p.tap('#car-delete');
   await p.tap('#car-manual');
   for(const id of ['level','zone','space','note'])assert.equal(await p.inputValue('#car-'+id),'');
   await p.fill('#car-space','B12');
   await p.tap('#car-save');
   assert.equal(await p.innerText('#car-place'),'Repère · Place B12');
   await p.tap('#car-delete');
   await p.tap('#car-center');
   await p.tap('#car-save');
   assert(await p.isVisible('#car-map'));
   await p.tap('#car-close');
   await p.selectOption('#live-city','Lille');
   await p.waitForSelector('#offline-name');
   const resumed=p.waitForRequest(r=>r.url().startsWith('https://data.lillemetropole.fr/'));
   if(local)await start();
   else await ctx.setOffline(false);
   await resumed;
   await p.reload({waitUntil:'domcontentloaded'});
   await p.waitForSelector('#live-toggle');
   await p.tap('#car-open');
   assert(await p.isVisible('#car-map'));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{server?.kill();await browser.close()}
 }
})();
