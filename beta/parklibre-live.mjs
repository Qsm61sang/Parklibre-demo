// Date.parse can use the phone's timezone and roll February 30 into March.
export function measurementTime(value) {
 if(typeof value !== 'string') return NaN;
 const match = /^(\d{4}-\d{2}-\d{2})[T ]((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})$/.exec(value);
 if(!match) return NaN;
 const [,day,clock,zone] = match;
 const midnight = Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0,10)!==day) return NaN;
 return Date.parse(day+'T'+clock+zone);
}

// Source: Nantes Métropole, ODbL. Relevés de stationnement.
export function normalize(r, now = Date.now()) {
 if (!r || typeof r !== 'object' || !((typeof r.grp_identifiant === 'string' && r.grp_identifiant.trim() !== '') || Number.isFinite(r.grp_identifiant))) throw new TypeError('Invalid parking identifier');
 const age = typeof r.grp_horodatage === "string" ? now - measurementTime(r.grp_horodatage) : NaN;
 const fresh = Number.isFinite(age) && age >= 0 && age <= 900000;
 const n = r.grp_disponible, capacity = r.grp_exploitation;
 const valid = Number.isSafeInteger(n) && Number.isSafeInteger(capacity) && n >= 0 && capacity > 0 && n <= capacity;
 let status = 'unknown';
 if (fresh) {
  if (r.grp_statut === 0 && r.places_disponibles === 'Pas de comptage') status = 'uncounted';
  else if (r.grp_statut === 1) status = 'closed';
  else if (r.grp_statut === 2) status = 'restricted';
  else if (r.grp_statut === 5 && valid) {
   const threshold = r.grp_complet ?? 0;
   if (n === 0) status = "full";
   else if (Number.isSafeInteger(threshold) && threshold >= 0 && threshold <= capacity) status = n <= threshold ? "threshold" : "available";
  }
 }
 return {id:String(r.grp_identifiant),address:r.adresse,name:r.grp_nom, status, free:['available','full'].includes(status)?n:null, capacity:valid?capacity:null, updatedAt:Number.isFinite(age)?r.grp_horodatage:null, location:r.location, source:'Nantes Métropole',license:'ODbL'};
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
 const age=typeof mdate==='string'?now-measurementTime(mdate):NaN;
 const valid=Number.isSafeInteger(n)&&Number.isSafeInteger(total)&&total>0&&n>=0&&n<=total;
 let status='unknown';
 if(connecte===1&&age>=0&&age<=900000){
  if(etat==='FERME')status='closed';
  else if(valid&&etat==='LIBRE'&&n>0)status='available';
  else if(valid&&etat==='COMPLET'&&n===0)status='full';
 }
 return {id:'bordeaux:'+gid,capacity:valid&&connecte===1?total:null,address:r.adresse,operatorUrl:r.url,name:nom,location:geo_point_2d,updatedAt:Number.isFinite(age)?mdate:null,status,
  free:['available','full'].includes(status)?n:null};
}
export function loadBordeaux(fetcher=fetch){
 return Promise.allSettled([(async()=>{
  const url='https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/st_park_p/records?limit=100&order_by=gid';
  const signal=AbortSignal.timeout(10000),results=[],ids=new Set();
  let total;
  do{
   const res=await fetcher(url+'&offset='+results.length,{cache:'no-store',signal});
   if(!res.ok)throw Error('Bordeaux HTTP '+res.status);
   const {results:page,total_count}=await res.json();
   if(total===undefined)total=total_count;
   if(!Number.isSafeInteger(total)||total<0||total>1000||total_count!==total||
      !Array.isArray(page)||page.length!==Math.min(100,total-results.length))throw Error('Inventaire Bordeaux incomplet');
   for(const row of page){
    if(!row?.gid||ids.has(String(row.gid)))throw Error('Inventaire Bordeaux incomplet');
    ids.add(String(row.gid));
    results.push(row);
   }
  }while(results.length<total);
  return results.map(r=>normalizeBordeaux(r));
 })()]);
}

