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
 if(engine===chromium){
  const send=headers=>p.request.post(base+'analytics',{headers:{Origin:base.slice(0,-1),...headers}});
  for(const [code,n] of [['v.phone',12],['v.desktop',3],['s.paris',5],['s.lyon',4],['s.charge',2],['r.walk',6],['r.drive',2]]){
   const responses=await Promise.all(Array.from({length:n},()=>send({'X-ParkLibre-Metric':code})));
   assert(responses.every(r=>r.status()===204));
  }
  const report=await (await send({Authorization:'Bearer '+key})).json();
  assert.deepEqual(report.towns,[{label:'Paris',n:5}]);
  assert.deepEqual(report.devices.map(d=>d.n),[12,3]);
  assert.deepEqual(report.routes.map(d=>d.n),[6,2]);
  assert.equal(report.days.reduce((n,d)=>n+d.s,0),11);
 }
 const before=await login();
 assert.equal(before,engine===chromium?15:16);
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
