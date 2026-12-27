import {loadNantes,loadBordeaux,loadRegional,orleansTowns,measurementTime} from '../beta/parklibre-live.mjs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile),cache=new Map();
const clocks=new Map();
function compareClocks(city,body,date){
 const doc=JSON.parse(body);
 const rows=city==='Lille'?doc.features:doc.results;
 if(!Array.isArray(rows))return;
 const gaps=[];
 for(const row of rows){
  const [stamp,reference]=city==='Lille'?[row?.properties?.dtdate,doc.timeStamp]:
   city==='Poitiers'?[row?.Dernière_mise_à_jour_Base,row?._updatedAt]:[row?.ts,date];
  const gap=measurementTime(stamp)- (city==='Strasbourg'?Date.parse(reference)+999:measurementTime(reference));
  if(Number.isFinite(gap))gaps.push(gap);
 }
 const ahead=gaps.filter(g=>g>0);
 const label=city==='Lille'?'Génération WFS':city==='Poitiers'?'Mise à jour de la ligne':'Réponse HTTP';
 clocks.set(city,[city,label,rows.length,gaps.length,ahead.length,ahead.length?Math.ceil(Math.max(...ahead)/1000)+' s':'—']);
}
async function read(url){
 const {stdout}=await run('curl',['--compressed','-sS','--max-time','15','-L','-w','\n%{http_code}\n%header{date}',url],{maxBuffer:8000000});
 const lines=stdout.split('\n'),date=lines.pop(),status=Number(lines.pop());
 return {body:lines.join('\n'),status,date};
}
const cities=['Nantes','Bordeaux','Lille','Cassis','Aubagne','Sénas','La Ciotat','Aix-en-Provence','Marseille','La Rochelle','Orléans',...Object.keys(orleansTowns),'Poitiers','Grenoble','Lyon','Rennes Citédia','Rennes','Strasbourg'];
console.log('# Contrôle des disponibilités — '+new Date().toISOString()+'\n');
console.log('| Secteur | Lignes | Comptages récents | Expirés | Futurs | Sans date | Autres statuts et alertes | État du flux |\n|---|---:|---:|---:|---:|---:|---|---|');
const results=await Promise.all(cities.map(async city=>{
 const sources=[];
 async function fetcher(path){
  const url=new URL(path,'https://parklibre-5rj.pages.dev/').href;
  if(!cache.has(url))cache.set(url,read(url));
  sources.push([...cache.keys()].indexOf(url)+1);
  const {body,status,date}=await cache.get(url);
  if(status===200&&['Lille','Poitiers','Strasbourg'].includes(city))compareClocks(city,body,date);
  return new Response(body,{status,headers:{Date:date}});
 }
 const batches=await (city==='Nantes'?loadNantes(fetcher):city==='Bordeaux'?loadBordeaux(fetcher):loadRegional(city,fetcher));
 const rows=batches.flatMap(b=>b.value||[]);
 const notes=batches.flatMap(b=>b.reason?[b.reason.code==='ENOENT'?'curl absent':/^HTTP \d+$/.test(b.reason.message)?b.reason.message:b.reason.message==='Flux vide'?'réponse vide':b.reason.message==='Flux incomplet'?'flux incomplet':b.reason instanceof SyntaxError?'JSON illisible':'lecture impossible']:b.value.partial?'partiel':!b.value.length?'vide':[]);
 const ages=rows.map(r=>Date.now()-measurementTime(r.updatedAt));
 const labels={unknown:'inconnu',closed:'fermé',threshold:'seuil',reported:'à confirmer',restricted:'restreint',uncounted:'sans comptage'};
 const details=Object.entries(labels).map(([key,title])=>[rows.filter(r=>r.status===key).length,title])
  .filter(([n])=>n).map(([n,title])=>n+' '+title);
 if(ages.some(a=>a<0))details.push('avance max. '+Math.ceil(-Math.min(...ages.filter(a=>a<0))/60000)+' min');
 if(rows.some(r=>r.overCapacity))details.push('capacité dépassée');
 const count=rows.filter((r,i)=>['available','full'].includes(r.status)&&ages[i]>=0&&ages[i]<=900000).length;
 return [city+' ('+sources.join(', ')+')',rows.length,count,ages.filter(a=>a>900000).length,ages.filter(a=>a<0).length,ages.filter(Number.isNaN).length,details.join(', ')||'—',notes.join(', ')||'lu'];
}));
for(const row of results)console.log('| '+row.join(' | ')+' |');
console.log('\nInstantané des réponses reçues depuis cet environnement. Les caches intermédiaires peuvent renvoyer des données anciennes. Un échec ici ne prouve pas une panne chez le fournisseur. Les valeurs sont des lignes avant regroupement sur la carte, incluant les emplacements de secours sans date. Seuls les statuts disponibles ou complets de 15 minutes au plus comptent comme comptages récents. Les annonces à confirmer sont exclues. Les secteurs peuvent se chevaucher, notamment autour d’Orléans.\n');
for(const [url,p] of cache){
 const info=await p.catch(()=>null);
 console.log([...cache.keys()].indexOf(url)+1+'. ['+new URL(url).hostname+']('+url+') — '+(info?'HTTP '+info.status+' · '+info.date:'échec réseau'));
}

console.log('\n## Horaires des sources avant filtrage sur la carte\n');
console.log('| Ville | Référence | Lignes brutes | Comparables | En avance | Avance maximale |\n|---|---|---:|---:|---:|---:|');
for(const city of ['Lille','Poitiers','Strasbourg']){
 console.log('| '+(clocks.get(city)??[city,'Indisponible','—','—','—','—']).join(' | ')+' |');
}
console.log('\nÀ Strasbourg, la comparaison utilise la fin de la seconde indiquée par le serveur HTTP. Les écarts ne permettent pas de déduire une correction de fuseau horaire.');
