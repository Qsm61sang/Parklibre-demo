const {webkit,chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({...devices[engine===webkit?'iPhone 13':'Pixel 5'],viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(9000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   let requests=0;
   await p.route('https://**/*',r=>{
    const url=new URL(r.request().url());
    if(url.pathname==='/navigation/itineraire'){
     requests++;
     assert.equal(url.searchParams.get('profile'),'pedestrian');
     assert.equal(url.searchParams.get('end'),'-1.5536,47.2184');
     assert.equal(url.searchParams.get('start'),'-1.55256,47.21408');
     if(requests===1)return r.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'}});
     return r.continue();
    }
    return url.hostname==='tile.openstreetmap.org'?r.continue():r.abort();
   });
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&parkings.some(x=>x.name==='BAUDOYER'));
   await p.evaluate(()=>{
    const sample=parkings.find(x=>x.name==='BAUDOYER');selectAddress({label:'Destination test',coords:[47.2184,-1.5536]});
    parkingDetails({...sample,coords:[47.214075295,-1.552558781],name:'Test',id:'test:route'});
    if(!document.querySelector("#parking-sheet .foot-panel button"))throw Error("Bouton absent au premier rendu");
   });
   const b=p.locator('.foot-panel button');
   await b.waitFor();
   assert.equal(requests,0);
   await b.tap();
   await p.locator('.foot-panel output').filter({hasText:'indisponible'}).waitFor();
   await b.tap();
   await p.waitForSelector('.foot-map .leaflet-overlay-pane path',{timeout:12000});
   assert.equal(requests,2);
   assert(await p.locator('#sheet-content').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   console.log(engine.name(),await p.innerText('.foot-panel output'));
   await p.tap('#parking-sheet .icon-button');
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
