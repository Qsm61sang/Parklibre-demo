const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ids=new Set(fs.readFileSync('audit/RC18-echeances.md','utf8').split('\n').filter(l=>l.startsWith('| 202')).map(l=>l.split('|')[3].trim()));
const rows=new Map();
for(const dir of ['tiles','regions']){
 for(const file of fs.readdirSync('data/'+dir).filter(f=>f.endsWith('.json'))){
  const doc=JSON.parse(fs.readFileSync('data/'+dir+'/'+file));
  for(const row of doc.rows||doc)if(ids.has(row.id))rows.set(row.id,row);
 }
}
assert.equal(rows.size,94);
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},serviceWorkers:'block'});
   await p.route('https://**/*',r=>r.abort());
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>parkingsLoaded);
   const report=await p.evaluate(rows=>{
    const clock=Date.now;
    try{
     const expired=rows.filter(row=>{
      Date.now=()=>Date.parse(row.tariffExpiry);
      const item=visibleTariff(row);
      return item.prices||item.rates||item.officialQuotes?.length||item.referenceRates||comparablePrice(item,60)!=null;
     }).map(r=>r.id);
     const midnight=Date.parse('2027-01-01T00:00:00+01:00');
     Date.now=()=>midnight-7200000;
     const item=parkings.find(p=>Date.parse(p.tariffExpiry)===midnight&&visibleTariff(p).prices?.[60]>0);
     if(!item)throw Error('missing Paris fixture');
     parkings=[item];streets=[];
     byId('compare-duration').value='60';
     function count(minutes,time=''){
      Date.now=()=>midnight-minutes*60000;
      byId('compare-arrival').value=time;
      renderComparison();
      return document.querySelectorAll('#comparison-results .quote').length;
     }
     return {expired,counts:[count(61),count(60),count(59),count(120,'23:30'),count(120,'01:00'),count(120,'22:30')]};
    }finally{Date.now=clock}
   },[...rows.values()]);
   console.log(engine.name(),report);
   assert.deepEqual(report,{expired:[],counts:[1,0,0,0,0,1]});
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
