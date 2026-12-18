const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');

async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let calls=0;
  await page.route(/^https:/,async route=>{
   if(new URL(route.request().url()).hostname!=='download.data.grandlyon.com')return route.abort();
   const request=++calls;
   await new Promise(resolve=>setTimeout(resolve,150));
   return route.fulfill({json:[{'Parking_schema:identifier':'LPA0703','Parking_schema:name':'Parking LPA Les Halles',
    'dct:date':new Date(Date.now()-120000).toISOString(),ferme:false,'mv:currentValue':request+10}]});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Lyon');
  await page.waitForSelector('#live-best:enabled');
  assert.equal(calls,1);
  await page.evaluate(()=>{
   window.dispatchEvent(new Event('online'));
   document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(()=>document.querySelector('.live-pin')?.title.includes('12 places')||document.querySelector('.live-pin')?.title.includes('13 places'));
  console.log(engine.name(),'requêtes de reprise',calls-1);
  assert.equal(calls,2);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await page.waitForFunction(()=>document.querySelector('.live-pin')?.title.includes('13 places'));
  assert.equal(calls,3);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
