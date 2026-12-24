import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {onRequest as vote} from '../functions/avis.js';
import {onRequest as stats} from '../functions/stats-avis.js';
import {onRequestGet as rochelle} from '../functions/larochelle.json.js';

const routes=JSON.parse(await readFile(new URL('../beta/_routes.json',import.meta.url)));
const files=await readdir(new URL('../functions/',import.meta.url));
assert.deepEqual(routes.include.map(path=>path.slice(1)+'.js').sort(),files.sort());
assert.deepEqual(routes.exclude,[]);
const origin='https://test.invalid';
const keys=[];
const env={AVIS_SECRET:crypto.randomUUID(),AVIS:{
 async put(name,value,opts){
  assert.equal(opts.expirationTtl,30*86400);
  assert.equal(value,'1');
  keys.push({name});
 },
 async list(){return {keys,list_complete:true}}
}};
const post=(path,headers={})=>new Request(origin+path,{method:'POST',headers:{Origin:origin,...headers}});
const request=post('/avis',{'X-ParkLibre-Vote':'oui'});
assert.equal((await vote({request,env:{}})).status,503);
assert.equal((await vote({request,env})).status,201);
assert.equal(keys.length,1);
assert.equal((await stats({request:post('/stats-avis'),env})).status,401);
const result=await stats({request:post('/stats-avis',{Authorization:'Bearer '+env.AVIS_SECRET}),env});
assert.equal(result.status,200);
const report=await result.json();
assert.equal(report.oui,1);
assert.equal(report.days.length,30);
const saved=globalThis.fetch;
try{
 globalThis.fetch=async()=>new Response('id,nom,ylat,xlong,date_comptage,nb_places,nb_places_disponibles\n17300-P-007,Verdun,46.1625,-1.1533,2025-12-01 10:00:00,100,12');
 const data=await (await rochelle()).json();
 assert.equal(data.results[0].free,12);
 assert.equal(data.results[0].updatedAt,'2025-12-01T09:00:00.000Z');
 globalThis.fetch=async()=>new Response('<html>indisponible</html>');
 assert.equal((await rochelle()).status,503);
}finally{globalThis.fetch=saved}
console.log('Pages OK');

// A preview code cannot unlock production or replace an existing secret.
const alias='https://preprod-v200.parklibre-5rj.pages.dev';
const sample=crypto.randomUUID();
const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sample));
const preview={AVIS:env.AVIS,AVIS_PREVIEW_SHA256:Buffer.from(digest).toString('hex')};
async function checkAccess(host,token,bindings=preview){
 const request=new Request(host+'/stats-avis',{method:'POST',
  headers:{Origin:host,Authorization:'Bearer '+token}});
 return (await stats({request,env:bindings})).status;
}
assert.equal(await checkAccess(alias,sample),200);
assert.equal(await checkAccess(alias,'incorrect'),401);
assert.equal(await checkAccess('https://parklibre-5rj.pages.dev',sample),503);
assert.equal(await checkAccess(alias,sample,{...preview,...env}),401);
assert.equal(await checkAccess(alias,sample,{...preview,AVIS_PREVIEW_SHA256:'bad'}),503);
