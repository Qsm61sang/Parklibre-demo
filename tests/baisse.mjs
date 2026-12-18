import assert from 'node:assert/strict';
import {vacancySamples,vacancyWarning,saturationChoice} from '../beta/parklibre-live-map.mjs';
function read(previous,minute,free,extra={}){
 const p={id:'A',capacity:50,status:'available',time:minute*60000,free,...extra};
 p.samples=vacancySamples(p,previous,p.time);
 return p;
}
const a=read(null,0,9),b=read(a,5,7),c=read(b,10,5);
const warn=p=>vacancyWarning(p,p.time);
assert.match(warn(c),/9 à 5/);
assert.equal(vacancyWarning(c,c.time+300000),'');
assert.equal(warn(read(c,10,5)),warn(c));
for(const p of [b,read(b,5,5),read(b,11,4),read(b,9,6),read(c,11,5),read(c,11,8),
 read(b,10,5,{capacity:40}),read(b,10,5,{id:'B'}),read(read(read(null,0,7),1,6),2,5)]){
 assert.equal(warn(p),'');
}
for(const flag of ['conflict','regressed','invalidClock']){
 assert.deepEqual(read(b,10,4,{[flag]:true}).samples,[]);
}

const first={p:c,score:1,price:3,d:150};
const other={p:{...read(null,10,6),id:'B'},score:2,price:3,d:350};
const choose=(changes={},base=first)=>saturationChoice([base,{...other,...changes}],c.time);
assert.equal(choose().p.id,'B');
for(const change of [{score:3},{price:3.01},{price:null},{d:351},{route:{seconds:60}},
 {p:read(null,10,5)},{p:read(null,5,8)},{p:read(null,11,8)},{p:{...other.p,status:'unknown'}}]){
 assert.equal(choose(change),null);
}
const foot={...first,route:{seconds:120}};
assert.equal(choose({route:{seconds:300}},foot).p.id,'B');
assert.equal(choose({route:{seconds:301}},foot),null);
assert.equal(choose({},foot),null);
assert.equal(choose({},{...first,p:b}),null);
