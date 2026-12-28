import assert from 'node:assert/strict';
import {tariffNotice,budgetSummary,nextTariffCheck,lillePrice} from '../beta/parklibre-live-map.mjs';
import {plannedStay} from '../beta/parking-model.js';

const end=Date.parse('2027-01-01T00:00:00+01:00');
const unknown=[{price:null}];
for(const city of ['Fleury-les-Aubrais','La Rochelle','Grenoble','Marseille','Lyon','Strasbourg','Lille','Poitiers']){
 assert.equal(tariffNotice(city,end-1,end-3600000),'',city);
 assert(tariffNotice(city,end,end-1).includes('01/01/2027 00:00'));
 assert.match(tariffNotice(city,end,end-3600000),/durée/,city);
 assert.match(tariffNotice(city,end+3600000,end-3600000),/durée/,city);
 assert.match(tariffNotice(city,end+3600000,end),/vérification/,city);
 assert.equal(nextTariffCheck(city,end-1),end,city);
 assert.equal(nextTariffCheck(city,end),Infinity,city);
 assert.doesNotMatch(budgetSummary(unknown,5,city,end-1),/Grille non validée/,city);
 assert.match(budgetSummary(unknown,5,city,end),/Grille non validée/,city);
}
for(const city of ['Nantes','Bordeaux','Orléans','Rennes Citédia'])assert.ok(Number.isFinite(nextTariffCheck(city,end)),city);
const site={id:'Lille:LIL0005',name:'Lille Flandres',coords:[50.6348364543564,3.07243273529372]};
for(const duration of [30,60,360]){
 const stay=plannedStay('2026-12-24','10:00',duration);
 assert.equal(lillePrice(site,duration,stay,stay.start-60000),null);
}
