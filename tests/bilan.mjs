import assert from 'node:assert/strict';
import {onRequest} from '../functions/stats-avis.js';
const secret=crypto.randomUUID(), origin='https://example.org';
const counts={oui:0,partiel:1,non:0};
const env={AVIS_SECRET:secret,AVIS:{list:async ({cursor})=>cursor?
 {list_complete:true,keys:[{name:'avis:partiel:2026-12-16:'+crypto.randomUUID()}]}:
 {list_complete:false,keys:[],cursor:'next'}}};
const call=(code,settings=env,site=origin)=>onRequest({env:settings,request:new Request(origin+'/stats-avis',{method:'POST',headers:{Origin:site,Authorization:'Bearer '+code}})});
assert.equal((await call(secret,{})).status,503);
assert.equal((await call('wrong')).status,401);
assert.equal((await call(secret,env,'https://other.example')).status,403);
assert.deepEqual(await (await call(secret)).json(),counts);
env.AVIS.list=async()=>{throw Error()};
assert.equal((await call(secret)).status,502);
