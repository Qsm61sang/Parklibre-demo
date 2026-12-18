const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {gzipSync}=require('node:zlib');
const roots=['beta',process.argv[2]];
const base='https://park.test/';
async function sample(browser,variant){
 const page=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(8000);
 const pending=[],errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 try{
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.hostname==='data.geopf.fr'&&url.pathname.includes('geocodage'))
    return route.fulfill({json:{features:[{geometry:{type:'Point',coordinates:[2.3522,48.8566]},
     properties:{city:'Paris',label:'8 rue exemple',type:'housenumber'}}]}});
   if(url.origin!==new URL(base).origin)return route.abort();
   // Ne répondre aux compteurs qu'après affichage du résultat.
   if(url.pathname==='/analytics'){pending.push(route);return}
   const file=path.join(roots[variant],url.pathname==='/'?'index.html':url.pathname);
   return fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  await page.goto(base,{waitUntil:'domcontentloaded'});
  const ready=await page.evaluate(()=>new Promise(resolve=>{
   function check(){
    if(parkingsLoaded&&!activeLoad)resolve(performance.now());
    else requestAnimationFrame(check);
   }
   setTimeout(()=>resolve(null),8000);
   check();
  }));
  assert(ready>0);
  await page.tap('[data-view=settings]');
  assert.equal(pending.length,0);
  if(variant)await page.tap('#audience button:first-child');
  await page.tap('[data-view=search]');
  await page.fill('#address','8 rue exemple');
  const search=await page.evaluate(()=>new Promise(resolve=>{
   const start=performance.now();
   document.querySelector('#search button').click();
   function check(){
    const star=document.querySelector('#place-star');
    if(star?.getClientRects().length)requestAnimationFrame(()=>resolve(performance.now()-start));
    else requestAnimationFrame(check);
   }
   setTimeout(()=>resolve(null),5000);
   requestAnimationFrame(check);
  }));
  assert(search>0);
  assert.equal(pending.length,variant?2:0);
  await Promise.all(pending.map(r=>r.fulfill({status:204,body:''})));
  assert.deepEqual(errors,[]);
  return [ready,search];
 }finally{await page.close()}
}
function median(values){
 const sorted=values.toSorted((a,b)=>a-b);
 return (sorted[2]+sorted[3])/2;
}
(async()=>{
 for(const root of roots){
  const html=fs.readFileSync(path.join(root,'index.html'));
  console.log(root,html.length,gzipSync(html).length);
 }
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const rows=[[],[]];
   for(let i=0;i<6;i++)for(const v of i%2?[1,0]:[0,1])rows[v].push(await sample(browser,v));
   console.log(engine.name(),JSON.stringify(rows),rows.map(group=>[0,1].map(k=>median(group.map(row=>row[k])))));
  }finally{await browser.close()}
 }
})();
