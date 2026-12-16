const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Europe/Paris'});
   p.setDefaultTimeout(6000);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://tile.openstreetmap.org/**',r=>r.abort());
   const start=Date.parse('2027-03-28T00:45:00Z');
   await p.clock.setFixedTime(new Date(start));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.tap('#car-open');
   await p.tap('#car-center');
   await p.fill('#car-note','Sous-sol confidentiel');
   await p.fill('#car-minutes','30');
   await p.tap('#car-save');
   await p.tap('#car-calendar-tools summary');
   assert.equal(await p.inputValue('#car-delay'),'10');
   assert.match(await p.innerText('#car-end'),/03:15/);
   await p.selectOption('#car-delay','15');
   const [file]=await Promise.all([p.waitForEvent('download'),p.tap('#car-calendar')]);
   const ics=await fs.readFile(await file.path(),'utf8');
   assert.match(ics,/DTSTART:20270328T011500Z\r\n/);
   assert.match(ics,/TRIGGER:-PT15M\r\n/);
   assert.doesNotMatch(ics,/confidentiel|GEO:|LOCATION:|Centre de carte|48\.85/);
   assert(await p.locator('#car-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.clock.setFixedTime(new Date(start+21*60000));
   await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   assert(await p.locator('#car-open.soon').count());
   assert.equal(await p.inputValue('#car-delay'),'5');
   await p.clock.setFixedTime(new Date(start+29*60000));
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
   assert.equal(await p.inputValue('#car-delay'),'0');
   await p.clock.setFixedTime(new Date(start+31*60000));
   await p.reload({waitUntil:'domcontentloaded'});
   await p.tap('#car-open');
   assert.match(await p.innerText('#car-time'),/écoulé/);
   assert(await p.isHidden('#car-calendar-tools'));
   await p.tap('#car-delete');
   assert.equal(await p.innerText('#car-open'),'Ma voiture');
   assert.deepEqual(errors,[]);
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})();
