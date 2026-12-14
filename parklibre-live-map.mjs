import {loadNantes} from './parklibre-live.mjs';

const clock=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'});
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
 const layer=L.markerClusterGroup({maxClusterRadius:56,showCoverageOnHover:false,animate:false,
  iconCreateFunction:group=>icon('group',group.getChildCount()+' P')});
 const pins=new Map();
 let timer,expiry,generation=0,active=false,rows=[],partial=false;
 const control=L.control({position:'bottomleft'});
 const toggle=element('button','Live Nantes (bêta)');
 toggle.id='live-toggle';
 toggle.setAttribute('aria-pressed','false');
 control.onAdd=()=>{L.DomEvent.disableClickPropagation(toggle);return toggle};
 control.addTo(map);

 function ranking(){
  if(!active||!compare.open||get('compare-panel').hidden)return;
  get('live-origin').textContent='Nantes Métropole · Relevés de 15 min maximum. Hors filtres et horaires prévus. '+originLabel();
  const origin=gpsCoords||map.getCenter();
  const entries=rows.map(p=>({p,d:map.distance(origin,p.coords)}));
  entries.sort((a,b)=>(sort.value==='free'?((b.p.free??-1)-(a.p.free??-1)):0)||a.d-b.d);
  const items=entries.map(({p,d})=>{
   const button=element('button',p.name+' · '+label(p));
   button.append(element('small',displayDistance(d)+' · '+stamp(p)));
   button.onclick=()=>{
    showView('map');
    map.setView(p.coords,17,{animate:false});
    const pin=pins.get(p.id);
    if(pin)layer.zoomToShowLayer(pin,()=>{if(layer.hasLayer(pin))pin.openPopup()});
   };
   return button;
  });
  list.replaceChildren(...(items.length?items:[state.textContent]));
 }
 compare.ontoggle=sort.onchange=ranking;
 get('compare-button').addEventListener('click',()=>queueMicrotask(ranking));

 function render(){
  clearTimeout(expiry);
  const now=Date.now();
  let next=Infinity,oldest=Infinity,latest=-Infinity;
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
     oldest=Math.min(oldest,p.time);
     latest=Math.max(latest,p.time);
    }
   }
   const type=kind(p);
   totals[type==='uncounted'?'unknown':type]++;
   const text=({available:p.free,full:'0',limited:'!'})[type]??'?';
   const title=p.name+' · '+label(p);
   let pin=pins.get(p.id);
   if(pin&&!pin.getLatLng().equals(p.coords)){layer.removeLayer(pin);pin=null}
   if(!pin){
    pin=L.marker(p.coords,{icon:icon(type,text),title}).addTo(layer);
    pins.set(p.id,pin);
   }else if(pin.options.title!==title){
    pin.options.title=title;
    pin.setIcon(icon(type,text));
   }
   const popup=element('div','');
   popup.append(element('strong',p.name),element('p',label(p)),element('small','Nantes Métropole · ODbL · '+stamp(p)));
   if(pin.getPopup())pin.setPopupContent(popup);
   else pin.bindPopup(popup,{maxWidth:210});
  }
  if(Number.isFinite(next))expiry=setTimeout(render,Math.max(1,next-now));
  state.textContent=rows.length+' relevés · '+(partial?'flux partiel':'flux reçu');
  counts.replaceChildren(...[
   ['#64edb5',totals.available+' avec places'],['#ff939e',totals.full+' complet'+(totals.full===1?'':'s')],
   ['#ffd493','! '+totals.limited+' limités ou fermés'],['#d7e1ef','? '+totals.unknown+' inconnu'+(totals.unknown===1?'':'s')]
  ].map(([color,text])=>{const span=element('span',text);span.style.color=color;return span}));
  time.textContent='Nantes Métropole · '+(latest>0?clock.format(oldest)+'–'+clock.format(latest)+' (Paris)':'Aucun relevé récent')+' · P = groupe';
  ranking();
 }
 function clear(message){
  clearTimeout(expiry);
  rows=[];pins.clear();layer.clearLayers();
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
   base.remove();layer.addTo(map);
   map.setView([47.2184,-1.5536],12);
   refresh();timer=setInterval(refresh,60000);
  }else{
   generation++;clearInterval(timer);clear('');layer.remove();base.addTo(map);compare.open=false;
  }
 };
 window.addEventListener('offline',()=>{if(active){generation++;clear('Hors ligne')}});
 window.addEventListener('online',()=>{if(active)refresh()});
 document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden&&rows.length)render()});
}