// Métropole de Lyon, LPA (Licence Ouverte). Public inventory 2026-12-14.
// Rebuild with scripts/live-lyon.py, join by operator identifier only.
const lyonSites={"LPA0701": [45.764326, 4.831946, 751], "LPA0702": [45.764463, 4.837211, 756], "LPA0703": [45.76287, 4.85133, 435], "LPA0706": [45.749339, 4.828786, 855], "LPA0709": [45.760576, 4.828487, 856], "LPA0716": [45.758674, 4.862898, 686], "LPA0724": [45.75653, 4.83587, 639], "LPA0729": [45.767543, 4.832217, 497], "LPA0731": [45.76011, 4.83689, 693], "LPA0732": [45.75992, 4.83087, 348], "LPA0737": [45.76178, 4.84847, 759], "LPA0738": [45.78162, 4.83287, 317], "LPA0739": [45.76054, 4.8617, 1719], "LPA0740": [45.74617, 4.83638, 321], "LPA0746": [45.759798, 4.827721, 652], "LPA0749": [45.7841, 4.8501, 934], "LPA0750": [45.719753, 5.076918, 1948], "LPA0751": [45.75714, 4.84052, 304], "LPA0752": [45.76618, 4.87877, 357], "LPA0754": [45.729445, 4.822946, 802], "LPA0755": [45.7747, 4.833557, 409], "LPA0756": [45.767741, 4.841533, 661], "LPA0757": [45.784614, 4.851647, 15], "LPA0758": [45.785853, 4.856708, 1142], "LPA0759": [45.76308, 4.83654, 217], "LPA0764": [45.768522, 4.83773, 201], "LPA0768": [45.741054, 4.823733, 806], "LPA0772": [45.75958, 4.858517, 807], "LPA0773": [45.724848, 4.829207, 270], "LPA0774": [45.727888, 4.831583, 273], "LPA0776": [45.71669, 4.80804, 193], "LPA0777": [45.731699, 4.823836, 146]};

