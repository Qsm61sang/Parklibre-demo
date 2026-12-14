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
import {normalizeBordeaux,loadBordeaux} from '../parklibre-live.mjs';
const b={gid:'1',ident:'A',etat:'LIBRE',connecte:1,total:10,libres:3,mdate:new Date(now).toISOString()};
for(const [name,fields,status,count=null] of [
 ['connecté',{},'available',3],['déconnecté',{connecte:0},'unknown'],
 ['zéro incohérent',{libres:0},'unknown'],['complet',{etat:'COMPLET',libres:0},'full',0],
 ['fermé',{etat:'FERME'},'closed'],['sans mesure',{libres:null},'unknown'],
 ['périmé',{mdate:new Date(now-900001).toISOString()},'unknown'],
 ['futur',{mdate:new Date(now+1000).toISOString()},'unknown']
])test('Bordeaux '+name,()=>{
 const p=normalizeBordeaux({...b,...fields},now);
 assert.equal(p.status,status);assert.equal(p.free,count);
});
test('Bordeaux conserve les deux gid pour un même ident',async()=>{
 const [result]=await loadBordeaux(async()=>({ok:true,json:async()=>({total_count:2,results:[b,{...b,gid:'2'}]})}));
 assert.deepEqual(result.value.map(p=>p.id),['bordeaux:1','bordeaux:2']);
});
test('Mériadeck : sépare le nombre libre, le total suivi et le total inventorié',()=>{
 const row=normalizeBordeaux({...b,gid:'220',libres:1020,total:1230,np_total:1323},now);
 assert.equal(row.free,1020);
 assert.equal(row.capacity,1230);
 assert.equal(normalizeBordeaux({...b,libres:1250,total:1230,np_total:1323},now).free,null);
});
