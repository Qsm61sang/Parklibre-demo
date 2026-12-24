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
  console.log(engine.name(),'OK');
 }finally{await b.close()}
}})()
