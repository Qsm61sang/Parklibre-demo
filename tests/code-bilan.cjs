const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {createHash}=require('node:crypto');
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(4000);
  await p.goto(process.env.BASE+'code-bilan.html');
  const sent=[];
  p.on('request',r=>sent.push(r.method()));
  await p.tap('#generate');
  await p.tap('#copy');
  const code=await p.inputValue('#key');
  assert(code.length===43);
  await p.tap('#saved');
  assert.equal(await p.inputValue('#key'),'');
  await p.tap('#share');
  assert.equal(await p.inputValue('#fingerprint'),'PL-TEST-'+createHash('sha256').update(code).digest('hex'));
  assert.deepEqual(sent,[]);
  const fingerprint=await p.inputValue('#fingerprint');
  let requests=0;
  await p.route('**/stats-avis',r=>{
   requests++;
   return r.fulfill({json:{days:[{date:'2026-12-27',oui:1,partiel:0,non:0}]}});
  });
  await p.goto(process.env.BASE+'bilan.html');
  await p.fill('input',fingerprint);
  await p.tap('form button');
  assert.match(await p.innerText('#msg'),/empreinte/);
  assert.equal(requests,0);
  const hide=()=>p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{value:true,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
   delete document.hidden;
  });
  await p.fill('input',code);
  await hide();
  assert.equal(await p.inputValue('input'),'');
  await p.fill('input',code);
  await p.tap('form button');
  await p.waitForSelector('section:not([hidden])');
  assert.equal(requests,1);
  await hide();
  assert(await p.isHidden('section'));
  assert.equal(await p.locator('tbody tr').count(),0);
  assert.equal(await p.textContent('article'),'');
  assert.equal(await p.textContent('section strong'),'');
  console.log(engine.name(),'OK');
 }finally{await b.close()}
}})()
