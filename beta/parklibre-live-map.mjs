import {fresherChoice,liveDifferences,measurementTime,scoreEntries,walkMinutes} from './parklibre-live.mjs?v=216flux';
import {nightSites} from './live-rates.mjs?v=101quick';
// Annuaires municipaux et fiches des exploitants vérifiés le 18 décembre 2026.
const providers=new Map([
 ['Marseille',['EFFIA','https://www.effia.com/parking/']],
 ['Rennes Citédia',['C-Park','https://www.c-park.fr/parking/']],
 ['Strasbourg',['Parcus','https://www.parcus.com/parkings/']],
 ['Lille',['EFFIA','https://www.effia.com/parking/']],
 ['bordeaux',['METPARK','https://www.mtpk.fr/parking/']],
 ['Poitiers',['Grand Poitiers','https://www.grandpoitiers.fr/au-quotidien/deplacements/se-stationner-dans-les-parkings-de-poitiers/liste-des-parkings#c22283']]
]);
const verifiedSites=new Map([
 ["Marseille:Monthyon@43.290933678662,5.3752835750873", ["Monthyon", "parking-marseille-monthyon-effia", 43.290933678662, 5.3752835750873]],
 ["Marseille:Baret Saint-Ferreol@43.29176415,5.379313044", ["Baret Saint-Ferreol", "parking-marseille-baret-effia", 43.29176415, 5.379313044]],
 ["Marseille:Cours Julien@43.293540005612,5.3832685947418", ["Cours Julien", "parking-marseille-cours-julien-effia", 43.293540005612, 5.3832685947418]],
 ["Marseille:Gambetta@43.299009952998,5.3831022977829", ["Gambetta", "parking-marseille-gambetta-effia", 43.299009952998, 5.3831022977829]],
 ["Marseille:Corderie@43.290178145014,5.3691279888153", ["Corderie", "parking-marseille-corderie-effia", 43.290178145014, 5.3691279888153]],
 ["Rennes Citédia:1503", ["Colombier", "parking-colombier/", 48.10476254246226, -1.6786245223418863]],
 ["Rennes Citédia:4765", ["Gare-Sud", "gare-sud/", 48.10217565565667, -1.6727864239904116]],
 ["Rennes Citédia:2", ["Chezy-Dinan", "parking-chezy-dinan/", 48.11366158304597, -1.686105588634842]],
 ["Rennes Citédia:4915", ["Hoche", "parking-hoche/", 48.1152366677876, -1.6770490451168616]],
 ["Rennes Citédia:598", ["Kennedy", "parking-kennedy-villejean/", 48.12082976009738, -1.7097687721215509]],
 ["Rennes Citédia:5066", ["Lices", "parking-les-lices/", 48.112673686342674, -1.683072154573685]],
 ["Rennes Citédia:597", ["De Gaulle-Gare", "parking-de-gaulle-gare/", 48.10623520518354, -1.676050017133773]],
 ["Rennes Citédia:6925", ["Hotel Dieu", "hotel-dieu/", 48.11808445473859, -1.6804719095649794]],
 ["Rennes Citédia:5011", ["Kleber", "parking-kleber/", 48.11078384526577, -1.673617959020907]],
 ["Rennes Citédia:74", ["Arsenal", "parking-arsenal/", 48.10509175413414, -1.6861234986967464]],
 ["Poitiers:0", ["BLOSSAC TISON", "", 46.57505317559496, 0.337126307915689]],
 ["Poitiers:1", ["NOTRE DAME", "", 46.58349874703973, 0.3450022616476489]],
 ["Poitiers:2", ["HOTEL DE VILLE", "", 46.5793235337795, 0.3385507838016221]],
 ["Poitiers:3", ["THEATRE", "", 46.58383455409422, 0.33779491061805567]],
 ["Poitiers:9", ["GARE TOUMAI", "", 46.58358353103216, 0.3348348830917244]],
 ["Poitiers:12", ["PALAIS DE JUSTICE", "", 46.58595804860371, 0.3512954265806957]],
 ["Lille:LIL0001", ["République", "parking-effia-lille-republique-beaux-arts", 50.6310274343908, 3.06272406077835]],
 ["Lille:LIL0005", ["Lille Flandres", "parking-effia-gare-de-lille-flandres", 50.6348364543564, 3.07243273529372]],
 ["Lille:LIL0009", ["Opéra", "parking-effia-lille-opera", 50.6393046764454, 3.0665484219941]],
 ["Lille:LIL0014", ["Nouveau Siècle", "parking-lille-nouveau-siecle-effia", 50.63730545319, 3.05939676781771]],
 ["bordeaux:221", ["Huit Mai 45", "parking-8-mai-1945/", 44.8362853, -0.5857737]],
 ["bordeaux:220", ["Centre Commercial Meriadeck", "parking-centre-commercial-meriadeck/", 44.8391646, -0.5839712]],
 ["bordeaux:593", ["Grand Parc", "parking-grand-parc/", 44.8631962, -0.5785125]],
 ["bordeaux:225", ["Republique", "parking-republique/", 44.8345879, -0.5800428]],
 ["bordeaux:231", ["Porte De Bordeaux", "parking-porte-de-bordeaux/", 44.8330679, -0.5978106]],
 ["bordeaux:222", ["Gambetta", "parking-gambetta/", 44.8400091, -0.5830064]],

 ["Strasbourg:1375_DEP_1", ["Parking Austerlitz", "austerlitz", 48.57796, 7.7518]],
 ["Strasbourg:1385_DEP_11", ["Parking P2 Sebastopol", "halles-p2-sebastopol", 48.58679, 7.74215]],
 ["Strasbourg:1382_DEP_8", ["Parking Gare Wodli", "wodli", 48.58738, 7.73677]],
 ["Strasbourg:1383_DEP_9", ["Parking Gutenberg", "gutenberg", 48.58156, 7.74828]],
 ["Strasbourg:1390_DEP_16", ["Parking Centre historique Petite France", "centre-historique-petite-france", 48.5792, 7.73526]],
 ["Strasbourg:1377_DEP_3", ["Parking Bateliers", "bateliers", 48.581, 7.75605]],
 ["Strasbourg:1386_DEP_12", ["Parking P3 Wilson", "halles-p3-wilson", 48.58796, 7.74015]],
 ["Strasbourg:2413_DEP_59", ["Parking Coubertin", "coubertin", 48.60022, 7.76834]],
 ["Strasbourg:1378_DEP_4", ["Parking Centre Opéra Broglie", "opera-broglie", 48.58569, 7.74927]],
 ["Strasbourg:1703_DEP_27", ["P1 Esplanade - Centre commercial", "p1-esplanade-centre-commercial", 48.5775, 7.77159]],
]);
// Grilles voiture METPARK consultées le 18/12/2026. Centimes par quart d'heure.
const metparkRates=new Map([
 ['bordeaux:225',['Republique',44.83459,-0.58004,80,'republique',120]],
 ['bordeaux:222',['Gambetta',44.84001,-0.58301,80,'gambetta',120]],
 ['bordeaux:216',['Victoire',44.83103,-0.57190,80,'victoire',120]],
 ['bordeaux:231',['Porte De Bordeaux',44.83307,-0.59781,70,'porte-de-bordeaux',150]],
 ['bordeaux:221',['Huit Mai 45',44.83629,-0.58577,80,'8-mai-1945',120]],
 ['bordeaux:593',['Grand Parc',44.86320,-0.57851,70,'grand-parc',150]],
 ['bordeaux:215',['Victor Hugo',44.83513,-0.57215,80,'victor-hugo',105]]
]);
const parkingClock=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',weekday:'short'});
// Renouveler chaque ville indépendamment après contrôle de ses grilles.
// C-Park, fiches consultées le 22/12/2026. Révision interne après janvier.
const januarySites=new Set(['1503','4765','2','4915','5066','597','6925','5011','74'].map(id=>'Rennes Citédia:'+id));
const januaryStart=Date.parse('2027-01-01T00:00:00+01:00');
const rateExpiry={
 Nantes:Date.parse('2027-02-01T00:00:00+01:00'),
 'Orléans':Date.parse('2027-02-01T00:00:00+01:00'),
 'Fleury-les-Aubrais':Date.parse('2027-01-01T00:00:00+01:00'),
 'La Rochelle':Date.parse('2027-01-01T00:00:00+01:00'),
 Grenoble:Date.parse('2027-01-01T00:00:00+01:00'),
 Marseille:Date.parse('2027-01-01T00:00:00+01:00'),
 Lyon:Date.parse('2027-01-01T00:00:00+01:00'),
 'Rennes Citédia':Date.parse('2027-02-01T00:00:00+01:00'),
 Bordeaux:Date.parse('2027-02-01T00:00:00+01:00'),
 Strasbourg:Date.parse('2027-01-01T00:00:00+01:00'),
 Lille:Date.parse('2027-01-01T00:00:00+01:00'),
 Poitiers:Date.parse('2027-01-01T00:00:00+01:00')
};
// Le départ prévu avance à chaque changement de minute, même sans nouveau relevé.
export function budgetSummary(entries,limit,city,end){
 const unknown=entries.filter(a=>a.price==null).length;
 const over=entries.filter(a=>a.price!=null&&a.price>limit).length;
 const parts=[];
 if(over)parts.push(over+' hors budget');
 if(unknown){
  parts.push(unknown+(unknown===1?' tarif inconnu':' tarifs inconnus'));
  if(end>=rateExpiry[city])parts.push('Grille non validée jusqu’à la fin du séjour.');
 }
 return parts.length?' · '+parts.join(' · '):'';
}
export function tariffNotice(city,end,now=Date.now()){
 const limit=rateExpiry[city];
 if(now>=limit || end>=limit){
  const date=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'}).format(limit);
  return (now>=limit?'Tarifs en attente de vérification.':'La grille ne couvre pas toute la durée choisie.')+
   ' Prix masqués pour les séjours se terminant à partir du '+date+' (heure de Paris).';
 }
 return '';
}
export function nextTariffCheck(city,now){
 const end=rateExpiry[city];
 return now<end?Math.min(end,now+60000-now%60000):Infinity;
}
export function metparkPrice(p,minutes,stay,now=Date.now()){
 const rate=metparkRates.get(p.id);
 if(!rate||!p.operatorUrl?.startsWith('https://www.mtpk.fr/')||rate[0]!==p.name||
    !(Math.abs(p.coords?.[0]-rate[1])<0.001&&Math.abs(p.coords?.[1]-rate[2])<0.001))return null;
 if(!Number.isInteger(minutes)||minutes<=0||minutes>660||minutes%15||!stay||stay.error||stay.holiday||stay.clockChange||
    !(now>=Date.parse('2026-12-18T11:15:00Z')&&stay.start>=now&&stay.end<rateExpiry.Bordeaux&&stay.end-stay.start===minutes*60000))return null;
 const parts=Object.fromEntries(parkingClock.formatToParts(stay.start).map(x=>[x.type,x.value]));
 const start=Number(parts.hour)*60+Number(parts.minute);
 const end=start+minutes;
 // METPARK 2026/05/04P, annexes p. 1 et 4. La rectification ne vise que Mériadeck.
 if(stay.start<januaryStart&&stay.end>=januaryStart)return null;
 if(p.id==='bordeaux:593'&&(/^(sam|dim)/.test(parts.weekday)||(end>=1440&&parts.weekday.startsWith('ven'))))return null;
 if(stay.start>=januaryStart){
  const centre=p.id==='bordeaux:231'||p.id==='bordeaux:593';
  const units=minutes/15;
  if(centre)return minutes<=480?units*70/100:null;
  if(start>=1200||start<420){
   if(end>(start>=1200?1860:420))return null;
   if(minutes>120)return 7;
  }else if(end>1200)return null;
  if(minutes>480)return null;
  return (Math.min(units,12)*90+Math.max(0,units-12)*60)/100;
 }
 // Forfait strictement au-delà du seuil de la fiche, en minutes.
 if(start>=1200||start<420){
  const closing=start>=1200?1440+420:420;
  return end<=closing&&minutes>rate[5]?7:null;
 }
 if(end>1200||minutes>480)return null;
 const units=minutes/15;
 return (Math.min(units,12)*rate[3]+Math.max(0,units-12)*60)/100;
}
// Parcus, voiture sans abonnement, 18/12/2026. Fin de tranche en minutes et centimes par quart.
const parcusBands=new Map([
 ['austerlitz',[[180,50],[480,40],[780,20]]],
 ['bateliers',[[180,50],[480,40],[780,20]]],
 ['halles-p2-sebastopol',[[120,50],[480,40],[780,20]]],
 ['halles-p3-wilson',[[120,50],[480,40],[780,20]]],
 ['wodli',[[30,0],[45,180],[120,60],[240,50],[360,40],[780,20]]],
 ['centre-historique-petite-france',[[30,0],[120,50],[300,40],[780,10]]],
 ['gutenberg',[[780,80]]],
 ['opera-broglie',[[780,80]]],
 ['coubertin',[[240,40],[780,30]]],
 ['p1-esplanade-centre-commercial',[[90,40],[180,30],[840,10]]]
]);
// EFFIA Lille : uniquement les durées publiées sans réservation, en centimes.
const lilleDurations=[15,30,60,180,360];
const lilleRates=new Map([
 ['Lille:LIL0001',[90,160,210,700,1340]],
 ['Lille:LIL0009',[100,170,210,620,1240]],
 ['Lille:LIL0014',[100,170,210,570,1010]]
]);
function localStart(p,minutes,stay,now){
 if(p.conflict||!Number.isInteger(minutes)||minutes<=0||(!/^(Poitiers|Lyon|Grenoble|La Rochelle|Orléans):/.test(p.id)&&minutes%15)||
    !stay||stay.error||stay.holiday||stay.clockChange||
    !(now>=Date.parse('2026-12-18T11:37:00Z')&&stay.start>=now&&stay.end<rateExpiry[p.id.split(':')[0]]&&stay.end-stay.start===minutes*60000))return null;
 const parts=Object.fromEntries(parkingClock.formatToParts(stay.start).map(x=>[x.type,x.value]));
 return Number(parts.hour)*60+Number(parts.minute);
}
const poitiersSource='https://www.grandpoitiers.fr/au-quotidien/deplacements/se-stationner-dans-les-parkings-de-poitiers/informations-sur-la-gamme-tarifaire-des-parkings-de-grand-poitiers';
export function poitiersPrice(p,minutes,stay,now=Date.now()){
 if(!/^Poitiers:[01239]$/.test(p.id)||!verifiedSite(p)||minutes>480||now<Date.parse('2026-12-18T12:17Z'))return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null||start<480||start+minutes>1140)return null;
 const day=parkingClock.formatToParts(stay.start).find(part=>part.type==='weekday').value;
 if(day.startsWith('sam')){
  if(p.id==='Poitiers:9'||minutes>90)return null;
  return 0;
 }
 if(day.startsWith('dim'))return null;
 const units=Math.ceil(minutes/15);
 const [first,second,last]=p.id==='Poitiers:1'?[40,100,40]:[50,40,30];
 return (Math.min(units,12)*first+Math.min(Math.max(units-12,0),4)*second+Math.max(units-16,0)*last)/100;
}
// C-Park et export Citédia du 18/12/2026, en centimes. Aucun tarif mixte.
export function rennesPrice(p,minutes,stay,now=Date.now()){
 if(!p.id.startsWith('Rennes Citédia:')||now<Date.parse('2026-12-18T14:07Z'))return null;
 const site=verifiedSite(p);
 if(!site)return null;
 if(stay?.end>=januaryStart&&(!januarySites.has(p.id)||stay.start<januaryStart))return null;
 const start=localStart(p,minutes,stay,now);
 const index=[15,30,60,90,120,180,240].indexOf(minutes);
 if(start===null||index<0)return null;
 const end=start+minutes;
 if(site[0]==='Kennedy'){
  // Les deux sources divergent après la première heure.
  return start>=480&&end<=1200&&minutes<=60?[0,0,70][index]/100:null;
 }
 const gare=site[0]==='Gare-Sud',arsenal=site[0]==='Arsenal';
 if(start>=420&&end<=1260){
  const rates=gare?[70,140,280,420,560,800,1040]:arsenal?[30,60,120,180,240,360,480]:[60,120,240,340,440,640,840];
  return rates[index]/100;
 }
 if(end<=420||(start>=1260&&end<=1860))return minutes/15*(gare?40:arsenal?20:30)/100;
 return null;
}
// LPA, plaquette du 1er octobre 2026. Centimes par quart d'heure commencé.
const lyonSource='https://www.lpa.fr/wp-content/uploads/2026/10/LPA26_PLAQUETTE-TARIFS26_OCT_BAT3-web.pdf';
const lyonRates=new Map([
 ["Lyon:LPA0737", ["Parking LPA Bonnel Servient", 45.76178, 4.84847, 80]],
 ["Lyon:LPA0751", ["Parking LPA Fosse aux Ours", 45.75714, 4.84052, 80]],
 ["Lyon:LPA0731", ["Parking LPA République", 45.76011, 4.83689, 85]],
 ["Lyon:LPA0702", ["Parking LPA Cordeliers", 45.764463, 4.837211, 85]],
 ["Lyon:LPA0732", ["Parking LPA Célestins", 45.75992, 4.83087, 85]],
 ["Lyon:LPA0752", ["Parking LPA Hôtel de Ville Villeurbanne", 45.76618, 4.87877, 80]],
 ["Lyon:LPA0768", ["Parking LPA Marché Gare - La Confluence", 45.741054, 4.823733, 80]],
 ["Lyon:LPA0703", ["Parking LPA Les Halles", 45.76287, 4.85133, 80]],
 ["Lyon:LPA0701", ["Parking LPA Saint Antoine", 45.764326, 4.831946, 85]],
 ["Lyon:LPA0724", ["Parking LPA Antonin Poncet", 45.75653, 4.83587, 85]],
 ["Lyon:LPA0738", ["Parking LPA Croix Rousse", 45.78162, 4.83287, 80]],
 ["Lyon:LPA0764", ["Parking LPA Hôtel de Ville", 45.768522, 4.83773, 85]],
 ["Lyon:LPA0749", ["Parking LPA Cité Internationale P0", 45.7841, 4.8501, 80]],
 ["Lyon:LPA0758", ["Parking LPA Cité Internationale P2", 45.785853, 4.856708, 80]],
 ["Lyon:LPA0754", ["Parking LPA Tony Garnier", 45.729445, 4.822946, 85]],
 ["Lyon:LPA0755", ["Parking LPA Gros Caillou", 45.7747, 4.833557, 80]],
 ["Lyon:LPA0729", ["Parking LPA Terreaux", 45.767543, 4.832217, 85]],
 ["Lyon:LPA0759", ["Parking LPA Grolée", 45.76308, 4.83654, 85]],
 ["Lyon:LPA0740", ["Parking LPA Berthelot", 45.74617, 4.83638, 80]],
]);
export function lyonPrice(p,minutes,stay,now=Date.now()){
 const site=lyonRates.get(p.id);
 if(!site||site[0]!==p.name||now<Date.parse('2026-12-18T14:15Z')||
    !(Math.abs(p.coords?.[0]-site[1])<0.001&&Math.abs(p.coords?.[1]-site[2])<0.001))return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null)return null;
 const evening=p.id==='Lyon:LPA0749'?1140:1200;
 const end=start+minutes;
 const cents=Math.ceil(minutes/15)*site[3];
 if(start>=540&&end<=evening)return cents/100;
 if(end<=540||(start>=evening&&end<=1980))return Math.min(cents,site[3]===85?770:720)/100;
 return null;
}
// Orléans Gestion, grilles 2026. Le groupe 3 correspond aux deux parcs de la gare des Aubrais.
const orleansSites=new Map([
 ["Orléans:0c147f8f-2072-4758-9c4f-0e445302190f", ["Halles Châtelet", 47.8985062, 1.9060689, 1]],
 ["Orléans:bcda6d19-39f5-4e8b-9eac-e3c896c6b0c2", ["Médiathèque", 47.9066841, 1.8999696, 2]],
 ["Orléans:c41e3f53-c1f4-4f5c-8584-69a7b3427a64", ["Carmes", 47.9011352, 1.900785, 2]],
 ["Orléans:6b7426a0-9fea-4422-8037-81d066b72ed9", ["Hôtel de Ville", 47.903311, 1.910044, 1]],
 ["Orléans:1827fec0-d6c6-4bae-b479-c4cc195fac9a", ["Saint-Paul", 47.89961260585062, 1.901363663373761, 2]],
 ["Orléans:ec71875d-789d-4e50-a0c5-e0ec024716b3", ["Cheval Rouge", 47.900263836282605, 1.9024776386922277, 1]],
 ["Orléans:a1f39854-7dfd-4dae-a575-ac9d2655bc05", ["Gare des Aubrais - enclos", 47.926092, 1.908697, 3]],
 ["Orléans:41d1350d-6dd7-48c3-8021-a35629cbdea8", ["Cathédrale", 47.901405, 1.910913, 1]],
 ["Orléans:25c683ac-75d0-4ea7-89fd-9367db8dba2a", ["Gare des Aubrais - ouvrage", 47.9260053, 1.9082201, 3]],
 ["Orléans:c00c7d65-8ae0-4d8c-87d8-395fb24b04e0", ["Münster", 47.910992, 1.905502, 1]],
 ["Orléans:ffdb5371-fe38-4204-b8ad-23dfdb9e76a6", ["Halles Charpenterie", 47.898559873206025, 1.909292707758393, 1]],
]);
const orleansSource='https://www.stationnement-orleans.fr/stationnement-dans-les-parkings/tarif-horaire/';
const thursdaySource='https://www.stationnement-orleans.fr/2026/11/27/une-heure-de-stationnement-offerte-tous-les-jeudis-dans-les-parkings-carmes-et-hotel-de-ville/';
const orleansDay=[
 [],
 [0,70,140,200,260,320,380,440,500,550,600,650,700,750,790,820,830],
 [0,60,120,170,220,270,320,370,420,470,520,570,620,670,720,750,780,810,830]
];
export function orleansPrice(p,minutes,stay,now=Date.now()){
 const site=orleansSites.get(p.id);
 if(!site||site[0]!==p.name||now<Date.parse('2026-12-18T16:24Z')||
    !(Math.abs(p.coords?.[0]-site[1])<0.001&&Math.abs(p.coords?.[1]-site[2])<0.001))return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null)return null;
 const end=start+minutes,group=site[3],units=Math.ceil(minutes/15);
 const thursday=['Hôtel de Ville','Carmes'].includes(p.name)&&
  parkingClock.formatToParts(stay.start).some(x=>x.type==='weekday'&&x.value.startsWith('jeu'));
 if(thursday)return minutes<=60&&end<1440?0:null;
 if(stay.end>=Date.parse('2027-01-01T00:00:00+01:00'))return null;
 if(group===3){
  if(minutes<30)return 0;
  if(minutes>=720)return null;
  return (Math.min(units,21)*20+Math.max(0,units-21)*10)/100;
 }
 if(p.name!=='Saint-Paul'){
  if(end<=300||start>=1080&&end<=1740)return p.name==='Münster'&&minutes<30?null:3;
  if(start<300||end>1080)return null;
 }
 if(p.name==='Münster'&&minutes<30)return 0;
 if(minutes>480)return null;
 const rates=orleansDay[group],last=rates.length-1;
 return (rates[Math.min(units,last)]+Math.max(0,units-last)*10)/100;
}
// Simulateur municipal de décembre 2026, voiture hors abonnement Yélo.
const rochelleSource='https://www.larochelle.fr/vie-quotidienne/stationnement/stationnement-parkings';
const rochelleSites=new Map([
 ["La Rochelle:17300-P-002", ["Jean Moulin", 46.1536174, -1.1406937]],
 ["La Rochelle:17300-P-003", ["Encan 1", 46.151382, -1.1498269]],
 ["La Rochelle:17300-P-004", ["Vieux-Port Ouest", 46.1555279, -1.1565183]],
 ["La Rochelle:17300-P-005", ["Verdun (surface)", 46.1627085, -1.1541917]],
 ["La Rochelle:17300-P-007", ["Verdun", 46.1625275, -1.1533092]],
 ["La Rochelle:17300-P-008", ["Vieux-Port Sud", 46.154343, -1.149352]],
 ["La Rochelle:17300-P-010", ["Maubec", 46.1577984, -1.143707]],
 ["La Rochelle:17300-P-012", ["Les Salines", 46.1551465, -1.13871]],
 ["La Rochelle:17300-P-013", ["Cacaud", 46.1634896, -1.1470762]],
 ["La Rochelle:17300-P-014", ["Encan 2", 46.1491434, -1.150546]],
]);
const rochelleDay=new Map([[90,110],[120,190],[150,270],[180,350],[240,470]]);
export function rochellePrice(p,minutes,stay,now=Date.now()){
 const site=rochelleSites.get(p.id);
 if(!site||site[0]!==p.name||now<Date.parse('2026-12-18T16:12Z')||
    !(Math.abs(p.coords?.[0]-site[1])<0.001&&Math.abs(p.coords?.[1]-site[2])<0.001))return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null)return null;
 const end=start+minutes;
 const underground=['007','008'].includes(p.id.slice(-3));
 if(minutes<=60)return 0;
 if(start>=480&&end<=(underground?1140:1200)){
  if(minutes===420)return underground?7.1:7.2;
  if(minutes===480)return underground?7.9:8;
  return rochelleDay.has(minutes)?rochelleDay.get(minutes)/100:null;
 }
 if(!underground)return (end<=480||start>=1200&&end<=1920)?0:null;
 // La soirée est rattachée au jour où elle commence, y compris après minuit.
 const weekday=new Date(stay.start+3600000).getUTCDay();
 const eveningDay=start<360?(weekday+6)%7:weekday;
 if([4,5,6,0].includes(eveningDay)&&(end<=360||start>=1140&&end<=1800)&&[120,180].includes(minutes))return 1;
 return null;
}
// SMMAG, tarifs indicatifs publiés pour 1, 3 et 4 heures.
const grenobleSitesById=new Map([
 ["Grenoble:38185-P-001", ["ESTACADE", 45.18878, 5.716033]],
 ["Grenoble:38185-P-002", ["GARES - EUROPOLE", 45.191959, 5.712008]],
 ["Grenoble:38185-P-003", ["HOCHE - CENTRE", 45.185748, 5.726327]],
 ["Grenoble:38185-P-004", ["SAINTE-CLAIRE LES HALLES", 45.190778, 5.729321]],
 ["Grenoble:38185-P-005", ["NOTRE DAME - MUSÉE", 45.194399, 5.732239]],
 ["Grenoble:38185-P-006", ["MONTORGE - TELEPHERIQUE", 45.191835, 5.725235]],
 ["Grenoble:38185-P-007", ["SAINT-BRUNO", 45.185621, 5.712443]],
 ["Grenoble:38185-P-008", ["VERDUN - PREFECTURE", 45.18897, 5.732018]],
 ["Grenoble:38185-P-009", ["CHAVANT", 45.185612, 5.731463]],
 ["Grenoble:38185-P-010", ["GEANTS", 45.162166, 5.738663]],
 ["Grenoble:38185-P-012", ["STADE - PALAIS DES SPORTS", 45.188365, 5.741289]],
 ["Grenoble:38185-P-013", ["PRESQU'ILE", 45.20445, 5.701214]],
 ["Grenoble:38185-P-014", ["GARES - PALAIS DE JUSTICE", 45.1935, 5.711838]],
 ["Grenoble:38185-P-015", ["VAUCANSON", 45.188401, 5.728358]],
 ["Grenoble:38185-P-016", ["GARE ROUTIERE", 45.194345, 5.713614]],
]);
const grenobleSource='https://data.mobilites-m.fr/api/findType/json?types=parking';
const grenobleOffers='https://www.grenoblealpesmetropole.fr/129-se-garer.htm';
export function grenoblePrice(p,minutes,stay,now=Date.now()){
 const site=grenobleSitesById.get(p.id);
 if(!site||p.name!==site[0]||now<Date.parse('2026-12-18T16:07Z')||
    !(Math.abs(p.coords?.[0]-site[1])<0.001&&Math.abs(p.coords?.[1]-site[2])<0.001))return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null||start+minutes>=1440)return null;
 const day=stay.finish.slice(0,10),id=p.id.slice(-3);
 if(id==='012'&&day<='2026-12-24')return minutes<=180?0:null;
 if(['001','003','004'].includes(id)&&['2026-12-18','2026-12-19'].includes(day)&&start>=1140)return 0;
 if(start<540||start+minutes>1140)return null;
 const index=[60,180,240].indexOf(minutes);
 const rates=id==='009'?[170]:id==='010'?[30,90,120]:[200,700,950];
 return rates[index]===undefined?null:rates[index]/100;
}
// EFFIA Marseille, voiture sans réservation. Durées publiées uniquement.
const marseilleRates=new Map([[15,0],[30,0],[60,240],[180,720],[360,1170],[720,1550]]);
export function marseillePrice(p,minutes,stay,now=Date.now()){
 if(!p.id.startsWith('Marseille:')||!verifiedSite(p)||now<Date.parse('2026-12-18T15:05Z'))return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null||start+minutes>=1440||!marseilleRates.has(minutes))return null;
 return marseilleRates.get(minutes)/100;
}
export function lillePrice(p,minutes,stay,now=Date.now()){
 const cents=lilleRates.get(p.id)?.[lilleDurations.indexOf(minutes)];
 if(cents===undefined||!verifiedSite(p))return null;
 const start=localStart(p,minutes,stay,now);
 return start!==null&&start>=420&&start+minutes<=1140?cents/100:null;
}
export function parcusPrice(p,minutes,stay,now=Date.now()){
 if(!p.id.startsWith('Strasbourg:'))return null;
 const slug=verifiedSite(p)?.[1],bands=parcusBands.get(slug);
 if(!bands)return null;
 const start=localStart(p,minutes,stay,now);
 if(start===null||stay.finish?.startsWith('2026-12-26')||
    (stay.start>=Date.parse('2026-12-26T00:00+01:00')&&stay.start<Date.parse('2026-12-27T00:00+01:00')))return null;
 const evening=slug==='p1-esplanade-centre-commercial'?1260:1200;
 const end=start+minutes;
 let forfait=null;
 if(start<420||end>evening){
  if(slug==='wodli')return null;
  if((start>=evening&&end<=1560)||(start<120&&end<=120)){
   forfait=['coubertin','gutenberg','opera-broglie'].includes(slug)?400:200;
  }else if(start>=120&&end<=420){
   forfait=slug==='coubertin'?400:200;
  }else return null;
 }
 let previous=0,cents=0;
 for(const [until,rate] of bands){
  cents+=(Math.min(minutes,until)-previous)/15*rate;
  if(minutes<=until){
   // Pour un court séjour, le forfait et un plafond peuvent donner deux prix différents.
   if(forfait!==null)return cents>=forfait?forfait/100:null;
   return cents/100;
  }
  previous=until;
 }
 return null;
}
function verifiedSite(p){
 const site=verifiedSites.get(p.id);
 if(!site)return null;
 const [name,slug,lat,lon]=site;
 if(p.name?.trim()!==name||!(Math.abs(p.coords?.[0]-lat)<0.001&&Math.abs(p.coords?.[1]-lon)<0.001))return null;
 return site;
}
export function checkParkingUrl(p,online){
 if(!online||p.status!=='unknown'||p.conflict)return null;
 return verifiedUrl(p);
}
function verifiedUrl(p){
 const slug=verifiedSite(p)?.[1];
 if(slug===undefined)return null;
 return providers.get(p.id.split(':')[0])[1]+slug+(p.id.startsWith('Strasbourg:')?'/':'');
}
const sites=nightSites();
// Neuf fiches Naolib du 28/12/2026. Vérification suivante au 1er février.
// Montants en centimes par tranche exacte de dix minutes, sans arrondi de durée.
// Aucune interpolation après 4 h.
const januaryDay=[0,50,90,160,270,310,350,400,460,500,540,560,580,620,670,710,750,760,790,820,840,870,880,890,900];
const januaryNight=[0,70,90,110,120,140,160,180,220,240,250,280,290,310,330,350,360,380,390];
const januaryIds=new Set([4320,284,299,288,1043,134,677,1046,3652].map(id=>'naolib:'+id));
export function nantesJanuary(site,minutes,stay,now=Date.now()){
 if(!januaryIds.has(site?.id)||!stay||stay.error||stay.holiday||stay.clockChange||
    !(stay.start>=januaryStart&&stay.start>=now&&stay.end<rateExpiry.Nantes)||
    !Number.isInteger(minutes)||minutes<=0||minutes%10||stay.end-stay.start!==minutes*60000)return null;
 // En janvier, Paris reste à UTC+1 durant tout le mois.
 const start=((stay.start-januaryStart)/60000)%1440;
 if(start>=8*60&&start+minutes<=19*60){
  if(minutes===480)return 13.20;
  if(minutes===540)return 14;
  return minutes<=240?januaryDay[minutes/10]/100:null;
 }
 if(start<19*60&&start+minutes>8*60||start+minutes>32*60)return null;
 return januaryNight[Math.min(minutes/10,18)]/100;
}
const age=t=>{
 const minutes=Math.floor((Date.now()-t)/60000);
 return !Number.isFinite(minutes)||minutes<0?'Heure inconnue':minutes===0?'À l’instant':'Il y a '+minutes+' min';
};
import {siteInventory,loadNantes,loadBordeaux,loadRegional,orleansTowns} from './parklibre-live.mjs?v=216flux';


