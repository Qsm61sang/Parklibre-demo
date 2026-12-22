import assert from 'node:assert/strict';
import policy from '../beta/data-policy.js';
import {comparablePrice} from '../beta/parking-model.js';

const now=Date.parse('2027-01-01T00:00:00+01:00');
const item={id:'test',name:'Favori',fee:'paid',prices:{60:2},rates:'1 h · 2 €',officialQuotes:[{minutes:60,price:2}]};
function checkHidden(record,state){
 const view=policy.display(record,now);
 assert.equal(view.tariffState,state,record.tariffExpiry);
 assert.equal(comparablePrice(view,60),null);
 assert.equal(view.rates,undefined);
 assert.equal(view.officialQuotes,undefined);
 assert.equal(view.fee,'');
 assert.equal(view.name,'Favori');
}
for(const tariffExpiry of ['2027-02-30','2027-02-29T23:00:00Z','2027-04-31T00:00:00+02:00',
 '2027-03-01T00:00:00','03/04/2027','2027-06-01T24:00:00Z', ['2099-01-01']]){
 checkHidden({...item,tariffExpiry},'unchecked');
}
for(const tariffExpiry of ['2027-01-01T00:00:00+01:00','2026-12-31T23:00:00.000Z','2026-12-31T23:00:00.000000+00:00']){
 const saved={...item,tariffExpiry};
 assert.equal(comparablePrice(policy.display(saved,now-1),60),2);
 checkHidden(saved,'expired');
 assert.equal(saved.prices[60],2);
}
for(const tariffExpiry of ['2028-02-29','2027-01-01T00:00:00.001+01:00','2027-02-01T00:00:00Z']){
 assert.equal(comparablePrice(policy.display({...item,tariffExpiry},now),60),2);
}
checkHidden({...item,tariffExpiry:'2099-01-01',tariffState:'expired'},'expired');
checkHidden({...item,tariffExpiry:'2099-01-01',tariffState:'conflict'},'conflict');
