const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'));
  const results=[['222','Gambetta',44.84001,-0.58301],['231','Porte De Bordeaux',44.83307,-0.59781]].map(([gid,nom,lat,lon])=>({
   gid,nom,geo_point_2d:{lat,lon},url:'https://www.mtpk.fr/',connecte:1,libres:12,total:50,etat:'LIBRE',mdate:'2026-12-21T08:59:00Z'
  }));
  await page.route(/^https:/,r=>new URL(r.request().url()).hostname==='datahub.bordeaux-metropole.fr'?r.fulfill({json:{total_count:2,results}}):r.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Bordeaux');
  await page.waitForSelector('#live-best:enabled');
  await page.selectOption('#compare-duration','60',{force:true});
  await page.tap('#compare-button');
  await page.selectOption('#live-sort','price');
  for(const selector of ['.live-card','.compact-row']){
   if(selector==='.compact-row')await page.tap('#live-compact');
   const choice=page.locator(selector+' [data-choice],'+selector+'[data-choice]').first();
   assert.match(await choice.innerText(),/Porte De Bordeaux/i);
   assert.match(await choice.innerText(),/2[,.]80/);
   if(selector==='.compact-row')await choice.tap();
  }
  assert.match(await page.innerText('#live-detail'),/2[,.]80/);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
