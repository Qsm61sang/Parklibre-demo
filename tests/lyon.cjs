const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'));
  let full=0;
  await page.route(/^https:/,r=>{
   if(new URL(r.request().url()).hostname!=='download.data.grandlyon.com')return r.abort();
   const json=[[703,'Les Halles'],[737,'Bonnel Servient'],[751,'Fosse aux Ours'],[702,'Cordeliers']].map(([id,name],i)=>({
    'Parking_schema:identifier':'LPA0'+id,'Parking_schema:name':'Parking LPA '+name,'dct:date':'2026-12-21T08:59:00Z',ferme:false,'mv:currentValue':i<full?0:15
   }));
   return r.fulfill({json});
  });
  await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof document.querySelector('#live-city')?.onchange==='function');
  await page.selectOption('#live-city','Lyon');
  await page.waitForSelector('#live-best:enabled');
  await page.evaluate(()=>{
   map.setView([45.76287,4.85133],15,{animate:false});
   for(const [id,value] of [['compare-duration','90'],['live-cap','5'],['live-sort','walk']]){
    const el=document.getElementById(id);
    el.value=value;el.dispatchEvent(new Event('change'));
   }
  });
  await page.tap('#live-best');
  await page.waitForSelector('#live-sheet[open]');
  assert.match(await page.innerText('#live-name'),/Halles/);
  const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('online')));
  full=1;await refresh();
  await page.waitForSelector('#live-alternative-2');
  assert.match(await page.innerText('#live-alternative'),/Bonnel/);
  assert.match(await page.innerText('#live-alternative-2'),/Fosse/);
  assert.match(await page.innerText('#live-alternative-info'),/4,80.*min à pied/);
  full=2;await refresh();
  await page.waitForSelector('#live-alternative-2',{state:'detached'});
  assert.match(await page.innerText('#live-alternative'),/Fosse/);
  await page.tap('#live-alternative');
  await page.waitForFunction(()=>document.querySelector('#live-name').textContent.includes('Fosse'));
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
run(chromium).then(()=>run(webkit));
