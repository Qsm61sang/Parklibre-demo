const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:390,height:705},hasTouch:true,isMobile:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(18000);
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.selectOption('#live-city','Bordeaux');
   await p.locator('#live-state').filter({hasText:'relevés'}).waitFor();
   await p.waitForTimeout(800);
   if(process.env.SHOTS)await p.screenshot({path:'/tmp/map95'+engine.name()+'.png'});
   await p.locator('#live-key').tap();
   await p.locator('#legend-sheet button').tap();
   await p.locator('#legend-sheet').waitFor({state:'hidden'});
   for(const [width,zoom,lat,lng] of [[320,12,44.8378,-.5792],[390,14,44.846,-.571],[390,15,44.845,-.574],[390,14,44.846,-.571],[430,12,44.8378,-.5792]]){
    await p.evaluate(([lat,lng,z])=>map.setView([lat,lng],z,{animate:false}),[lat,lng,zoom]);
    await p.setViewportSize({width,height:width===320?568:705});
    await p.waitForTimeout(500);
    if(process.env.SHOTS&&width===390)await p.screenshot({path:'/tmp/quinconces'+zoom+engine.name()+'.png'});
    const metrics=await p.evaluate(()=>{
     const box=document.querySelector('#map').getBoundingClientRect();
     const bars=[...document.querySelectorAll('.toolbar,.live-control,.leaflet-control-zoom')].map(e=>e.getBoundingClientRect());
     const pins=[...document.querySelectorAll('.live-pin')].map(e=>e.getBoundingClientRect()).filter(r=>r.x+r.width/2>=box.x&&r.right-r.width/2<=box.right&&r.y+r.height/2>=box.y&&r.bottom-r.height/2<=box.bottom);
     return {pins:pins.length,clipped:pins.filter(r=>r.x<0||r.right>box.right||r.y<box.y||r.bottom>box.bottom).length,blocked:pins.filter(r=>bars.some(o=>r.left<o.right&&r.right>o.left&&r.top<o.bottom&&r.bottom>o.top)).length};
    });
    console.log(engine.name(),width,zoom,metrics);
    assert(metrics.pins>0&&metrics.clipped===0&&metrics.blocked===0);
   }
   await p.locator('#live-best').tap();
   await p.locator('#live-sheet[open]').waitFor();
   assert(await p.locator('#live-detail .go').isVisible());
   await p.locator('#live-close').tap();
   for(const name of ['Centre Commercial Meriadeck','Porte De Bordeaux','Victoire']){
    await p.locator('#compare-button').tap();
    await p.locator('#live-list button').filter({hasText:name}).first().tap();
    await p.locator('#live-sheet summary').tap();
    const text=await p.locator('#live-detail').innerText();
    assert.match(text,/METPARK/);
    if(name.includes('Meriadeck')){
     assert.match(text,/15 € d’achats/);
     console.log(text.slice(0,160));
    }
    await p.locator('#live-close').tap();
   }
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