// AMP supplies an unzoned batch timestamp. Require a unique Paris wall time
// corroborated by the publisher's UTC processing timestamp, never receipt time.
function ampDate(value,processed){
 if(!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)||!Number.isFinite(processed))return null;
 const utc=Date.parse(value.replace(' ','T')+'Z');
 if(!Number.isFinite(utc))return null;
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium'});
 const matches=[utc-3600000,utc-7200000].filter(t=>fmt.format(t)===value);
 return matches.length===1&&Math.abs(matches[0]-processed)<=300000?new Date(matches[0]).toISOString():null;
}
// SMMAG, ODbL · 2026-12-14 · scripts/grenoble-sites.py
const grenobleSites={"38185-P-001": ["ESTACADE", 45.18878, 5.716033, 581], "38185-P-002": ["GARES - EUROPOLE", 45.191959, 5.712008, 548], "38185-P-003": ["HOCHE - CENTRE", 45.185748, 5.726327, 660], "38185-P-004": ["SAINTE-CLAIRE LES HALLES", 45.190778, 5.729321, 285], "38185-P-005": ["NOTRE DAME - MUSÉE", 45.194399, 5.732239, 851], "38185-P-006": ["MONTORGE - TELEPHERIQUE", 45.191835, 5.725235, 517], "38185-P-007": ["SAINT-BRUNO", 45.185621, 5.712443, 120], "38185-P-008": ["VERDUN - PREFECTURE", 45.18897, 5.732018, 110], "38185-P-009": ["CHAVANT", 45.185612, 5.731463, 394], "38185-P-010": ["GEANTS", 45.162166, 5.738663, 304], "38185-P-011": ["VALLIER-CATANE", 45.181035, 5.70503, 492], "38185-P-012": ["STADE - PALAIS DES SPORTS", 45.188365, 5.741289, 400], "38185-P-013": ["PRESQU'ILE", 45.20445, 5.701214, 475], "38185-P-014": ["GARES - PALAIS DE JUSTICE", 45.1935, 5.711838, 396], "38185-P-015": ["VAUCANSON", 45.188401, 5.728358, 120], "38185-P-016": ["GARE ROUTIERE", 45.194345, 5.713614, 200], "38185-P-017": ["GRENOBLE - ESPLANADE", 45.199166, 5.717306, 95]};
// Public inventories, 2026-12-15 11:31 UTC. Names and coordinates only.
// MEL and Strasbourg: Licence Ouverte. Grand Poitiers: ODbL. See sources.html.
// Rennes STAR: ODbL, 2026-12-14 03:01 UTC. No counts or opening state.
const fallbackSites={
 "Rennes": {
  "CVI": [
    "Cesson-Viasilva",
    48.13259,
    -1.620879
  ],
  "HFR": [
    "Henri Fréville",
    48.087537,
    -1.674555
  ],
  "JFK": [
    "J.F. Kennedy",
    48.12108,
    -1.713631
  ],
  "LGA": [
    "Les Gayeulles",
    48.129565,
    -1.657108
  ],
  "POT": [
    "La Poterie",
    48.08682,
    -1.64342
  ],
  "PRE": [
    "Les Préales",
    48.11356,
    -1.64025
  ],
  "SJG": [
    "Saint-Jacques - Gaîté",
    48.091038,
    -1.703637
  ],
  "VU": [
    "Villejean-Université",
    48.121906,
    -1.704182
  ]
},
 "Lille": {
  "LIL0001": [
   "République",
   50.6310274343908,
   3.06272406077835
  ],
  "LIL0002": [
   "Plaza",
   50.6351218557855,
   3.05833428922619
  ],
  "LIL0003": [
   "Tanneurs",
   50.6342569494212,
   3.06723497620713
  ],
  "LIL0004": [
   "Grand Palais",
   50.6314806769696,
   3.07860110232319
  ],
  "LIL0005": [
   "Lille Flandres",
   50.6348364543564,
   3.07243273529372
  ],
  "LIL0006": [
   "EuraLille Centre Commercial",
   50.6368033000333,
   3.07307121098809
  ],
  "LIL0007": [
   "Euralille Gare B",
   50.6387887025163,
   3.07667993130868
  ],
  "LIL0008": [
   "Euralille Gare A",
   50.6397696888289,
   3.07597049669558
  ],
  "LIL0009": [
   "Opéra",
   50.6393046764454,
   3.0665484219941
  ],
  "LIL0010": [
   "Vieux Lille",
   50.641600035859,
   3.06406951450518
  ],
  "LIL0011": [
   "Grand Place",
   50.6371109085775,
   3.06363468818191
  ],
  "LIL0012": [
   "Rihour- Printemps",
   50.6354319747236,
   3.06136225599413
  ],
  "LIL0013": [
   "Rues Piétonnes",
   50.634141012008,
   3.06505903475658
  ],
  "LIL0014": [
   "Nouveau Siècle",
   50.63730545319,
   3.05939676781771
  ],
  "LIL0015": [
   "Liberté",
   50.6386974180716,
   3.05074395147305
  ],
  "LIL0016": [
   "Petit Paradis",
   50.6446366979549,
   3.04973357570029
  ],
  "LIL0017": [
   "Euralille Gare C",
   50.6412133346671,
   3.07642559013773
  ],
  "RBX0001": [
   "Churchill",
   50.6893384559637,
   3.17887534423274
  ],
  "RBX0002": [
   "Lannoy",
   50.6909732421883,
   3.18123413986201
  ],
  "RBX0003": [
   "Gambetta",
   50.6909513370004,
   3.17949017413449
  ],
  "RBX0005": [
   "La Poste",
   50.6903200014822,
   3.17600895247468
  ],
  "RBX0006": [
   "Grand Rue",
   50.693330393965,
   3.17568060484885
  ],
  "RBX0007": [
   "Centre",
   50.6910866485181,
   3.17212654356232
  ],
  "TCG0001": [
   "Hôtel de Ville",
   50.7254138458786,
   3.15889070231369
  ],
  "TCG0002": [
   "Miss Cavell",
   50.7225395410981,
   3.1648687467852
  ],
  "TCG0003": [
   "Saint-Christophe",
   50.7197996106467,
   3.1563648534293
  ],
  "VAQ0001": [
   "Triolo",
   50.6142820847661,
   3.13841270858515
  ],
  "VAQ0002": [
   "4 Cantons",
   50.6046230353352,
   3.13817649255874
  ],
  "VAQ0003": [
   "Les Près",
   50.6492155080087,
   3.12420279836092
  ]
 },
 "Poitiers": {
  "3": [
   "THEATRE",
   46.58383455409422,
   0.33779491061805567
  ],
  "1": [
   "NOTRE DAME",
   46.58349874703973,
   0.3450022616476489
  ],
  "11": [
   "ARRET MINUTE",
   46.583793004495156,
   0.3349825350533068
  ],
  "12": [
   "PALAIS DE JUSTICE",
   46.58595804860371,
   0.3512954265806957
  ],
  "2": [
   "HOTEL DE VILLE",
   46.5793235337795,
   0.3385507838016221
  ],
  "9": [
   "GARE TOUMAI",
   46.58358353103216,
   0.3348348830917244
  ],
  "0": [
   "BLOSSAC TISON",
   46.57505317559496,
   0.337126307915689
  ]
 },
 "Strasbourg": {
  "1382_DEP_8": [
   "Parking Gare Wodli",
   48.5873845279566,
   7.7367710015538
  ],
  "1400_DEP_26": [
   "Parking Zénith",
   48.5953352876375,
   7.68646701218103
  ],
  "1378_DEP_4": [
   "Parking Centre Opéra Broglie",
   48.585689025956,
   7.74927491976424
  ],
  "1376_DEP_2": [
   "Parking Baggersee",
   48.5446469517313,
   7.73569466237007
  ],
  "1377_DEP_3": [
   "Parking Bateliers",
   48.5810021316449,
   7.75604844096195
  ],
  "1375_DEP_1": [
   "Parking Austerlitz",
   48.5779636853829,
   7.75179597699974
  ],
  "1383_DEP_9": [
   "Parking Gutenberg",
   48.5815606649063,
   7.74828482148178
  ],
  "1388_DEP_14": [
   "Parking Kleber Homme de fer",
   48.5834973716322,
   7.74506276428556
  ],
  "1384_DEP_10": [
   "Parking Halles P1 Marais vert",
   48.5873618580082,
   7.73937493189863
  ],
  "1385_DEP_11": [
   "Parking P2 Sebastopol",
   48.5867897638138,
   7.74215216511801
  ],
  "1393_DEP_19": [
   "Parking Robertsau Boecklin",
   48.5979711278741,
   7.77656295435852
  ],
  "1390_DEP_16": [
   "Parking Centre historique Petite France",
   48.5791976381607,
   7.73525856082617
  ],
  "1391_DEP_17": [
   "Parking Rives de l'Aar",
   48.5996315289378,
   7.75381030140218
  ],
  "1395_DEP_21": [
   "Parking Saint Nicolas",
   48.5755761553687,
   7.74952649489905
  ],
  "1379_DEP_5": [
   "Parking Ducs d'Alsace",
   48.5892383943901,
   7.71596677960563
  ],
  "1380_DEP_6": [
   "Parking Elsau",
   48.5684033861816,
   7.73031009299049
  ],
  "1394_DEP_20": [
   "Parking Rotonde",
   48.5912264325338,
   7.72610093327335
  ],
  "1381_DEP_7": [
   "Parking Gare courte durée",
   48.5843287980526,
   7.73587617577237
  ],
  "1396_DEP_22": [
   "Parking Sainte Aurélie Gare",
   48.5825499187466,
   7.73227518458014
  ],
  "1386_DEP_12": [
   "Parking P3 Wilson",
   48.5879606695026,
   7.74014892918823
  ],
  "1387_DEP_13": [
   "Parking Hoenheim gare",
   48.62788850674,
   7.75778587766437
  ],
  "1398_DEP_24": [
   "Parking Poteries",
   48.5833504860946,
   7.69108730315623
  ],
  "1399_DEP_25": [
   "Parking Espace européen de l'entreprise",
   48.6167445706505,
   7.71966106577424
  ],
  "1392_DEP_18": [
   "Parking Rivetoile",
   48.5732829348039,
   7.75983823964716
  ],
  "1703_DEP_27": [
   "P1 Esplanade - Centre commercial",
   48.5775007075809,
   7.77158518917195
  ],
  "1706_DEP_28": [
   "Parking Hôpital Hautepierre",
   48.591985610722,
   7.70898366141415
  ],
  "2413_DEP_59": [
   "Parking Coubertin",
   48.600222553324905,
   7.768342183051484
  ],
  "2356_DEP_38": [
   "Parking Parc des Romains",
   48.581556385183006,
   7.724652978338745
  ],
  "2572_DEP_86": [
   "Parking Europe Wacken",
   48.598883133583065,
   7.762994915127296
  ],
  "2573_DEP_87": [
   "Parking Dock 1",
   48.57151337060701,
   7.780669396027458
  ],
  "2574_DEP_88": [
   "Parking COOP",
   48.57470310065824,
   7.791303759389737
  ],
  "2575_DEP_89": [
   "Parking Starlette",
   48.57367055655507,
   7.784830780697454
  ],
  "2582_DEP_90": [
   "Parking Kibitzenau",
   48.5556289,
   7.7677689
  ],
  "2612_DEP_91": [
   "Parking Wolfisheim Henri Rendu",
   48.591898967989344,
   7.6719818029537885
  ],
  "2439_DEP_60": [
   "Parking Rivetoile Cinéma",
   48.573079,
   7.7624467
  ],
  "2725_DEP_102": [
   "Parking Parc des Expositions",
   48.59611915,
   7.7545118
  ]
 }
};

