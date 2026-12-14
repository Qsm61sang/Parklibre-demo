import {nightSites} from './live-rates.mjs';
const sites=nightSites();
const age=t=>{
 const minutes=Math.floor((Date.now()-t)/60000);
 return !Number.isFinite(minutes)||minutes<0?'Heure inconnue':minutes===0?'À l’instant':'Il y a '+minutes+' min';
};
import {loadNantes} from './parklibre-live.mjs';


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
 const toggle=element('button','Live Nantes (bêta)');
 toggle.id='live-toggle';
 toggle.setAttribute('aria-pressed','false');
 control.onAdd=()=>{L.DomEvent.disableClickPropagation(toggle);return toggle};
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
  layer.zoomToShowLayer(pin,()=>{if(layer.hasLayer(pin))pin.openPopup()});
 }
 const distance=p=>map.distance(gpsCoords||map.getCenter(),p.coords);
 near.onclick=()=>{
  const best=rows.filter(p=>p.status==='available'&&Date.now()-p.time<=900000).sort((a,b)=>distance(a)-distance(b))[0];
  if(best)locate(best);
 };
 const duration=get('compare-duration');
 function ranking(){
  if(!active||!compare.open||get('compare-panel').hidden)return;
  const minutes=Number(duration.value);
  const local=parisWallTime(Date.now()+60000);
  const arrival=local.slice(11);
  const stay=plannedStay(local.slice(0,10),arrival,minutes);
  const entries=rows.filter(shown).map(p=>{
   const site=sites[p.id.split(':')[1]];
   const clean=s=>normalized(s).replace(/[^a-z0-9]/g,'');
   const matched=site&&p.id.startsWith('244400404_parkings-publics-')&&
    clean(site.name.slice(8))===clean(p.name)&&map.distance(site.coords,p.coords)<1;
   const price=matched?naolibNight(site,minutes,arrival,stay)?.price:null;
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
  const note=mode==='smart'?'Rang moyen · distance, places'+(usePrice?', prix':' (prix incomplets)'):
   mode==='price'?'Prix connus en tête des disponibles':'Disponibles en tête';
  get('live-origin').textContent=note+' · '+duration.selectedOptions[0].text+' dès '+arrival+' (Paris). '+originLabel()+' Hors filtres classiques.';
  const items=entries.map(({p,d,price},i)=>{
   const choice=i===0&&first.p.status==='available'&&(mode!=='price'||price!==null);
   const button=element('button',(choice?'★ ':'')+p.name+' · '+label(p));
   if(choice)button.dataset.choice='true';
   button.append(element('small',displayDistance(d)+' · '+(price===null?'Tarif non vérifié':euros.format(price)+' · nuit Naolib')+' · '+age(p.time)));
   button.onclick=()=>locate(p);
   return button;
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
    pins.set(p.id,pin);
   }else if(pin.options.title!==title){
    pin.options.title=title;pin.options.free=p.free;
    pin.setIcon(icon(type,text));
   }
   const popup=element('div','');
   popup.append(element('strong',p.name),element('p',label(p)),element('small','Nantes Métropole · ODbL · '+stamp(p)));
   if(pin.getPopup())pin.setPopupContent(popup);
   else pin.bindPopup(popup,{maxWidth:210});
  }
  layer.refreshClusters();
  near.disabled=!totals.available;
  if(Number.isFinite(next))expiry=setTimeout(render,Math.max(1,next-now));
  state.textContent=rows.length+' relevés · '+(partial?'flux partiel':'flux reçu');
  counts.replaceChildren(...[
   ['#64edb5',totals.available+' avec places'],['#ff939e',totals.full+' complet'+(totals.full===1?'':'s')],
   ['#ffd493','! '+totals.limited+' limités ou fermés'],['#d7e1ef','? '+totals.unknown+' inconnu'+(totals.unknown===1?'':'s')]
  ].map(([color,text])=>{const span=element('span',text);span.style.color=color;return span}));
  time.textContent='Nantes Métropole · '+(latest>0?'Dernier relevé · '+age(latest):'Aucun relevé récent')+' · P = parkings · ≥ minimum connu';
  ranking();
 }
 function clear(message){
  clearTimeout(expiry);
  near.disabled=true;rows=[];pins.clear();layer.clearLayers();
  state.textContent=message;counts.replaceChildren();time.textContent='';
  list.replaceChildren();ranking();
 }
 async function refresh(){
  const run=++generation;
  if(!navigator.onLine)return clear('Hors ligne');
  if(!rows.length)state.textContent='Actualisation…';
  const results=await loadNantes();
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
 toggle.onclick=()=>{
  active=!active;
  toggle.setAttribute('aria-pressed',String(active));
  toggle.textContent=active?'Live Nantes · quitter':'Live Nantes (bêta)';
  info.hidden=compare.hidden=!active;
  info.parentNode.classList.toggle('live-on',active);
  if(active){
   near.disabled=true;base.remove();layer.addTo(map);
   map.setView([47.2184,-1.5536],12);
   refresh();timer=setInterval(()=>{if(rows.length)render();refresh()},60000);
  }else{
   generation++;clearInterval(timer);clear('');layer.remove();base.addTo(map);compare.open=false;
  }
 };
 window.addEventListener('offline',()=>{if(active){generation++;clear('Hors ligne')}});
 window.addEventListener('online',()=>{if(active)refresh()});
 document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden&&rows.length)render()});
}
