const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
 const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/tile\.openstreetmap\.org/,r=>r.abort());
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>parkingsLoaded&&!activeLoad);
 await page.tap('#compare-button');
 await page.waitForTimeout(800);
 await page.evaluate(()=>{
  areaAbort?.abort();
  destination={label:'Musée',coords:[48.86,2.35]};
  const duration=document.querySelector('#compare-duration').value;
  streets=[];
  parkings=['Gratuit','Proche','Loin','Inconnu','Expiré','Déclaré'].map((name,i)=>({
   name,id:'test:'+i,kind:'parking',coords:[48.86+(i===2?.007:.001),2.35],
   source:i===5?'OpenStreetMap':'Ville',fee:i===1||i===2?'paid':'free',
   confirmedFree:i!==5,tariffExpiry:i===4?'2020-01-01':'2099-01-01',
   prices:i===3?{}:{[duration]:[0,5,2,0,0,0][i]}
  }));
 });
 const quotes=page.locator('#comparison-results .quote');
 await page.selectOption('#compare-sort','distance');
 assert.match(await page.innerText('#compare-free'),/\(1\)/);
 assert.match(await quotes.filter({hasText:'Proche'}).innerText(),/5,00.*€ de plus/);
 await page.tap('#compare-free');
 assert.equal(await page.inputValue('#compare-budget'),'0');
 assert.equal(await quotes.count(),1);
 assert.match(await quotes.first().innerText(),/Gratuit/);
 await page.selectOption('#compare-budget','5');
 assert.equal(await quotes.count(),3);
 await page.selectOption('#compare-radius','500');
 assert.equal(await quotes.count(),2);
 assert.equal(await quotes.filter({hasText:'Loin'}).count(),0);
 await page.evaluate(()=>{parkings[0].coords=[48.867,2.35]});
 await page.selectOption('#compare-budget','0');
 assert.equal(await quotes.count(),0);
 await page.tap('#compare-widen');
 assert.equal(await page.inputValue('#compare-budget'),'0');
 assert.equal(await quotes.count(),1);
 assert.match(await quotes.first().innerText(),/Gratuit/);
 await page.selectOption('#compare-radius','500');
 await page.evaluate(()=>{parkings=parkings.slice(1)});
 await page.selectOption('#compare-budget','2');
 assert.equal(await quotes.count(),0);
 await page.tap('#comparison-results button:text("Retirer le budget")');
 assert.equal(await page.inputValue('#compare-radius'),'0');
 assert.equal(await page.inputValue('#compare-budget'),'');
 assert(await page.evaluate(()=>document.querySelector('#compare-panel').scrollWidth<=document.querySelector('#compare-panel').clientWidth));
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
