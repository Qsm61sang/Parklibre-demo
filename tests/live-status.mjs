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

import {normalizeRegional,loadRegional} from '../parklibre-live.mjs';
const date=new Date(now).toISOString();
const lyon={'Parking_schema:identifier':'LPA0776','Parking_schema:name':'Test','dct:date':date,ferme:false,'mv:currentValue':2};
for(const [title,patch,status] of [
 ['récent',{},'available'],['zéro confirmé',{'mv:currentValue':0},'full'],
 ['fermé',{ferme:true},'closed'],['sans statut',{ferme:null},'unknown'],
 ['capacité dépassée',{'mv:currentValue':99999},'unknown'],
 ['futur',{'dct:date':new Date(now+1).toISOString()},'unknown'],
 ['périmé',{'dct:date':new Date(now-900001).toISOString()},'unknown'],
 ['sans fuseau',{'dct:date':'2026-12-14T03:01:00'},'unknown']
])test('Lyon · '+title,()=>{
 const p=normalizeRegional('Lyon',{...lyon,...patch},now);
 assert.equal(p.status,status);
 assert.equal(p.free,status==='available'?2:status==='full'?0:null);
});
test('Rennes · places solistes uniquement',()=>{
 const r={idparc:'A',nom:'Test',etatouverture:'OUVERT',lastupdate:date,capacitesoliste:20,jrdinfosoliste:3,jrdinfopmr:4};
 assert.equal(normalizeRegional('Rennes',r,now).free,3);
 assert.equal(normalizeRegional('Rennes',{...r,etatouverture:'FERME'},now).free,null);
});
test('Strasbourg · indisponible même avec un chiffre',()=>{
 const r={idsurfs:'A',nom_parking:'Test',total:30,libre:5,ts:date,etat:1,etat_descriptif:'Ouvert'};
 assert.equal(normalizeRegional('Strasbourg',r,now).free,5);
 assert.equal(normalizeRegional('Strasbourg',{...r,etat_descriptif:'indisponible'},now).free,null);
});
test('Lyon · un doublon ou une identité inconnue invalide le lot',async()=>{
 for(const data of [[lyon,lyon],[{...lyon,'Parking_schema:identifier':'?'}]]){
  const [result]=await loadRegional('Lyon',async()=>({ok:true,json:async()=>data}));
  assert.equal(result.status,'rejected');
 }
});
test('Lille · date future exclue et fermeture prioritaire',()=>{
 const f={id:'A',nom:'Test',etat:'OUVERT',nbr_libre:2,nbr_total:4,dtdate:date};
 const read=fields=>normalizeRegional('Lille',{properties:{...f,...fields}},now);
 assert.equal(read({}).free,2);
 assert.equal(read({dtdate:new Date(now+1000).toISOString()}).free,null);
 assert.equal(read({dtdate:new Date(now+1000).toISOString()}).invalidClock,true);
 assert.equal(read({etat:'FERME'}).status,'closed');
});
test('Marseille · aucun comptage incertain ne devient une disponibilité',()=>{
 const t=Date.parse('2026-12-14T11:00:00Z');
 const m={nom:'Test',tempsreel:'True',datemajpy:'2026-12-14 12:00:00',voitureplacescapacite:10,voitureplacesdisponibles:3,voitureplacesoccupees:'7'};
 const read=(fields,stamp=t)=>normalizeRegional('Marseille',{...m,...fields},t,stamp);
 assert.equal(read({}).reported,3);
 assert.equal(read({}).free,null);
 assert.equal(read({},t-310000).status,'unknown');
 assert.equal(read({tempsreel:'False'}).reported,null);
 assert.equal(read({voitureplacesoccupees:'0'}).reported,null);
});
test('Quota · aucun deuxième appel pendant la pause',async()=>{
 let count=0;
 const fail=async()=>{count++;return {status:429,json:async()=>({})}};
 for(let i=0;i<2;i++)assert.equal((await loadRegional('Rennes',fail))[0].reason.message,'quota');
 assert.equal(count,1);
});
test('Lille · exclut les deux doublons et conserve le site indépendant',async()=>{
 const row=id=>({properties:{id,nom:'Test',etat:'OUVERT',nbr_libre:2,nbr_total:4,dtdate:new Date().toISOString()}});
 const [batch]=await loadRegional('Lille',async()=>({ok:true,json:async()=>({numberMatched:4,features:[row('A'),row('B'),null,row('A')]})}));
 assert.equal(batch.value.partial,true);
 assert.deepEqual(batch.value.map(p=>p.id),['Lille:B']);
});
test('Quota persistant après rechargement, Retry-After sans JSON',async()=>{
 const store=new Map();
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
 try{
  let calls=0;
  const fail=async()=>{calls++;return new Response('pause',{status:429,headers:{'Retry-After':'120'}})};
  const start=Date.now();
  for(const n of [1,2]){
   const mod=await import('../parklibre-live.mjs?reload='+n);
   const [r]=await mod.loadRegional('Rennes',fail);
   assert.ok(r.reason.retryAt>=start+120000&&r.reason.retryAt<=Date.now()+120000);
  }
  assert.equal(calls,1);
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage}
});
test('Grenoble · horodatage, cohérence, absence de mesure et comptage nul',()=>{
 const row={id:'38185-P-001',time:now,nb_parking_libres:2,nb_places_libres:2,nb_pr_libres:0,nsv_id:1};
 const read=fields=>normalizeRegional('Grenoble',{...row,...fields},now);
 assert.equal(read({}).status,'available');
 assert.equal(read({nb_parking_libres:0,nb_places_libres:0,nsv_id:3}).status,'full');
 for(const patch of [{time:now+1},{time:now-900001},{time:null},{nsv_id:0},
  {nb_parking_libres:1},{nb_pr_libres:1},{nb_places_libres:null,nb_parking_libres:null},
  {nb_places_libres:582,nb_parking_libres:582}]){
  assert.equal(read(patch).status,'unknown');
  assert.equal(read(patch).free,null);
 }
 assert.equal(read({id:'38185-P-999'}),null);
});
test('Grenoble · jointure stricte et flux partiel',async()=>{
 const load=data=>loadRegional('Grenoble',async()=>({ok:true,json:async()=>data}));
 const [res]=await load({'38185-P-001':{time:Date.now(),nb_parking_libres:3,nb_places_libres:3,nb_pr_libres:0,nsv_id:1}});
 assert.equal(res.value.partial,true);
 assert.deepEqual(res.value.filter(p=>p.free!==null).map(p=>p.name),['ESTACADE']);
 assert.equal((await load({}))[0].status,'rejected');
});
test('La Rochelle · mesure datée, complète ou périmée',()=>{
 const row={id:'17300-P-002',name:'Test',location:{lat:46.15,lon:-1.14},updatedAt:new Date(now).toISOString(),capacity:10,free:2};
 const read=fields=>normalizeRegional('La Rochelle',{...row,...fields},now);
 assert.equal(read({}).status,'available');
 assert.equal(read({free:0}).status,'full');
 for(const patch of [{free:null},{free:11},{updatedAt:new Date(now-900001).toISOString()},{updatedAt:new Date(now+1).toISOString()}]){
  assert.equal(read(patch).free,null);
 }
 assert.equal(read({id:''}),null);
});
test('Poitiers · une date postérieure à la publication reste exclue même après attente',()=>{
 const row={Id:0,Nom:'Test',_geopoint:'46.58,0.34',Places:3,Capacite:10,taux_doccupation:70,
  Dernière_mise_à_jour_Base:new Date(now-1000).toISOString(),_updatedAt:new Date(now).toISOString()};
 const read=fields=>normalizeRegional('Poitiers',{...row,...fields},now);
 assert.equal(read({}).free,3);
 assert.equal(read({_updatedAt:new Date(now-5000).toISOString()}).free,null);
 assert.equal(read({_updatedAt:new Date(now-5000).toISOString()}).invalidClock,true);
 assert.equal(read({taux_doccupation:5}).free,null);
 assert.equal(read({_geopoint:null}),null);
});
import {scoreEntries,walkMinutes} from '../parklibre-live.mjs';
test('RC5 · scores identiques avec ex æquo, valeurs inconnues et filtres',()=>{
 for(const usePrice of [false,true]){
  const list=Array.from({length:160},(_,i)=>({d:i%19,price:i%7?i%5:null,p:{free:i%7?i%11:null,status:i%7?'available':'unknown'}}));
  const valid=list.filter(x=>x.p.status==='available');
  const expected=list.map(a=>valid.reduce((s,b)=>s+Number(b.d<a.d)+Number(b.p.free>a.p.free)+Number(usePrice&&b.price<a.price),0));
  scoreEntries(list,usePrice);
  assert.deepEqual(list.map(a=>a.score),expected);
 }
});

