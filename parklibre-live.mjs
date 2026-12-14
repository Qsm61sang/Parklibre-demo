// Source: Nantes Métropole, ODbL. Relevés de stationnement.
export function normalize(r, now = Date.now()) {
 if (!r || typeof r !== 'object' || !((typeof r.grp_identifiant === 'string' && r.grp_identifiant.trim() !== '') || Number.isFinite(r.grp_identifiant))) throw new TypeError('Invalid parking identifier');
 const age = typeof r.grp_horodatage === "string" ? now - Date.parse(r.grp_horodatage) : NaN;
 const fresh = Number.isFinite(age) && age >= 0 && age <= 900000;
 const n = r.grp_disponible, capacity = r.grp_exploitation;
 const valid = Number.isInteger(n) && Number.isInteger(capacity) && n >= 0 && capacity > 0 && n <= capacity;
 let status = 'unknown';
 if (fresh) {
  if (r.grp_statut === 0 && r.places_disponibles === 'Pas de comptage') status = 'uncounted';
  else if (r.grp_statut === 1) status = 'closed';
  else if (r.grp_statut === 2) status = 'restricted';
  else if (r.grp_statut === 5 && valid) {
   const threshold = r.grp_complet ?? 0;
   if (n === 0) status = "full";
   else if (Number.isInteger(threshold) && threshold >= 0 && threshold <= capacity) status = n <= threshold ? "threshold" : "available";
  }
 }
 return {id:String(r.grp_identifiant),address:r.adresse,name:r.grp_nom, status, free:['available','full'].includes(status)?n:null, capacity, updatedAt:r.grp_horodatage, location:r.location, source:'Nantes Métropole',license:'ODbL'};
}
export async function loadNantes(fetcher = fetch) {
 const datasets=['244400404_parkings-publics-nantes-disponibilites','244400404_parcs-relais-nantes-metropole-disponibilites'];
 return Promise.allSettled(datasets.map(async dataset=>{
 const response=await fetcher(`https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/${dataset}/records?limit=100`,{cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!response.ok) throw Error(`HTTP ${response.status}`);
 const data=await response.json();
 if(!Array.isArray(data.results)) throw Error('Invalid response');
 return data.results.filter(r => r && typeof r === 'object' && !Array.isArray(r) && ((typeof r.grp_identifiant === 'string' && r.grp_identifiant.trim() !== '') || Number.isFinite(r.grp_identifiant))).map(r=>({...normalize(r),id:`${dataset}:${r.grp_identifiant}`}));
 }));
}

// Bordeaux Métropole, Licence Ouverte. mdate is the record modification time.
export function normalizeBordeaux(r,now=Date.now()){
 const {gid,nom,libres:n,total,connecte,etat,mdate,geo_point_2d}=r;
 const age=typeof mdate==='string'?now-Date.parse(mdate):NaN;
 const valid=Number.isInteger(n)&&Number.isInteger(total)&&total>0&&n>=0&&n<=total;
 let status='unknown';
 if(connecte===1&&age>=0&&age<=900000){
  if(etat==='FERME')status='closed';
  else if(valid&&etat==='LIBRE'&&n>0)status='available';
  else if(valid&&etat==='COMPLET'&&n===0)status='full';
 }
 return {id:'bordeaux:'+gid,capacity:valid&&connecte===1?total:null,address:r.adresse,operatorUrl:r.url,name:nom,location:geo_point_2d,updatedAt:mdate,status,
  free:['available','full'].includes(status)?n:null};
}
export function loadBordeaux(fetcher=fetch){
 return Promise.allSettled([(async()=>{
  const res=await fetcher('https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/st_park_p/records?limit=100',
   {cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error('Bordeaux HTTP '+res.status);
  const {results,total_count}=await res.json();
  if(!Array.isArray(results)||results.length!==total_count||
   results.some(r=>!r?.gid)||new Set(results.map(r=>String(r.gid))).size!==results.length)throw Error('Inventaire Bordeaux incomplet');
  return results.map(r=>normalizeBordeaux(r));
 })()]);
}
