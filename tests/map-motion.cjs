const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://**/*',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&streetsLoaded&&!activeLoad);
   const report=await p.evaluate(async()=>{
    const times=[],sector=currentSector();
    let retained=0;
    for(let i=0;i<22;i++){
     await new Promise(requestAnimationFrame);
     const previous=new Set(markerLayer.getLayers());
     const start=performance.now();
     map.panBy([i%2?6:-6,0],{animate:false});
     map.getContainer().getBoundingClientRect();
     const ms=performance.now()-start;
     if(currentSector()!==sector)throw Error('Changement de secteur');
     const pins=markerLayer.getLayers();
     const expected=[...parkings,...streets].filter(matchesFilters).map(r=>r.coords.join(',')).sort();
     const actual=pins.map(pin=>{const {lat,lng}=pin.getLatLng();return [lat,lng].join(',')}).sort();
     if(!pins.length||JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Coordonnées des marqueurs');
     if(i>=2){times.push(ms);retained+=pins.filter(pin=>previous.has(pin)).length}
    }
    times.sort((a,b)=>a-b);
    return {medianMs:(times[9]+times[10])/2,p95Ms:times[18],reusedPerMove:retained/20};
   });
   await p.evaluate(()=>{
    const first=parkings[0],pin=displayedPins.get(first.id);
    parkings[0]={...first,capacity:1234};
    updateResults();
    if(displayedPins.get(first.id)!==pin)throw Error('Marqueur recréé');
    pin.fire('click');
    if(selectedParking.id!==first.id||selectedParking.capacity!==1234)throw Error('Fiche obsolète');
    sheet.close();
    filter('street');
    if(markerLayer.getLayers().some(x=>x.parking.kind!=='street'))throw Error('Filtre');
    filter('all');
    if(markerLayer.getLayers().length!==parkings.length+streets.length)throw Error('Restauration');
   });
   assert.deepEqual(errors,[]);
   console.log(engine.name(),report);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
