'use strict';
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const rows=['angers','bordeaux'].flatMap(city=>require('../data/regions/'+city+'.json').rows);
async function run(engine){
 const b=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}:{});
 try{
  const p=await b.newPage({serviceWorkers:'block'});
  await p.goto(process.env.BASE,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>parkingsLoaded);
  const review=await p.evaluate(rows=>{
   const clock=Date.now;
   try{
    Date.now=()=>Date.parse('2026-12-15T10:00:00Z');
    const list=rows.filter(x=>reviewedOperator(x));
    const a=list.filter(x=>x.id.startsWith('angers:'));
    const paris=['75106-P-057','75108-P-107','75101-P-052'].map(id=>({id:'paris:'+id,source:'Paris Data',tariffState:'expired'}));
    const rates=paris.map(x=>visibleTariff(x).prices?.[60]??null);
    const invalid=paris.some(x=>visibleTariff({...x,staleAt:1}).prices || visibleTariff({...x,tariffState:'conflict'}).prices);
    const hours=a.filter(x=>reviewedOperator(x)[2]).length;
    const suppressed=a.every(x=>!visibleTariff(x).referenceRates);
    const nantes=[...naolibNightSites].filter(([id,name])=>reviewedOperator({id,name})).length;
    const safe=[...operatorNotes.values()].every(([,url])=>new URL(url).protocol==='https:');
    Date.now=()=>Date.parse('2026-12-31T23:00:00Z');
    const expired=[...list,...paris].every(x=>!reviewedOperator(x)) && a.every(x=>!visibleTariff(x).referenceRates);
    return [a.length,list.length,hours,rates,invalid,suppressed,nantes,safe,expired];
   }finally{Date.now=clock}
  },rows);
  console.log(engine.name(),review);
  assert.deepEqual(review,[10,13,9,[5.4,5.5,null],false,true,10,true,true]);
 }finally{await b.close()}
}
(async()=>{for(const e of [chromium,webkit])await run(e)})().catch(err=>{console.error(err);process.exitCode=1});
