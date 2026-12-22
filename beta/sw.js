'use strict';

const scope = new URL(self.registration.scope);
const cachePrefix = 'parklibre-shell:'+scope.pathname+':';
const cacheName = cachePrefix+'v165-chargement-1';
const shell = [
 './','./partage.js','./favicon.ico','./app.webmanifest','./park-180.png','./park-192.png','./park-512.png','./park-mask.png','./data-policy.js','./parking-model.js','./static-data.js','./offline-map.js',
 './live-rates.mjs?v=101quick','./parklibre-live.mjs?v=142quota','./parklibre-live-map.mjs?v=163fraicheur','./parklibre-live-start.mjs?v=163fraicheur',
 './sources.html','./vendor/leaflet.js','./vendor/leaflet.css','./vendor/leaflet.markercluster.js',
 './vendor/MarkerCluster.css','./vendor/MarkerCluster.Default.css',
 './vendor/images/layers.png','./vendor/images/layers-2x.png','./vendor/images/marker-icon.png',
 './vendor/images/marker-icon-2x.png','./vendor/images/marker-shadow.png'
];
const localData=new Set(['data/angers-osm.json','data/regions/angers.json'].map(path=>new URL(path,scope).href));
const shellUrls = new Set(shell.map(file=>new URL(file,scope).href));

// WebKit can lose subresource requests during a network failure. Build one
// self-contained startup document from pinned assets, never from user data.
const offlineKey=new URL('./__offline_document__',scope).href;
async function digest(bytes){
 const hash=await crypto.subtle.digest('SHA-384',bytes);
 return 'sha384-'+btoa(String.fromCharCode(...new Uint8Array(hash)));
}
async function offlineDocument(cache){
 let html=await (await cache.match(scope.href)).text();
 html=html.replace(/<link rel="preload" as="script" [^>]+>/g,'');
 const assets=html.matchAll(/<script src="([^"]+)" integrity="([^"]+)"><\/script>|<link rel="stylesheet" href="([^"]+)" integrity="([^"]+)">/g);
 for(const [tag,script,scriptHash,css,cssHash] of assets){
  const url=new URL(script || css,scope);
  if(!shellUrls.has(url.href)) throw new Error('Dépendance inconnue');
  const bytes=await (await cache.match(url.href)).arrayBuffer();
  if(await digest(bytes)!==(scriptHash || cssHash)) throw new Error('Empreinte invalide : '+url.pathname);
  const type=script?'script':'style';
  let code=new TextDecoder().decode(bytes).replace(/\r\n?/g,'\n');
  if(/<\/(script|style)/i.test(code)) throw new Error('Balise de fin dans une dépendance');
  if(css) code=code.replaceAll('url(images/','url(./vendor/images/');
  const hash=await digest(new TextEncoder().encode(code));
  html=html.replace(type+"-src 'self'",type+"-src 'self' '"+hash+"'")
   .replace(tag,()=>'<'+type+'>'+code+'</'+type+'>');
 }
 const liveTag='<script type="module" src="./parklibre-live-start.mjs?v=163fraicheur"></script>';
 if(!html.includes(liveTag)) throw new Error('Entrée Live absente');
 // Les quatre modules sont déjà intégrés dans la page hors ligne.
 html=html.replace(/<link rel="modulepreload" fetchpriority="low" href="\.\/(?:parklibre-live(?:-start|-map)?|live-rates)\.mjs[^"]*">/g,'');
 const liveParts=[];
 for(const file of ['./live-rates.mjs?v=101quick','./parklibre-live.mjs?v=142quota','./parklibre-live-map.mjs?v=163fraicheur','./parklibre-live-start.mjs?v=163fraicheur']){
  const asset=await cache.match(new URL(file,scope));
  if(!asset) throw new Error('Module Live absent');
  liveParts.push((await asset.text()).replace(/^import .*;\r?\n/gm,'').replace(/^export (?=(?:async )?function |const )/gm,''));
 }
 const liveCode='(()=>{\n'+liveParts.join('\n')+'\n})();';
 if(/<\/script/i.test(liveCode)) throw new Error('Balise de fin dans Live');
 const liveHash=await digest(new TextEncoder().encode(liveCode));
 html=html.replace("script-src 'self'","script-src 'self' '"+liveHash+"'").replace(liveTag,()=>'<script>'+liveCode+'</script>');
 if(html.includes('<script src=') || html.includes('<link rel="stylesheet"')) throw new Error('Dépendance non intégrée');
 return new Response(html.replace('<html lang="fr"','<html lang="fr" data-offline'),{
  headers:{'Content-Security-Policy':"frame-ancestors 'none'",'X-Frame-Options':'DENY',
   'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
   'Permissions-Policy':'camera=(), microphone=(), geolocation=(self)',
   'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Server-Timing':'parklibre-offline-shell'}
 });
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll([...shellUrls].map(url=>new Request(url,{cache:'no-cache'})));
  await cache.put(offlineKey,await offlineDocument(cache));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(cachePrefix) && key!==cacheName) await caches.delete(key);
  }
  await self.clients.claim();
 })());
});
// Avoid reusing a burst of live connections for a navigation just after
// a tile batch. Serve the installed document during that window.
// The page checks connectivity independently after restoring the sector.
const tileRoot=new URL('./data/tiles/',scope).href;
const quietPeriod=10000;
let localUntil=0;
let verifiedUntil=0;
self.addEventListener('message',event=>{
 if(event.data==='parklibre-online'){
  localUntil=0;
  verifiedUntil=Date.now()+quietPeriod;
 }
});

