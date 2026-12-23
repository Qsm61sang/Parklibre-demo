const assert=require('node:assert/strict');

module.exports=async function checkMunicipalReconnect(p,id){
 // Keep Overpass pending until the municipal results are usable.
 let release;
 const held=new Promise(resolve=>{release=resolve});
 let requests=0;
 await p.route(/\/interpreter\?/,async route=>{
  requests++;
  await held;
  if(process.env.TEST_OVERPASS_FAILURE)return route.abort();
  await route.fulfill({json:{elements:[]}});
 });
 const start=Date.now();
 try{
  await p.context().setOffline(false);
  await p.waitForFunction(id=>parkings.some(x=>x.id===id&&!x.fallbackCity),id);
  console.log(id,'données municipales en',Date.now()-start,'ms');
  assert(await p.evaluate(()=>!!activeLoad));
  assert.match(await p.locator('#parkingStatus').innerText(),/Parkings affichés/);
  assert.equal(await p.locator('#parkingStatus.loading').count(),0);
  assert.equal(await p.evaluate(id=>parkings.filter(x=>x.id===id).length,id),1);
 }finally{release()}
 await p.waitForFunction(()=>!activeLoad);
 if(process.env.TEST_OVERPASS_FAILURE){
  assert(requests>0);
  assert.match(await p.locator('#parkingStatus').innerText(),/Sources indisponibles/);
 }else assert.equal(requests,1);
 assert.equal(await p.evaluate(id=>parkings.filter(x=>x.id===id).length,id),1);
 assert.doesNotMatch(await p.locator('#parkingStatus').innerText(),/en cours/);
};