const date=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'});
const labels={reported:'Comptage à confirmer',full:'Complet',threshold:'Seuil de saturation atteint',closed:'Fermé',restricted:'Accès restreint',uncounted:'Sans comptage',unknown:'Disponibilité inconnue'};
const expired=p=>!p.invalidClock&&Number.isFinite(p.time)&&Date.now()-p.time>900000;
const expiryWarning=p=>{
 const left=900000-(Date.now()-p.time);
 if(!['available','reported','full'].includes(p.status)||left<0||left>300000)return '';
 return left<60000?'Expiration du relevé dans moins d’une minute':'Expiration du relevé dans 5 min ou moins';
};
const label=p=>p.regressed?'Relevé plus ancien écarté · disponibilité inconnue':p.conflict?'Relevés contradictoires · disponibilité inconnue':expired(p)?'Relevé expiré · disponibilité inconnue':p.time>Date.now()?'Heure future · disponibilité inconnue':p.invalidClock?'Horodatage incohérent · disponibilité inconnue':p.status==='reported'?'Annonce à vérifier · '+p.reported+' places libres':p.status==='available'?p.free+(p.free===1?' place libre':' places libres'):labels[p.status];
const kind=p=>expired(p)&&!p.conflict?'expired':p.status==='reported'?'unknown':['restricted','closed','threshold'].includes(p.status)?'limited':p.status;
const afterPublication=p=>Number.isFinite(p.publicationTime)&&p.time>p.publicationTime;
export function recentReading(p,now=Date.now()){
 if(!Number.isFinite(p.time)||p.invalidClock||p.time>now||now-p.time>900000)return false;
 if(p.status!=='available')return true;
 return !p.conflict&&!p.regressed&&!p.overCapacity&&!afterPublication(p)&&
  Number.isInteger(p.free)&&p.free>0&&!(p.capacity>0&&p.free>p.capacity);
}

