import assert from 'node:assert/strict';
import sites from './orleans-sites.json' with {type:'json'};
import {orleansPrice} from '../beta/parklibre-live-map.mjs';
import model from '../beta/parking-model.js';
for(const [id,name,lat,lon] of sites){
 const p={id:'Orléans:'+id,name,coords:[lat,lon]};
 function quote(minutes,date='2026-12-21',time='10:00',change={}){
  const stay=model.plannedStay(date,time,minutes);
  return orleansPrice({...p,...change},minutes,stay,stay.start-30000);
 }
 const gare=name.startsWith('Gare des Aubrais');
 const short=gare||name==='Münster';
 const promo=['Carmes','Hôtel de Ville'].includes(name);
 const cheaper=['Carmes','Saint-Paul','Médiathèque'].includes(name);
 assert.equal(quote(29),short?0:cheaper?1.2:1.4);
 assert.equal(quote(30),gare?.4:cheaper?1.2:1.4);
 assert.equal(quote(60),gare?.8:cheaper?2.2:2.6);
 assert.equal(quote(240),gare?3.2:cheaper?7.8:8.3);
 assert.equal(quote(480,'2026-12-21','09:00'),gare?5.3:cheaper?9.7:9.9);
 assert.equal(quote(60,'2026-12-24'),promo?0:quote(60));
 if(promo)assert.equal(quote(61,'2026-12-24'),null);
 assert.equal(quote(60,'2027-01-28'),promo?0:null);
 assert.equal(quote(60,'2027-02-04'),null);
 assert.equal(quote(60,'2026-12-25'),null);
 assert.equal(quote(120,'2026-12-21','23:30'),gare?1.6:name==='Saint-Paul'?4.2:3);
 for(const change of [{name:'Autre'},{coords:[0,0]},{conflict:true}])assert.equal(quote(60,'2026-12-21','10:00',change),null);
}
