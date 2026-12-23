const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const rows=require('../beta/data/regions/rochelle.json').rows;
(async()=>{for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?'/usr/bin/chromium':process.env.WEBKIT_PATH});
 const server=require('node:http').createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,process.env.BASE);
   if(url.origin!==new URL(process.env.BASE).origin)throw Error();
   const response=await fetch(url);
   res.writeHead(response.status,{'content-type':response.headers.get('content-type')});
   res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(502);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
 const p=await b.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(10000);
 await p.route(/^https:/,r=>r.abort());
 await p.goto("http://127.0.0.1:"+server.address().port+"/",{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 server.close();
 server.closeAllConnections();
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>loadedFromOfflineShell&&!activeLoad);
 const seen=new Set();
 for(const point of [[46.16,-1.15],[46.1918,-1.146],[46.179,-1.103],[46.143,-1.128],[46.1485,-1.063]]){
  await p.evaluate(pt=>map.setView(pt,15,{animate:false}),point);
  await p.waitForFunction(()=>parkings.some(x=>x.fallbackCity==='La Rochelle'&&map.distance(map.getCenter(),x.coords)<1200));
  const actual=await p.evaluate(()=>parkings.map(x=>[x.id,x.coords,x.name,comparablePrice(x,60)]).sort());
  const expected=await p.evaluate(rows=>rows.filter(x=>map.distance(map.getCenter(),x.coords)<=2500).map(x=>[x.id,x.coords,x.name,null]).sort(),rows);
  assert.deepEqual(actual,expected);
  actual.forEach(([id])=>seen.add(id));
 }
 assert.equal(seen.size,18);
 await p.evaluate(()=>parkingDetails(parkings[0],map.getCenter()));
 assert.match(await p.locator('dialog[open]').innerText(),/conditions de transport/i);
 console.log(engine.name(),'La Rochelle, 18 points après rechargement hors ligne');
 }finally{if(server.listening)server.close();await b.close()}
}})()
