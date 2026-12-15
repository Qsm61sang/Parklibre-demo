'use strict';
// Close the persistent browser profile, stop the server, reopen the same profile.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const http=require('node:http'),assert=require('node:assert/strict');
async function run(engine){
 // JANUARY=1 crosses the Paris catalogue cutoff with a saved favourite.
 const cutoff=process.env.JANUARY ? Date.parse('2027-01-01T02:00:00+01:00') : null;
 // Serve both validated packages on one origin before cutting the network.
 let root=process.env.UPGRADE_FROM||process.cwd();
 let oldTitle,oldShell,oldFavorite;
 let favoriteId;
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'pl-restart-'));
 const server=http.createServer(async(req,res)=>{
  try{
   const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   if(!/^[a-zA-Z0-9_./-]+$/.test(file)||file.includes('..'))throw Error();
   const body=await fs.readFile(path.join(root,file));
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
  if(cutoff)await p.clock.setFixedTime(cutoff-60000);
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>parkingsLoaded && streetsLoaded && navigator.serviceWorker.controller);
  const ids=()=>({
   parkings:parkings.map(x=>x.id).sort(), streets:streets.map(x=>x.id).sort()
  });
  if(process.env.ANGERS){
   await p.evaluate(()=>map.setView([47.4675,-.5625],17,{animate:false}));
   await p.waitForFunction(()=>!activeLoad && parkings.some(x=>x.id.startsWith('angers:')));
   await p.evaluate(()=>map.setView([47.4674737564614,-.5616116523742677],17,{animate:false}));
   await p.waitForFunction(()=>parkings.some(x=>x.id==='osm:way:1546894708'));
  }
  if(cutoff){
   favoriteId=await p.evaluate(end=>{
    const item=parkings.find(r=>Date.parse(r.tariffExpiry)===end&&visibleTariff(r).prices?.[60]>0);
    parkingDetails(item);
    return item.id;
   },cutoff);
   assert.match(await p.textContent('#sheet-content'),/€/);
   await p.click('#sheet-favorite');
   await p.click('#sheet-content [aria-label="Fermer la fiche"]');
  }
  const before=await p.evaluate(ids);
  await p.click('#car-open');
  await p.click('#car-center');
  await p.fill('#car-note','Test hors ligne');
  await p.fill('#car-minutes','30');
  await p.click('#car-save');
  const saved=await p.evaluate(()=>readCar());
  assert.equal(saved.minutes,30);
  await p.waitForTimeout(1200);
  if(process.env.UPGRADE_FROM){
   oldTitle=await p.title();
   [oldShell,oldFavorite]=await p.evaluate(async()=>{
    const keys=(await caches.keys()).filter(k=>k.startsWith('parklibre-shell:'));
    if(keys.length!==1)throw Error('Cache de départ inattendu');
    const item=parkings[0];
    if(!writeLocal('favorites',[favoriteSnapshot(item)]))throw Error('Favori non enregistré');
    return [keys[0],item.id];
   });
   root=process.env.UPGRADE_TO||process.cwd();
   await p.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready;
    await reg.update();
   });
   await p.evaluate(async key=>{
    const end=Date.now()+15000;
    while(Date.now()<end){
     const shells=(await caches.keys()).filter(k=>k.startsWith('parklibre-shell:'));
     if(shells.length===1&&shells[0]!==key&&navigator.serviceWorker.controller?.state==='activated'){
      const next=await caches.open(shells[0]);
      const html=await (await next.match('./__offline_document__')).text();
      if(html.includes('<title>'+document.title+'</title>'))throw Error('Document périmé dans le cache');
      return;
     }
     await new Promise(resolve=>setTimeout(resolve,100));
    }
    throw Error('Mise à jour incomplète '+JSON.stringify(await caches.keys()));
   },oldShell);
  }
  if(process.env.CLEAR_MAP){
   const b=await ctx.newPage();
   await b.goto(url,{waitUntil:'domcontentloaded'});
   await b.waitForFunction(()=>parkingsLoaded&&!activeLoad);
   const errors=[];
   for(const page of [p,b])page.on('pageerror',err=>errors.push(err.message));
   const snapshot=()=>[storageKeys.favorites,storageKeys.history,carKey].map(k=>localStorage.getItem(k));
   const empty=async()=>!Object.keys(localStorage).some(k=>k===areaStorageKey||k===roadStore||k.startsWith(sectorPrefix))&&
    !sessionStorage.getItem(viewKey)&&!lastValidAreas.size&&!parkings.length&&!streets.length&&
    !(await caches.has(tileRecoveryCache));
   const tiles=await p.evaluate(async()=>{
    await Promise.allSettled([...tileWrites]);
    writeLocal('favorites',[favoriteSnapshot(parkings[0])]);
    writeLocal('history',[{label:'Paris',coords:[48.85,2.35]}]);
    localStorage.setItem(roadStore,'{}');
    localStorage.setItem(areaStorageKey,'[]');
    if(!sectorRecords().length)throw Error('Secteur de départ absent');
    return (await (await openTileRecovery()).keys()).length;
   });
   assert(tiles>0);
   const kept=await p.evaluate(snapshot);
   assert(kept.every(Boolean));
   await p.evaluate(()=>{
    // Suspend a road download until the other tab clears the map.
    window.originalFetch=fetch;
    window.fetch=(url,options)=>String(url).includes('/wfs/')?new Promise(resolve=>{
     window.finishRoad=()=>resolve(Response.json({features:[{geometry:{type:'LineString',coordinates:[[2,48],[2.1,48]]}}]}));
    }):originalFetch(url,options);
    downloadRoads();
   });
   await p.waitForFunction(()=>!!window.finishRoad);
   await b.click('[data-view=settings]');
   await b.click('#map-cleanup summary');
   await b.click('#clear-map-data');
   await b.waitForFunction(()=>byId('map-cleanup-status').textContent.includes('effacées'),null,{timeout:6000});
   await p.waitForFunction(()=>!lastValidAreas.size);
   await p.evaluate(()=>{finishRoad();window.fetch=originalFetch});
   await p.waitForFunction(()=>!byId('delete-roads').disabled);
   for(const page of [p,b]){
    assert(await page.evaluate(empty));
    assert.deepEqual(await page.evaluate(snapshot),kept);
   }
   await b.evaluate(()=>refresh());
   await b.waitForFunction(()=>parkingsLoaded&&!activeLoad);
   await b.evaluate(()=>{
    window.realDelete=CacheStorage.prototype.delete;
    CacheStorage.prototype.delete=async()=>{throw Error('Storage unavailable')};
   });
   await b.click('#clear-map-data');
   await b.waitForFunction(()=>byId('map-cleanup-status').textContent.includes('incomplet'),null,{timeout:5000});
   await b.evaluate(()=>{CacheStorage.prototype.delete=window.realDelete});
   await b.click('#clear-map-data');
   await b.waitForFunction(()=>byId('map-cleanup-status').textContent.includes('effacées'));
   await b.waitForFunction(empty);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),tiles,'fichiers effacés, deux onglets et rechargement OK');
   await ctx.close();
   await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
   ctx=await open();
   const q=await ctx.newPage();
   await q.goto(url,{waitUntil:'domcontentloaded',timeout:12000});
   assert(await q.evaluate(()=>offline));
   assert(await q.evaluate(empty));
   assert.deepEqual(await q.evaluate(snapshot),kept);
   console.log(engine.name(),'réouverture hors ligne sans secteur, données personnelles conservées');
   return;
  }
  if(process.env.ANGERS)console.log('boundary in memory / disk',await p.evaluate(()=>{
   const disk=JSON.parse(localStorage.getItem(sectorPrefix+currentSector()));
   return [sectorView(currentSector()),new Map(disk.entries).get('osm').view]
    .map(v=>v.ids.includes('osm:way:1546894708'));
  }));
  await ctx.close();
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  ctx=await open();
  const q=await ctx.newPage();
  if(cutoff)await q.clock.setFixedTime(cutoff+60000);
  await q.goto(url,{waitUntil:'domcontentloaded',timeout:12000});
  if(process.env.UPGRADE_FROM){
   const expected=(await fs.readFile(path.join(root,'index.html'),'utf8')).match(/<title>(.*?)<\/title>/)[1];
   assert.notEqual(oldTitle,expected);
   assert.equal(await q.title(),expected);
   assert.deepEqual(await q.evaluate(()=>favorites.map(p=>p.id)),[oldFavorite]);
   console.log(engine.name(),oldTitle,'→',expected,'hors ligne, favori préservé');
  }
  const after=await q.evaluate(ids);
  assert(await q.evaluate(()=>offline));
  assert.deepEqual(await q.evaluate(()=>readCar()),saved);
  await q.click('#car-open');
  assert.match(await q.innerText('#car-place'),/Test hors ligne/);
  await q.click('#car-delete');
  assert.equal(await q.evaluate(()=>localStorage.getItem(carKey)),null);
  if(cutoff){
   await q.keyboard.press('Escape');
   assert.deepEqual(await q.evaluate(()=>favorites.map(r=>r.id)),[favoriteId]);
   await q.evaluate(()=>showView('favorites',false));
   await q.locator('#favorites .favorite-row button').first().click({timeout:5000});
   assert.equal(await q.evaluate(()=>selectedParking.id),favoriteId);
   assert.doesNotMatch(await q.textContent('#sheet-content'),/€/);
   console.log(engine.name(),favoriteId,'favori sans montant après expiration hors ligne');
  }
  console.log(engine.name(),'voiture restaurée puis effacée hors ligne');
  for(const kind of ['parkings','streets']){
   const lost=before[kind].filter(id=>!after[kind].includes(id));
   const added=after[kind].filter(id=>!before[kind].includes(id));
   console.log(engine.name(),kind,before[kind].length,after[kind].length,{lost,added});
   assert.deepEqual(after[kind],before[kind]);
  }
 }finally{
  await ctx?.close(); server.close();
  await fs.rm(dir,{recursive:true,force:true});
 }
}
(async()=>{for(const engine of (process.env.WEBKIT?[webkit]:[chromium,webkit]))try{await run(engine)}catch(e){console.error(engine.name(),e);process.exitCode=1}})();
