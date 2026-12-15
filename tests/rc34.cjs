const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({...devices[engine===webkit?'iPhone 13':'Pixel 5'],viewport:{width:320,height:568},serviceWorkers:'block'});
   p.setDefaultTimeout(7500);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://**/*',r=>r.abort());
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
   await p.tap('[data-view="search"]');
   await p.tap('#find-parking');
   await p.fill('#address','Baudoyer');
   const go=p.locator('#suggestions a');
   await go.waitFor();
   const url=new URL(await go.getAttribute('href'));
   assert.equal(url.hostname,engine===webkit?'maps.apple.com':'www.google.com');
   assert.match(await go.getAttribute('aria-label'),/BAUDOYER/);
   assert.equal(await go.getAttribute('rel'),'noopener noreferrer');
   assert(await p.locator('#suggestions').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.press('#address','Enter');
   await p.waitForSelector('#parking-sheet[open]');
   assert.equal(await p.getAttribute('#parking-sheet .route.primary','href'),url.href);
   await p.tap('#parking-sheet .icon-button');
   await p.evaluate(()=>selectAddress({label:'Paris',coords:[48.859,2.347]}));
   await p.waitForFunction(()=>parkingsLoaded&&displayedArea===currentSector()&&!activeLoad);
   const action=p.locator('#destination-picks .trip-choice').first();
   const target=await action.locator('a').getAttribute('href');
   await action.locator('button').tap();
   assert.equal(await p.getAttribute('#parking-sheet .route.primary','href'),target);
   assert(await p.evaluate(()=>{
    const item={id:'test',coords:[48,2],name:'Test'};
    const link=extra=>routeChoice({...item,...extra},document.createElement('button')).querySelector('a');
    const door={mode:'vehicle',coords:[48.01,2.01]};
    return [{restricted:true},{staleAt:1},{id:'paris:75104-P-007'},{id:'lyon:gid:761'},
     {accesses:[{...door,locationUnverified:true}]}].every(extra=>!link(extra))&&
     decodeURIComponent(link({accesses:[door]}).href).includes('48.01,2.01');
   }));
   assert.deepEqual(errors,[]);
   console.log(engine.name(),url.hostname,'OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
