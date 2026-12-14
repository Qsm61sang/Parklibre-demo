const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const capture=JSON.parse(fs.readFileSync(process.env.BORDEAUX_CAPTURE,'utf8'));
const sites=[
 ['224','camille-jullian','3,20 €','24 h/24'],
 ['215','victor-hugo','1 h 45','24 €'],
 ['222','gambetta','1,95 m','24 €'],
 ['225','republique','1,95 m','24 €']
];
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
  try{
   const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(7500);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.clock.setFixedTime(new Date(process.env.CAPTURE_TIME));
   await p.route('https://**/*',r=>r.abort());
   await p.route('https://datahub.bordeaux-metropole.fr/**',r=>r.fulfill({json:capture}));
   await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
   await p.selectOption('#live-city','Bordeaux');
   await p.waitForFunction(()=>document.querySelector('#live-state').textContent.includes('relevés'));
   for(const [id,slug,...tokens] of sites){
    const row=capture.results.find(x=>String(x.gid)===id);
    await p.tap('#compare-button');
    await p.locator('#live-list button').filter({hasText:row.nom}).first().tap();
    await p.tap('#live-detail summary');
    const text=await p.innerText('#live-detail');
    for(const token of tokens)assert(text.includes(token),text);
    assert.equal(await p.getAttribute('#live-detail details a','href'),'https://www.mtpk.fr/parking/parking-'+slug+'/');
    assert(await p.locator('#live-sheet').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await p.tap('#live-close');
    console.log(engine.name(),slug,'OK');
   }
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
