// Ce module est incorporé uniquement dans la sortie de compilation volontaire.
export function setupAudience(origin,notice,cities,codes){
 if(location.origin!==origin||loadedFromOfflineShell||offline)return null;
 const blocked=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
 if(blocked())return null;
 const root=document.createElement('section');
 root.id='audience';
 root.innerHTML=`<h3>Mesure d’audience facultative</h3>
 <p>Pour améliorer ParkLibre, participer au comptage de cette ouverture, du type d’appareil, des recherches choisies, de leur ville et des demandes d’itinéraires ?</p>
 <p>Totaux sur 30 jours. Aucun identifiant, texte saisi ou point GPS envoyé à Analytics. La participation s’arrête au rechargement ou à la perte de connexion. Tu peux arrêter ici à tout moment. <a target="_blank" rel="noopener noreferrer">Confidentialité et droits</a></p>
 <div class="filter-group"><button type="button">Accepter</button><button type="button">Refuser</button></div><p role="status"></p>`;
 root.querySelector('a').href=notice;
 document.getElementById('settings-title').parentElement.after(root);
 const [accept,decline]=root.querySelectorAll('button');
 const status=root.querySelector('[role=status]');
 let enabled=false,counted=false;
 const pending=new Set();
 const canSend=()=>enabled&&!blocked()&&navigator.onLine&&!offline&&!loadedFromOfflineShell;
 function send(metric){
  if(!canSend()||!codes.includes(metric))return;
  const controller=new AbortController();
  pending.add(controller);
  const timeout=setTimeout(()=>controller.abort(),3000);
  fetch('/analytics',{method:'POST',headers:{'X-ParkLibre-Metric':metric},credentials:'omit',
   referrerPolicy:'origin',redirect:'error',cache:'no-store',signal:controller.signal})
   .catch(()=>{}).finally(()=>{clearTimeout(timeout);pending.delete(controller)});
 }
 function stop(){
  enabled=false;
  for(const request of pending)request.abort();
  accept.disabled=!navigator.onLine;
  decline.textContent='Refuser';
  status.textContent='Participation désactivée.';
 }
 window.addEventListener('offline',()=>{
  stop();
  status.textContent='Hors connexion. Participation désactivée.';
 });
 window.addEventListener('online',()=>{
  accept.disabled=blocked();
  status.textContent='Connexion rétablie. Participation désactivée.';
 });
 decline.onclick=stop;
 accept.onclick=()=>{
  if(enabled||blocked()||offline||!navigator.onLine)return;
  enabled=true;
  accept.disabled=true;
  decline.textContent='Arrêter';
  status.textContent='Participation active pour cette page.';
  if(!counted&&canSend()){
   counted=true;
   // Classification locale grossière, sans résolution, modèle ou version.
   const ua=navigator.userAgent;
   const kind=/iPad|Tablet/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))?'tablet':
    /iPhone|Mobile/i.test(ua)?'phone':/Windows|Macintosh|Linux|CrOS/i.test(ua)?'desktop':'other';
   send('v.'+kind);
  }
 };
 window.addEventListener('pagehide',()=>{if(enabled)stop()});
 document.addEventListener('click',event=>{
  if(!canSend()||event.defaultPrevented)return;
  const a=event.target.closest?.('a');
  if(!a)return;
  const apple=a.hostname==='maps.apple.com';
  if(!apple&&!(a.hostname==='www.google.com'&&a.pathname==='/maps/dir/'))return;
  send(apple?/dirflg=w/.test(a.search)?'r.walk':'r.drive':/travelmode=walking/.test(a.search)?'r.walk':'r.drive');
 });
 return {send,city(value){
  if(!canSend())return;
  const city=typeof value==='string'?value.trim().toLowerCase():'';
  const code=Object.keys(cities).find(k=>cities[k].toLowerCase()===city);
  send('s.'+(code||'other'));
 }};
}