export function normalizeRegional(city,r,now=Date.now(),processed=NaN){
 let id,name,location,updatedAt,capacity,n,open,closed,inconsistent=false;
 if(city==='Rennes Citédia'){
  id=r.id;name=r.key;location=r.geo;
  if(typeof id!=='string'||!/^\d+$/.test(id)||!Number.isFinite(location?.lat)||!Number.isFinite(location.lon)||
     location.lat<48.05||location.lat>48.17||location.lon< -1.78||location.lon> -1.59)return null;
  // Only the export has a timestamp. Never infer a live vacancy, closure or full status.
  updatedAt=Number.isFinite(processed)&&Math.abs(processed)<=8640000000000000?new Date(processed).toISOString():null;
  capacity=r.max;n=r.free;open=r.status==='OUVERT';
 }else if(city==='La Rochelle'){
  ({id,name,location,updatedAt,capacity}=r);
  if(!/^17300-P-[0-9]+$/.test(id)||!(location?.lat>46.10&&location.lat<46.22&&location.lon>-1.25&&location.lon<-1.06))return null;
  n=r.free;
  open=true;
 }else if(city==='Orléans'){
  id=r.id_equipement;name=r.nom;location=r.geo;
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||
     !Number.isFinite(location?.lat)||!Number.isFinite(location.lon)||
     location.lat<47.75||location.lat>48.05||location.lon<1.7||location.lon>2.1)return null;
  const count=v=>typeof v==='string'&&/^[0-9]+$/.test(v)?Number(v):null;
  capacity=count(r.nb_places);n=count(r.nb_places_disponibles);
  updatedAt=r.horodatage_maj_places_disponibles;
  closed=r.etat_equipement==='fermé pour travaux';
  open=r.etat_equipement==='en service'&&r.type_usagers==='tous'&&
   r.places_disponibles_temps_reel==='oui'&&Number.isFinite(r.taux_disponibilite)&&
   Math.abs(r.taux_disponibilite-100*n/capacity)<0.01;
 }else if(city==='Poitiers'){
  if(!Number.isSafeInteger(r.Id)||r.Id<0||typeof r._geopoint!=='string')return null;
  const [lat,lon]=r._geopoint.split(',').map(Number);
  if(!(lat>46.5&&lat<46.65&&lon>0.25&&lon<0.45))return null;
  location={lat,lon};name=r.Nom;id=String(r.Id);
  updatedAt=r.Dernière_mise_à_jour_Base;
  const published=typeof r._updatedAt==='string'&&r._updatedAt.endsWith('Z')?Date.parse(r._updatedAt):NaN;
  processed=published;
  n=r.Places;capacity=r.Capacite;
  inconsistent=!Number.isFinite(published)||Date.parse(updatedAt)>published;
  open=typeof r._updatedAt==='string'&&r._updatedAt.endsWith('Z')&&published<=now&&Date.parse(updatedAt)<=published&&
   Number.isFinite(r.taux_doccupation)&&Math.abs(r.taux_doccupation-100*(1-n/capacity))<0.1;
 }else if(city==='Grenoble'){
  id=r.id;
  if(!Object.hasOwn(grenobleSites,id))return null;
  const [label,lat,lon,max]=grenobleSites[id];
  location={lat,lon};name=label;capacity=max;
  updatedAt=Number.isSafeInteger(r.time)&&r.time>0&&r.time<8640000000000000?new Date(r.time).toISOString():null;
  n=r.nb_parking_libres;
  // Only an explicit car count agreeing with the total, never a P+R or capacity.
  open=[1,2,3].includes(r.nsv_id)&&n===r.nb_places_libres&&r.nb_pr_libres===0;
 }else if(city==='Lille'){
  const f=r.properties;
  if(!f)return null;
  id=f.id;name=f.nom;location={lat:f.latitude,lon:f.longitude};updatedAt=f.dtdate;
  capacity=f.nbr_total;n=f.nbr_libre;
  open=f.etat==='OUVERT'||f.etat==='LIBRE';closed=f.etat==='FERME';
 }else if(Object.hasOwn(ampCities,city)){
  name=r.nom;location=r.pointgeo;
  id=name+'@'+location?.lat+','+location?.lon;
  updatedAt=ampDate(r.datemajpy,processed);
  capacity=r.voitureplacescapacite;n=r.voitureplacesdisponibles;
  open=r.tempsreel==='True'&&/^\d+$/.test(r.voitureplacesoccupees)&&Number(r.voitureplacesoccupees)+n===capacity;
 }else if(city==='Lyon'){
  id=r['Parking_schema:identifier'];
  if(!Object.hasOwn(lyonSites,id))return null;
  const [lat,lon,max]=lyonSites[id];
  location={lat,lon};capacity=max;name=r['Parking_schema:name'];
  updatedAt=r['dct:date'];n=r['mv:currentValue'];
  open=r.ferme===false;closed=r.ferme===true;
 }else if(city==='Rennes'){
  id=r.idparc;name=r.nom;location=r.coordonnees;updatedAt=r.lastupdate;
  capacity=r.capacitesoliste;n=r.jrdinfosoliste;
  open=r.etatouverture==='OUVERT';closed=r.etatouverture==='FERME';
 }else if(city==='Strasbourg'){
  id=r.idsurfs;name=r.nom_parking;location=r.position;updatedAt=r.ts;
  capacity=r.total;n=r.libre;
  const coherent=r.taux_occup==null||(Number.isFinite(r.taux_occup)&&Math.abs(r.taux_occup-(1-n/capacity))<=0.01);
  open=r.etat_descriptif==='Ouvert'&&r.etat===1&&coherent;
  closed=r.etat_descriptif==='Fermé';
 }else return null;
 if(typeof id!=='string'||!id.trim()||typeof name!=='string'||!name.trim())return null;
 const t=measurementTime(updatedAt);
 if((city==='Lille'||city==='Strasbourg')&&Number.isFinite(processed)&&t>processed)inconsistent=true;
 const fresh=!inconsistent&&t<=now&&now-t<=900000;
 const valid=Number.isSafeInteger(capacity)&&capacity>0&&Number.isSafeInteger(n)&&n>=0&&n<=capacity;
 let status='unknown';
 if(fresh&&closed)status='closed';
 else if(fresh&&open&&valid)status=(city==='Rennes Citédia'||Object.hasOwn(ampCities,city))?'reported':n===0?'full':'available';
 if(city==='Lille'&&status==='full'&&r.properties.etat==='LIBRE')status='unknown';
 return {id:city+':'+id,name,location,
  ...(city==='Orléans'&&status==='unknown'&&Number.isSafeInteger(capacity)&&capacity>0&&Number.isSafeInteger(n)&&n>capacity?{overCapacity:true}:{}),
  publicationTime:Object.hasOwn(fallbackSites,city)&&Number.isFinite(processed)?processed:null,invalidClock:inconsistent||t>now,reported:status==='reported'?n:null,updatedAt:Number.isFinite(t)?updatedAt:null,status,
  free:status==='available'||status==='full'?n:null,capacity:valid?capacity:null};
}