async function navigate(request){
 if(self.navigator.onLine!==false && Date.now()>=localUntil){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),3000);
  try{
   const response=await fetch(request.url,{mode:'same-origin',cache:'no-cache',signal:controller.signal});
   if(response.status<500 && response.status!==408) return response;
  }catch{ /* Restore the locally installed application below. */ }
  finally{clearTimeout(timer);}
  localUntil=Date.now()+quietPeriod;
  verifiedUntil=0;
 }
 const cache=await caches.open(cacheName);
 const saved=await cache.match(offlineKey);
 if(saved) return new Response(await saved.arrayBuffer(),{headers:saved.headers});
 return await cache.match(scope.href) || Response.error();
}

self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET') return;
 if(request.url.startsWith(tileRoot) || request.url.startsWith(new URL('./data/initial-',scope).href)){
  if(Date.now()>=verifiedUntil) localUntil=Date.now()+quietPeriod;
  return;
 }
 const key=new URL(request.url);
 if(request.mode==='navigate' && key.origin===scope.origin &&
    (key.pathname===scope.pathname || key.pathname===scope.pathname+'index.html')){
  event.respondWith(navigate(request));
  return;
 }
 // Only store these local inventories when the map actually requests them.
 if(localData.has(request.url)){
  const cache=caches.open(cacheName);
  if(self.navigator.onLine===false){
   event.respondWith(cache.then(c=>c.match(request)));
   return;
  }
  const network=fetch(request);
  event.waitUntil(network.then(async response=>{
   if(response.status===200&&response.headers.get('Content-Type')?.includes('application/json')){
    const copy=response.clone();
    await (await cache).put(request,copy);
   }
  }).catch(()=>{}));
  event.respondWith(network.then(response=>{
   if(response.status>=500||response.status===408)throw Error('Indisponible');
   return response;
  }).catch(async()=>await (await cache).match(request)||Response.error()));
  return;
 }
 if(!shellUrls.has(request.url)) return;
 const cached=async()=>await (await caches.open(cacheName)).match(request) || Response.error();
 event.respondWith(self.navigator.onLine===false || Date.now()<localUntil && request.url.endsWith('/favicon.ico') ? cached() : fetch(request).then(response=>response.status>=500||response.status===408?cached():response).catch(cached));
});
