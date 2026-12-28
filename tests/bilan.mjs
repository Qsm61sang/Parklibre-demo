import assert from 'node:assert/strict';
import {onRequest} from '../functions/stats-avis.js';
const secret=crypto.randomUUID(), origin='https://example.org';
Date.now = () => Date.parse('2026-12-16T12:00:00Z');
const counts={oui:0,partiel:1,non:0};
const env={AVIS_SECRET:secret,AVIS:{list:async ({cursor})=>cursor?
 {list_complete:true,keys:[{name:'avis:partiel:2026-12-16:'+crypto.randomUUID()}]}:
 {list_complete:false,keys:[],cursor:'next'}}};
const call=(code,settings=env,site=origin)=>onRequest({env:settings,request:new Request(origin+'/stats-avis',{method:'POST',headers:{Origin:site,Authorization:'Bearer '+code}})});
assert.equal((await call(secret,{})).status,503);
assert.equal((await call('wrong')).status,401);
assert.equal((await call(secret,env,'https://other.example')).status,403);
const {days,usage,...totals}=await (await call(secret)).json();
assert.equal(usage,"off");
assert.deepEqual(totals,counts);
assert.equal(days.length,30);
assert.equal(days.at(-1).partiel,1);
assert.equal(days[0].date,'2026-11-17');
env.AVIS.list=async()=>({list_complete:true,keys:['2026-11-16','2026-11-17','2026-12-09','2026-12-10'].map(date=>({name:'avis:oui:'+date+':'+crypto.randomUUID()}))});
const boundary=await (await call(secret)).json();
assert.equal(boundary.oui,3);
assert.equal(boundary.days.slice(-7).reduce((n,d)=>n+d.oui,0),1);
env.AVIS.list=async()=>{throw Error()};
assert.equal((await call(secret)).status,502);
