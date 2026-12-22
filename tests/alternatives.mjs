import assert from 'node:assert/strict';
import {backupChoices} from '../beta/parklibre-live-map.mjs';
const now=900000;
const current={id:'A',time:now,status:'available',free:2,samples:[{free:7},{free:5},{free:2}]};
const row=(id,changes={})=>({p:{id,time:now,free:6,status:'available',...changes}});
const b=row('B'),c=row('C');
const ranked=[{p:current},row('risk',{free:4,samples:current.samples}),row('old',{time:now-300000}),
 row('future',{time:now+1}),row('same',{free:2}),row('closed',{status:'closed'}),row('outside'),b,b,c,row('D')];
const pick=(p=current,t=now)=>backupChoices(p,ranked,x=>x.id!=='outside',t).map(x=>x.p.id);
assert.deepEqual(pick(),['B','C']);
assert.deepEqual(pick(current,now+300000),[]);
assert.deepEqual(pick({...current,samples:[]}),[]);
b.p.status='full';
assert.deepEqual(pick(),['C','D']);
assert.deepEqual(backupChoices({...current,status:'full'},[b,c],()=>true,now),[c]);
