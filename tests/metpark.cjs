const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine,night=false,date='2026-12-21'){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date(night?date+'T21:00:00Z':date+'T09:00:00Z'));
  const results=[['222','Gambetta',44.84001,-0.58301],['231','Porte De Bordeaux',44.83307,-0.59781]].map(([gid,nom,lat,lon])=>({
   gid,nom,geo_point_2d:{lat,lon},url:'https://www.mtpk.fr/',connecte:1,libres:12,total:50,etat:'LIBRE',mdate:night?date+'T20:59:00Z':date+'T08:59:00Z'
  }));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='datahub.bordeaux-metropole.fr'?r.fulfill({json:{total_count:2,results}}):r.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Bordeaux');
  await page.waitForSelector('#live-best:enabled');
  const filter=async(height,pmr=false)=>page.evaluate(([height,pmr])=>{
   const input=document.querySelector('#height-filter');
   input.value=height;
   document.querySelector('#pmr-filter').checked=pmr;
   input.dispatchEvent(new Event('input'));
  },[height,pmr]);
  for(const [height,pmr,disabled] of [['1,96',false,true],['1.90',true,true],['1,95',false,date.startsWith('2027')]]){
   await filter(height,pmr);
   for(const id of ['live-best','live-near'])assert.equal(await page.isDisabled('#'+id),disabled,id+' '+height);
  }
  if(date.startsWith('2026')){
   await page.tap('#live-best');
   assert.match(await page.innerText('#live-name'),/Gambetta/);
   await page.tap('#live-close');
  }
  await filter('');
  await page.waitForSelector('#live-best:enabled');
  await page.selectOption('#compare-duration',night?'150':'60',{force:true});
  await page.tap('#compare-button');
  await page.selectOption('#live-sort','price');
  if(date.startsWith('2027')&&!night)assert.match(await page.innerText('#live-list'),/3[,.]60/);
  for(const selector of ['.live-card','.compact-row']){
   if(selector==='.compact-row')await page.tap('#live-compact');
   const choice=page.locator(selector+' [data-choice],'+selector+'[data-choice]').first();
   assert.match(await choice.innerText(),night?/Gambetta/i:/Porte De Bordeaux/i);
   assert.match(await choice.innerText(),night?/7[,.]00/:/2[,.]80/);
   if(selector==='.compact-row')await choice.tap();
  }
  assert.match(await page.innerText('#live-detail'),night?/7[,.]00/:/2[,.]80/);
  if(night)assert.match(await page.innerText('#live-detail'),/Forfait nuit METPARK/);
  if(date.startsWith('2027'))assert.match(await page.innerText('#live-detail'),/27.12.2026/);
  console.log(engine.name(),date,night?'nuit':'jour','OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])for(const night of [false,true])for(const date of ["2026-12-21","2027-01-04"])await run(engine,night,date)})();