const orleans={id_equipement:'00000000-0000-0000-0000-000000000001',nom:'Test',geo:{lat:47.9,lon:1.9},
 etat_equipement:'en service',type_usagers:'tous',places_disponibles_temps_reel:'oui',
 nb_places:'10',nb_places_disponibles:'2',taux_disponibilite:20,horodatage_maj_places_disponibles:new Date(now).toISOString()};
for(const [label,patch,status,free=null] of [
 ['comptage',{},'available',2],
 ['zéro explicite',{nb_places_disponibles:'0',taux_disponibilite:0},'full',0],
 ['travaux',{etat_equipement:'fermé pour travaux'},'closed'],
 ['hors flux',{places_disponibles_temps_reel:'non'},'unknown'],
 ['absent',{nb_places_disponibles:null,taux_disponibilite:0},'unknown'],
 ['taux contradictoire',{taux_disponibilite:30},'unknown'],
 ['capacité dépassée',{nb_places_disponibles:'11',taux_disponibilite:110},'unknown'],
 ['expiré',{horodatage_maj_places_disponibles:new Date(now-900001).toISOString()},'unknown'],
 ['futur',{horodatage_maj_places_disponibles:new Date(now+1).toISOString()},'unknown']
])test('Orléans · '+label,()=>{
 const p=normalizeRegional('Orléans',{...orleans,...patch},now);
 assert.equal(p.status,status);
 assert.equal(p.free,free);
});

