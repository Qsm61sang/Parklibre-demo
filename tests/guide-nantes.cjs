const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
 const p=await b.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
 for(let i=0;i<5;i++){
  await p.goto(process.env.BASE+'nantes.html');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('a[href^="/#nantes"]').nth(i).tap();
  await p.waitForFunction(()=>typeof parkingsLoaded!=='undefined'&&parkingsLoaded,null,{timeout:10000});
  const result=await p.evaluate(()=>({count:parkings.length,center:map.getCenter(),distance:map.distance(nantesCenter,map.getCenter())}));
  assert(result.count>0&&result.distance<30&&Math.abs(result.center.lat-47.216)<.01,JSON.stringify(result));
 }
 console.log(engine.name(),'OK');
 }finally{await b.close()}
}})();
