const fs=require('node:fs'),assert=require('node:assert/strict');
const key=fs.readFileSync('.dev.vars','utf8').split('\n')[0].split('=')[1];
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true,serviceWorkers:'block'});
 p.setDefaultTimeout(7500);
 const base='https://localhost:18931/';
 const issues=[];
 p.on('pageerror',e=>issues.push(e.message));
 p.on('response',r=>{if(r.url()===base+'analytics')console.log(engine.name(),r.status())});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const login=async()=>{
  const r=await p.goto(base+'analytics-admin',{waitUntil:'domcontentloaded'});
  assert.match(r.headers()['cache-control'],/no-store/);
  await p.fill('#key',key);
  await p.tap('#login button');
  await p.waitForSelector('#totals b');
  const visits=Number(await p.locator('#totals b').first().innerText());

  await p.tap('#lock');
  return visits;
 };
 const before=await login();
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.tap('[data-view=settings]');
 await p.tap('#audience button:last-child');
 assert.equal(await login(),before);
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.tap('[data-view=settings]');
 const post=p.waitForResponse(r=>r.url()===base+'analytics');
 await p.tap('#audience button:first-child');
 assert.equal((await post).status(),204);
 await p.tap('#audience button:last-child');
 await p.tap('#audience button:first-child');
 assert.equal(await login(),before+1);
 assert.deepEqual(issues,[]);
 console.log(engine.name(),'Pages + D1 local OK');
 }finally{await b.close()}
}})()
