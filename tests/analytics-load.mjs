// Base éphémère partagée entre connexions indépendantes. Aucun appel réseau.
import {Worker,isMainThread,workerData} from 'node:worker_threads';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {localDatabase} from './analytics-db.mjs';
import {onRequest} from '../functions/analytics.js';
import purge from '../analytics/purge.js';

const writers=8, rounds=10, visits=100;
const dir=isMainThread?mkdtempSync(join(tmpdir(),'pl-load-')):workerData.dir;
const {db,env}=localDatabase(join(dir,'counts.sqlite'));
Object.assign(env,{ANALYTICS_ENABLED:'yes',ANALYTICS_REVIEWED:'yes',ANALYTICS_NO_IP_RETENTION:'confirmed'});
const origin=env.ANALYTICS_ORIGIN;
function post(headers){
 return onRequest({env,request:new Request(origin+'/analytics',{method:'POST',headers:{Origin:origin,...headers}})});
}
async function count(metric,extra={}){
 const response=await post({'X-ParkLibre-Metric':metric,...extra});
 assert.equal(response.status,204,metric);
}
async function totals(){
 const response=await post({Authorization:'Bearer '+env.ANALYTICS_SECRET});
 assert.equal(response.status,200);
 const report=await response.json();
 assert(report.active);
 return ['v','s','r'].map(key=>report.days.reduce((n,d)=>n+d[key],0));
}
if(isMainThread){
 try{
  db.exec("PRAGMA journal_mode=WAL; INSERT INTO audience VALUES(date('now','-30 days'),'v.phone',999)");
  await purge.scheduled(null,env);
  assert.deepEqual(await totals(),[0,0,0]);
  const gates=new Int32Array(new SharedArrayBuffer(rounds*4));
  const jobs=Array.from({length:writers+1},(_,id)=>new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:{id,dir,gates}});
   worker.on('error',reject);
   worker.on('exit',code=>code?reject(Error('Sortie '+code)):resolve());
  }));
  const results=await Promise.allSettled(jobs);
  for(const result of results)if(result.status==='rejected')throw result.reason;
  const n=writers*rounds;
  const rows=db.prepare('SELECT metric,sum(n) total FROM audience GROUP BY metric').all();
  assert.deepEqual(Object.fromEntries(rows.map(r=>[r.metric,r.total])),
   {'v.phone':n*visits,'s.paris':n*20,'r.walk':n*10});
  const actual=await totals();
  assert.deepEqual(actual,[n*visits,n*20,n*10]);
  console.log('Totaux vérifiés (visites, recherches, itinéraires)',actual);
 }finally{db.close();rmSync(dir,{recursive:true,force:true})}
}else{
 const {id,gates}=workerData;
 try{
  for(let i=0;i<rounds;i++){
   // Synchroniser les huit producteurs et le Worker de purge à chaque vague.
   if(Atomics.add(gates,i,1)===writers)Atomics.notify(gates,i);
   for(let seen;(seen=Atomics.load(gates,i))<=writers;){
    assert.notEqual(Atomics.wait(gates,i,seen,20000),'timed-out');
   }
   if(id===writers){
    await purge.scheduled(null,env);
    const snapshot=await totals();
    for(const [j,size] of [visits,20,10].entries()){
     assert(snapshot[j]>=i*writers*size && snapshot[j]<=(i+1)*writers*size);
    }
   }else{
    await Promise.all([
     ...Array.from({length:visits},()=>count('v.phone')),
     ...Array.from({length:20},()=>count('s.paris')),
     ...Array.from({length:10},()=>count('r.walk')),
     count('v.phone',{DNT:'1'}),count('r.walk',{'Sec-GPC':'1'})
    ]);
   }
  }
 }finally{db.close()}
}
