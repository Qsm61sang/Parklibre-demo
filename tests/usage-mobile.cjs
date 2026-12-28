const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  p.setDefaultTimeout(5000);
  const hits=[],errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https:/,r=>r.abort());
  await p.route('**/usage',r=>{
   const q=r.request();
   if(q.method()==='POST')hits.push([q.headers()['x-parklibre-usage'],q.postData(),q.headers().referer]);
   return r.fulfill({status:204});
  });
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  const settings=()=>p.tap('[data-view=settings]');
  await settings();
  await p.waitForSelector('#usage-opt');
  const search=()=>p.evaluate(()=>{
   suggestionCache.set(JSON.stringify([false,false,'paris']),[{label:'Paris',coords:[48.85,2.35]}]);
   return searchAddress('Paris',true,cancelSearch());
  });
  await p.evaluate(()=>countUsage('visit'));
  assert.equal(hits.length,0);
  await p.tap('#usage-opt');
  await search();
  await p.evaluate(()=>{
   const a=document.createElement('a');a.href='https://maps.apple.com/?daddr=48,2';
   a.onclick=e=>e.preventDefault();document.body.append(a);a.click();
  });
  await settings();await p.tap('#usage-opt');
  await p.evaluate(()=>countUsage('route'));
  await p.waitForTimeout(300);
  assert.deepEqual(hits.map(h=>h[0]).sort(),['route','search','visit']);
  assert(hits.every(([,body,ref])=>!body&&!ref));
  const days=Array.from({length:30},(_,i)=>({date:new Date(2026,10,i+1,12).toISOString().slice(0,10),oui:1,non:0,partiel:0,usage:{visit:1,search:2,route:3}}));
  await p.route('**/stats-avis',r=>r.fulfill({json:{usage:'active',days}}));
  await p.goto(process.env.BASE+'bilan.html');
  await p.fill('input','local-test-only');await p.tap('form button');
  await p.waitForSelector('#usage dd');
  assert.deepEqual(await p.locator('#usage dd').allTextContents(),['30','60','90']);
  await p.tap('nav button:first-child');
  assert.deepEqual(await p.locator('#usage dd').allTextContents(),['7','14','21']);
  assert.match(await p.innerText('section strong'),/7 votes/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.tap('section > button');
  assert.equal(await p.textContent('#usage'),'');
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await b.close()}
}})();
