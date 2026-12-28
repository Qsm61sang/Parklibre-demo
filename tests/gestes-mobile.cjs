const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(process.env.BASE).origin?r.continue():r.abort());
  await p.goto(process.env.BASE);
  const result=await p.evaluate(async()=>{
   await firstArea;
   const start=map.getCenter(),zoom=map.getZoom(),sector=currentSector();
   const ids=()=>JSON.stringify([...displayedPins.keys()].sort());
   const before=ids(),times=[],counts=[];
   const keep=PARKLIBRE_DATA.keepClosestStreet;
   let candidates=[],selected,checks=0;
   PARKLIBRE_DATA.keepClosestStreet=(rows,item,distance)=>{
    selected=rows;
    candidates.push({item,distance});
    keep(rows,item,distance);
   };
   const original=staticCoordinates;
   let calls=0,previous=start,reused=0;
   staticCoordinates=(row,center)=>{calls++;return original(row,center)};
   for(let i=0;i<24;i++){
    map.setView([start.lat+(i%4<2?0.00005:0),start.lng],zoom+(i%4===0||i%4===3?1:0),{animate:false});
    if(currentSector()!==sector)throw Error('Changement de secteur');
    const center=map.getCenter(),prior=calls;
    const t=performance.now();
    renderSector();
    times.push(performance.now()-t);
    if(candidates.length){
     const expected=candidates.sort((a,b)=>a.distance-b.distance).slice(0,100);
     if(selected.length!==expected.length||expected.some((r,i)=>selected[i].item!==r.item))
      throw Error('Ordre des rues différent du tri complet');
     if(candidates.length>100)checks++;
     candidates=[];
    }
    if(center.equals(previous,0)){
     if(calls!==prior)throw Error("Recalcul à centre inchangé");
     reused++;
    }else if(calls===prior)throw Error("Sélection non actualisée");
    previous=center;
    const after=calls;
    renderSector();
    if(calls!==after)throw Error("Deux calculs pour une même vue");
    counts.push(displayedPins.size);
   }
   if(!checks)throw Error('Aucun secteur dense testé');
   return {checks,median:times.sort((a,b)=>a-b)[12],calls,reused,counts:counts.slice(0,4),same:before===ids(),zoom};
  });
  console.log(engine.name(),result);
  assert.deepEqual(errors,[]);
  assert(result.same&&result.counts.every(n=>n>0));
 }finally{await browser.close()}
}})();
