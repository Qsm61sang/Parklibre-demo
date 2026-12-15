const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ids=new Set(fs.readFileSync('audit/RC17.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(',')[0]));
const previous=ids.size;
for(const id of require('../data/lyon-conflicts.json'))if(id.startsWith('lyon:gid:'))ids.add(id);
const rows=new Map();
for(const f of fs.readdirSync('data/tiles').filter(x=>x.endsWith('.json')))
 for(const row of JSON.parse(fs.readFileSync('data/tiles/'+f)))if(ids.has(row.id))rows.set(row.id,row);
assert.equal(previous,29);
assert.deepEqual([...ids].filter(id=>!rows.has(id)).sort(),['lyon:gid:5441','lyon:gid:761','lyon:gid:8058']);
assert.equal(rows.size,45);
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**/*',r=>r.abort());
   await p.clock.setFixedTime(new Date('2026-12-15T10:00Z'));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded);
   const report=await p.evaluate(rows=>{
    let paris=0,lyon=0;
    for(const item of rows.map(x=>visibleTariff(x))){
     if(comparablePrice(item,60)!=null)throw Error(item.id);
     if(!rateObservation(item))continue;
     if(rateObservation(item,Date.parse('2027-01-01T00:00:00+01:00')))throw Error('expired '+item.id);
     if(rateObservation({...item,name:'?'})||rateObservation({...item,staleAt:1}))throw Error(item.id);
     parkingDetails(item);
     const info=byId('sheet-content').querySelector('.rate-observation');
     if(info.querySelector('a')){
      paris++;
      if(!info.textContent.includes('indicatif')||!info.querySelector('a').href.startsWith('https://'))throw Error(item.id);
     }else if(info.textContent.includes('divergent'))lyon++;
     if(sheet.scrollWidth>sheet.clientWidth+1)throw Error('overflow '+item.id);
     sheet.close();
    }
    return {paris,lyon};
   },[...rows.values()]);
   console.log(engine.name(),report);
   assert.deepEqual(report,{paris:6,lyon:22});
   await p.clock.setFixedTime(new Date('2026-12-31T23:00Z'));
   assert(await p.evaluate(rows=>rows.every(x=>!rateObservation(visibleTariff(x))),[...rows.values()]));
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