const ampCities={Aubagne:'AUBAGNE','Sénas':'SENAS',Cassis:"CASSIS","La Ciotat":"LA CIOTAT",Marseille:'MARSEILLE','Aix-en-Provence':'AIX EN PROVENCE'};
const ampBase='https://data.ampmetropole.fr/api/explore/v2.1/catalog/datasets/disponibilites-des-places-de-parkings';
const citediaBase='https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/export-api-parking-citedia';
const regionalFeeds={
 'Rennes Citédia':citediaBase+'/records?limit=100',
 Orléans:'https://data.orleans-metropole.fr/api/explore/v2.1/catalog/datasets/om-mobilite-parcs-stationnement/records?limit=100',
 'La Rochelle':'./larochelle.json',
 Poitiers:'https://data.grandpoitiers.fr/data-fair/api/v1/datasets/mobilites-stationnement-des-parkings-en-temps-reel/lines?size=100',
 Grenoble:'https://data.mobilites-m.fr/api/dyn/parking/json',
 Aubagne:ampBase+'/records?limit=100',
 'Sénas':ampBase+'/records?limit=100',
 Cassis:ampBase+'/records?limit=100',
 'La Ciotat':ampBase+'/records?limit=100',
 'Aix-en-Provence':ampBase+'/records?limit=100',
 Marseille:ampBase+'/records?limit=100',
 Lille:'https://data.lillemetropole.fr/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=mel_mobilite_et_transport:parking&outputFormat=application/json&srsName=EPSG:4326',
 Lyon:'https://download.data.grandlyon.com/files/rdata/lpa_mobilite.donnees/parking_temps_reel.json',
 Rennes:'https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=100',
 Strasbourg:'https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/occupation-parkings-temps-reel/records?limit=100'
};
const regionalPause=new Map();
// Limiter les dates aberrantes sans réduire les pauses de plusieurs jours à 15 minutes.
const maxQuotaDelay=7*86400000;
function quotaError(retryAt){
 return Object.assign(Error('quota'),{retryAt});
}
function pausedUntil(city){
 const key='parklibre.quota.v1:'+city;
 let until=regionalPause.get(city)||0;
 try{
  const saved=Number(localStorage.getItem(key));
  if(saved>Date.now()&&saved<=Date.now()+maxQuotaDelay)until=Math.max(saved,until);
  else if(saved)localStorage.removeItem(key);
 }catch{} // Storage can be disabled.
 return until;
}
async function verifyRegionalResponse(city,response){
 if(response.status===429){
  const limit=await response.json().catch(()=>({}));
  const reset=Date.parse(limit?.reset_time);
  const now=Date.now();
  const retry=response.headers?.get('Retry-After');
  const stamp=/^\d+$/.test(retry)?now+Number(retry)*1000:Date.parse(retry);
  const deadline=Math.max(...[stamp,reset,pausedUntil(city)].filter(t=>Number.isFinite(t)&&t>now),0);
  const until=deadline?Math.min(deadline,now+maxQuotaDelay):now+900000;
  regionalPause.set(city,until);
  try{localStorage.setItem('parklibre.quota.v1:'+city,String(until))}catch{}
  throw quotaError(until);
 }
 if(!response.ok)throw Error('HTTP '+response.status);
}
// INSEE and commune centres: geo.api.gouv.fr/departements/45/communes, 2026-12-15.
export const orleansTowns={
 Olivet:['45232',47.8559,1.8913],
 'Fleury-les-Aubrais':['45147',47.9449,1.9223],
 'La Chapelle-Saint-Mesmin':['45075',47.8861,1.8324],
 'Saint-Jean-de-Braye':['45284',47.9216,1.9695],
 'Saint-Jean-de-la-Ruelle':['45285',47.9101,1.872]
};
export function lilleInventory(){return siteInventory('Lille')}
export function siteInventory(city){
 if(!Object.hasOwn(fallbackSites,city))return [];
 return Object.entries(fallbackSites[city]).map(([id,[name,lat,lon]])=>({
  id:city+':'+id,name,location:{lat,lon},inventoryDate:city==='Rennes'?'14/12/2026':'15/12/2026',inventoryOnly:true,updatedAt:null,status:'unknown',capacity:null,free:null
 }));
}

