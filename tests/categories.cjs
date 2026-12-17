const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 let partial=true;
 await page.route('https://data.geopf.fr/geocodage/search?*',r=>{
  const params=new URL(r.request().url()).searchParams;
  const category=params.get('category');
  const feature=(toponym,city,group)=>({geometry:{type:'Point',coordinates:[2.37,48.84]},properties:{toponym,city:[city],category:[group],postcode:['75012']}});
  if(partial&&category==='gare voyageurs uniquement')return r.abort();
  const features=category?[feature('Exemple','Parisis',category),feature('Paris Centre','Paris',category)]:
   [feature('Gare de Lyon','Paris','station de métro'),feature('Gare de Lyon','Paris','gare voyageurs uniquement')];
  return r.fulfill({json:{features}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.tap('[data-view=search]');
 await page.tap('#find-place');
 await page.fill('#address','gare Paris');
 await page.tap('#search button');
 await page.waitForSelector('#suggestions button');
 assert.match(await page.innerText('#searchStatus'),/partiels/);
 partial=false;
 await page.fill('#address','Paris');
 for(const [type,label] of [['rail','Gare voyageurs'],['health','hôpital'],['mall','Commerce']]){
  await page.tap('[data-poi='+type+']');
  await page.waitForSelector('#suggestions button');
  const result=await page.locator('#suggestions button').first().innerText();
  assert(result.includes('Paris Centre')&&result.includes(label)&&result.includes('75012'),result);
 }
 await page.tap('[data-poi=mall]');
 await page.fill('#address','Gare de Lyon');
 await page.tap('#search button');
 await page.waitForSelector('#suggestions button');
 assert.match(await page.locator('#suggestions button').first().innerText(),/Gare voyageurs/);
 assert.equal(await page.locator('#suggestions button').count(),2);
 assert(await page.evaluate(()=>document.querySelector('#search-panel').scrollWidth<=document.querySelector('#search-panel').clientWidth));
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
