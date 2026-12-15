// Run from the deployed origin. Reuse shared metropolitan responses within this single check.
const {chromium,webkit}=require('playwright');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const p=await b.newPage({viewport:{width:375,height:667},serviceWorkers:'block'});
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#live-city',{timeout:12000});
  console.log(engine.name(),await p.title());
  const report=await p.evaluate(async selected=>{
   const start=document.querySelector('script[src*="parklibre-live-start"]').src;
   const api=await import(start.replace('live-start','live'));
   const requests=new Map();
   async function once(url,options){
    if(!requests.has(url))requests.set(url,fetch(url,options));
    return (await requests.get(url)).clone();
   }
   const queue=[...document.querySelector('#live-city').options].map(x=>x.value).filter(x=>x&&(!selected||selected.includes(x)));
   const report={};
   async function worker(){
    while(queue.length){
     const city=queue.shift();
     const parts=await (city==='Nantes'?api.loadNantes(once):city==='Bordeaux'?api.loadBordeaux(once):api.loadRegional(city,once));
     const rows=parts.flatMap(x=>x.value||[]);
     const status=parts.filter(x=>x.reason).map(x=>x.reason.message);
     if(parts.some(x=>x.value?.partial))status.push('partial');
     const now=Date.now();
     const recent=rows.filter(x=>{const age=now-Date.parse(x.updatedAt);return !x.invalidClock&&age>=0&&age<=900000});
     report[city]=[rows.filter(x=>!x.inventoryOnly).length,recent.length,recent.filter(x=>x.status==='available').length,status.join(',')];
    }
   }
   await Promise.all([worker(),worker(),worker()]);
   return {report,requests:requests.size};
  },process.env.LIVE_CITIES?.split(','));
  console.log(JSON.stringify(report));
  if(Object.values(report.report).some(([n,recent,,problem])=>!n||!recent||problem))process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
