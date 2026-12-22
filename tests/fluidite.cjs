const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await p.route('https://**',r=>r.abort());
 await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
 const calls=await p.evaluate(async()=>{
  await new Promise(requestAnimationFrame);
  const original=renderSector;
  let count=0;
  renderSector=()=>{count++;original()};
  try{
   for(let i=0;i<20;i++)map.fire('moveend');
   await new Promise(requestAnimationFrame);
   return count;
  }finally{renderSector=original}
 });
 assert.equal(calls,1,'Un seul rendu pour 20 fins de mouvement dans la même image');
 const results=await p.evaluate(async()=>{
 const results=[];
 for(const zoom of [14,15,14,15]){
 const start=performance.now();
 map.setZoom(zoom,{animate:false});
 while(!parkingsLoaded||displayedArea!==currentSector()||activeLoad){
 if(performance.now()-start>5000)throw Error('timeout');
 await new Promise(requestAnimationFrame);
 }
 results.push([Math.round(performance.now()-start),parkings.length,streets.length]);
 }
 return results;
 });
 console.log(engine.name(),results);
 const count=results[0][1];
 assert(count>0);
 for(const [i,[ms,parks,streets]] of results.entries()){
  assert.equal(parks,count);
  assert(i%2?streets>0:streets===0);
 }
 assert(results.slice(1).some(([ms])=>ms<650),'Attente excessive en secteur déjà chargé');
 }finally{await b.close()}
}})()
