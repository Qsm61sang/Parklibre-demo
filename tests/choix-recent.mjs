import assert from 'node:assert/strict';
import {scoreEntries,fresherChoice} from '../beta/parklibre-live.mjs';
const now=Date.now();
const first={d:100,price:2,p:{time:now-600000,free:12,status:'available'}};
const next={d:300,price:2,p:{time:now-299999,free:5,status:'available'}};
scoreEntries([first,next],true);
assert.equal(next.score-first.score,1);
const pick=(a,b)=>fresherChoice([a,b],now);
assert.equal(pick(first,next),next);
for(const diff of [{d:301},{price:3},{price:null},{score:first.score+2}]){
 assert.equal(pick(first,{...next,...diff}),null);
}
for(const diff of [{time:now-300000},{time:now+1},{free:4},{status:'unknown'}]){
 assert.equal(pick(first,{...next,p:{...next.p,...diff}}),null);
}
for(const age of [599999,900001]){
 assert.equal(pick({...first,p:{...first.p,time:now-age}},next),null);
}
const foot=(a,seconds)=>({...a,route:{seconds}});
assert.equal(pick(foot(first,60),foot(next,240)).p,next.p);
assert.equal(pick(foot(first,60),foot(next,241)),null);
assert.equal(pick(foot(first,60),next),null);
assert.equal(fresherChoice([]),null);
console.log('Choix récent OK');
