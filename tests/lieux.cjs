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
 await page.route('https://data.geopf.fr/geocodage/search?*',r=>{
  const q=new URL(r.request().url()).searchParams.get('q');
  if(q==='Musée privé')errors.push('Recherche locale transmise');
  const poi=new URL(r.request().url()).searchParams.get('index')==='poi';
  const geometry={type:'Point',coordinates:[-1.541651,47.217708]};
  const features=poi?['Gare de Nantes','Gare de Chantenay'].map(toponym=>({geometry,properties:{toponym,city:['Nantes'],category:['gare'],depcode:['44']}})):[{geometry,properties:{label:'Nantes',type:'municipality',city:'Nantes'}}];
  return r.fulfill({json:{features:!poi&&q==='Gare de Nantes'?[]:features}});
 });
 await page.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
 await page.tap('[data-view=search]');
 await page.fill('#address','Gare de Nantes');
 await page.tap('#find-place');
 assert.equal(await page.inputValue('#address'),'Gare de Nantes');
 await page.tap('#find-address');
 assert.equal(await page.inputValue('#address'),'Gare de Nantes');
 await page.tap('#search button');
 await page.tap('#suggestions button:text("Chercher comme lieu")');
 await page.waitForSelector('#suggestions button:nth-child(2)');
 assert.equal(await page.inputValue('#address'),'Gare de Nantes');
 await page.tap('#find-parking');
 await page.fill('#address','Musée privé');
 await page.tap('#find-place');
 assert.equal(await page.inputValue('#address'),'');
 await page.waitForTimeout(450);
 await page.fill('#address','Nantes');
 await page.tap('#search button');
 await page.waitForSelector('#suggestions button:nth-child(2)');
 assert.match(await page.innerText('#suggestions'),/Gare de Nantes · Nantes/);
 assert(await page.evaluate(()=>document.querySelector('#search-panel').scrollWidth<=document.querySelector('#search-panel').clientWidth));
 await page.tap('#suggestions button');
 await page.waitForFunction(()=>!document.getElementById('destination-clear').hidden);
 assert.equal(await page.inputValue('#live-city'),'Nantes');
 await page.tap('[data-view=search]');
 await page.fill('#address','Nantes');
 await page.tap('#search button');
 await page.waitForSelector('#search-panel',{state:'hidden'});
 assert.equal(await page.inputValue('#address'),'Nantes');
 assert.deepEqual(errors,[]);
 console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
(async()=>{await run(chromium);await run(webkit)})()
