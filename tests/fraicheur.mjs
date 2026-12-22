import assert from 'node:assert/strict';
import {recentReading,backupChoices} from '../beta/parklibre-live-map.mjs';
const now=2000000;
const site={id:'B',time:now-900000,status:'available',free:3,capacity:10};
const alternatives=(p,t)=>backupChoices({id:'A',status:'full'},[{p}],()=>true,t);
assert.ok(recentReading(site,now));
assert.equal(alternatives(site,now).length,1);
assert.equal(recentReading(site,now+1),false);
assert.deepEqual(alternatives(site,now+1),[]);
for(const change of [{time:now+1},{time:null},{time:NaN},{invalidClock:true},{regressed:true},
 {conflict:true},{publicationTime:site.time-1},{overCapacity:true},{free:11},{free:0},{free:1.5}]){
 const p={...site,...change};
 assert.equal(recentReading(p,now),false);
 assert.deepEqual(alternatives(p,now),[]);
}
assert.ok(recentReading({...site,capacity:null},now));
assert.ok(recentReading({...site,status:'full',free:0},now));