const stamp=p=>Number.isFinite(p.time)?date.format(p.time)+' · Paris':'Heure inconnue';
function element(tag,text){
 const node=document.createElement(tag);
 node.textContent=text;
 return node;
}
const clockIcon='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>';
export function groupReading(markers){
 const known=markers.filter(m=>m.options.free!=null);
 const stale=markers.filter(m=>m.options.expired).length;
 const sum=known.reduce((n,m)=>n+m.options.free,0);
 const partial=known.length<markers.length;
 const allExpired=stale===markers.length;
 const showTotal=!partial||sum>0;
 const text=showTotal?(partial?'≥':'')+sum:allExpired?clockIcon:'?';
 let summary=markers.length+' parkings · '+(showTotal?
  (partial?'au moins ':'')+sum+(sum===1?' place libre':' places libres'):'disponibilité inconnue');
 if(stale)summary+=' · '+stale+(stale===1?' relevé expiré':' relevés expirés');
 return {text,summary,allExpired};
}
function icon(type,text){
 return L.divIcon({className:'live-pin '+type,html:String(text),iconSize:[44,40]});
}
// Trois observations au maximum, uniquement pendant la consultation de cette ville.
export function vacancySamples(p,previous,now){
 if(p.status!=='available'||p.invalidClock||p.conflict||p.regressed||
    !Number.isSafeInteger(p.free)||p.free<=0||!Number.isFinite(p.time)||p.time>now||now-p.time>=300000)return [];
 const sample={time:p.time,free:p.free};
 if(!previous||previous.id!==p.id||previous.capacity!==p.capacity||!previous.samples?.length)return [sample];
 const last=previous.samples.at(-1);
 if(last.time===p.time&&last.free===p.free)return previous.samples;
 if(last.time>=p.time||last.free<=p.free)return [sample];
 return [...previous.samples.slice(-2).filter(x=>p.time-x.time<=600000),sample];
}
export function vacancyWarning(p,now=Date.now()){
 if(p?.status!=='available'||p.samples?.length!==3||p.free>5||
    now<p.time||now-p.time>=300000||p.samples[0].free-p.free<3)return '';
 return 'Risque de saturation · de '+p.samples[0].free+' à '+p.free+' places libres en 10 min ou moins.';
}
// Les entrées sont déjà filtrées par budget, rayon et nombre minimal de places.
export function recommendationOrder(mode,usePrice,now=Date.now()){
 const ageBand=a=>Math.floor((now-a.p.time)/300000);
 const travel=a=>a.route?.seconds??a.d;
 return (a,b)=>{
  const fallback=()=>b.p.time-a.p.time||travel(a)-travel(b)||a.p.id.localeCompare(b.p.id);
  if(a.score!==b.score)return a.score-b.score;
  if(a.p.status!=='available'||b.p.status!=='available'||mode==='budget')return fallback();
  const price=usePrice?a.price-b.price:0;
  return ageBand(a)-ageBand(b)||(mode==='walk'?travel(a)-travel(b):0)||
   price||travel(a)-travel(b)||b.p.free-a.p.free||fallback();
 };
}
export function saturationChoice(sorted,now=Date.now()){
 const first=sorted[0];
 if(!vacancyWarning(first?.p,now))return null;
 return sorted.find(a=>{
  const age=now-a.p.time;
  if(a.p.status!=='available'||!(age>=0&&age<300000)||vacancyWarning(a.p,now))return false;
  if(!(a.p.free>first.p.free&&a.score<=first.score+1))return false;
  if(first.price!=null&&!(a.price!=null&&a.price<=first.price))return false;
  if(first.route)return Number.isFinite(a.route?.seconds)&&a.route.seconds<=first.route.seconds+180;
  return !a.route&&a.d<=first.d+200;
 })??null;
}
const backupStatuses=new Set(['full','threshold','closed','restricted','unknown','uncounted']);
export function backupChoices(current,ranked,eligible,now=Date.now()){
 const risk=vacancyWarning(current,now);
 if(!risk&&!backupStatuses.has(current.status))return [];
 const seen=new Set([current.id]);
 return ranked.filter(({p})=>{
  if(seen.has(p.id)||p.status!=='available'||!recentReading(p,now)||!eligible(p))return false;
  if(risk&&(!(p.free>current.free)||!(now>=p.time&&now-p.time<300000)||vacancyWarning(p,now)))return false;
  seen.add(p.id);
  return true;
 }).slice(0,2);
}
const pairMinutes=a=>a.route?.minutes??walkMinutes(a.d);
export function pairSummary(a,b,currency){
 const lines=[];
 if([a.price,b.price].every(n=>Number.isFinite(n)&&n>=0)){
  const cents=Math.round(a.price*100)-Math.round(b.price*100);
  lines.push(cents===0?'Même prix estimé':(cents<0?'A':'B')+' · '+currency.format(Math.abs(cents)/100)+' de moins');
 }else lines.push('Économie inconnue');
 const first=pairMinutes(a),second=pairMinutes(b);
 if(Number.isFinite(first)&&Number.isFinite(second)&&!!a.route===!!b.route){
  const gap=first-second;
  lines.push(gap===0?'Même temps de marche estimé':(gap<0?'A':'B')+' · ≈ '+Math.abs(gap)+' min de marche en moins');
 }
 return lines;
}
// Nantes Métropole, ODbL, 27 Dec 2026. data.nantesmetropole.fr datasets
// 244400404_parkings-publics-nantes[-disponibilites] and 244400404_lieux-stationnement-nantes-metropole.
// Match location then idobj=equipub_id. PMR requires OUI and both counts equal.
// Live ID, name, lat, lon, centimetres, reserved bays, inventory ID.
const accessReviewEnd=Date.parse('2027-01-26T00:00:00+01:00');
const nantesAccess=new Map([
 [1, "FEYDEAU", 47.214075, -1.552559, 215, 11, "4320"],
 [2, "DECRE - BOUFFAY", 47.216663, -1.554005, 180, 10, "284"],
 [3, "TOUR BRETAGNE", 47.217843, -1.55825, 180, 13, "299"],
 [4, "GRASLIN", 47.21431, -1.562572, 180, 10, "288"],
 [5, "ARISTIDE BRIAND", 47.217094, -1.562936, 180, 9, "1043"],
 [6, "MEDIATHEQUE", 47.210871, -1.562338, 180, 9, "134"],
 [8, "TALENSAC", 47.220256, -1.558357, 180, 7, "1046"],
 [9, "CITE INT DES CONGRES", 47.212902, -1.543971, 180, 10, "1044"],
 [10, "CATHEDRALE", 47.220813, -1.551056, 220, 9, "3652"],
 [11, "LES MACHINES", 47.205901, -1.562728, 210, 21, "3951"],
 [12, "DESCARTES", 47.217189, -1.564365, 215, 6, "5552"],
 [15, "HOTEL DIEU", 47.211057, -1.551983, null, 4, "3550"],
 [16, "GARE SUD-LIMITE 1H", 47.213705, -1.540581, null, 1, "3590"],
 [17, "CHU", 47.209362, -1.55725, null, 3, "3651"],
 [21, "GARE NORD", 47.216689, -1.544984, 180, 12, "280"],
 [27, "GARE SUD 3", 47.214915, -1.539256, 220, 14, "3555"],
 [29, "BELLAMY", 47.22236, -1.557694, null, 2, "3650"],
 [34, "GARE SUD 4", 47.215103, -1.537934, 220, 9, "3989"],
 [35, "BACO 1", 47.214332, -1.548989, null, 3, "4142"],
 [36, "BACO 2", 47.213151, -1.551604, null, 4, "3551"],
 [37, "GLORIETTE 2", 47.210274, -1.560284, null, 3, "4073"],
 [40, "FONDERIES", 47.20497, -1.544333, null, 3, "4319"],
 [44, "GARE SUD 2", 47.216981, -1.536316, 215, null, "5533"],
 [47, "LES NEFS", 47.204093, -1.563287, 215, 11, "5840"]
].map(([id,name,lat,lon,cm,bays,inventory])=>['244400404_parkings-publics-nantes-disponibilites:'+id,{name,lat,lon,cm,bays,inventory}]));
// Lyon Parc Auto / Métropole de Lyon, 27 Dec 2026. WFS data.grandlyon.com/geoserver/ows
// lyon-parc-auto:lpa_mobilite.parking_lpa_2_0_0 (identifier) matched to id_gestionnaire in
// metropole-de-lyon:parkings-des-operateurs-de-stationnements-de-la-metropole-de-lyon.
// Public sites only. Both sources agree on height in cm and reserved car bays.
const lyonAccess=new Map([
 ["Lyon:LPA0701", "Parking LPA Saint Antoine", 45.764326, 4.831946, 205, 11],
 ["Lyon:LPA0702", "Parking LPA Cordeliers", 45.764463, 4.837211, 180, 10],
 ["Lyon:LPA0703", "Parking LPA Les Halles", 45.76287, 4.85133, 180, 10],
 ["Lyon:LPA0706", "Parking LPA Perrache", 45.749339, 4.828786, 180, 10],
 ["Lyon:LPA0709", "Parking LPA Saint Jean", 45.760576, 4.828487, 180, 11],
 ["Lyon:LPA0716", "Parking LPA Galaxie P3", 45.758674, 4.862898, 180, 11],
 ["Lyon:LPA0724", "Parking LPA Antonin Poncet", 45.75653, 4.83587, 180, 10],
 ["Lyon:LPA0729", "Parking LPA Terreaux", 45.767543, 4.832217, 190, 11],
 ["Lyon:LPA0731", "Parking LPA République", 45.76011, 4.83689, 190, 10],
 ["Lyon:LPA0732", "Parking LPA Célestins", 45.75992, 4.83087, 190, 9],
 ["Lyon:LPA0737", "Parking LPA Bonnel Servient", 45.76178, 4.84847, 180, 10],
 ["Lyon:LPA0738", "Parking LPA Croix Rousse", 45.78162, 4.83287, 190, 7],
 ["Lyon:LPA0739", "Parking LPA Villette P2", 45.76054, 4.8617, 190, 11],
 ["Lyon:LPA0740", "Parking LPA Berthelot", 45.74617, 4.83638, 190, 7],
 ["Lyon:LPA0746", "Parking LPA Saint Georges", 45.759798, 4.827721, 190, 14],
 ["Lyon:LPA0749", "Parking LPA Cité Internationale P0", 45.7841, 4.8501, 190, 20],
 ["Lyon:LPA0750", "Parking LPA Aéroport Lyon Saint Exupéry P1 ", 45.719753, 5.076918, 190, 10],
 ["Lyon:LPA0751", "Parking LPA Fosse aux Ours", 45.75714, 4.84052, 190, 9],
 ["Lyon:LPA0752", "Parking LPA Hôtel de Ville Villeurbanne", 45.76618, 4.87877, 190, 9],
 ["Lyon:LPA0754", "Parking LPA Tony Garnier", 45.729445, 4.822946, 190, 17],
 ["Lyon:LPA0755", "Parking LPA Gros Caillou", 45.7747, 4.833557, 190, 14],
 ["Lyon:LPA0756", "Parking LPA Morand", 45.767741, 4.841533, 190, 12],
 ["Lyon:LPA0758", "Parking LPA Cité Internationale P2", 45.785853, 4.856708, 270, 24],
 ["Lyon:LPA0759", "Parking LPA Grolée", 45.76308, 4.83654, 190, 8],
 ["Lyon:LPA0764", "Parking LPA Hôtel de Ville", 45.768522, 4.83773, 190, 4],
 ["Lyon:LPA0768", "Parking LPA Marché Gare - La Confluence", 45.741054, 4.823733, 230, 17],
 ["Lyon:LPA0772", "Parking LPA Béraudier P1", 45.75958, 4.858517, 205, 23],
 ["Lyon:LPA0773", "Parc des Sports Gerland - Gare routière internationale", 45.724848, 4.829207, 190, null],
 ["Lyon:LPA0774", "Jean Jaurès", 45.727888, 4.831583, 200, null],
 ["Lyon:LPA0776", "Parking LPA Arlès-Dufour", 45.71669, 4.80804, 195, 7],
 ["Lyon:LPA0777", "Parking LPA Musée des Confluences-Gerland", 45.731699, 4.823836, 195, 4]
].map(([id,name,lat,lon,cm,bays])=>[id,{name,lat,lon,cm,bays}]));
export function nantesVehicle(p,now=Date.now()){
 return checkedVehicle(nantesAccess.get(p.id),p,now);
}
// 27 Dec 2026: data.strasbourg.eu datasets parkings + occupation-parkings-temps-reel
// joined on idsurfs and location. Cross-check www.parcus.com/parkings/{slug}/.
// No PMR count if missing or conflicting (Broglie 5/9, Wilson 25/26).
const strasbourgAccess=new Map([
 ['1375_DEP_1',190,10],['1377_DEP_3',200,6],['1378_DEP_4',190,null],
 ['1382_DEP_8',190,null],['1383_DEP_9',190,5],['1385_DEP_11',190,null],
 ['1386_DEP_12',190,null],['1390_DEP_16',190,22],['1703_DEP_27',185,5]
].map(([key,cm,bays])=>{
 const id='Strasbourg:'+key;
 const [name,,lat,lon]=verifiedSites.get(id);
 return [id,{name,lat,lon,cm,bays}];
}));
// MEL mel_mobilite_et_transport:parking, BNLS id_local and EFFIA operator
// pages in verifiedSites, 27 Dec 2026. Heights in cm. No verified PMR counts.
const lilleAccess=new Map([
 ['LIL0001',190],['LIL0005',185],['LIL0009',190],['LIL0014',230]
].map(([key,cm])=>{
 const id='Lille:'+key;
 const [name,,lat,lon]=verifiedSites.get(id);
 return [id,{name,lat,lon,cm,bays:null}];
}));
export function liveVehicle(p,now=Date.now()){
 // The MEL feed includes trailing spaces on République.
 if(lilleAccess.has(p.id))return checkedVehicle(lilleAccess.get(p.id),{...p,name:typeof p.name==='string'?p.name.trim():''},now);
 return checkedVehicle(strasbourgAccess.get(p.id)??lyonAccess.get(p.id)??nantesAccess.get(p.id),p,now);
}
function checkedVehicle(row,p,now){
 if(!row||row.name!==p.name||p.conflict||!(now>=Date.parse('2026-12-27T00:00:00+01:00')&&now<accessReviewEnd))return null;
 return Math.abs(p.coords?.[0]-row.lat)<0.00001&&Math.abs(p.coords?.[1]-row.lon)<0.00001?row:null;
}

