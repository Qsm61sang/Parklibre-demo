const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
(async()=>{
 const {onRequest}=await import('../functions/avis.js');
 const writes=[];
 let mode='off',calls=0;
 const env={AVIS:{put:async(...args)=>{
  if(mode==='error')throw Error('Unavailable');
  writes.push(args);
 }}};
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://'+req.headers.host);
   if(url.pathname==='/avis'){
    calls++;
    const request=new Request(url,{method:req.method,headers:req.headers});
    const result=await onRequest({request,env:mode==='off'?{}:env});
    res.writeHead(result.status,Object.fromEntries(result.headers));
    res.end(await result.text());
    return;
   }
   const name=url.pathname.slice(1)||'index.html';
   if(!/^[a-zA-Z0-9_./-]+$/.test(name)||name.includes('..'))throw Error();
   const bytes=await fs.readFile(path.join(process.env.SITE||process.cwd(),name));
   res.setHeader('content-type',({html:'text/html; charset=utf-8',js:'application/javascript',mjs:'application/javascript',css:'text/css'})[name.split('.').pop()]||'application/octet-stream');
   res.end(bytes);
  }catch{res.writeHead(404).end()}
 });
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const post=(vote,from=origin)=>onRequest({env,request:new Request(origin+'/avis',{method:'POST',headers:{Origin:from,'X-ParkLibre-Vote':vote}})});
  assert.equal((await post('autre')).status,400);
  assert.equal((await post('oui','https://example.org')).status,403);
  for(const [engine,vote] of [[chromium,'oui'],[webkit,'partiel']]){
   const browser=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
   try{
    mode='off';
    const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**/*',r=>r.abort());
    const before=calls,n=writes.length;
    await p.goto(origin,{waitUntil:'domcontentloaded'});
    await p.tap('[data-view=settings]');
    assert.equal(calls,before);
    const toggle=()=>p.tap('#feedback summary');
    const status=async txt=>p.waitForFunction(t=>document.querySelector('#feedback-status').textContent.includes(t),txt);
    await toggle();
    await status('indisponible');
    assert(await p.isDisabled('#feedback-send'));
    await toggle();
    await p.context().setOffline(true);
    await toggle();
    await status('Hors connexion');
    assert(await p.isDisabled('#feedback-send'));
    await toggle();
    await p.context().setOffline(false);
    mode='error';
    await toggle();
    await p.check('#feedback input[value=non]');
    await p.tap('#feedback-send');
    await status('indisponible');
    assert.equal(writes.length,n);
    await toggle();
    mode='ready';
    await toggle();
    await p.check('#feedback input[value='+vote+']');
    await p.tap('#feedback-send');
    await status('Merci');
    assert.equal(writes.length,n+1);
    const [key,value,opts]=writes[n];
    assert.match(key,new RegExp('^avis:'+vote+':\\d{4}-\\d{2}-\\d{2}:[a-f0-9-]{36}$'));
    assert.equal(value,'1');
    assert.equal(opts.expirationTtl,2592000);
    assert(await p.evaluate(()=>document.querySelector('#feedback').scrollWidth<=document.querySelector('#feedback').clientWidth+1));
    await toggle();await toggle();await status('Merci');
    assert.equal(writes.length,n+1);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'OK');
   }finally{await browser.close()}
  }
 }finally{server.close();server.closeAllConnections()}
})().catch(err=>{console.error(err);process.exitCode=1});
