const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{for(const engine of [chromium,webkit]){
 const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WEBKIT_PATH});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(12000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://tile.openstreetmap.org/**',r=>r.abort());
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>parkingsLoaded&&!activeLoad);
  await p.tap('#open-filters');
  await p.check('#pmr-filter');
  const matches=()=>p.evaluate(()=>[
   {pmr:true},{pmr:true,accessibleSpaces:0},{pmrOnly:true},
   {accessibleSpaces:2,maxHeight:'190 cm'},{accessibleSpaces:'yes',maxHeight:'1,89 m'},
   {accessibleSpaces:1,maxHeight:'2.1 m'},{accessibleSpaces:1,maxHeight:'inconnue'}
  ].map(item=>matchesVisibleFilters(item)));
  assert.deepEqual(await matches(),[false,false,true,true,true,true,true]);
  for(const height of ['1,90','1.90']){
   await p.fill('#height-filter',height);
   assert.deepEqual(await matches(),[false,false,false,true,false,true,false]);
  }
  await p.fill('#height-filter','190');
  await p.tap('#apply-filters');
  assert(await p.isVisible('#filter-sheet'));
  assert.equal(await p.getAttribute('#height-filter','aria-invalid'),'true');
  assert(!(await matches()).some(Boolean));
  await p.fill('#height-filter','1,91');
  assert.deepEqual(await matches(),[false,false,false,false,false,true,false]);
  assert(await p.evaluate(()=>document.querySelector('#filter-sheet').scrollWidth<=innerWidth));
  await p.tap('#apply-filters');
  assert(await p.isHidden('#filter-sheet'));
  const warning=()=>p.textContent('#live-access');
  assert.match(await warning(),/hauteur et places PMR/);
  assert.equal(await warning(),await p.textContent('#live-access-detail'));
  await p.tap('#open-filters');
  await p.uncheck('#pmr-filter');
  assert.doesNotMatch(await warning(),/PMR/);
  assert.match(await warning(),/hauteur/);
  await p.fill('#height-filter','');
  assert.equal(await warning(),'');
  await p.check('#pmr-filter');
  assert.match(await warning(),/places PMR/);
  assert.doesNotMatch(await warning(),/hauteur/);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}})()