export function loadRegional(city,fetcher=fetch){
 const town=Object.hasOwn(orleansTowns,city)?orleansTowns[city]:null;
 if(town)city='Orléans';
 return Promise.allSettled([(async()=>{
  const quotaCity=Object.hasOwn(ampCities,city)?'Marseille':city;
  const until=pausedUntil(quotaCity);
  if(until>Date.now())throw quotaError(until);
  let processed=NaN;
  if(city==='Rennes Citédia'){
   const meta=await fetcher(citediaBase,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(6000)});
   await verifyRegionalResponse(quotaCity,meta);
   const stamp=(await meta.json()).metas?.default?.data_processed;
   if(typeof stamp==='string'&&/(Z|[+-]\d\d:\d\d)$/.test(stamp))processed=Date.parse(stamp);
  }
  const response=await fetcher(regionalFeeds[city],{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(10000)});
  await verifyRegionalResponse(quotaCity,response);
  const doc=await response.json();
  if(city==='Grenoble'){
   const now=Date.now();
   if(!doc||typeof doc!=='object'||Array.isArray(doc))throw Error('Flux invalide');
   const ids=Object.keys(grenobleSites);
   if(!ids.some(id=>doc[id]&&typeof doc[id]==='object'))throw Error('Inventaire absent');
   const sites=ids.map(id=>normalizeRegional(city,{...doc[id],id},now));
   if(ids.some(id=>!doc[id])||Object.keys(doc).some(id=>id.startsWith('38185-P-')&&!Object.hasOwn(grenobleSites,id)))sites.partial=true;
   return sites;
  }
  if(Object.hasOwn(ampCities,city)){
   const meta=await fetcher(ampBase,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(8000)});
   await verifyRegionalResponse(quotaCity,meta);
   processed=Date.parse((await meta.json()).metas?.default?.data_processed);
  }
  if(city==='Lille'&&typeof doc.timeStamp==='string'&&/(Z|[+-]\d\d:\d\d)$/.test(doc.timeStamp))processed=Date.parse(doc.timeStamp);
  // HTTP Date is optional under CORS. Use only as an upper bound, never as the measurement.
  if(city==='Strasbourg'){
   const sent=Date.parse(response.headers?.get?.('Date'));
   if(Number.isFinite(sent))processed=sent+999;
  }
  const raw=city==='Lyon'?doc:city==='Lille'?doc.features:doc.results;
  const total=city==='Lille'?doc.numberMatched:city==='Poitiers'?doc.total:doc.total_count;
  if(Array.isArray(raw)&&raw.length===0&&(total===0||city==='Lyon'))throw Error('Flux vide');
  if(!Array.isArray(raw)||!raw.length||(city!=='Lyon'&&total!==raw.length))throw Error('Flux incomplet');
  const rows=raw.filter(r=>!r||!Object.hasOwn(ampCities,city)||r.commune===ampCities[city]).map(r=>r&&normalizeRegional(city,r,Date.now(),processed));
  const counts=new Map();
  for(const r of rows)if(r)counts.set(r.id,(counts.get(r.id)||0)+1);
  const unique=rows.filter(r=>r&&counts.get(r.id)===1);
  if(!unique.length)throw Error('Identifiants ambigus');
  if(unique.length!==rows.length)unique.partial=true;
  if(city==='Poitiers'){
   unique.unlocated=raw.filter(r=>r&&!r._geopoint&&typeof r.Nom==='string').map(r=>r.Nom);
  }
  // Only supplement a feed with overlapping IDs. Never join inventories by name.
  if(Object.hasOwn(fallbackSites,city)){
   const inventory=siteInventory(city);
   const present=new Set(unique.map(p=>p.id));
   if(inventory.some(site=>present.has(site.id))){
    // An explicitly listed but unlocated or ambiguous site stays excluded.
    for(const r of raw){
     const key=city==='Lille'?r?.properties?.id:city==='Poitiers'?r?.Id:
      city==='Strasbourg'?r?.idsurfs:r?.idparc;
     if(key!=null)present.add(city+':'+key);
    }
    for(const site of inventory){
     if(present.has(site.id))continue;
     unique.push(site);
     unique.partial=true;
    }
   }
  }
  if(town){
   // Deduplicate across the whole feed before applying municipal boundaries.
   const ids=new Set(raw.filter(r=>r?.insee===town[0]).map(r=>r.id_equipement));
   const subset=unique.filter(r=>ids.has(r.id.slice('Orléans:'.length)));
   if(!subset.length)throw Error('Commune absente du flux');
   if(unique.partial)subset.partial=true;
   return subset;
  }
  return unique;
 })()]);
}

