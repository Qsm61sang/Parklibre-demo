import {scoreEntries,liveDifferences as compare} from '../beta/parklibre-live.mjs';
import assert from 'node:assert/strict';
const top={price:3.1,d:210,p:{free:4,status:'available'}};
const other={price:2.9,d:310,p:{free:5,status:'available'}};
const diff=compare(other,top);
assert.match(diff[0],/0,20.*€ de moins/);
assert.deepEqual(diff.slice(1),['100 m plus loin à vol d’oiseau','1 place de plus']);
assert.deepEqual(compare({...top,price:null},top),[]);
assert.deepEqual(compare(other,undefined),[]);
assert.deepEqual(compare({...other,p:{status:'full',free:0}},top),[]);
assert.deepEqual(compare({...top,route:{distance:400}},top),[]);
assert.deepEqual(compare({...top,route:{distance:400}},{...top,route:{distance:500}}),['100 m plus près à pied']);

// À distance plus longue, un trajet plus rapide gagne le critère marche.
const fast={...other,route:{distance:400,seconds:300},p:{status:'available',free:5}};
const slow={...top,route:{distance:350,seconds:420},p:{status:'available',free:5}};
const pair=[fast,slow];
const scores=prices=>{scoreEntries(pair,prices);return pair.map(a=>a.score)};
assert.deepEqual(scores(true),[0,2]);
slow.p.free=8;
assert.deepEqual(scores(true),[1,2]);
fast.price=null;
assert.deepEqual(scores(false),[1,1]);
scoreEntries(pair,false,true);
assert.deepEqual(pair.map(a=>a.score),[1,2]);
slow.p.status='full';
slow.p.free=0;
assert.equal(scores(false)[0],0);
