import {nightSites} from './live-rates.mjs';
const sites=nightSites();
const age=t=>{
 const minutes=Math.floor((Date.now()-t)/60000);
 return !Number.isFinite(minutes)||minutes<0?'Heure inconnue':minutes===0?'À l’instant':'Il y a '+minutes+' min';
};
import {loadNantes,loadBordeaux} from './parklibre-live.mjs';


const date=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'});
const labels={full:'Complet',threshold:'Seuil de saturation atteint',closed:'Fermé',restricted:'Accès restreint',uncounted:'Sans comptage',unknown:'Disponibilité inconnue'};
const label=p=>p.status==='available'?p.free+(p.free===1?' place libre':' places libres'):labels[p.status];
const kind=p=>['restricted','closed','threshold'].includes(p.status)?'limited':p.status;
const stamp=p=>Number.isFinite(p.time)?date.format(p.time)+' · Paris':'Heure inconnue';
function element(tag,text){
 const node=document.createElement(tag);
 node.textContent=text;
 return node;
}
function icon(type,text){
 return L.divIcon({className:'live-pin '+type,html:String(text),iconSize:[44,40]});
}
export function attachLive(map,L,base){
 const get=id=>document.getElementById(id);
 const info=get('live-info'),state=get('live-state'),counts=get('live-counts'),time=get('live-time');
 const compare=get('live-compare'),sort=get('live-sort'),list=get('live-list');
 const layer=L.markerClusterGroup({maxClusterRadius:66,showCoverageOnHover:false,animate:false,
  iconCreateFunction:group=>{
   const all=group.getAllChildMarkers(),known=all.filter(m=>m.options.free!=null);
   const sum=known.reduce((n,m)=>n+m.options.free,0);
   const text=known.length?(known.length<all.length?'≥':'')+sum:'?';
   return L.divIcon({className:'live-pin group',iconSize:[55,46],
    html:all.length+' P<b>'+text+'</b>'});
  }});
 const pins=new Map();
 let timer,expiry,generation=0,active=false,rows=[],partial=false;
 const control=L.control({position:'bottomleft'});
 const cities={
  Nantes:{center:[47.2184,-1.5536],load:loadNantes,license:'ODbL'},
  Bordeaux:{center:[44.8378,-0.5792],load:loadBordeaux,license:'Licence Ouverte'}
 };
 const city=element('select','');
 city.id='live-city';city.setAttribute('aria-label','Ville en temps réel');
 for(const name of Object.keys(cities))city.add(new Option(name,name));
 const toggle=element('button','Temps réel');
 function suggestCity(){
  if(active)return;
  for(const [name,config] of Object.entries(cities)){
   if(map.distance(map.getCenter(),config.center)<20000)city.value=name;
  }
 }
 suggestCity();map.on('moveend',suggestCity);
 toggle.id='live-toggle';
 toggle.setAttribute('aria-pressed','false');
 control.onAdd=()=>{
  const bar=element('div','');bar.className='live-control';bar.append(city,toggle);
  L.DomEvent.disableClickPropagation(bar);L.DomEvent.disableScrollPropagation(bar);return bar;
 };
 control.addTo(map);

 const only=get('live-only'),near=get('live-near');
 const filtered=()=>only.getAttribute('aria-pressed')==='true';
 const shown=p=>!filtered()||p.status==='available';
 only.onclick=()=>{only.setAttribute('aria-pressed',String(!filtered()));if(rows.length)render()};
 function locate(p){
  const pin=pins.get(p.id);
  if(!pin)return;
  showView('map');
  map.setView(p.coords,17,{animate:false});
  layer.zoomToShowLayer(pin,()=>{if(layer.hasLayer(pin))showDetail(p.id)});
 }
 const distance=p=>map.distance(gpsCoords||map.getCenter(),p.coords);
 near.onclick=()=>{
  const best=rows.filter(p=>p.status==='available'&&Date.now()-p.time<=900000).sort((a,b)=>distance(a)-distance(b))[0];
  if(best)locate(best);
 };
 const duration=get('compare-duration');
 const detail=get('live-sheet'),body=get('live-detail');
 let selectedId=null;
 get('live-close').onclick=()=>detail.close();
 detail.addEventListener('click',event=>{
  if(event.target===detail&&event.clientY<detail.getBoundingClientRect().top)detail.close();
 });
 function directions(p){
  const link=element('a','Y aller');
  const [provider,url]=routeLinks(p.coords)[/iPhone|iPad|Macintosh/.test(navigator.userAgent)?0:1];
  link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Y aller · '+p.name+' · '+provider);
  link.className='go';
  return link;
 }
 function night(p,minutes,arrival,stay){
  const site=sites[p.id.split(':')[1]];
  const clean=s=>normalized(s).replace(/[^a-z0-9]/g,'');
  if(!site||!p.id.startsWith('244400404_parkings-publics-')||
    clean(site.name.slice(8))!==clean(p.name)||map.distance(site.coords,p.coords)>=1)return null;
  return naolibNight(site,minutes,arrival,stay)?.price??null;
 }
 const effia='https://www.effia.com/parking/parking-bordeaux-bassins-flot-effia';
 const isBassins=p=>p.id==='bordeaux:663'&&p.operatorUrl===effia&&p.name==='Bassins A Flots'&&/^1 quai Armand Lalande/i.test(p.address);
 function showDetail(id){
  const p=rows.find(item=>item.id===id);
  if(!p||!shown(p)){detail.close();return}
  selectedId=id;
  const fresh=p.time<=Date.now()&&Date.now()-p.time<=900000;
  const expanded=detail.open&&body.querySelector('details')?.open;
  get('live-name').textContent=p.name;
  const status=element('strong',fresh?label(p):labels.unknown);
  status.className=p.status==='available'&&fresh?'open':p.status;
  const when=element('small',(city.value==='Bordeaux'?'Fiche modifiée · ':'')+age(p.time)+' · '+stamp(p)+(p.time<Date.now()-900000?' · Relevé expiré':''));
  body.replaceChildren(status,when);
  if(p.address)body.append(element('span',isBassins(p)?'1 quai Armand Lalande · Bâtiment G1 · Bordeaux':p.address));
  if(fresh&&p.status==='available')body.append(directions(p));
  const local=parisWallTime(Date.now()+60000),arrival=local.slice(11);
  const minutes=Number(duration.value);
  const price=night(p,minutes,arrival,plannedStay(local.slice(0,10),arrival,minutes));
  const facts=element('div','');
  facts.className='facts';
  if(isBassins(p)){
   facts.append('Parking ouvert 24 h/24, 7 j/7\nVoiture sans réservation · 1 h à 2,80 €');
   const table=element('details','');
   table.open=!!expanded;
   table.append(element('summary','Grille EFFIA · consultée le 14/12/2026'),
    '15 min · 0,70 €   /   30 min · 1,40 €\n3 h · 7,60 €   /   6 h · 13,60 €\n12 h · 23,10 €   /   24 h · 24,80 €\n');
   const source=element('a','Vérifier sur le site EFFIA');
   source.href=effia;source.target='_blank';source.rel='noopener noreferrer';
   table.append(source);facts.append(table);
  }else{
   facts.textContent=(price===null?'Tarif non vérifié':euros.format(price)+' · nuit Naolib · '+duration.selectedOptions[0].text+' dès '+arrival)+'\nHoraires non vérifiés';
  }
  body.append(facts,element('small',city.value+' Métropole · '+cities[city.value].license));
  if(!detail.open){detail.showModal();detail.scrollTop=0}
 }
 function ranking(){
  if(!active||!compare.open||get('compare-panel').hidden)return;
  const minutes=Number(duration.value);
  const local=parisWallTime(Date.now()+60000);
  const arrival=local.slice(11);
  const stay=plannedStay(local.slice(0,10),arrival,minutes);
  const entries=rows.filter(shown).map(p=>{
   const price=night(p,minutes,arrival,stay);
   return {p,d:distance(p),price:price??null};
  });
  const available=entries.filter(x=>x.p.status==='available');
  const usePrice=available.length>0&&available.every(x=>x.price!==null);
  // Mean rank across comparable criteria, ties share the same rank.
  for(const a of entries){
   a.score=available.reduce((s,b)=>s+Number(b.d<a.d)+Number(b.p.free>a.p.free)+Number(usePrice&&b.price<a.price),0);
  }
  const mode=sort.value;
  entries.sort((a,b)=>Number(b.p.status==='available')-Number(a.p.status==='available')||
   (mode==='smart'?a.score-b.score:mode==='free'?(b.p.free??-1)-(a.p.free??-1):
    mode==='price'?(a.price??Infinity)-(b.price??Infinity):0)||a.d-b.d);
  const first=entries[0];
  const note=mode==='smart'?(usePrice?'Distance, places et prix':'Distance et places · prix exclus'):
   mode==='price'?'Tarifs connus en premier':'Disponibles en premier';
  const period=city.value==='Nantes'?' · '+duration.selectedOptions[0].text+' dès '+arrival:'';
  get('live-origin').textContent=(partial&&rows.length?'Flux partiel · ':'')+note+period+'. '+originLabel()+' Hors filtres classiques.';
  const items=entries.map(({p,d,price},i)=>{
   const choice=i===0&&first.p.status==='available'&&(mode!=='price'||price!==null);
   const card=element('div','');card.className='live-card';
   const button=element('button','');
   if(choice){
    button.dataset.choice='true';
    button.append(element('strong',({smart:'Meilleur compromis',distance:'Le plus proche',free:'Le plus de places',price:'Tarif le plus bas connu'})[mode]));
   }
   button.append(p.name,element(p.status==='available'?'em':'span',(p.status==='available'?'':' · ')+label(p)),
    element('small',displayDistance(d)+' · '+age(p.time)),
    element('small',isBassins(p)?'Grille EFFIA sur la fiche':price===null?'Tarif non vérifié':euros.format(price)+' · nuit Naolib'));
   button.onclick=()=>locate(p);
   card.append(button);
   if(p.status==='available'){
    card.append(directions(p));
   }
   return card;
  });
  list.replaceChildren(...(items.length?items:[rows.length?'Aucune place confirmée':state.textContent]));
 }
 duration.addEventListener('change',ranking);
 compare.ontoggle=sort.onchange=ranking;
 get('compare-button').addEventListener('click',()=>{if(active){compare.open=true;queueMicrotask(ranking)}});

 function render(){
  clearTimeout(expiry);
  const now=Date.now();
  let next=Infinity,latest=-Infinity;
  const totals={available:0,full:0,limited:0,unknown:0};
  const ids=new Set(rows.map(p=>p.id));
  for(const [id,pin] of pins){
   if(!ids.has(id)){layer.removeLayer(pin);pins.delete(id)}
  }
  for(const p of rows){
   if(p.status!=='unknown'){
    if(now-p.time>900000||p.time>now){p.status='unknown';p.free=null}
    else{
     next=Math.min(next,p.time+900001);
     latest=Math.max(latest,p.time);
    }
   }
   const type=kind(p);
   totals[type==='uncounted'?'unknown':type]++;
   if(!shown(p)){
    if(pins.has(p.id)){layer.removeLayer(pins.get(p.id));pins.delete(p.id)}
    continue;
   }
   const text=({available:p.free,full:'0',limited:'!'})[type]??'?';
   const title=p.name+' · '+label(p);
   let pin=pins.get(p.id);
   if(pin&&!pin.getLatLng().equals(p.coords)){layer.removeLayer(pin);pin=null}
   if(!pin){
    pin=L.marker(p.coords,{icon:icon(type,text),title,free:p.free}).addTo(layer);
    pin.on("click",()=>showDetail(p.id));
    pins.set(p.id,pin);
   }else if(pin.options.title!==title){
    pin.options.title=title;pin.options.free=p.free;
    pin.setIcon(icon(type,text));
   }
  }
  if(detail.open)showDetail(selectedId);
  layer.refreshClusters();
  near.disabled=!totals.available;
  if(Number.isFinite(next))expiry=setTimeout(render,Math.max(1,next-now));
  state.textContent=rows.length+' relevés · '+(partial?'flux partiel':'flux reçu');
  counts.replaceChildren(...[
   ['#64edb5',totals.available+' disponibles'],['#ff939e',totals.full+' complet'+(totals.full===1?'':'s')],
   ['#ffd493','! '+totals.limited+' limités/fermés'],['#d7e1ef','? '+totals.unknown+' inconnu'+(totals.unknown===1?'':'s')]
  ].map(([color,text])=>{const span=element('span',text);span.style.color=color;return span}));
  time.textContent=(latest>0?'Dernier · '+age(latest):'Aucun relevé récent')+' · P = parkings · ≥ min.';
  ranking();
 }
 function clear(message){
  clearTimeout(expiry);
  detail.close();near.disabled=true;rows=[];pins.clear();layer.clearLayers();
  state.textContent=message;counts.replaceChildren();time.textContent='';
  list.replaceChildren();ranking();
 }
 async function refresh(){
  const run=++generation;
  if(!navigator.onLine)return clear('Hors ligne');
  if(!rows.length)state.textContent='Actualisation…';
  const results=await cities[city.value].load();
  if(run!==generation||!active)return;
  partial=results.some(r=>r.status==='rejected'||!r.value.length);
  const records=new Map();
  for(const result of results){
   if(result.status!=='fulfilled')continue;
   for(const p of result.value){
    const {lat,lon}=p.location||{};
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){partial=true;continue}
    const time=Date.parse(p.updatedAt);
    if(records.has(p.id)&&!(time>records.get(p.id).time))continue;
    records.set(p.id,{...p,name:p.name||'Parking',coords:[lat,lon],time});
   }
  }
  rows=[...records.values()];
  if(rows.length)render();
  else clear('Disponibilité inconnue · aucun relevé');
 }
 function startCity(){
  generation++;clearInterval(timer);clear('Actualisation…');
  compare.querySelector('summary').textContent=city.value+' · en direct';
  const noPrices=city.value==='Bordeaux';
  sort.querySelector('[value=price]').disabled=noPrices;
  if(noPrices&&sort.value==='price')sort.value='smart';
  map.setView(cities[city.value].center,12,{animate:false});
  refresh();timer=setInterval(()=>{if(rows.length)render();refresh()},60000);
 }
 city.onchange=()=>{if(active)startCity();else toggle.click()};
 toggle.onclick=()=>{
  active=!active;
  toggle.setAttribute('aria-pressed',String(active));
  toggle.textContent=active?'Quitter le direct':'Temps réel';
  info.hidden=compare.hidden=!active;
  info.parentNode.classList.toggle('live-on',active);
  if(active){
   near.disabled=true;base.remove();layer.addTo(map);
   startCity();
  }else{
   generation++;clearInterval(timer);clear('');layer.remove();base.addTo(map);compare.open=false;
  }
 };
 window.addEventListener('offline',()=>{if(active){generation++;clear('Hors ligne')}});
 window.addEventListener('online',()=>{if(active)refresh()});
 document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden&&rows.length)render()});
}