// Competition ranks. Only available sites contribute to each rank.
// Straight-line proxy at 4.5 km/h, not a pedestrian route.
export function walkMinutes(meters){
 return Number.isFinite(meters)&&meters>=0?Math.ceil(meters/75):null;
}
export function scoreEntries(entries,usePrice,preferWalking=false){
 for(const a of entries)a.score=0;
 const metrics=[a=>a.route?.seconds??a.route?.distance??a.d,a=>-a.p.free];
 // One rank per criterion. Avoid rewarding negligible differences between poll times.
 const now=Date.now();
 if(entries.some(a=>a.p.status==='available')&&entries.every(a=>a.p.status!=='available'||Number.isFinite(a.p.time))){
  metrics.push(a=>Math.min(2,Math.floor((now-a.p.time)/300000)));
 }
 if(usePrice)metrics.push(a=>Number(a.price));
 for(const metric of metrics){
  const sorted=entries.slice().sort((a,b)=>metric(a)-metric(b));
  let previous,seen=0,rank=0;
  for(const a of sorted){
   const value=metric(a);
   if(value!==previous){rank=seen;previous=value}
   a.score+=rank*(preferWalking&&metric===metrics[0]?2:1);
   if(a.p.status==='available')seen++;
  }
 }
}

// Candidats déjà filtrés et triés par score. Ne pas modifier les tris explicites.
export function fresherChoice(sorted,now=Date.now()){
 const first=sorted[0];
 if(!first||first.p.status!=='available'||!(now-first.p.time>=600000&&now-first.p.time<=900000))return null;
 const walking=Number.isFinite(first.route?.seconds);
 return sorted.find(a=>{
  const age=now-a.p.time;
  if(a.p.status!=='available'||!(age>=0&&age<300000)||a.score>first.score+1)return false;
  if(!(a.p.free>=Math.min(5,first.p.free)))return false;
  if(first.price!=null&&!(a.price!=null&&a.price<=first.price))return false;
  return walking?Number.isFinite(a.route?.seconds)&&a.route.seconds<=first.route.seconds+180:
   !Number.isFinite(a.route?.seconds)&&a.d<=first.d+200;
 })??null;
}

