'use strict';
// Close the persistent browser profile, stop the server, reopen the same profile.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const http=require('node:http'),assert=require('node:assert/strict');
async function run(engine){
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'pl-restart-'));
 const server=http.createServer(async(req,res)=>{
  try{
   const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   if(!/^[a-zA-Z0-9_./-]+$/.test(file)||file.includes('..'))throw Error();
   const body=await fs.readFile(file);
   res.setHeader('content-type',({html:'text/html',css:'text/css',js:'application/javascript',mjs:'application/javascript',json:'application/json'})[file.split('.').pop()]||'application/octet-stream');
   res.end(body);
  }catch{res.writeHead(404).end()}
 });
 const open=()=>engine.launchPersistentContext(dir,engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 let ctx;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  ctx=await open();
  const p=await ctx.newPage();
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>parkingsLoaded && streetsLoaded && navigator.serviceWorker.controller);
  const count=await p.evaluate(()=>parkings.length);
  await p.waitForTimeout(1200);
  await ctx.close();
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  ctx=await open();
  const q=await ctx.newPage();
  await q.goto(url,{waitUntil:'domcontentloaded',timeout:12000});
  const result=await q.evaluate(async()=>[offline,parkings.length,await caches.keys()]);
  console.log(engine.name(),count,result);
  assert(result[0] && result[1]===count);
 }finally{
  await ctx?.close(); server.close();
  await fs.rm(dir,{recursive:true,force:true});
 }
}
(async()=>{for(const engine of [chromium,webkit])try{await run(engine)}catch(e){console.error(engine.name(),e);process.exitCode=1}})();
