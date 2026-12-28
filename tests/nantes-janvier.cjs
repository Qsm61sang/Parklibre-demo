const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  for(const [date,expected,hour=19] of [['2026-12-29','2,80'],['2027-01-05','2,90'],['2027-01-05','5,80',10]]){
   const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   page.setDefaultTimeout(7000);
   await page.clock.setFixedTime(new Date(date+'T'+hour+':00:00Z'));
   await page.route(/^https:/,route=>{
    const url=route.request().url();
    if(!url.includes('data.nantesmetropole.fr'))return route.abort();
    const results=url.includes('parcs-relais')?[]:[{grp_identifiant:1,grp_nom:'Feydeau',grp_statut:5,grp_disponible:12,grp_complet:2,grp_exploitation:200,grp_horodatage:new Date(Date.parse(date+'T'+hour+':00:00Z')-60000).toISOString(),location:{lat:47.214075295,lon:-1.552558781}}];
    return route.fulfill({json:{results}});
   });
   await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
   await page.selectOption('#live-city','Nantes');
   await page.waitForSelector('#live-best:enabled');
   await page.tap('#compare-button');
   await page.selectOption('#compare-duration','120');
   await page.selectOption('#live-sort','price');
   assert((await page.innerText('#live-list')).includes(expected),await page.innerText('#live-list'));
   console.log(engine.name(),date,expected);
   await page.close();
  }
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
