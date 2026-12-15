const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ids=['paris:75104-P-007','paris:75113-P-120','paris:75112-P-047','paris:75115-P-049','lyon:gid:5772','lyon:gid:5768','paris:75109-P-023'];
const items={};
for(const file of fs.readdirSync('data/tiles').filter(x=>x.endsWith('.json'))){
 for(const row of JSON.parse(fs.readFileSync('data/tiles/'+file)))if(ids.includes(row.id))items[row.id]=row;
}
assert.equal(Object.keys(items).length,ids.length);
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block'});
   await p.route('https://**/*',r=>r.abort());
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded);
   const report=await p.evaluate(([closed,c,r,v,a,b])=>{
    parkingDetails(closed);
    const notice=byId('sheet-content').innerText.includes('fermeture temporaire');
    const routes=byId('sheet-content').querySelectorAll('a[href*="maps"]').length;
    sheet.close();
    const prices=[c,v].map(x=>visibleTariff(x).prices?.[60]);
    const fits=(x,day,time)=>suitableStay(x,plannedStay(day,time,60),time,60);
    const tests=[fits(c,'2026-12-17','07:14'),fits(c,'2026-12-17','21:00'),fits(c,'2026-12-17','21:01'),
     fits(r,'2026-12-20','12:00'),fits(r,'2026-12-25','12:00'),fits(r,'2026-12-17','12:00')];
    parkings=[closed,c,r,v];streets=[];
    byId('compare-date').value='2026-12-20';byId('compare-arrival').value='12:00';byId('compare-duration').value='60';
    renderComparison();
    const text=byId('comparison-results').textContent;
    return {notice,routes,prices,tests,lyon:[lyonAccess.has(a.id),lyonAccess.has(b.id)],
     included:[closed,c,r,v].map(x=>text.includes(x.name))};
   },ids.map(id=>items[id]));
   console.log(engine.name(),report);
   assert.deepEqual(report,{notice:true,routes:0,prices:[3.8,5],tests:[false,true,false,false,false,true],lyon:[true,false],included:[false,true,false,true]});
   assert.deepEqual(await p.evaluate(([c,v])=>{
    parkings=[v];streets=[];
    byId('compare-date').value='2026-12-31';
    byId('compare-arrival').value='23:30';
    renderComparison();
    const later=plannedStay('2027-01-03','06:00',60);
    return [checkedHours(v,later.end),suitableStay(c,later,'06:00',60),
     byId('stay-status').textContent.includes('Tarifs exclus'),document.querySelectorAll('#comparison-results .quote').length];
   },[items[ids[1]],items[ids[3]]]),['Horaires à revérifier',true,true,0]);
   await p.evaluate(rows=>{
    parkings=rows; streets=[];
    byId('compare-date').value='2026-12-31';
    byId('compare-arrival').value='23:30';
    renderComparison();
    byId('tariff-review').open=true;
   },[items[ids[3]],items[ids[4]],items[ids[6]]]);
   await p.waitForSelector('#tariff-review button',{state:'attached',timeout:3000});
   const review=p.locator('#tariff-review');
   assert.equal(await review.locator('button').count(),2);
   assert.match(await review.textContent(),/sources contradictoires/);
   assert.match(await review.locator('p').textContent(),/01.01.2027/);
   assert.doesNotMatch(await review.textContent(),/€/);
   await review.locator('button').filter({hasText:'ANVERS'}).evaluate(el=>el.click());
   assert.match(await p.locator('#sheet-content').innerText(),/01.01.2026/);
   await p.clock.setFixedTime(new Date('2026-12-31T23:00:00Z'));
   assert(await p.evaluate(rows=>rows.every(x=>!visibleTariff(x).prices),[items[ids[1]],items[ids[3]]]));
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