export function attachLive(map,L,base){
 const get=id=>document.getElementById(id);
 const info=get('live-info'),state=get('live-state'),counts=get('live-counts'),time=get('live-time');
 const compare=get('live-compare'),sort=get('live-sort'),list=get('live-list');
 const layer=L.markerClusterGroup({maxClusterRadius:z=>z<14?78:56,zoomToBoundsOnClick:false,spiderfyOnMaxZoom:false,showCoverageOnHover:false,animate:false,
  iconCreateFunction:group=>{
   const all=group.getAllChildMarkers();
   const {text,summary,allExpired}=groupReading(all);
   const content=element('span',all.length+' P');
   const value=element('b',text===clockIcon?'':text);
   if(text===clockIcon)value.innerHTML=clockIcon;
   content.append(value);
   content.dataset.summary=summary;
   const tone=allExpired?' expired':text==='0'?' group-full':text==='?'?' group-unknown':text.startsWith('≥')?' group-partial':'';
   return L.divIcon({className:'live-pin group'+tone,iconSize:map.getZoom()<14?[52,44]:[55,46],html:content});
  }});
 const pins=new Map();
 let unlocated=[],quotaNotice='';
 let timer,expiry,generation=0,active=false,rows=[],partial=false;
 const control=L.control({position:'bottomleft'});
 const cities={
  Nantes:{center:[47.2184,-1.5536],load:loadNantes,license:'ODbL'},
  Bordeaux:{center:[44.8378,-0.5792],load:loadBordeaux,license:'Licence Ouverte'},
  Lille:{center:[50.636,3.064],load:()=>loadRegional('Lille'),source:'Métropole Européenne de Lille',license:'Licence Ouverte'},
  Cassis:{center:[43.2159,5.538],load:()=>loadRegional('Cassis'),source:'Aix-Marseille-Provence · relevés à confirmer',license:'Licence Ouverte',provisional:true},
  Aubagne:{manual:true,center:[43.294454,5.564117],load:()=>loadRegional('Aubagne'),source:'Aix-Marseille-Provence · relevés à confirmer',license:'Licence Ouverte',provisional:true},
  Sénas:{manual:true,center:[43.741047,5.073369],load:()=>loadRegional('Sénas'),source:'Aix-Marseille-Provence · relevés à confirmer',license:'Licence Ouverte',provisional:true},
  'La Ciotat':{center:[43.175,5.609],load:()=>loadRegional('La Ciotat'),source:'Aix-Marseille-Provence · relevés à confirmer',license:'Licence Ouverte',provisional:true},
  'Aix-en-Provence':{center:[43.5297,5.4474],load:()=>loadRegional('Aix-en-Provence'),source:'Aix-Marseille-Provence · relevés à confirmer',license:'Licence Ouverte',provisional:true},
  Marseille:{provisional:true,center:[43.2965,5.3698],load:()=>loadRegional('Marseille'),source:'Aix-Marseille-Provence · relevés à confirmer',license:'Licence Ouverte'},
  'La Rochelle':{center:[46.159,-1.152],load:()=>loadRegional('La Rochelle'),source:'La Rochelle · comptage différé',license:'Licence Ouverte'},
  Orléans:{center:[47.902,1.909],load:()=>loadRegional('Orléans'),source:'Orléans Métropole',license:'Licence Ouverte 2.0'},
  ...Object.fromEntries(Object.entries(orleansTowns).map(([name,[,lat,lon]])=>[name,{
   manual:true,center:[lat,lon],load:()=>loadRegional(name),source:'Orléans Métropole',license:'Licence Ouverte 2.0'
  }])),
  Poitiers:{center:[46.581,0.34],load:()=>loadRegional('Poitiers'),source:'Grand Poitiers',license:'ODbL'},
  Grenoble:{center:[45.1885,5.7245],load:()=>loadRegional('Grenoble'),source:'SMMAG · Grenoble',license:'ODbL'},
  Lyon:{center:[45.7578,4.832],load:()=>loadRegional('Lyon'),source:'Lyon Parc Auto · Métropole de Lyon',license:'Licence Ouverte'},
  'Rennes Citédia':{center:[48.1113,-1.68],manual:true,load:()=>loadRegional('Rennes Citédia'),source:'Citédia · Rennes Métropole · heure du lot uniquement',license:'ODbL',provisional:true},
  Rennes:{center:[48.1113,-1.68],load:()=>loadRegional('Rennes'),source:'STAR · P+R · places solistes',license:'ODbL'},
  Strasbourg:{center:[48.583,7.748],load:()=>loadRegional('Strasbourg'),source:'Eurométropole de Strasbourg',license:'Licence Ouverte'}
 };
 const city=element('select','');
 city.id='live-city';city.setAttribute('aria-label','Ville en temps réel');
 const placeholder=new Option('Autre ville','');
 placeholder.disabled=true;city.add(placeholder);
 for(const name of Object.keys(cities))city.add(new Option(name==='Rennes'?'Rennes P+R':name,name));
 const toggle=element('button','Temps réel');
 const nearby=get('nearby-button');
 const shortcut=element('button','');
 shortcut.className='primary';
 shortcut.hidden=true;
 get('nearestOrigin').after(shortcut);
 shortcut.onclick=()=>{
  showView('map');
  if(!active)toggle.click();
 };
 function suggestCity(){
  if(cities[city.value]?.manual&&map.distance(map.getCenter(),cities[city.value].center)<20000)return;
  const detected=Object.keys(cities).filter(name=>!cities[name].manual).map(name=>({name,d:map.distance(map.getCenter(),cities[name].center)})).sort((a,b)=>a.d-b.d).find(c=>c.d<20000)?.name;
  if(!detected){
   if(!active)city.value='';
   return;
  }
  if(city.value===detected)return;
  city.value=detected;
  if(active)startCity(true);
 }
 suggestCity();map.on('moveend',suggestCity);
 const parisArea=()=>!city.value&&map.distance(map.getCenter(),[48.8566,2.3522])<9500;
 function updateShortcut(){
  shortcut.hidden=active||(!city.value&&!parisArea());
  shortcut.textContent=parisArea()?'Vérifier auprès des exploitants à Paris':'Voir les disponibilités à '+city.value;
  if(active)return;
  toggle.disabled=!city.value&&!parisArea();
  if(parisArea()){
   toggle.textContent='Vérifier à Paris';
   toggle.title='Consulter les exploitants · disponibilité inconnue';
   return;
  }
  if(!city.value){
   toggle.textContent=map.distance(map.getCenter(),[47.47,-0.55])<10000?'Angers · flux suspendu':'Pas de direct ici';
   toggle.title='Choisis une autre ville pour voir les disponibilités';
   return;
  }
  const here=destination&&map.distance(destination.coords,cities[city.value].center)<20000;
  toggle.textContent=cities[city.value].provisional?'Relevés':here?'Places ici':'Places libres';
  toggle.title=here?'Disponibilités près de '+destination.label:'Voir les disponibilités à '+city.value;
 }
 map.on('moveend',updateShortcut);
 window.addEventListener('parking-origin',()=>{
  if(active&&destination&&!Object.values(cities).some(c=>map.distance(destination.coords,c.center)<20000))toggle.click();
  updateShortcut();
 });
 updateShortcut();
 toggle.id='live-toggle';
 toggle.setAttribute('aria-pressed','false');
 control.onAdd=()=>{
  const bar=element('div','');bar.className='live-control';bar.append(city,toggle);
  L.DomEvent.disableClickPropagation(bar);L.DomEvent.disableScrollPropagation(bar);return bar;
 };
 control.addTo(map);

 const only=get('live-only'),near=get('live-near'),best=get('live-best');
 get('live-key').onclick=()=>get('legend-sheet').showModal();
 let frame=0;
 function arrange(){
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   if(!active)return;
   const box=map.getContainer().getBoundingClientRect();
   const obstacles=[...document.querySelectorAll('.toolbar,.leaflet-control-zoom,.live-control,.leaflet-control-attribution')].map(e=>e.getBoundingClientRect());
   const nodes=[...map.getContainer().querySelectorAll('.live-pin')];
   const preferred=pins.get(bestId);
   const target=preferred&&layer.getVisibleParent(preferred)?.getElement();
   // Only offset a symbol whose centre is visible. Keep geographic coordinates intact.
   for(const node of nodes){
    node.classList.toggle('preferred',node===target);
    const summary=node.firstElementChild?.dataset.summary;
    if(summary)node.setAttribute('aria-label',summary+(node===target?' · contient le premier choix':'')+' · ouvrir la liste');
    else if(node.title)node.setAttribute('aria-label',node.title);
    node.style.translate='none';node.classList.remove('shifted');node.style.visibility='';
   }
   const positions=nodes.map(node=>({node,r:node.getBoundingClientRect()}))
    .filter(({r})=>r.left+r.width/2>=box.left&&r.right-r.width/2<=box.right&&r.top+r.height/2>=box.top&&r.bottom-r.height/2<=box.bottom);
   const inside=new Set(positions.map(item=>item.node));
   for(const node of nodes)if(!inside.has(node))node.style.visibility='hidden';
   const fits=(x,y,w,h,blocks=obstacles)=>x>=box.left+4&&y>=box.top+4&&x+w<=box.right-4&&y+h<=box.bottom-4&&
    blocks.every(o=>x>=o.right+3||y>=o.bottom+3||x+w<=o.left-3||y+h<=o.top-3);
   const controls=obstacles.slice();
   positions.sort((a,b)=>Number(b.node===target)-Number(a.node===target)||
    Number(fits(a.r.left,a.r.top,a.r.width,a.r.height))-Number(fits(b.r.left,b.r.top,b.r.width,b.r.height)));
   for(const {node,r} of positions){
    const {left,top,width:w,height:h}=r;
    let dx=0,dy=0;
    if(!fits(left,top,w,h)){
     let min=Infinity;
     for(let i=-108;i<=108;i+=6)for(let j=-108;j<=108;j+=6){
      const cost=i*i+j*j;
      if(cost<min&&fits(left+i,top+j,w,h)){min=cost;dx=i;dy=j}
     }
    }
    // In a dense area prioritise access to the controls even if two pins touch.
    if(!fits(left+dx,top+dy,w,h,controls)){
     let min=Infinity;
     for(let i=-120;i<=120;i+=4)for(let j=-120;j<=120;j+=4){
      if(i*i+j*j<min&&fits(left+i,top+j,w,h,controls)){min=i*i+j*j;dx=i;dy=j}
     }
    }
    obstacles.push({left:left+dx,top:top+dy,right:left+dx+w,bottom:top+dy+h});
    if(dx||dy){
     node.style.translate=dx+'px '+dy+'px';
     node.style.setProperty('--bearing',Math.atan2(-dy,-dx)+'rad');
     const length=Math.hypot(dx,dy);
     const edge=Math.min(w/Math.abs(dx),h/Math.abs(dy))*length/2;
     node.style.setProperty('--edge',edge+'px');
     node.style.setProperty('--reach',Math.max(0,length-edge)+'px');
     node.classList.add('shifted');
    }
   }
  });
 }
 map.on('movestart',()=>{
  if(active)for(const node of map.getContainer().querySelectorAll('.live-pin')){
   node.style.visibility='';node.style.translate='none';node.classList.remove('shifted');
  }
 });
 // Leaflet may replace cluster icons after moveend. Observe child changes only,
 // not our own style writes, and batch all measurements in one animation frame.
 const markerObserver=new MutationObserver(arrange);
 const controlsObserver=new ResizeObserver(arrange);
 window.addEventListener('parking-origin',()=>{if(active)ranking()});
 // Leaflet émet moveend après zoomend. Seule la mise en page dépend de la taille.
 map.on('moveend',()=>{if(active)ranking()});
 map.on('resize',arrange);
 layer.on('spiderfied unspiderfied',arrange);
 let outage='';
 const filtered=()=>!outage&&only.getAttribute('aria-pressed')==='true';
 const shown=p=>!filtered()||p.status==='available';
 only.onclick=()=>{only.setAttribute('aria-pressed',String(!filtered()));if(rows.length)render()};
 let comparisonCenter=null;
 let focus=null,reason='';
 // Une page restaurée depuis le cache attend la confirmation du retour du réseau.
 const connected=()=>navigator.onLine&&!(typeof offline!=='undefined'&&offline);
 function locate(p){
  const pin=pins.get(p.id);
  if(!pin)return;
  // Preserve the comparison origin when the map pans to the selected site.
  comparisonCenter??=map.getCenter();
  focus={id:p.id,meters:distance(p),origin:destination||gpsCoords?originLabel():'Depuis le centre avant zoom, à vol d’oiseau.'};
  showView('map');
  map.setView(p.coords,17,{animate:false});
  layer.zoomToShowLayer(pin,()=>{if(layer.hasLayer(pin))showDetail(p.id)});
 }
 const radius=get('live-radius'),minimum=get('live-minimum');
 const clearMinimum=get('clear-minimum');
 clearMinimum.onclick=()=>{minimum.value='0';minimum.dispatchEvent(new Event('change'))};
 // Counts describe all spaces. Never infer accessible bays from vacancies.
 function meetsAccess(p){
  const site=liveVehicle(p);
  if(get('pmr-filter').checked&&!site?.bays)return false;
  const height=vehicleHeight();
  if(height===0)return true;
  if(site)return !!site.cm&&site.cm/100>=height;
  const entry=operator(p);
  return !!entry&&heightInMeters(entry[2])>=height;
 }
 const meetsMinimum=p=>!Number(minimum.value)||(p.status==='available'&&p.free>=Number(minimum.value));
 const inRange=d=>!Number(radius.value)||d<=Number(radius.value);
 const recent=p=>recentReading(p);
 const walk=d=>d===0?'au point choisi':'≈ '+walkMinutes(d)+' min à pied';
 const assumption='Estimation à 4,5 km/h en ligne droite, sans détours.';
 const distance=p=>map.distance(routeOrigin(comparisonCenter),p.coords);
 // In live mode the toolbar must use the same candidates as the live map.
 nearby.addEventListener('click',event=>{
  if(!active)return;
  event.stopImmediatePropagation();
  near.click();
 },true);
 near.onclick=()=>{
  const best=rows.filter(p=>p.status==='available'&&recent(p)&&meetsAccess(p)&&meetsMinimum(p)&&meetsCap(p)&&inRange(distance(p))).sort((a,b)=>distance(a)-distance(b))[0];
  if(best)locate(best);else render();
 };
 best.onclick=()=>{
  const choice=rows.find(p=>p.id===bestId);
  if(choice?.status==='available'&&recent(choice)&&meetsAccess(choice)&&meetsMinimum(choice)&&meetsCap(choice)&&inRange(distance(choice)))locate(choice);
  else render();
 };
 const duration=get('compare-duration');
 const detail=get('live-sheet'),body=get('live-detail');
 const backGroup=get('live-back-group');
 let returnGroup=null;
 let selectedId=null;
 detail.addEventListener('close',()=>{
  if(detail.open)return;
  returnGroup=null;
  backGroup.hidden=true;
  comparisonCenter=null;
  focus=null;
  if(active)ranking();
 });
 get('live-close').onclick=()=>detail.close();
 detail.addEventListener('click',event=>{
  if(event.target===detail&&event.clientY<detail.getBoundingClientRect().top)detail.close();
 });
 function canPlanRoute(p){
  return connected()&&['Lille','Poitiers','Strasbourg'].includes(city.value)&&p.status==='unknown'&&
   !p.conflict&&!p.regressed&&!p.sessionOnly&&(p.inventoryOnly||p.invalidClock||afterPublication(p)||expired(p));
 }
 function directions(p){
  const link=element('a','Y aller');
  const [provider,url]=routeLinks(p.coords)[/iPhone|iPad|Macintosh/.test(navigator.userAgent)?0:1];
  link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Y aller · '+p.name+' · '+provider);
  link.className='go';
  return link;
 }
 function livePrice(p,minutes,arrival,stay){
  if(tariffNotice(city.value,stay?.end))return null;
  if(p.id.startsWith('Orléans:'))return orleansPrice(p,minutes,stay);
  if(p.id.startsWith('La Rochelle:'))return rochellePrice(p,minutes,stay);
  if(p.id.startsWith('Grenoble:'))return grenoblePrice(p,minutes,stay);
  if(p.id.startsWith('Marseille:'))return marseillePrice(p,minutes,stay);
  if(p.id.startsWith('Lyon:'))return lyonPrice(p,minutes,stay);
  if(p.id.startsWith('Rennes Citédia:'))return rennesPrice(p,minutes,stay);
  if(p.id.startsWith('Poitiers:'))return poitiersPrice(p,minutes,stay);
  if(p.id.startsWith('Lille:'))return lillePrice(p,minutes,stay);
  if(p.id.startsWith('Strasbourg:'))return parcusPrice(p,minutes,stay);
  if(p.id.startsWith('bordeaux:'))return metparkPrice(p,minutes,stay);
  const site=sites[p.id.split(':')[1]];
  const clean=s=>normalized(s).replace(/[^a-z0-9]/g,'');
  if(!site||!p.id.startsWith('244400404_parkings-publics-')||
    clean(site.name.slice(8))!==clean(p.name)||map.distance(site.coords,p.coords)>=1)return null;
  if(stay?.start>=januaryStart)return nantesJanuary(site,minutes,stay);
  return naolibNight(site,minutes,arrival,stay)?.price??null;
 }
 const effia='https://www.effia.com/parking/parking-bordeaux-bassins-flot-effia';
 const gridEnd=januaryStart; // Les fiches 2026 et EFFIA expirent séparément.
 // Live arrival is rounded up to the next minute, as in ranking().
 const priceCutoff=()=>gridEnd-(Number(duration.value)+1)*60000;
 const expiryNotice='Tarif à vérifier · séjour non couvert jusqu’au départ';
 const reviewed=()=>Date.now()>=Date.parse('2026-12-14T00:00:00Z')&&Date.now()<gridEnd;
 const isBassins=p=>reviewed()&&p.id==='bordeaux:663'&&p.operatorUrl===effia&&p.name==='Bassins A Flots'&&/^1 quai Armand Lalande/i.test(p.address);
 // METPARK vehicle conditions checked on the operator's individual pages, 14 Dec 2026.
 const operators={
  'bordeaux:224':['Camille Jullian','camille-jullian','1,90'],
  'bordeaux:225':['Republique','republique','1,95','0,80','2 h'],
  'bordeaux:222':['Gambetta','gambetta','1,95','0,80','2 h'],
  'bordeaux:215':['Victor Hugo','victor-hugo','1,80','0,80','1 h 45'],
  'bordeaux:220':['Centre Commercial Meriadeck','centre-commercial-meriadeck','1,80','0,80','2 h',
   'Moins de 2 h offertes aux clients pendant les heures d’ouverture du centre commercial, dès 15 € d’achats cumulés le jour même. Justificatifs et numéro de plaque requis. Hors remboursements, retours, échanges et retraits de commandes en ligne. Au-delà de 2 h, facturation dès la première minute.'],
  'bordeaux:231':['Porte De Bordeaux','porte-de-bordeaux','1,90','0,70','2 h 30'],
  'bordeaux:216':['Victoire','victoire','1,80','0,80','2 h']
 };
 function operator(p){
  const entry=operators[p.id];
  return reviewed()&&entry&&entry[0]===p.name&&p.operatorUrl?.startsWith('https://www.mtpk.fr/')?entry:null;
 }
 function operatorFacts(p,facts,expanded){
  const [,slug,height,rate,limit,conditions]=operator(p);
  facts.append((['victoire','camille-jullian'].includes(slug)?'Accès 24 h/24, 7 j/7':'Horaires non vérifiés')+' · Hauteur max. '+height+' m');
  if(Date.now()>=priceCutoff()){facts.append(' · '+expiryNotice);return}
  const more=element('details','');
  more.open=!!expanded;
  more.append(element('summary','Tarifs METPARK · vérifiés le '+(metparkRates.has(p.id)?'18':'14')+'/12/2026'),
   slug==='camille-jullian'?'15 min · 1,20 €   /   30 min · 2,40 €\n1 h · 3,20 €   /   2 h · 6,90 €   /   24 h · 29,90 €\n':
   'Voiture, jour · '+rate+' € par 15 min jusqu’à 3 h, puis 0,60 € par 15 min.\nNuit · 7 € de 20 h à 7 h au-delà de '+limit+' de stationnement.\n');
  if(['republique','gambetta','victor-hugo'].includes(slug))more.append('Jour · de 9 h à 24 h de stationnement, 24 €.\n');
  if(conditions)more.append(conditions+'\n');
  const source=element('a','Consulter la grille complète');
  source.href='https://www.mtpk.fr/parking/parking-'+slug+'/';
  source.target='_blank';source.rel='noopener noreferrer';
  more.append(source);facts.append(more);
 }
 function showDetail(id,originGroup=null){
  const p=rows.find(item=>item.id===id);
  if(!p||(!shown(p)&&!(detail.open&&selectedId===id))){detail.close();return}
  if(!detail.open){
   returnGroup=originGroup;
   backGroup.hidden=!originGroup;
  }
  selectedId=id;
  const fresh=recent(p);
  const expanded=detail.open&&body.querySelector('.facts details')?.open;
  const whyOpen=detail.open&&body.querySelector('.why')?.open;
  get('live-name').textContent=p.name;
  const status=element('strong',label(p));
  status.className=p.status==='available'&&fresh?'open':p.status;
  const when=element('small',(city.value==='Rennes Citédia'?'Publication du lot · ':city.value==='Bordeaux'?'Fiche modifiée · ':'')+age(p.time)+' · '+stamp(p));
  if(afterPublication(p))when.textContent='Heure du relevé postérieure à la publication du lot. Comptage écarté.';
  if(p.inventoryOnly)when.textContent='Emplacement du '+p.inventoryDate+' · disponibilité inconnue.';
  if(p.sessionOnly)when.textContent='Emplacement conservé pendant cette session. Aucun comptage actuel.';
  if(p.overCapacity&&fresh)when.textContent+=' · Comptage écarté car le nombre de places libres dépasse la capacité déclarée.';
  status.setAttribute('role','status');
  body.replaceChildren(status,when);
  const warning=vacancyWarning(p);
  if(warning){
   const alert=element('strong',warning);
   alert.style.color='#ffda82';
   alert.setAttribute('role','status');
   body.append(alert);
  }
  const checkUrl=checkParkingUrl(p,connected());
  if(checkUrl){
   const check=element('a','Vérifier auprès du parking');
   check.className='route';
   check.href=checkUrl;
   check.target='_blank';
   check.rel='noopener noreferrer';
   const [provider]=providers.get(p.id.split(':')[0]);
   const note=provider==='Grand Poitiers'?'Liste commune · 1 à 2 mises à jour par heure':
    provider==='Parcus'?'Site officiel':'Fiche et contact · disponibilité à confirmer';
   check.setAttribute('aria-label','Vérifier auprès du parking · '+p.name+' · '+provider+', nouvel onglet');
   body.append(check,element('small',provider+' · '+note+' · nouvel onglet'));
  }
  if(expiryWarning(p))body.append(element('div',expiryWarning(p)));
  if(!outage&&(warning||backupStatuses.has(p.status))){
   const canReplace=item=>item.id!==id&&item.status==='available'&&recent(item)&&item.free>0&&
    meetsAccess(item)&&meetsMinimum(item)&&meetsCap(item)&&inRange(distance(item))&&pins.has(item.id);
   const choices=()=>backupChoices(p,rankedChoices,canReplace);
   const replacements=choices();
   if(!replacements.length)body.append(element('small',warning?'Aucune alternative sans alerte avec plus de places selon les relevés de moins de 5 min.':'Aucune autre disponibilité confirmée pour ces critères.'));
   replacements.forEach(({p:next,price,route,d},index)=>{
    const alternative=element('button',(index?'Plan C':'Plan B')+' · Voir '+next.name+' · '+label(next));
    alternative.type='button';
    alternative.id=index?'live-alternative-2':'live-alternative';
    alternative.className='go';
    alternative.onclick=()=>{
     ranking();
     if(outage||!rows.includes(p)||!rows.includes(next)||!choices().some(a=>a.p===next&&a.price===price)){
      render();
      return;
     }
     locate(next);
     detail.scrollTop=0;
    };
    const from=destination?'depuis la destination':gpsCoords?'depuis ta position':comparisonCenter?'depuis le centre avant zoom':'depuis le centre de la carte';
    const trip=route?walkLabel(route):displayDistance(d)+' à vol d’oiseau · '+walk(d);
    const cost=price===null?'Prix inconnu':euros.format(price)+' pour '+duration.selectedOptions[0].text;
    const info=element('small',cost+' · '+trip+' '+from+' · '+age(next.time)+' · '+sort.selectedOptions[0].text);
    info.id=alternative.id+'-info';
    alternative.setAttribute('aria-describedby',info.id);
    body.append(alternative,info);
   });
  }
  const ref=focus?.id===id?focus:null;
  const distanceNote=element('small',displayDistance(ref?.meters??distance(p))+' · '+(ref?.origin||originLabel()));
  distanceNote.className='trip';
  body.append(distanceNote);
  const route=destination&&lastWalk?.target===destination&&lastWalk.routes.get(p.id);
  if(destination)body.append(element('small',route?walkLabel(route):walk(distance(p))+' · '+assumption));
  const facts=element('div','');
  facts.className='facts';
  body.append(facts);
  if(fresh&&p.status==='available'&&p.id===bestId&&reason){
   const why=element('details','');
   why.open=!!whyOpen;
   why.className='why';
   why.append(element('summary','Pourquoi ce choix ? · '+sort.selectedOptions[0].text),element('div',reason));
   const [first,second]=rankedChoices;
   if(second&&recent(second.p)){
    const differences=liveDifferences(first,second);
    if(first.price==null||second.price==null)differences.push('Prix non comparables');
    if(differences.length){
     const comparison=element('small','Par rapport à '+second.p.name+' · '+differences.join(' · '));
     comparison.className='choice-gap';
     why.append(comparison);
    }
   }
   body.append(why);
  }
  body.append(pedestrianPanel(detail,p.coords));
  if(fresh&&p.free!==null&&p.capacity)body.append(element('small','Capacité suivie en direct · '+p.capacity+' places'));
  if(p.address)body.append(element('span',isBassins(p)?'1 quai Armand Lalande · Bâtiment G1 · Bordeaux':p.address));

  const local=parisWallTime(Date.now()+60000),arrival=local.slice(11);
  const minutes=Number(duration.value);
  const price=livePrice(p,minutes,arrival,plannedStay(local.slice(0,10),arrival,minutes));
  if(price!==null&&/^(Orléans|La Rochelle|Grenoble|Marseille|Lyon|Rennes Citédia|Strasbourg|Lille|Poitiers):/.test(p.id)){
   const grenoble=p.id.startsWith('Grenoble:');
   const rochelle=p.id.startsWith('La Rochelle:');
   const orleans=p.id.startsWith('Orléans:');
   const offer=orleans&&price===0&&['Carmes','Hôtel de Ville'].includes(p.name);
   const label=orleans?(offer?'Offre du jeudi · Orléans Gestion':'Tarifs Orléans Gestion'):rochelle?'Simulateur de La Rochelle':grenoble?(price===0?'Offre de Grenoble Alpes Métropole':'Données tarifaires SMMAG'):p.id.startsWith('Lyon:')?'Grille LPA · PDF':p.id.startsWith('Rennes Citédia:')?'Grille C-Park':p.id.startsWith('Poitiers:')?'Tarifs de Grand Poitiers':/^(Marseille|Lille):/.test(p.id)?'Grille EFFIA sans réservation':
    arrival<'02:00'||arrival>='20:00'&&!(p.id==='Strasbourg:1703_DEP_27'&&arrival<'21:00')?'Forfait soirée Parcus':
    arrival<'07:00'?'Forfait nuit Parcus':'Grille de jour Parcus';
   facts.append(element('strong',euros.format(price)+' · '+duration.selectedOptions[0].text+' dès '+arrival),
    element('small',orleans&&price===0?(offer?'Première heure offerte le jeudi jusqu’au 31 janvier 2027.':'Moins de 30 min seulement. Dès 30 min, tout le séjour est facturé.'):rochelle?'Simulation municipale du 18/12/2026 · hors abonnement Yélo · à confirmer sur place':grenoble?(price===0?'Gratuité de décembre 2026 pour ce séjour':'Estimation SMMAG du 18/12/2026 · à confirmer sur place'):p.id.startsWith('Poitiers:')?'Grille 2025 consultée le 18/12/2026 · chaque quart d’heure commencé est dû':januarySites.has(p.id)&&Date.now()>=januaryStart?'Grille C-Park du 1er janvier 2027 · hors abonnement':'Estimation voiture sans abonnement · tarifs vérifiés le 18/12/2026'));
   if(connected()&&(orleans||rochelle||grenoble||p.status!=='unknown'||p.id.startsWith('Lyon:'))){
    const source=element('a',label);
    source.href=orleans?(offer?thursdaySource:orleansSource):rochelle?rochelleSource:grenoble?(price===0?grenobleOffers:grenobleSource):p.id.startsWith('Lyon:')?lyonSource:p.id.startsWith('Poitiers:')?poitiersSource:verifiedUrl(p);source.target='_blank';source.rel='noopener noreferrer';
    facts.append(source);
   }
  }else if(price!==null&&p.id.startsWith('bordeaux:')){
   const quote=element('strong',euros.format(price)+' · '+duration.selectedOptions[0].text+' dès '+arrival);
   const january=local.slice(0,7)==='2027-01';
   const night=(arrival>='20:00'||arrival<'07:00')&&(!january||(price===7&&Number(duration.value)>120&&!['bordeaux:231','bordeaux:593'].includes(p.id)));
   const source=element('a',night?'Forfait nuit METPARK · 20 h à 7 h':'Grille METPARK · voiture');
   source.href=january?'https://www.mtpk.fr/wp-content/uploads/2026/10/Affaire-n%C2%B0-4-tarifs-2027.pdf':'https://www.mtpk.fr/parking/parking-'+metparkRates.get(p.id)[4]+'/';
   source.target='_blank';source.rel='noopener noreferrer';
   facts.append(quote,element('small','Estimation hors abonnement et remise · tarifs vérifiés le '+(january?'27/12/2026':'18/12/2026')),source);
   if(operator(p))operatorFacts(p,facts,expanded);
  }else if(operator(p))operatorFacts(p,facts,expanded);
  else if(isBassins(p)&&Date.now()>=priceCutoff())facts.append('Parking ouvert 24 h/24, 7 j/7 · '+expiryNotice);
  else if(isBassins(p)){
   facts.append('Parking ouvert 24 h/24, 7 j/7\nVoiture sans réservation · 1 h à 2,80 €');
   const table=element('details','');
   table.open=!!expanded;
   table.append(element('summary','Grille EFFIA · consultée le 14/12/2026'),
    '15 min · 0,70 €   /   30 min · 1,40 €\n3 h · 7,60 €   /   6 h · 13,60 €\n12 h · 23,10 €   /   24 h · 24,80 €\n');
   const source=element('a','Vérifier sur le site EFFIA');
   source.href=effia;source.target='_blank';source.rel='noopener noreferrer';
   table.append(source);facts.append(table);
  }else{
   facts.textContent=(price===null?'Tarif non vérifié':euros.format(price)+' · estimation Naolib · '+duration.selectedOptions[0].text+' dès '+arrival)+'\nHoraires non vérifiés';
  }
  const vehicle=liveVehicle(p);
  if(vehicle){
   if(vehicle.cm)facts.append(element('small','Hauteur maximale · '+(vehicle.cm/100).toFixed(2).replace('.',',')+' m. Vérifie le panneau.'));
   if(vehicle.bays)facts.append(element('small','Places PMR répertoriées · '+vehicle.bays+'. Disponibilité inconnue.'));
   const attribution=lilleAccess.has(p.id)?'MEL · EFFIA · BNLS':
    strasbourgAccess.has(p.id)?'Eurométropole de Strasbourg · Parcus':
    lyonAccess.has(p.id)?'Lyon Parc Auto · Métropole de Lyon':'Nantes Métropole · ODbL';
   facts.append(element('small',attribution+' · 27/12/2026'));
  }
  body.append(carButton(p),element('small',(cities[city.value].source||city.value+' Métropole')+' · '+cities[city.value].license));
  if(fresh&&p.status==='available'){
   const go=directions(p);
   go.textContent=/maps.apple.com/.test(go.hostname)?'Itinéraire dans Plans':'Itinéraire dans Google Maps';
   body.append(go);
  }else if(canPlanRoute(p)){
   const plan=element('details','');
   plan.className='route-preview';
   const go=directions(p);
   go.textContent=/maps.apple.com/.test(go.hostname)?'Ouvrir dans Plans':'Ouvrir dans Google Maps';
   go.setAttribute('aria-label',go.textContent+' · '+p.name+' · places inconnues');
   plan.append(element('summary','Voir l’itinéraire'),element('small','Places et ouverture à vérifier avant de partir.'),go);
   body.append(plan);
  }
  if(!detail.open){detail.showModal();detail.scrollTop=0}
 }
 let bestId,lastWalk,rankedChoices=[],fullChoice;
 const changeNotice=get('live-change'),replacement=get('live-replace');
 function updateReplacement(previous,winner){
  const full=id=>rows.find(p=>p.id===id&&p.status==='full'&&recent(p));
  const former=full(previous)||full(fullChoice);
  fullChoice=former?.id;
  const next=former&&winner?.p;
  const warning=vacancyWarning(winner?.p);
  const message=[former&&former.name+' est complet.'+(next?'':' Aucune alternative confirmée pour ces critères.'),
   warning&&winner.p.name+' · '+warning].filter(Boolean).join(' ');
  if(changeNotice.textContent!==message)changeNotice.textContent=message;
  replacement.hidden=!next;
  replacement.textContent=next?'Plan B · Voir '+next.name+' · '+label(next):'';
  replacement.onclick=next?()=>{
   if(!full(former.id)||bestId!==next.id||!rows.includes(next))return render();
   best.click();
  }:null;
 }
 const walkOnly=get('walk-only');
 get('live-picks').addEventListener('walk-ready',ranking);
 walkOnly.onchange=ranking;
 const range=a=>a.route?.seconds??a.d;
 const walkLabel=route=>'IGN · '+displayDistance(route.distance)+' · ≈ '+route.minutes+' min à pied';
 const cap=get('live-cap'),zero=get('live-zero');
 let previousBudget='';
 zero.onclick=()=>{
  if(cap.value==='0')cap.value=previousBudget;
  else{previousBudget=cap.value;cap.value='0'}
  list.scrollTop=0;
  ranking();
 };
 cap.addEventListener('change',()=>{previousBudget=''});
 const withinCap=price=>cap.value===''||(price!==null&&price<=Number(cap.value));
 function meetsCap(p){
  if(cap.value==='')return true;
  const local=parisWallTime(Date.now()+60000),arrival=local.slice(11),minutes=Number(duration.value);
  return withinCap(livePrice(p,minutes,arrival,plannedStay(local.slice(0,10),arrival,minutes))??null);
 }
 const pair=get('live-pair'),pairResult=get('pair-result');
 const selectors=Array.from(pair.querySelectorAll('select'));
 let pairIds=null;
 function updatePair(options){
  pair.hidden=options.length<2&&!pair.open;
  if(!pair.open){pairIds=null;return}
  if(!pairIds&&options.length>=2)pairIds=options.slice(0,2).map(a=>a.p.id);
  const selected=selectors.map((select,i)=>{
   const other=pairIds?.[1-i];
   const item=options.find(a=>a.p.id===pairIds?.[i]);
   select.replaceChildren(new Option('Choisir…',''),...options.filter(a=>a.p.id!==other).map(a=>new Option(a.p.name,a.p.id)));
   select.value=item?.p.id||'';
   select.disabled=options.length<2;
   return item;
  });
  if(options.length<2||selected.some(a=>!a)){
   const index=selected.findIndex((entry,i)=>!entry&&rows.some(p=>p.id===pairIds?.[i]&&p.status==='full'&&recent(p)));
   if(index>=0&&!outage){
    const full=rows.find(p=>p.id===pairIds[index]);
    const [next]=backupChoices(full,rankedChoices,p=>!pairIds.includes(p.id)&&options.some(a=>a.p===p));
    pairResult.replaceChildren(element('small',full.name+' est complet.'));
    if(next){
     const suggest=element('button','Remplacer '+(index?'B':'A')+' par '+next.p.name+' · '+label(next.p));
     suggest.type='button';
     suggest.onclick=()=>{
      if(pairIds?.[index]!==full.id||!rows.includes(next.p)||!recent(next.p)||!meetsAccess(next.p)||!recent(full)||next.p.status!=='available'){render();return}
      pairIds[index]=next.p.id;
      ranking();
      selectors[index].focus({preventScroll:true});
     };
     pairResult.append(suggest);
    }else if(!selected.some(Boolean)){
     pairResult.append(element('small','Aucune alternative confirmée pour ces critères.'));
    }
    const other=selected[1-index];
    if(other){
     const link=directions(other.p);
     link.textContent='Itinéraire vers '+other.p.name;
     link.onclick=event=>{
      if(!rows.includes(other.p)||!recent(other.p)||other.p.status!=='available'){event.preventDefault();render()}
     };
     const routes=element('div','');
     routes.className='pair-routes';
     link.style.gridColumn='1 / -1';
     routes.append(link);
     pairResult.append(routes);
    }
    return;
   }
   pairResult.replaceChildren(element('small',options.length<2?'Il faut deux parkings avec des places confirmées. Vérifie les filtres.':'Un choix manque ou ne correspond plus aux résultats. Sélectionne un parking.'));
   return;
  }
  const table=element('table','');
  function line(title,format,header=false){
   const tr=table.insertRow();
   const th=element('th',title);
   th.scope=header?'col':'row';
   tr.append(th);
   for(const a of selected){
    const cell=element(header?'th':'td',format(a));
    if(header)cell.scope='col';
    tr.append(cell);
   }
  }
  line('Parking',a=>a.p.name,true);
  line('Places libres',a=>String(a.p.free));
  line('Distance',a=>displayDistance(a.route?.distance??a.d));
  line('Marche',a=>'≈ '+pairMinutes(a)+' min');
  line('Prix estimé',a=>a.price===null?'Inconnu':euros.format(a.price));
  const summary=element('div','');
  summary.className='pair-summary';
  for(const text of pairSummary(selected[0],selected[1],euros))summary.append(element('div',text));
  const actions=element('div','');
  actions.className='pair-routes';
  selected.forEach(({p},i)=>{
   const link=directions(p);
   link.className='pair-route';
   link.textContent='Itinéraire '+(i?'B':'A');
   link.setAttribute('aria-label',link.textContent+' · '+p.name+' · '+(link.hostname==='maps.apple.com'?'Plans':'Google Maps'));
   link.onclick=event=>{
    if(pairIds?.[i]!==p.id||!rows.includes(p)||p.status!=='available'||!recent(p)){
     event.preventDefault();
     render();
    }
   };
   actions.append(link);
  });
  pairResult.replaceChildren(table,summary,element('small',duration.selectedOptions[0].text+' · '+(selected.every(a=>a.route)?'Trajets à pied IGN':'Distances à vol d’oiseau et marche estimée')+' · '+originLabel()),actions);
 }
 pair.ontoggle=()=>{if(!pair.open)pairIds=null;ranking()};
 selectors.forEach((select,i)=>select.onchange=()=>{
  if(pairIds)pairIds[i]=select.value;
  ranking();
 });
 const compactButton=get('live-compact');
 let compact=false;
 compactButton.onclick=()=>{compact=!compact;list.scrollTop=0;ranking();if(matchMedia('(max-width:600px)').matches)compactButton.scrollIntoView({block:'start'})};
 function ranking(){
  if(!active)return;
  if(rows.some(p=>p.status==='available'&&!recent(p))){render();return}
  const minutes=Number(duration.value);
  const local=parisWallTime(Date.now()+60000);
  const arrival=local.slice(11);
  const stay=plannedStay(local.slice(0,10),arrival,minutes);
  const notice=get('live-expiry');
  const message=tariffNotice(city.value,stay?.end);
  if(notice.textContent!==message)notice.textContent=message;
  notice.hidden=!message;
  const mode=sort.value;
  const indicative=['Grenoble','La Rochelle'].includes(city.value);
  const budget=mode==='budget';
  const capped=cap.value!=='';
  const walking=mode==='walk';
  const compromise=walking||mode==='smart'||budget;
  const all=[];
  for(const p of rows){
   if(!shown(p)||!meetsAccess(p))continue;
   const d=distance(p);
   if(inRange(d))all.push({p,d,price:livePrice(p,minutes,arrival,stay)??null});
  }
  clearMinimum.hidden=!Number(minimum.value);
  clearMinimum.textContent=minimum.value+' places min. ×';
  clearMinimum.setAttribute('aria-label','Retirer le minimum de '+minimum.value+' places libres');
  const eligible=all.filter(x=>meetsMinimum(x.p));
  const freeSites=eligible.filter(a=>a.price===0);
  const freeCount=freeSites.filter(a=>a.p.status==='available'&&recent(a.p)).length;
  zero.setAttribute('aria-pressed',String(cap.value==='0'));
  zero.textContent=(cap.value==='0'?'✓ ':'')+'Gratuit pour '+duration.selectedOptions[0].text+' · '+(freeCount?freeCount+' avec places':freeSites.length?'places à vérifier':'aucun tarif gratuit');
  const withinBudget=eligible.filter(x=>withinCap(x.price));
  let entries=budget?withinBudget.filter(x=>x.p.status==='available'&&x.price!==null):withinBudget;
  let available=entries.filter(x=>x.p.status==='available');
  const picks=get('live-picks');
  const walkState=destinationPicks(picks,destination?available.filter(({p})=>recent(p)&&p.free>0)
   .map(({p,d})=>({item:p,d,free:p.free})):[],p=>{
    if(rows.includes(p)&&meetsAccess(p)&&recent(p)&&p.status==='available')locate(p);
    else render();
   },p=>navigator.onLine&&!outage&&rows.includes(p)&&recent(p)&&p.status==='available'&&p.free>0);
  if(lastWalk!==walkState){walkOnly.checked=false;lastWalk=walkState}
  const routed=available.filter(a=>walkState.routes.has(a.p.id));
  const subset=compromise&&routed.length>=2&&routed.length<available.length;
  get('walk-scope').hidden=!subset;
  if(!subset)walkOnly.checked=false;
  if(walkOnly.checked)entries=available=routed;
  const byFoot=compromise&&routed.length>=2&&available.length===routed.length;
  if(byFoot)for(const a of available)a.route=walkState.routes.get(a.p.id);
  const pricedCount=available.filter(x=>x.price!==null).length;
  const usePrice=pricedCount>=2&&pricedCount===available.length;
  if(compromise)scoreEntries(entries,usePrice,walking);
  const smartOrder=recommendationOrder(mode,usePrice);
  const sorted=mode==='smart'?available.slice().sort(smartOrder):[];
  const safer=saturationChoice(sorted);
  const preferred=safer||fresherChoice(sorted);
  const shortest=capped&&walking;
  const ordered=(a,b)=>shortest?(range(a)-range(b)||a.price-b.price||b.p.time-a.p.time):compromise?(Number(b===preferred)-Number(a===preferred)||smartOrder(a,b)):(
   mode==='free'?(b.p.free??-1)-(a.p.free??-1):
   mode==='price'?(a.price??Infinity)-(b.price??Infinity):0)||a.d-b.d||b.p.time-a.p.time;
  rankedChoices=available.filter(a=>mode!=='price'||a.price!==null).sort(ordered);
  const previousBest=bestId;
  bestId=rankedChoices[0]?.p.id;
  updateReplacement(previousBest,rankedChoices[0]);
  nearby.disabled=near.disabled=!withinBudget.some(a=>a.p.status==='available');
  best.title=bestId?'Voir le premier choix · '+sort.selectedOptions[0].text:'Aucun conseil pour ces critères';
  const winner=available.find(a=>a.p.id===bestId);
  reason='';
  if(winner){
   const closer=available.filter(a=>range(a)<range(winner)).length;
   const more=available.filter(a=>a.p.free>winner.p.free).length;
   const cheaper=available.filter(a=>a.price!==null&&a.price<winner.price).length;
   const factors=[];
   if(!closer)factors.push(byFoot?'trajet à pied le plus rapide':'le plus proche');
   if(!more)factors.push('le plus de places');
   if(winner.price!==null&&!cheaper)factors.push(indicative?'estimation la plus basse':pricedCount===1?'seul tarif vérifié':'prix vérifié le plus bas');
   const rank=n=>(n+1)+'/'+available.length;
   reason=available.length===1?'Seul parking disponible pour ces critères.':
    'Conseil · '+(factors.join(' · ')||(byFoot?'temps à pied ':'distance ')+rank(closer)+' · places '+rank(more)+(usePrice?' · prix '+rank(cheaper):''));
   if(safer)reason+=' · Plus de places libres après une baisse rapide à '+sorted[0].p.name;
   else if(preferred)reason+=' · Relevé plus récent privilégié à score proche';
   if(byFoot)reason+=' · '+walkLabel(winner.route)+(walkOnly.checked?' · parmi les trajets calculés':'');
   if(compromise)reason+=' · relevé '+age(winner.p.time).toLowerCase();

   if(walking&&!byFoot&&!shortest)reason+=' · poids double pour la distance · '+walk(winner.d);
   if(!shortest&&(walking||mode==='smart')&&!usePrice&&available.length>1)reason+=' · prix exclus du classement';
  }
  if(winner&&Number(minimum.value)){
   const nearest=all.filter(a=>withinCap(a.price)&&a.p.status==='available').sort((a,b)=>a.d-b.d)[0];
   reason+=' · Minimum de '+minimum.value+' places';
   if(nearest&&!meetsMinimum(nearest.p)){
    reason+=' · Le plus proche ne signale que '+nearest.p.free+(nearest.p.free===1?' place.':' places.');
   }
  }
  best.disabled=!bestId;
  arrange();
  if(!compare.open||get('compare-panel').hidden)return;
  entries.sort((a,b)=>Number(b.p.status==='available')-Number(a.p.status==='available')||
   ordered(a,b));
  const basis=byFoot?'Durées à pied estimées par l’IGN · rayon à vol d’oiseau.':originLabel()+' Marche estimée à 4,5 km/h.';
  get('live-origin').textContent=basis+(subset&&!byFoot?' Trajets IGN partiels, non classés.':'')+(walkOnly.checked?' Sélection limitée aux trajets calculés.':'');
  get('live-balance').textContent=available.length+' parking'+(available.length===1?'':'s')+' avec places · '+pricedCount+' tarif'+(pricedCount===1?' vérifié':'s vérifiés');
  const first=entries[0];
  if(indicative)get('live-balance').textContent=available.length+' avec places · '+pricedCount+' avec prix indicatif';
  if(['Rennes Citédia','Marseille'].includes(city.value))get('live-balance').textContent=entries.filter(a=>a.price!==null).length+' tarifs · places à confirmer';
  if(capped)get('live-balance').textContent+=budgetSummary(eligible,Number(cap.value),city.value,stay?.end);
  const note=shortest?(byFoot?'Trajet IGN le plus rapide dans le budget.':'Distance à vol d’oiseau dans le budget. Prix le plus bas à distance égale.'):
   ['Rennes Citédia','Marseille'].includes(city.value)?'Les places restent à confirmer auprès du parking.':byFoot?('Durée de marche '+(walking?'comptée deux fois':'comptée une fois')+', places libres comptées une fois. '+(usePrice?'Prix compté une fois.':'Prix exclus.')):walking?'Distance comptée deux fois, places une fois.'+(usePrice?' Prix compté une fois.':' Prix exclus.'):budget?'Disponibles avec prix connu uniquement · distance, places et prix.':mode==='smart'?(usePrice?'Classement selon la distance, les places et le prix.':'Classement selon la distance et les places libres.'):
   mode==='price'?(city.value==='La Rochelle'?'Estimations du simulateur municipal hors abonnement Yélo.':indicative?'Prix indicatifs du SMMAG et gratuités de la Métropole.':'Seuls les tarifs vérifiés sont comparés.'):'Les parkings disponibles apparaissent en premier.';
  const coverage=mode==='smart'&&!usePrice&&pricedCount?' Prix exclus ('+pricedCount+'/'+available.length+(indicative?' estimés).':' vérifiés).'):'';
  const period=city.value==='Rennes Citédia'&&Date.now()>=januaryStart&&Date.now()<rateExpiry[city.value]?' Kennedy · tarif à confirmer.':cities[city.value]?.provisional?' Données en vérification, hors conseil.':['Nantes','Bordeaux','Strasbourg','Lille','Poitiers','Rennes Citédia','Lyon','Marseille','Grenoble','La Rochelle','Orléans','Fleury-les-Aubrais'].includes(city.value)?' Séjour de '+duration.selectedOptions[0].text+' dès '+arrival+'.':'';
  const freshnessRule=mode==='smart'?' À un point près, un relevé de moins de 5 min peut remplacer un relevé de 10 à 15 min. Maximum 200 m de plus à vol d’oiseau ou 3 min de plus avec les trajets IGN. Au moins 5 places ou autant que le premier si celui-ci en a moins. En cas de baisse rapide, à un point près et avec le même détour maximal, priorité à un parking sans alerte avec plus de places et un relevé de moins de 5 min. Un tarif connu doit rester égal ou baisser.':'';
  get('live-method').textContent=(partial&&rows.length?'Flux partiel. ':'')+note+coverage+period+(compromise?' Fraîcheur comptée une fois par rang (moins de 5 min, 5 à moins de 10 min, 10 à 15 min).':'')+' '+(byFoot?basis:originLabel()+' '+assumption)+freshnessRule+' Hors filtres classiques.';
  const closest=Math.min(...available.map(range)),most=Math.max(...available.map(a=>a.p.free));
  const priced=available.filter(a=>a.price!==null),lowest=Math.min(...priced.map(a=>a.price));
  updatePair(entries.filter(a=>a.p.status==='available'&&recent(a.p)));
  compactButton.hidden=!available.length;
  const countLabel=available.length+(available.length===1?' parking disponible':' parkings disponibles');
  compactButton.textContent=compact?'Voir les fiches détaillées':'En bref · '+countLabel;
  function comparisonStrip({p,price,d,route}){
   const strip=element('span','');
   strip.className='live-metrics';
   const minutes=route?.minutes??walkMinutes(d);
   for(const [title,value] of [
    ['Places libres',String(p.free)],
    [route?'Marche IGN':'Marche estimée','≈ '+minutes+' min'],
    ['Prix du séjour',price===null?'Inconnu':euros.format(price)]
   ]){
    const cell=element('span','');
    cell.append(element('small',title),element('b',value));
    strip.append(cell);
   }
   if(price===null)strip.lastChild.className='unpriced';
   return strip;
  }
  function comparisonContext(entry){
   const {route,d,price,p}=entry;
   const distance=route?displayDistance(route.distance)+' à pied':displayDistance(d)+' à vol d’oiseau';
   return distance+(price===null?'':' · '+duration.selectedOptions[0].text+(['Orléans','Fleury-les-Aubrais'].includes(city.value)?' · Orléans Gestion':city.value==='La Rochelle'?' · simulation municipale':['Grenoble','La Rochelle'].includes(city.value)?(price===0?' · offre de décembre':' · estimation SMMAG'):city.value==='Lyon'?' · estimation LPA':city.value==='Poitiers'?' · Grand Poitiers 2025':['Marseille','Lille'].includes(city.value)?' · estimation EFFIA':city.value==='Strasbourg'?' · estimation Parcus':city.value==='Bordeaux'?' · estimation METPARK dès '+arrival:' · estimation Naolib'))+(entry===winner&&compromise?'':' · '+age(p.time));
  }
  if(compact&&available.length){
   const choices=entries.filter(a=>a.p.status==='available');
   list.replaceChildren(...choices.map(entry=>{
    const {p}=entry;
    const row=element('button','');
    row.className='compact-row';
    if(entry===winner)row.dataset.choice='true';
    row.append(element('strong',(entry===winner?'★ ':'')+p.name));
    row.append(comparisonStrip(entry),element('small',comparisonContext(entry)));
    if(entry===winner)row.append(element('small',reason));
    row.onclick=()=>{if(recent(p)&&rows.includes(p))locate(p);else render()};
    return row;
   }));
   return;
  }
  const items=entries.map((entry,i)=>{
   const {p,d,price,route}=entry;
   const choice=i===0&&first.p.status==='available'&&(mode!=='price'||price!==null);
   const card=element('div','');card.className='live-card';
   const button=element('button','');
   if(choice){
    button.dataset.choice='true';
    button.append(element('small',reason));
    button.append(element('strong',({walk:'Priorité marche',budget:indicative?'Compromis avec prix indicatif':'Compromis avec prix vérifié',smart:'Meilleur compromis',distance:'Le plus proche',free:'Le plus de places',price:indicative?'Estimation la plus basse':priced.length>1?'Tarif le plus bas connu':'Seul tarif vérifié'})[mode]));
   }
   if(!choice&&p.status==='available'){
    const badges=[];
    if(range(entry)===closest)badges.push(byFoot?'Marche la plus rapide':'Le plus proche');
    if(p.free===most)badges.push('Le plus de places');
    if(price!==null&&price===lowest&&priced.length>1)badges.push(indicative?'Estimation la plus basse':'Prix vérifié le plus bas');
    if(badges.length)button.append(element('strong',badges.join(' · ')));
   }
   if(p.status==='available'){
    button.append(element('span',p.name),comparisonStrip(entry),
     element('small',comparisonContext(entry)));
    if(operator(p)||isBassins(p))button.append(element('small',Date.now()>=priceCutoff()?expiryNotice:
     operator(p)?'Tarifs METPARK sur la fiche':'Grille EFFIA sur la fiche'));
   }else{
    button.append(p.name,element('span',' · '+label(p)),
     element('small',displayDistance(d)+' · '+walk(d)+(city.value==='Rennes Citédia'?' · Lot publié · ':' · ')+(afterPublication(p)?'Heure incohérente':age(p.time))),
     element('small',(operator(p)||isBassins(p))&&Date.now()>=priceCutoff()?expiryNotice:operator(p)?'Tarifs METPARK sur la fiche':isBassins(p)?'Grille EFFIA sur la fiche':price===null?'Tarif non vérifié':euros.format(price)+(city.value==='Rennes Citédia'?' · estimation C-Park':['Orléans','Fleury-les-Aubrais'].includes(city.value)?' · Orléans Gestion':city.value==='La Rochelle'?' · simulation municipale':['Grenoble','La Rochelle'].includes(city.value)?(price===0?' · offre de décembre':' · estimation SMMAG'):city.value==='Lyon'?' · estimation LPA':city.value==='Poitiers'?' · Grand Poitiers 2025':['Marseille','Lille'].includes(city.value)?' · estimation EFFIA':city.value==='Strasbourg'?' · estimation Parcus':city.value==='Bordeaux'?' · estimation METPARK':' · estimation Naolib')));
   }
   if(canPlanRoute(p))button.append(element('small','Itinéraire sur la fiche'));
   const differences=liveDifferences(entry,winner);
   if(differences.length){
    const comparison=element('small','Par rapport au premier choix · '+differences.join(' · '));
    comparison.className='live-difference';
    button.append(comparison);
   }
   button.onclick=()=>locate(p);
   card.append(button);
   if(p.status==='available'){
    card.append(directions(p));
   }
   return card;
  });
  list.replaceChildren(...(items.length?items:[!rows.length?state.textContent:!all.length&&Number(radius.value)?'Aucun résultat dans ce rayon. Élargis la recherche.':!eligible.length&&Number(minimum.value)?'Aucun parking ne signale au moins '+minimum.value+' places libres ici. Réduis le minimum ou élargis le rayon.':capped&&eligible.length&&eligible.every(a=>a.price===null)?'Aucun tarif confirmé pour ce séjour. Choisis « Tous » pour voir les parkings sans prix.':cap.value==='0'&&!withinBudget.length?'Aucune gratuité confirmée pour toute cette durée. Retire le filtre pour voir les autres tarifs.':capped&&!withinBudget.length?'Aucun prix connu dans ce budget. Sélectionne « Tous » pour revoir les autres parkings.':budget?'Aucun parking disponible avec prix connu pour ce séjour.':'Aucune place confirmée']));
 }
 const liveDuration=get('live-duration');
 liveDuration.replaceChildren(...Array.from(duration.options,o=>o.cloneNode(true)));
 liveDuration.value=duration.value;
 liveDuration.onchange=()=>{
  duration.value=liveDuration.value;
  list.scrollTop=0;
  duration.dispatchEvent(new Event('change',{bubbles:true}));
 };
 duration.addEventListener('change',()=>{
  liveDuration.value=duration.value;
  if(active&&rows.length)render();else ranking();
 });
 compare.ontoggle=ranking;
 const rememberSort=get('remember-sort'),sortFeedback=get('sort-feedback');
 const sortKey='parklibre.beta.liveSort';
 let priority='smart';
 try{
  const saved=localStorage.getItem(sortKey);
  if(Array.from(sort.options).some(option=>option.value===saved)){
   priority=saved;
   rememberSort.checked=true;
  }
 }catch{}
 function savePriority(){
  sortFeedback.textContent='';
  try{
   if(rememberSort.checked)localStorage.setItem(sortKey,priority);
   else localStorage.removeItem(sortKey);
  }catch{
   sortFeedback.textContent=rememberSort.checked?'Tri valable dans cet onglet uniquement.':'Effacement impossible. Le tri précédent peut revenir à la réouverture.';
   rememberSort.checked=false;
  }
 }
 rememberSort.onchange=()=>{
  priority=sort.value;
  savePriority();
 };
 const refreshAccess=()=>{if(active)render()};
 get('height-filter').addEventListener('input',refreshAccess);
 get('pmr-filter').addEventListener('change',refreshAccess);
 cap.onchange=minimum.onchange=radius.onchange=()=>{list.scrollTop=0;ranking()};
 sort.onchange=()=>{
  priority=sort.value;
  sortFeedback.textContent='';
  if(rememberSort.checked)savePriority();
  list.scrollTop=0;
  ranking();
 };
 get('compare-button').addEventListener('click',()=>{if(active){compare.open=true;queueMicrotask(ranking)}});

 const groupSheet=get('group-sheet'),groupList=get('group-list');
 const groupFilter=get('group-filter'),groupAll=get('group-all'),groupFree=get('group-free');
 const groupSearch=get('group-search');
 const searchKey=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
 groupSearch.oninput=()=>{
  if(groupIds){updateGroup();groupList.scrollTop=0}
 };
 let groupIds=null,groupAvailable=false;
 backGroup.onclick=()=>{
  if(!returnGroup)return;
  const saved=returnGroup;
  detail.close();
  groupIds=saved.ids;
  groupAvailable=saved.available;
  groupSearch.value=saved.query;
  updateGroup();
  if(!groupIds)return;
  groupSheet.showModal();
  groupList.scrollTop=saved.scroll;
  const row=Array.from(groupList.querySelectorAll('button')).find(b=>b.dataset.site===saved.id);
  if(row){
   row.focus({preventScroll:true});
   row.scrollIntoView({block:'nearest'});
  }
 };
 groupSheet.addEventListener('close',()=>{
  if(groupSheet.open)return;
  groupIds=null;
  groupSearch.value='';
  groupSearch.hidden=true;
  groupAvailable=false;
  groupFilter.hidden=true;
 });
 for(const control of [groupAll,groupFree]){
  control.onclick=()=>{
   if(!groupIds)return;
   groupAvailable=control===groupFree;
   updateGroup();
   groupList.scrollTop=0;
  };
 }
 function updateGroup(){
  const sites=rows.filter(p=>groupIds.has(p.id)&&shown(p));
  if(!sites.length){groupSheet.close();groupIds=null;return}
  const available=p=>p.status==='available'&&recent(p);
  const recommended=p=>available(p)&&p.id===bestId;
  const count=sites.filter(available).length;
  groupFilter.hidden=count===0||count===sites.length;
  if(groupFilter.hidden)groupAvailable=false;
  groupAll.textContent='Tous ('+sites.length+')';
  groupFree.textContent='Disponibles ('+count+')';
  groupAll.setAttribute('aria-pressed',String(!groupAvailable));
  groupFree.setAttribute('aria-pressed',String(groupAvailable));
  sites.sort((a,b)=>Number(recommended(b))-Number(recommended(a))||Number(available(b))-Number(available(a))||distance(a)-distance(b)||a.name.localeCompare(b.name,'fr'));
  get('group-title').textContent=sites.length+(sites.length===1?' parking':' parkings');
  const focused=document.activeElement;
  const previous=focused?.dataset.site;
  const local=parisWallTime(Date.now()+60000),arrival=local.slice(11);
  const minutes=Number(duration.value),stay=plannedStay(local.slice(0,10),arrival,minutes);
  // Le premier choix est trié en tête seulement s’il appartient à ce groupe.
  let reference;
  groupSearch.hidden=sites.length<5&&!groupSearch.value;
  const query=searchKey(groupSearch.value);
  const title=p=>p.id==='La Rochelle:17300-P-007'&&p.name==='Verdun'?'Verdun (souterrain)':p.name;
  const matches=(groupAvailable?sites.filter(available):sites).filter(p=>!query||searchKey(title(p)).includes(query));
  const buttons=matches.map(p=>{
   const groupName=title(p);
   const row=element('button',groupName);
   row.dataset.site=p.id;
   if(recommended(p)){
    row.dataset.choice='true';
    row.prepend(element('span','★ Premier choix · '+sort.selectedOptions[0].text));
   }
   const measured=['available','full'].includes(p.status)&&recent(p);
   const status=element('small',label(p)+(measured?' · '+age(p.time):'')+' · '+displayDistance(distance(p)));
   if(kind(p)==='expired')status.style.color='#d8beff';
   if(available(p))status.style.color='var(--green)';
   row.append(status);
   const route=destination&&lastWalk?.target===destination&&lastWalk.routes.get(p.id);
   const price=livePrice(p,minutes,arrival,stay)??null;
   const trip=route?walkLabel(route):walk(distance(p))+' · à vol d’oiseau';
   const cost=price===null?'Prix inconnu':'≈ '+euros.format(price)+' pour '+duration.selectedOptions[0].text;
   const line=element('small',cost+' · '+trip);
   line.className='group-trip';
   if(!withinCap(price))line.textContent+=price===null?' · budget non vérifiable':' · hors budget';
   row.append(line);
   const entry={p,price,route,d:distance(p)};
   if(recommended(p))reference=entry;
   const differences=available(p)?liveDifferences(entry,reference):[];
   const comparison=differences.length?'Écart avec le premier choix · '+differences.join(' · '):'';
   if(comparison){
    const detail=element('small',comparison);
    detail.className='live-difference';
    row.append(detail);
   }
   row.setAttribute('aria-label',[recommended(p)&&'Premier choix',groupName,status.textContent,line.textContent,comparison].filter(Boolean).join(' · '));
   const wasAvailable=available(p);
   row.onclick=()=>{
    if(!rows.includes(p)||(wasAvailable&&!available(p))){render();return}
    const saved={ids:groupIds,available:groupAvailable,query:groupSearch.value,scroll:groupList.scrollTop,id:p.id};
    groupSheet.close();
    focus=null;
    showDetail(p.id,saved);
   };
   return row;
  });
  const summary=query?(buttons.length?buttons.length+(buttons.length===1?' résultat':' résultats'):groupAvailable?'Aucun résultat disponible. Essaie « Tous ».':'Aucun parking trouvé dans ce groupe.'):count+(count===1?' parking avec des places':' parkings avec des places');
  groupList.replaceChildren(element('small',summary+' · '+originLabel()),...buttons);
  if(previous)buttons.find(row=>row.dataset.site===previous)?.focus({preventScroll:true});
  const zoom=get('group-zoom'),bounds=L.latLngBounds(sites.map(p=>p.coords));
  zoom.hidden=map.getBoundsZoom(bounds)<=map.getZoom();
  zoom.onclick=()=>{groupSheet.close();map.fitBounds(bounds)};
 }
 layer.on('clusterclick clusterkeypress',event=>{
  if(event.type==='clusterkeypress'&&event.originalEvent.key!=='Enter')return;
  groupIds=new Set(event.layer.getAllChildMarkers().map(pin=>pin.options.siteId));
  updateGroup();
  if(groupIds){groupSheet.showModal();groupList.scrollTop=0}
 });
 function render(){
  clearTimeout(expiry);
  const now=Date.now();
  let next=reviewed()&&gridEnd-now<900001?gridEnd:Infinity,latest=-Infinity;
  if(['Nantes','Lyon','Strasbourg','Lille'].includes(city.value)&&now<accessReviewEnd&&accessReviewEnd-now<900001)next=Math.min(next,accessReviewEnd);
  next=Math.min(next,nextTariffCheck(city.value,now));
  const totals={available:0,full:0,limited:0,expired:0,unknown:0};
  const ids=new Set(rows.map(p=>p.id));
  for(const [id,pin] of pins){
   if(!ids.has(id)){layer.removeLayer(pin);pins.delete(id)}
  }
  for(const p of rows){
   if(p.status!=='unknown'){
    if(!recentReading(p,now)){p.status='unknown';p.free=null}
    else{
     next=Math.min(next,p.time+900001);
     for(const delay of [300000,600000,840001])if(p.time+delay>now)next=Math.min(next,p.time+delay);
     latest=Math.max(latest,p.time);
    }
   }
   if(p.status==='unknown'&&!p.invalidClock&&p.time<=now&&now-p.time<=900000)next=Math.min(next,p.time+900001);
   const type=kind(p);
   totals[type==='uncounted'?'unknown':type]++;
   if(!shown(p)){
    if(pins.has(p.id)){layer.removeLayer(pins.get(p.id));pins.delete(p.id)}
    continue;
   }
   const text=({available:p.free,full:'0',limited:'!',expired:clockIcon})[type]??'?';
   const title=p.name+' · '+label(p);
   let pin=pins.get(p.id);
   if(pin&&!pin.getLatLng().equals(p.coords)){layer.removeLayer(pin);pin=null}
   if(!pin){
    pin=L.marker(p.coords,{icon:icon(type,text),title,expired:type==='expired',free:p.free,siteId:p.id}).addTo(layer);
    pin.on("click",()=>{focus=null;showDetail(p.id)});
    pins.set(p.id,pin);
   }else if(pin.options.title!==title){
    pin.options.title=title;pin.options.expired=type==='expired';pin.options.free=p.free;
    pin.setIcon(icon(type,text));
    const node=pin.getElement();
    if(node){node.title=title;node.setAttribute('aria-label',title)}
   }
  }

  layer.refreshClusters();

  near.disabled=!totals.available;
  const future=rows.filter(p=>p.time>now||p.invalidClock).length;
  const staticCount=rows.filter(p=>p.inventoryOnly).length;
  const measured=rows.length-staticCount;
  const clockMismatch=rows.filter(afterPublication).length;
  const feedLabel=future===measured?'horodatages incohérents':cities[city.value]?.provisional?'en vérification':'flux reçu';
  state.textContent=(staticCount?rows.length+' parkings · ':'')+measured+(measured===1?' relevé · ':' relevés · ')+(partial?'flux partiel':feedLabel);
  if(!measured)state.textContent=staticCount+' parkings · flux indisponible';
  if(outage){
   state.textContent=outage+' · '+staticCount+(staticCount===1?' emplacement':' emplacements');
  }
  if(!partial&&measured&&clockMismatch===measured)state.textContent=measured+(measured===1?' relevé · ':' relevés · ')+'horaires incohérents';
  counts.replaceChildren(...[
   ['#64edb5',totals.available+' disponible'+(totals.available===1?'':'s')],['#ff939e',totals.full+' complet'+(totals.full===1?'':'s')],
   ['#ffd493','! '+totals.limited+' limités/fermés'],['#d7e1ef','? '+totals.unknown+' inconnu'+(totals.unknown===1?'':'s')],
   ...(totals.expired?[['#d8beff','◷ '+totals.expired+' expiré'+(totals.expired===1?'':'s')]]:[])
  ].map(([color,text])=>{const span=element('span',text);span.style.color=color;return span}));
  const old=totals.expired;
  if(measured&&old===measured)state.textContent=old===1?'Relevé expiré':'Tous les relevés sont expirés';
  const freshness=outage?'Disponibilités inconnues':latest>0?(city.value==='Rennes Citédia'?'Publication du lot · ':'Dernier relevé · ')+age(latest):'Aucun relevé récent';
  const timing=measured&&clockMismatch===measured?'Places masquées · relevés postérieurs à leur publication':
   measured&&future===measured?'Places masquées · heures incohérentes':freshness;
  time.textContent=[timing,future&&future<measured&&future+(future===1?' relevé écarté':' relevés écartés'),city.value==='La Rochelle'&&'Différé',['Grenoble','La Rochelle'].includes(city.value)&&'Horaires à vérifier',city.value==='Rennes'&&'P+R · solistes',cities[city.value]?.provisional&&'À vérifier'].filter(Boolean).join(' · ');
  if(measured&&old===measured&&!outage){
   const last=rows.reduce((t,p)=>expired(p)&&!p.inventoryOnly?Math.max(t,p.time):t,-Infinity);
   if(Number.isFinite(last))time.textContent='Dernier relevé · '+date.format(last)+' (Paris) · disponibilité inconnue';
  }
  const regressions=rows.filter(p=>p.regressed&&!expired(p)).length;
  if(regressions)time.textContent+=' · '+regressions+(regressions===1?' relevé plus ancien écarté':' relevés plus anciens écartés');
  const excess=rows.filter(p=>p.overCapacity&&recent(p)).length;
  if(excess){
   const warning=excess+(excess===1?' comptage écarté':' comptages écartés')+' · capacité dépassée';
   time.textContent=excess===measured?warning:time.textContent+' · '+warning;
   for(const p of rows)if(p.overCapacity&&recent(p))next=Math.min(next,p.time+900001);
  }
  if(Number.isFinite(next))expiry=setTimeout(render,Math.max(1,next-now));
  if(quotaNotice)time.textContent=quotaNotice;
  get('live-diagnostics').textContent=[city.value,quotaNotice||timing,
   staticCount&&staticCount+' emplacements sans relevé',
   unlocated.length&&'Sans coordonnées : '+unlocated.join(', '),
   future&&future+(future===1?' horodatage écarté':' horodatages écartés'),city.value==='La Rochelle'&&'La Rochelle · différé',Object.hasOwn(orleansTowns,city.value)?city.value:city.value==='Orléans'&&'Orléans Métropole',city.value==='Poitiers'&&'Grand Poitiers',['Grenoble','La Rochelle'].includes(city.value)&&'SMMAG · horaires à vérifier',city.value==='Rennes'&&'P+R · solistes',cities[city.value]?.provisional&&'Comptages à vérifier'].filter(Boolean).join(' · ');
  ranking();
  if(groupIds&&groupSheet.open)updateGroup();
  if(detail.open)showDetail(selectedId);
 }
 const offlineFind=get('offline-find'),offlineName=get('offline-name'),offlineResults=get('offline-results');
 const foldName=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function searchKnown(){
  const query=foldName(offlineName.value);
  const words=query.split(' ');
  const matches=query?rows.filter(p=>{
   const name=foldName(p.name);
   return words.every(word=>name.includes(word));
  }).sort((a,b)=>a.name.localeCompare(b.name,'fr')):[];
  get('offline-total').textContent=!query?'':matches.length?matches.length+(matches.length===1?' emplacement':' emplacements')+' · disponibilité inconnue':'Aucun emplacement connu pour ce nom';
  offlineResults.replaceChildren(...matches.map(p=>{
   const button=element('button',p.name);
   button.onclick=()=>{if(outage&&rows.includes(p))locate(p)};
   return button;
  }));
  offlineResults.scrollTop=0;
 }
 offlineName.oninput=searchKnown;
 function setOutage(message){
  offlineFind.hidden=!message;
  if(!message)offlineName.value='';
  searchKnown();
  outage=message;
  only.disabled=Boolean(message);
  only.textContent=message?'Filtre en pause':'Disponibles';
 }
 function locationOnly({id,name,coords,sourceIndex}){
  return {id,name,coords,sourceIndex,time:NaN,status:'unknown',free:null,inventoryOnly:true,sessionOnly:true};
 }
 function unavailable(message){
  // Keep only locations from this city, never previous counts or advice.
  focus=null;
  partial=true;
  unlocated=[];
  const locations=new Map(siteInventory(city.value).map(site=>[site.id,{
   ...site,coords:[site.location.lat,site.location.lon],time:NaN
  }]));
  for(const p of rows){
   if(!locations.has(p.id))locations.set(p.id,locationOnly(p));
  }
  if(!locations.size)return clear(quotaNotice||message+' · aucun relevé');
  rows=[...locations.values()];
  setOutage(message);
  render();
 }
 function clear(message){
  pair.open=false;pairIds=null;pair.hidden=true;
  fullChoice=undefined;
  bestId=undefined;
  updateReplacement();
  setOutage('');
  if(groupIds){groupSheet.close();groupIds=null}
  clearTimeout(expiry);
  detail.close();near.disabled=true;rows=[];pins.clear();layer.clearLayers();
  state.textContent=message;counts.replaceChildren();time.textContent='';get('live-diagnostics').textContent='';
  list.replaceChildren();ranking();
 }
 // Un lot en cache peut arriver après un relevé plus récent.
 const latestSeen=new Map();
 let loadingGeneration=null;
 async function refresh(){
  // Le retour au premier plan et la reconnexion peuvent arriver ensemble.
  if(document.hidden||loadingGeneration===generation)return;
  const run=++generation;
  if(!connected())return unavailable('Hors ligne');
  if(!rows.length)state.textContent='Actualisation…';
  loadingGeneration=run;
  let results;
  try{
   results=await cities[city.value].load();
  }finally{
   if(loadingGeneration===run)loadingGeneration=null;
  }
  if(run!==generation||!active)return;
  partial=results.some(r=>r.status==='rejected'||r.value.partial||!r.value.length);
  unlocated=results.flatMap(r=>r.value?.unlocated||[]);
  const records=new Map();
  const now=Date.now();
  const validClock=p=>Number.isFinite(p.time)&&p.time<=now&&!p.invalidClock;
  for(const [sourceIndex,result] of results.entries()){
   if(result.status!=='fulfilled')continue;
   for(const p of result.value){
    const {lat,lon}=p.location||{};
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){partial=true;continue}
    const time=measurementTime(p.updatedAt);
    const previous=records.get(p.id);
    // A malformed or future duplicate must never mask a usable measurement.
    if(previous){
     if(!validClock({...p,time}))continue;
     if(validClock(previous)){
      if(time<previous.time)continue;
      if(time===previous.time){
       // Un troisième doublon ne doit pas annuler un désaccord au même instant.
       if(!previous.conflict&&['status','free','capacity','reported'].some(key=>previous[key]!==p[key])){
        Object.assign(previous,{conflict:true,status:'unknown',free:null,capacity:null,reported:null});
        partial=true;
       }
       continue;
      }
     }
    }
    records.set(p.id,{...p,sourceIndex,name:p.name||'Parking',coords:[lat,lon],time});
   }
  }
  const quota=results.find(x=>x.reason?.message==='quota')?.reason;
  quotaNotice=quota?'Quota du fournisseur atteint · nouvel essai dès le '+date.format(quota.retryAt)+' (Paris)':'';
  if(quota){
   clearInterval(timer);
   timer=setTimeout(()=>{
    if(!active)return;
    if(run===generation)refresh();
    timer=setInterval(()=>{if(rows.length)render();refresh()},60000);
   },Math.max(1000,quota.retryAt-Date.now()+250));
  }
  if(!records.size){
   const empty=results.length>0&&results.every(r=>r.reason?.message==='Flux vide'||r.value?.length===0);
   return unavailable(empty?'Aucun relevé transmis':'Flux indisponible');
  }
  const previousRows=new Map(rows.map(p=>[p.id,p]));
  for(const [id,t] of latestSeen)if(now-t>900000||t>now)latestSeen.delete(id);
  for(const p of records.values()){
   if(!validClock(p)||now-p.time>900000||p.conflict)continue;
   if(p.time<latestSeen.get(p.id)){
    Object.assign(p,{regressed:true,status:'unknown',free:null,reported:null});
   }else if(!p.inventoryOnly)latestSeen.set(p.id,p.time);
   p.samples=vacancySamples(p,previousRows.get(p.id),now);
  }
  // Les flux nantais ont un ordre fixe. Seule la source en panne conserve ses positions.
  if(city.value==='Nantes'&&partial){
   for(const p of rows){
    const source=results[p.sourceIndex];
    if(!records.has(p.id)&&source&&(source.status==='rejected'||!source.value.length)){
     records.set(p.id,locationOnly(p));
    }
   }
  }
  // Garder uniquement la position de la fiche ouverte si son relevé disparaît.
  if(detail.open&&!records.has(selectedId)){
   const previous=rows.find(p=>p.id===selectedId);
   if(previous){
    records.set(previous.id,locationOnly(previous));
    partial=true;
   }
  }
  setOutage('');
  rows=[...records.values()];
  // Keep the map informative if there are no confirmed vacancies on first load.
  if(filtered()&&!pins.size&&!rows.some(p=>p.status==='available'&&recent(p)))only.setAttribute('aria-pressed','false');
  if(rows.length)render();
  else clear(quotaNotice||'Disponibilité inconnue · aucun relevé');
 }
 function startCity(keepView=false,availableOnly=false){
  latestSeen.clear();
  comparisonCenter=null;
  focus=null;
  only.setAttribute('aria-pressed',String(availableOnly));
  radius.value=minimum.value='0';
  quotaNotice='';
  generation++;clearInterval(timer);clear('Actualisation…');
  compare.querySelector('summary').textContent=city.value+(['Rennes Citédia','Marseille'].includes(city.value)?' · places à confirmer':' · en direct');
  const noPrices=!['Nantes','Bordeaux','Strasbourg','Lille','Poitiers','Rennes Citédia','Lyon','Marseille','Grenoble','La Rochelle','Orléans','Fleury-les-Aubrais'].includes(city.value);
  sort.querySelector('[value=price]').textContent=['Grenoble','La Rochelle'].includes(city.value)?'Prix indicatif croissant':'Le moins cher vérifié';
  sort.querySelector('[value=price]').disabled=noPrices;
  cap.value=previousBudget='';
  get('live-stay').hidden=noPrices;
  const reportedOnly=['Rennes Citédia','Marseille'].includes(city.value);
  sort.querySelector('[value=budget]').disabled=noPrices||reportedOnly;
  for(const key of ['smart','free'])sort.querySelector('[value='+key+']').disabled=reportedOnly;
  minimum.disabled=reportedOnly;
  // Un tri de remplacement reste limité à la ville où il est nécessaire.
  const preferredOption=Array.from(sort.options).find(option=>option.value===priority);
  sort.value=preferredOption.disabled?(reportedOnly?'price':'smart'):priority;
  sortFeedback.textContent=preferredOption.disabled?'Ton tri habituel est indisponible ici. Tri temporaire · '+sort.selectedOptions[0].text+'.':'';
  if(!keepView)map.setView(cities[city.value].center,12,{animate:false});
  refresh();timer=setInterval(()=>{if(rows.length)render();refresh()},60000);
 }
 get('show-catalogue').onclick=()=>toggle.click();
 city.onchange=()=>{if(!city.value)return;resetDestination();updateShortcut();if(active)startCity();else switchLive(true)};
 toggle.onclick=()=>switchLive(false);
 function switchLive(selectingCity){
  if(!active&&parisArea()){showParisChecks();return}
  active=!active;
  nearby.disabled=active;
  nearby.textContent=active?'Proche':'Proches';
  nearby.setAttribute('aria-label',active?'Parking avec places le plus proche':'Les plus proches');
  shortcut.hidden=true;
  toggle.setAttribute('aria-pressed',String(active));
  toggle.textContent=active?'Quitter le direct':'Temps réel';
  info.hidden=compare.hidden=!active;
  info.parentNode.classList.toggle('live-on',active);
  if(active){
   near.disabled=true;base.remove();layer.addTo(map);
   markerObserver.observe(map.getPane('markerPane'),{childList:true});
   for(const el of [map.getContainer(),...document.querySelectorAll('.toolbar,.live-control,.leaflet-control-zoom')])controlsObserver.observe(el);
   startCity(!selectingCity,!selectingCity&&!cities[city.value].provisional);
  }else{
   suggestCity();updateShortcut();markerObserver.disconnect();controlsObserver.disconnect();
   generation++;clearInterval(timer);clear('');layer.remove();base.addTo(map);compare.open=false;
  }
 };
 window.addEventListener('offline',()=>{if(active){generation++;unavailable('Hors ligne')}});
 window.addEventListener('pageshow',()=>{if(active&&rows.length)render()});
 for(const event of ['online','parklibre-origin-online'])window.addEventListener(event,()=>{if(active)refresh()});
 document.addEventListener('visibilitychange',()=>{
  if(active&&!document.hidden){
   if(rows.length)render();
   if(!rows.length||!rows.some(p=>p.time<=Date.now()&&Date.now()-p.time<60000))refresh();
  }
 });
}