// Compare only like-for-like measurements from the current filtered list.
export function liveDifferences(entry, first) {
 if(!first || first===entry || [entry,first].some(x=>x.p.status!=='available'))return [];
 const parts=[];
 if([entry.price,first.price].every(n=>Number.isFinite(n)&&n>=0)){
  const cents=Math.round(entry.price*100)-Math.round(first.price*100);
  if(cents)parts.push((Math.abs(cents)/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})+(cents<0?' de moins':' de plus'));
 }
 if(Boolean(entry.route)===Boolean(first.route)){
  const minutes=entry.route?.minutes-first.route?.minutes;
  if(Number.isFinite(minutes)&&minutes)parts.push(Math.abs(minutes)+' min de marche en '+(minutes<0?'moins':'plus'));
  const meters=Math.round((entry.route?.distance??entry.d)-(first.route?.distance??first.d));
  if(Number.isFinite(meters)&&meters)parts.push(Math.abs(meters)+' m '+(meters<0?'plus près':'plus loin')+(entry.route?' à pied':' à vol d’oiseau'));
 }
 const delta=entry.p.free-first.p.free;
 if(delta&&[entry.p.free,first.p.free].every(n=>Number.isSafeInteger(n)&&n>0)){
  parts.push(Math.abs(delta)+(Math.abs(delta)===1?' place':' places')+(delta>0?' de plus':' de moins'));
 }
 return parts;
}
