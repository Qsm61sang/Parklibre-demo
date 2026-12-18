const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {randomBytes}=require('node:crypto');
const root=process.argv[2],base='https://park.test/';
const key=randomBytes(32).toString('hex');
const report={active:true,days:Array.from({length:30},(_,i)=>({date:new Date(Date.UTC(2026,10,i+1)).toISOString().slice(0,10),v:2,s:3,r:1})),
 towns:[{label:'Clermont-Ferrand',n:10}],routes:[{label:'Plans ou Google Maps · voiture',n:30}],
 devices:[{label:'Indéterminé',n:60}],searches:[]};
async function run(engine,mode='mock'){
 const integrated=mode!=='mock';
 const outage=mode==='outage';
 let unavailable=false;
 const statuses=[];
 const {db,env}=require('./analytics-db.mjs').localDatabase();
 const {onRequest}=require('../functions/analytics.js');
 if(integrated){
  Object.assign(env,{ANALYTICS_SECRET:key,ANALYTICS_ENABLED:'yes',ANALYTICS_REVIEWED:'yes',ANALYTICS_NO_IP_RETENTION:'confirmed'});
  await require('../analytics/purge.js').default.scheduled(null,env);
 }
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 p.setDefaultTimeout(7500);
 const calls=[],errors=[];
 let authCalls=0;
 p.on('pageerror',err=>errors.push(err.message));
 await p.context().addCookies([{name:'test',value:'non-transmis',url:base}]);
 await p.route('**/*',async r=>{
  const req=r.request(),url=new URL(req.url());
  if(url.hostname==='data.geopf.fr'&&url.pathname.includes('geocodage'))return r.fulfill({json:{features:[{
   geometry:{type:'Point',coordinates:[2.3522,48.8566]},properties:{city:'Paris',label:'8 rue exemple privée',type:'housenumber'}}]}});
  if(url.origin!==new URL(base).origin)return r.abort();
  if(url.pathname==='/analytics'){
   const h=await req.allHeaders();
   if(h.referer&&h.referer!==base)errors.push('Référent trop précis');
   if(/adresse-test|48[.]8566|2[.]3522|prive-test/.test(JSON.stringify(h)))errors.push('Détail privé transmis');
   if(h.cookie||req.postData()||url.search||h.origin!==url.origin||req.method()!=='POST')errors.push('Requête inattendue');
   if(h.authorization)authCalls++;
   if(integrated){
    const request=new Request(req.url(),{method:req.method(),headers:h});
    const response=await onRequest({request,env});
    if(!h.authorization)calls.push(h['x-parklibre-metric']);
    statuses.push(response.status);
    if(response.status!==(unavailable?503:h.authorization?200:204))errors.push('HTTP '+response.status);
    return r.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
   }
   if(h.authorization)return h.authorization==='Bearer '+key?r.fulfill({json:report}):r.fulfill({status:401,body:''});
   calls.push(h['x-parklibre-metric']);
   return r.fulfill({status:204,body:''});
  }
  const file=path.join(root,url.pathname==='/'?'index.html':url.pathname);
  return fs.existsSync(file)?r.fulfill({path:file}):r.abort();
 });
 await p.goto(base+'?adresse-test=48.8566,2.3522#prive-test',{waitUntil:'domcontentloaded'});
 await p.tap('[data-view=settings]');
 assert.equal(calls.length,0);
 await p.tap('#audience button:last-child');
 const nextResponse=()=>p.waitForResponse(r=>r.url()===base+'analytics');
 const visit=outage&&nextResponse();
 await p.tap('#audience button:first-child');
 if(outage){
  assert.equal((await visit).status(),204);
  db.exec('PRAGMA query_only=ON');
  unavailable=true;
 }
 const search=outage&&nextResponse();
 await p.tap('[data-view=search]');
 await p.fill('#address','8 rue exemple privée');
 await p.tap('#search button');
 await p.waitForSelector('#place-star');
 if(outage){
  assert.equal((await search).status(),503);
  assert.equal(db.prepare('SELECT sum(n) n FROM audience').get().n,1);
  db.exec('PRAGMA query_only=OFF');
  unavailable=false;
 }
 const route=outage&&nextResponse();
 await p.evaluate(()=>{
  const a=document.createElement('a');
  a.href='https://maps.apple.com/?daddr=48.8566,2.3522&dirflg=w';
  document.body.append(a);
  window.addEventListener('click',e=>e.preventDefault(),{once:true});
  a.click();a.remove();
 });
 if(outage){
  assert.equal((await route).status(),204);
  await p.goto(base+'analytics-admin.html');
  const login=async()=>{
   await p.fill('#key',key);
   await p.tap('#login button');
   await p.waitForSelector('#totals b');
   assert.deepEqual(await p.locator('#totals b').allTextContents(),['1','0','1']);
  };
  await login();
  // Simuler une table inaccessible pendant une consultation déjà ouverte.
  unavailable=true;
  db.exec('ALTER TABLE audience RENAME TO inaccessible');
  await p.tap('#refresh');
  await p.waitForSelector('#message:text("Lecture impossible")');
  assert(await p.isHidden('#panel'));
  assert.equal(await p.inputValue('#key'),'');
  assert.equal(await p.locator('#totals b, #daily tr, #details li').count(),0);
  db.exec('ALTER TABLE inaccessible RENAME TO audience');
  unavailable=false;
  await login();
  assert.deepEqual(statuses,[204,503,204,200,503,200]);
  assert.deepEqual(calls.slice(1),['s.paris','r.walk']);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'Pannes et reprise SQLite OK');
  return;
 }
 await p.waitForTimeout(300);
 assert.match(calls[0],/^v\.(phone|tablet|desktop|other)$/);
 assert.deepEqual(calls.slice(1).sort(),['r.walk','s.paris']);
 // Simuler une requête de recherche bloquée au moment de la coupure.
 await p.evaluate(()=>{
  const original=window.fetch;
  window.fetch=(url,options)=>{
   if(url!=='/analytics')return original(url,options);
   window.fetch=original;
   return new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>{
    window.requestCancelled=true;
    reject(new Error('offline'));
   }));
  };
  audience.city('Paris');
 });
 await p.context().setOffline(true);
 await p.waitForFunction(()=>!navigator.onLine);
 await p.waitForFunction(()=>window.requestCancelled);
 assert(await p.isDisabled('#audience button:first-child'));
 await p.evaluate(()=>audience.send('r.back'));
 await p.context().setOffline(false);
 await p.waitForFunction(()=>navigator.onLine&&!document.querySelector('#audience button').disabled);
 await p.evaluate(()=>audience.city('Lyon'));
 await p.waitForTimeout(150);
 assert.equal(calls.length,3);
 await p.tap('[data-view=settings]');
 await p.tap('#audience button:last-child');
 await p.evaluate(()=>audience.send('r.drive'));
 await p.waitForTimeout(200);
 assert.equal(calls.length,3);
 assert(!await p.evaluate(()=>Object.keys(localStorage).some(k=>/analytics|audience/i.test(k))));
 if(integrated){
  // Compléter le parcours après un nouveau consentement sur la même page.
  // Tester la limite d'affichage de Paris et une ville sous le seuil.
  await p.tap('#audience button:first-child');
  const more=p.waitForRequest(req=>req.headers()['x-parklibre-metric']==='r.drive');
  await p.evaluate(()=>{
   for(let i=0;i<4;i++)audience.city('Paris');
   audience.city('Lyon');
   audience.send('s.charge');
   audience.send('s.parking');
   audience.send('r.drive');
  });
  await more;
  await p.waitForFunction(()=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/analytics')).length>=11);
  assert.equal(calls.length,11);
 }
 await p.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{value:true}));
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
 assert.equal(await p.locator('#audience').count(),0);
 await p.goto(base+'confidentialite-analytics.html');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.equal(await p.locator('a[href^=mailto]').count(),1);
 await p.clock.install();
 await p.goto(base+'analytics-admin.html');
 await p.fill('#key','mauvaise clé');
 await p.tap('#login button');
 await p.waitForSelector('#message:text("refusée")');
 assert(await p.isHidden('#panel'));
 assert.equal(authCalls,0);
 const unlock=async()=>{
  await p.fill('#key',key);await p.tap('#login button');await p.waitForSelector('#totals b');
  assert.equal(await p.inputValue('#key'),'');
  if(integrated){
   assert.deepEqual(await p.locator('#totals b').allTextContents(),['1','8','2']);
   const details=await p.innerText('#details');
   assert.match(details,/Paris/);
   assert.doesNotMatch(details,/Lyon/);
   assert.match(details,/Recharge/);
   assert.match(details,/Parking local/);
   assert.deepEqual(Object.fromEntries(db.prepare('SELECT metric,sum(n) n FROM audience GROUP BY metric').all().map(row=>[row.metric,row.n])),
    {[calls[0]]:1,'s.paris':5,'s.lyon':1,'s.charge':1,'s.parking':1,'r.walk':1,'r.drive':1});
  }else assert.equal(await p.locator('#totals b').first().innerText(),'60');
  assert.equal(await p.locator('tbody tr').count(),30);
 };
 await unlock();
 await p.tap('summary');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.tap('#lock');
 assert.equal(await p.locator('#totals b').count(),0);
 await unlock();
 await p.clock.fastForward(301000);
 assert(await p.isHidden('#panel'));
 assert(!await p.evaluate(token=>JSON.stringify([localStorage,sessionStorage]).includes(token),key));
 assert.deepEqual(errors,[]);
 console.log(engine.name(),integrated?'Parcours SQLite OK':'Analytics mobile OK');
 }finally{db.close();await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit]){await run(engine);await run(engine,'sqlite');await run(engine,'outage')}})()
