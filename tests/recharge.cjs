const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];let calls=0;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().includes('/data/irve-'))calls++});
 await p.route('https://tile.openstreetmap.org/**',r=>r.abort());
 await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await p.tap('[data-view=search]');
 await p.evaluate(()=>{map.setView([48.760148,-1.570049],15,{animate:false});destination={label:'Jullouville',coords:[48.760148,-1.570049]}});
 assert.equal(calls,0);
 await p.tap('#find-charge');
 await p.selectOption('#charge-plug','2');
 await p.check('#charge-parking');
 const cards=p.locator('#charge-list article');
 await cards.first().waitFor({timeout:18000});
 assert.match(await cards.first().innerText(),/Mont Dol/);
 for(const text of await cards.allInnerTexts())assert.match(text,/Parking public.*Combo CCS/);
 assert.equal(new URL(await cards.first().locator('a').last().getAttribute('href')).searchParams.get('destination'),'48.760148,-1.570049');
 assert(await p.evaluate(()=>document.querySelector('#charge-sheet').scrollWidth<=innerWidth));
 await p.tap('#charge-close');
 await p.evaluate(()=>{map.setView([0,0],15,{animate:false});destination={label:'Océan',coords:[0,0]}});
 await p.tap('#find-charge');
 assert.equal(await cards.count(),0);
 assert.equal(calls,1);
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await b.close()}
}})()
