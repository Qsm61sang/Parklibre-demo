const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(12000);
   const errors=[],calls=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>{
    const url=new URL(r.request().url());
    if(url.pathname!=='/navigation/itineraire')return r.abort();
    calls.push(url.searchParams.get('start'));
    if(calls.length===1)return r.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'}});
    return r.continue();
   });
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
   await p.evaluate(()=>{
    document.body.append(byId('live-picks'),byId('live-walk'));
    destination={label:'Test Seine',coords:[48.8579,2.327]};
    const entries=[[48.8608,2.327],[48.8579,2.332]].map((coords,i)=>({
     item:{id:String(i),coords,name:i?'Rive sud':'Rive nord'},d:map.distance(coords,destination.coords)
    }));
    destinationPicks(byId('live-picks'),entries,()=>{});
   });
   const first=p.locator('#live-picks button').first();
   assert.match(await first.innerText(),/Rive nord/);
   assert.equal(calls.length,0);
   await p.tap('#live-walk button');
   await p.locator('#live-walk small').filter({hasText:'incomplet'}).waitFor();
   assert.match(await first.innerText(),/Rive nord/);
   await p.tap('#live-walk button');
   await p.locator('#live-walk small').filter({hasText:'Du plus court'}).waitFor();
   const order=await p.locator('#live-picks strong').allTextContents();
   console.log(engine.name(),order);
   assert.match(order[0],/Rive sud/);
   assert.equal(calls.length,3);
   await p.evaluate(()=>resetDestination());
   assert(await p.isHidden('#live-walk'));
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
