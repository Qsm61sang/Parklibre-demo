const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{
 for(const engine of [chromium,webkit]){
  const executablePath=engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH;
  const browser=await engine.launch({executablePath});
  try{
   const page=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   await page.route('https://**',r=>r.abort());
   const site=(housenumber,postcode,street='Rue de la République')=>({
    geometry:{coordinates:[2.35,48.85]},properties:{type:'housenumber',label:housenumber+' '+street+' '+postcode,street,housenumber,postcode}});
   const exact=site('12 bis','75001');
   let features=[site('12 bis','75002'),site('12','75001'),site('12 bis','75001','Rue du Port'),exact];
   await page.route('**/geocodage/search?**',r=>r.fulfill({json:{features}}));
   await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   const search=q=>page.evaluate(q=>searchAddress(q,true,cancelSearch()),q);
   await search('12bis rue de la republique 75001');
   assert.match(await page.locator('#suggestions button').first().textContent(),/^12 bis Rue de la République 75001/);
   features=[exact];
   for(const [q,warning] of [['12 bis rue de la république 75003','Code postal'],['12 rue de la république 75001','Numéro']]){
    await search(q);
    assert.ok((await page.textContent('#searchStatus')).includes(warning));
    assert.equal(await page.locator('#suggestions button').count(),1);
   }
   console.log(engine.name(),'OK');
  }finally{await browser.close()}
 }
})();
