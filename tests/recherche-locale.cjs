const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  await page.route(/^https:/,route=>route.abort());
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.context().setOffline(true);
  await page.selectOption('#live-city','Lille');
  await page.fill('#offline-name','repubLIQUE');
  assert.equal(await page.innerText('#offline-results'),'République');
  await page.tap('#offline-results button');
  await page.waitForSelector('#live-sheet[open]');
  assert.match(await page.innerText('#live-sheet'),/République/);
  assert.equal(await page.locator('#live-detail a.go').count(),0);
  await page.tap('#live-close');
  await page.fill('#offline-name','palais-grand');
  assert.match(await page.innerText('#offline-results'),/Grand Palais/);
  await page.fill('#offline-name','xyzabc');
  assert.match(await page.innerText('#offline-total'),/Aucun emplacement/);
  await page.selectOption('#live-city','Strasbourg');
  assert.equal(await page.inputValue('#offline-name'),'');
  assert.equal(await page.innerText('#offline-results'),'');
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})();
