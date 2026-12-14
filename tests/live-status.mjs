import {normalize} from '../parklibre-live.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
const now=Date.now();
const base={grp_identifiant:1,grp_horodatage:new Date(now).toISOString(),grp_statut:5,grp_disponible:4,grp_exploitation:10,grp_complet:1};
for(const [name,fields,status,free=null] of [
 ['récent',{},'available',4],
 ['zéro explicite',{grp_disponible:0},'full',0],
 ['seuil positif',{grp_disponible:1},'threshold'],
 ['comptage absent',{grp_disponible:null},'unknown'],
 ['capacité dépassée',{grp_disponible:11},'unknown'],
 ['hors délai',{grp_horodatage:new Date(now-900001).toISOString()},'unknown'],
 ['date future',{grp_horodatage:new Date(now+1000).toISOString()},'unknown'],
 ['horodatage absent',{grp_horodatage:null},'unknown'],
 ['accès limité',{grp_statut:2},'restricted'],
 ['fermé',{grp_statut:1},'closed'],
 ['pas de comptage',{grp_statut:0,places_disponibles:'Pas de comptage'},'uncounted'],
 ['statut non documenté',{grp_statut:99},'unknown']
])test(name,()=>{
 const result=normalize({...base,...fields},now);
 assert.equal(result.status,status);
 assert.equal(result.free,free);
});