test('Marche · minutes arrondies au supérieur, distances invalides exclues',()=>{
 assert.deepEqual([0,75,76,250,500,1000,2000,-1,NaN].map(walkMinutes),[0,1,2,4,7,14,27,null,null]);
});
test('Marche · double le rang de distance sans compter les sites inconnus',()=>{
 const rows=[{d:150,p:{free:1,status:'available'}},{d:300,p:{free:20,status:'available'}},{d:10,p:{free:null,status:'unknown'}}];
 scoreEntries(rows,false);
 assert.equal(rows[0].score,rows[1].score);
 scoreEntries(rows,false,true);
 assert.deepEqual(rows.slice(0,2).map(x=>x.score),[1,2]);
});
test('Aix · séparer les communes et exclure les comptages provisoires',async()=>{
 const stamp=new Date(Math.floor(Date.now()/1000)*1000-1000);
 const m={nom:'Test',tempsreel:'True',datemajpy:new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium'}).format(stamp),voitureplacescapacite:10,voitureplacesdisponibles:3,voitureplacesoccupees:'7',pointgeo:{lat:43.53,lon:5.45}};
 const [result]=await loadRegional('Aix-en-Provence',async url=>({ok:true,json:async()=>url.includes('records?')?
  {total_count:2,results:['MARSEILLE','AIX EN PROVENCE'].map(commune=>({...m,commune}))}:{metas:{default:{data_processed:stamp.toISOString()}}}}));
 assert.equal(result.value.length,1);
 assert.equal(result.value[0].free,null);
 assert.notEqual(result.value[0].status,'available');
});
test('Citédia · publication du lot seule, jamais de place confirmée',()=>{
 const row={key:'Test',id:'1',geo:{lat:48.11,lon:-1.68},max:10,free:2,status:'OUVERT'};
 const read=(patch={},t=now)=>normalizeRegional('Rennes Citédia',{...row,...patch},now,t);
 assert.equal(read().reported,2);
 assert.equal(read({free:0}).status,'reported');
 for(const x of [read(),read({free:0}),read({status:'CLOSED'}),read({free:null}),read({free:11}),read({},now+1),read({},now-900001),read({},NaN)]){
  assert.equal(x.free,null);
  assert(!['full','available'].includes(x.status));
  if(x.status==='unknown')assert.equal(x.reported,null);
 }
 assert.equal(read({},now-900001).status,'unknown');
 assert.equal(read({},now+1).status,'unknown');
 assert.equal(read({geo:{lat:48,lon:2}}),null);
});
test('Orléans · sélection INSEE après dédoublonnage métropolitain',async()=>{
 const other={...orleans,id_equipement:orleans.id_equipement.slice(0,-1)+'2',insee:'45285'};
 const local={...orleans,insee:'45284'};
 const read=async results=>(await loadRegional('Saint-Jean-de-Braye',async()=>({ok:true,json:async()=>({results,total_count:results.length})})))[0];
 const result=await read([other,local]);
 assert.deepEqual(result.value.map(x=>x.id),['Orléans:'+local.id_equipement]);
 assert.equal((await read([other])).status,'rejected');
 assert.equal((await read([local,{...local,insee:'45285'}])).status,'rejected');
 assert.equal((await read([orleans])).status,'rejected');
});
test('RC23 · trajet, prix, places et rang de fraîcheur',()=>{
 const now=Date.now();
 const rows=[0,1,2].map(i=>({d:100+i,route:{distance:400-100*i},price:i+1,
  p:{status:'available',time:now-i*310000,free:2+i}}));
 scoreEntries(rows,true);
 assert.deepEqual(rows.map(x=>x.score),[4,4,4]);
 scoreEntries(rows,false,true);
 assert.deepEqual(rows.map(x=>x.score),[6,4,2]);
});
test('MEL · une réponse réduite ne restaure aucun ancien comptage',async()=>{
 const properties={id:'LIL0001',nom:'République',dtdate:date,etat:'OUVERT',nbr_libre:2,nbr_total:4,latitude:50.63,longitude:3.06};
 const doc={timeStamp:new Date(now-60000).toISOString(),numberMatched:1,features:[{properties}]};
 const [batch]=await loadRegional('Lille',async()=>({ok:true,json:async()=>doc}));
 assert.equal(batch.value.filter(p=>p.inventoryOnly).length,28);
 assert(batch.value.every(p=>p.free===null&&p.status==='unknown'));
 assert(batch.value[0].invalidClock);
 assert.equal(batch.value[0].publicationTime,Date.parse(doc.timeStamp));
 assert(batch.value.partial);
});
test('Strasbourg · écarter heure future et taux divergent',()=>{
 const row={idsurfs:'X',nom_parking:'Test',etat:1,etat_descriptif:'Ouvert',ts:date,libre:5,total:10,taux_occup:0.5};
 const read=fields=>normalizeRegional('Strasbourg',{...row,...fields},now);
 assert.equal(read({}).free,5);
 assert.equal(read({taux_occup:0.7}).free,null);
 assert.equal(read({ts:new Date(now+1000).toISOString()}).free,null);
 assert.equal(read({libre:0,taux_occup:1}).status,'full');
});
test('Poitiers · distinguer un lieu absent de la carte d’un parking complet',async()=>{
 const r={Id:1,Nom:'A',_geopoint:'46.58,0.34',Places:2,Capacite:10,taux_doccupation:80,Dernière_mise_à_jour_Base:date,_updatedAt:date};
 const [batch]=await loadRegional('Poitiers',async()=>({ok:true,json:async()=>({total:2,results:[r,{...r,Id:2,Nom:'B',_geopoint:null}]})}));
 assert.deepEqual(batch.value.unlocated,['B']);
 assert.deepEqual(batch.value.filter(p=>!p.inventoryOnly).map(p=>p.id),['Poitiers:1']);
 assert.equal(batch.value[0].free,2);
 assert(!batch.value.some(p=>p.id==='Poitiers:2'));
 assert.equal(batch.value.filter(p=>p.inventoryOnly&&p.free===null).length,5);
});

import {siteInventory} from '../parklibre-live.mjs';
test('RC36 · aucun comptage dans les emplacements de secours',()=>{
 for(const [city,n] of [['Lille',29],['Poitiers',7],['Strasbourg',36]]){
  const sites=siteInventory(city);
  assert.equal(new Set(sites.map(s=>s.id)).size,n);
  assert(sites.every(s=>s.inventoryOnly&&s.status==='unknown'&&s.free===null&&s.updatedAt===null));
 }
 assert.deepEqual(siteInventory('Lyon'),[]);
});
test('Strasbourg · ne pas réactiver un relevé postérieur à sa réponse HTTP',async()=>{
 const row={idsurfs:'X',nom_parking:'Test',etat:1,etat_descriptif:'Ouvert',ts:new Date(Date.now()-60000).toISOString(),libre:5,total:10,taux_occup:0.5};
 const read=async offset=>{
  const [batch]=await loadRegional('Strasbourg',async()=>({ok:true,headers:new Headers({Date:new Date(Date.parse(row.ts)+offset).toUTCString()}),json:async()=>({total_count:1,results:[row]})}));
  return batch.value[0];
 };
 assert.equal((await read(-10000)).free,null);
 assert.equal((await read(10000)).free,5);
});

for(const [city,commune,n] of [['Sénas','SENAS',0],['Aubagne','AUBAGNE',10]]){
 test(city+' · isoler la commune et garder les extrêmes hors conseil',async()=>{
  const stamp=new Date(Math.floor(Date.now()/1000)*1000);
  const local=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium'}).format(stamp);
  const row={commune,nom:'Test',pointgeo:{lat:43.4,lon:5.4},tempsreel:'True',datemajpy:local,
   voitureplacescapacite:10,voitureplacesdisponibles:n,voitureplacesoccupees:String(10-n)};
  const [result]=await loadRegional(city,async url=>Response.json(url.includes('/records?')
   ?{total_count:2,results:[row,{...row,commune:'MARSEILLE',nom:'Autre'}]}
   :{metas:{default:{data_processed:stamp.toISOString()}}}));
  assert.deepEqual(result.value.map(p=>[p.name,p.status,p.reported,p.free]),[['Test','reported',n,null]]);
 });
}

test('Rennes · inventaire STAR daté et sans ancienne disponibilité',()=>{
 const sites=siteInventory('Rennes');
 assert.deepEqual(sites.map(p=>p.id),['CVI','HFR','JFK','LGA','POT','PRE','SJG','VU'].map(id=>'Rennes:'+id));
 assert(sites.every(p=>p.inventoryDate==='14/12/2026'&&p.status==='unknown'&&p.free===null&&p.capacity===null&&p.updatedAt===null));
 assert.deepEqual(siteInventory('Rennes Citédia'),[]);
});
test('Strasbourg · conserver un relevé valide et compléter seulement les emplacements absents',async()=>{
 const site=siteInventory('Strasbourg')[0];
 const row={idsurfs:site.id.split(':')[1],nom_parking:site.name,position:site.location,etat:1,etat_descriptif:'Ouvert',ts:new Date(Date.now()-1000).toISOString(),libre:5,total:10,taux_occup:0.5};
 const [batch]=await loadRegional('Strasbourg',async()=>Response.json({total_count:1,results:[row]}));
 assert.equal(batch.value.partial,true);
 assert.equal(new Set(batch.value.map(p=>p.id)).size,36);
 assert.deepEqual(batch.value.filter(p=>p.free!=null).map(p=>[p.id,p.free]),[[site.id,5]]);
});
