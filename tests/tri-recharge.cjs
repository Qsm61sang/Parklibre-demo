const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(7000);
 const errors=[];let calls=0;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().includes('/data/irve-'))calls++});
 await p.route('https://tile.openstreetmap.org/**',r=>r.abort());
 const data=Array.from({length:14},(_,i)=>[48.760148+i*.001,-1.570049,'Station '+i,'Rue',1,3,
  [200,i===1?150:22,i>=12?200:i===2?0:50,0,0,0]]);
 await p.route('**/data/irve-*.json*',r=>r.fulfill({json:data}));
 await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await p.tap('[data-view=search]');
 await p.evaluate(()=>{map.setView([48.760148,-1.570049],15,{animate:false});destination={label:'Jullouville',coords:[48.760148,-1.570049]}});
 assert.equal(calls,0);
 await p.tap('#find-charge');
 await p.selectOption('#charge-plug','2');
 await p.check('#charge-parking');
 const cards=p.locator('#charge-list article');
 await cards.first().waitFor({timeout:18000});
 const names=()=>cards.locator('strong').allTextContents();
 assert.equal(await cards.count(),12);
 assert.match((await names())[0],/Station 0$/);
 await p.selectOption('#charge-sort','power');
 const sorted=await names();
 assert.match(sorted[0],/Station 12$/);
 assert.match(sorted[1],/Station 13$/);
 assert.match(await cards.first().innerText(),/Combo CCS · 200 kW max.*1,3 km de plus/);
 assert.equal(await cards.filter({hasText:'puissance inconnue'}).count(),0);
 await p.tap('#charge-map');
 await p.tap('#charge-reopen');
 assert.deepEqual(await names(),sorted);
 await p.tap('#charge-close');
 await p.tap('#charge-hide');
 await p.tap('[data-view=search]');
 await p.tap('#find-charge');
 await p.selectOption('#charge-plug','1');
 assert.match((await names())[0],/Station 1$/);
 assert.match(await cards.first().innerText(),/Type 2 · 150 kW max/);
 await p.selectOption('#charge-sort','distance');
 assert.match((await names())[0],/Station 0$/);
 assert.equal(calls,1);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await b.close()}
}})()
