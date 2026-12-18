import assert from 'node:assert/strict';
import {normalizeRegional} from '../beta/parklibre-live.mjs';

// Heures observées le 18 décembre 2026, stationnements et capacités fictifs.
const cases=[
 ['Lille','02:08:00Z','01:17:29.019Z',(date)=>({properties:{id:'test',nom:'Test',dtdate:date,
  latitude:50.63,longitude:3.06,nbr_total:100,nbr_libre:20,etat:'OUVERT'}})],
 ['Strasbourg','02:09:30+00:00','01:17:29.999Z',(date)=>({idsurfs:'test',nom_parking:'Test',
  position:{lat:48.58,lon:7.73},ts:date,total:100,libre:20,etat_descriptif:'Ouvert',etat:1,taux_occup:0.8})],
 ['Poitiers','01:23:44.000Z','01:17:16.393Z',(date,published)=>({Id:3,Nom:'Test',_geopoint:'46.58,0.33',
  Dernière_mise_à_jour_Base:date,_updatedAt:published,Capacite:100,Places:20,taux_doccupation:80})]
];
const day='2026-12-18T';
for(const [city,stamp,limit,row] of cases){
 const check=(date,now,published=day+limit)=>normalizeRegional(city,row(date,published),Date.parse(now),Date.parse(published));
 const now=day+'01:17:30Z';
 // Même si le téléphone avance, la mesure reste postérieure à sa publication.
 for(const clock of [now,day+stamp]){
  const rejected=check(day+stamp,clock);
  assert.equal(rejected.invalidClock,true,city);
  assert.equal(rejected.free,null,city);
  assert.equal(rejected.status,'unknown',city);
 }
 for(const time of ['01:15:00Z','02:15:00+01:00']){
  const valid=check(day+time,now);
  assert.equal(valid.status,'available',city);
  assert.equal(valid.free,20,city);
 }
 assert.equal(check(day+'01:02:30Z',now).free,20,city);
 assert.equal(check(day+'01:02:29Z',now).free,null,city);
 assert.equal(check(day+'01:15:00',now).free,null,city);
 const recovered=check(day+stamp,day+'02:10:00Z',day+'02:09:59Z');
 if(city!=='Poitiers')assert.equal(recovered.free,20,city);
 else assert.equal(check(day+stamp,day+'01:25:00Z',day+'01:24:59Z').free,20,city);
 console.log(city,'OK');
}
