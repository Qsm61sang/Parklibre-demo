// Cloudflare Pages · La Rochelle, Licence Ouverte. No incoming headers or query forwarded.
const source='https://opendata.agglo-larochelle.fr/sites/default/files/dataset/5ab/f904f-38c3-4fae-b510-49ce1a60f7bd/od_parking_dispo.csv';
const paris=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium'});
function timestamp(value){
 const local=value.split('.')[0];
 if(!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d(?:\.\d+)?$/.test(value))return NaN;
 const utc=Date.parse(local.replace(' ','T')+'Z');
 if(!Number.isFinite(utc))return NaN;
 const matches=[utc-3600000,utc-7200000].filter(t=>paris.format(t)===local);
 return matches.length===1?matches[0]:NaN;
}
function fields(line){
 const values=[];
 let i=0;
 for(;;){
  let value='';
  if(line[i]==='"'){
   i++;
   while(true){
    const end=line.indexOf('"',i);
    if(end<0)throw Error('Guillemet manquant');
    value+=line.slice(i,end);
    i=end+1;
    if(line[i]!=='"')break;
    value+='"';
    i++;
   }
  }else{
   const begin=i;
   while(i<line.length&&line[i]!==','){
    if(line[i]==='"')throw Error('Champ invalide');
    i++;
   }
   value=line.slice(begin,i);
  }
  values.push(value.trim());
  if(i===line.length)return values;
  if(line[i++]!==',')throw Error('Séparateur invalide');
 }
}
const headers={'Cache-Control':'no-store'};
export async function onRequestGet(){
 let stage='transport';
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),7500);
 try{
  const request=()=>fetch(source,{redirect:'manual',signal:controller.signal,headers:{Accept:'text/csv'},cf:{cacheTtlByStatus:{'200-299':60,'400-599':0},cacheEverything:true}});
  // Share the original deadline across both attempts.
  let res;
  try{res=await request()}
  catch(error){
   if(controller.signal.aborted||!(error instanceof TypeError))throw error;
  }
  if(!res||([502,503,504].includes(res.status)&&!res.headers.has('retry-after'))){
   await res?.body?.cancel();
   await new Promise(resolve=>setTimeout(resolve,300));
   controller.signal.throwIfAborted();
   res=await request();
  }
  stage='http-'+res.status;
  if(!res.ok||Number(res.headers.get('content-length'))>100000)throw Error();
  const csv=await res.text();
  if(csv.length>100000)throw Error();
  stage='format';
  if(csv.trimStart().startsWith('<')){stage='html';throw Error()}
  const lines=csv.trim().split(/\r?\n/);
  if(!lines[0].includes(',')){stage='separator';throw Error()}
  stage='header-quoting';
  const keys=fields(lines.shift());
  stage='header';
  if(new Set(keys).size!==keys.length||!['id','nom','ylat','xlong','date_comptage','nb_places','nb_places_disponibles'].every(k=>keys.includes(k)))throw Error();
  const results=[],seen=new Set(),now=Date.now();
  for(const line of lines){
   if(!line.trim())continue;
   stage='quoting';
   const values=fields(line);
   stage='columns';
   if(values.length!==keys.length)throw Error();
   const r=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
   const {id,nom:name}=r;
   if(!/^17300-P-\d+$/.test(id)||!name||/camping/i.test(name))continue;
   stage='duplicate';
   if(seen.has(id))throw Error();
   seen.add(id);
   const lat=Number(r.ylat),lon=Number(r.xlong);
   if(!(lat>46.10&&lat<46.22&&lon> -1.25&&lon< -1.06))continue;
   stage='clock';
   const time=timestamp(r.date_comptage);
   const capacity=Number(r.nb_places),free=Number(r.nb_places_disponibles);
   const valid=time<=now&&/^\d+$/.test(r.nb_places_disponibles)&&/^\d+$/.test(r.nb_places)&&
    Number.isSafeInteger(capacity)&&capacity>0&&free<=capacity;
   results.push({id,name,location:{lat,lon},updatedAt:time<=now?new Date(time).toISOString():null,
    capacity:valid?capacity:null,free:valid?free:null});
  }
  stage='inventory';
  if(!results.length)throw Error();
  return Response.json({results,total_count:results.length},{headers});
 }catch{
  return Response.json({error:'Source indisponible',stage},{status:503,headers});
 }finally{clearTimeout(timeout)}
}
