const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'../data');
const {cities}=require(root+'/manifest.json');
const midnight=Date.parse('2027-01-01T00:00:00+01:00');
const hour=3600000;
const items=new Map();
for(const city of ['paris','nantes']){
 for(const hash of new Set(Object.values(cities[city].tiles))){
  for(const row of require(root+'/tiles/'+hash+'.json'))items.set(row.id,row);
 }
}
for(const row of require(root+'/regions/bordeaux.json').rows)items.set(row.id,row);
const january=[...items.values()].filter(r=>{
 const t=Date.parse(r.tariffExpiry);
 return t>=midnight&&t<midnight+31*24*hour;
});
assert.equal(january.length,95);
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block',timezoneId:'Europe/Paris'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>r.abort());
   const start=midnight-3000;
   await p.clock.install({time:start-60000});
   await p.clock.pauseAt(start);
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.clock.runFor(500);
   await p.waitForFunction(()=>parkingsLoaded,null,{polling:100});
   const result=await p.evaluate(({january,midnight})=>{
    const priced=r=>!!(r.prices||r.referenceRates||r.rates||r.officialQuotes?.length);
    const leaked=january.filter(r=>priced(PARKLIBRE_DATA.display(r,Date.parse(r.tariffExpiry)))).map(r=>r.id);
    const group=january.filter(r=>Date.parse(r.tariffExpiry)===midnight);
    const nantes=group.find(r=>visibleTariff(r).rates);
    const bordeaux=group.find(r=>visibleTariff(r).referenceRates);
    if(!nantes||!bordeaux)throw Error('Échantillon incomplet');
    favorites=[nantes,bordeaux];
    showView('favorites',false);
    parkingDetails(nantes);
    return {leaked,count:group.length,warning:document.querySelector('.rate-deadline')?.textContent,
     priced:byId('sheet-content').textContent.includes('€')};
   },{january,midnight});
   assert.deepEqual(result.leaked,[]);
   assert.equal(result.count,48);
   assert.equal(result.priced,true);
   assert.match(result.warning,/01.01.2027/);
   await p.clock.fastForward(2600);
   assert.doesNotMatch(await p.textContent('#sheet-content'),/€/);
   assert.equal(await p.locator('#favorites .favorite-row').filter({hasText:'expirée'}).count(),2);
   await p.evaluate(()=>sheet.close());
   await p.clock.fastForward(hour-3200);
   const quoted=await p.evaluate(expiry=>{
    byId('compare-duration').value='60';
    byId('compare-button').click();
    return [...byId('comparison-results').querySelectorAll('button.quote')].map(b=>b.firstChild.textContent)
     .filter(name=>parkings.some(r=>r.name===name&&Date.parse(r.tariffExpiry)===expiry));
   },midnight+2*hour);
   assert.ok(quoted.length>0);
   await p.clock.fastForward(3200);
   const remaining=await p.locator('#comparison-results button.quote').evaluateAll(rows=>rows.map(b=>b.firstChild.textContent));
   assert.deepEqual(remaining.filter(name=>quoted.includes(name)),[]);
   await p.clock.fastForward(hour-3200);
   await p.evaluate(expiry=>{
    const item=parkings.find(r=>Date.parse(r.tariffExpiry)===expiry&&visibleTariff(r).prices?.[60]>0);
    parkingDetails(item);
   },midnight+2*hour);
   assert.match(await p.textContent('#sheet-content'),/€/);
   await p.clock.fastForward(3200);
   assert.doesNotMatch(await p.textContent('#sheet-content'),/€/);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),january.length,'échéances, 2 favoris, 2 fiches,',quoted.length,'offres retirées');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
