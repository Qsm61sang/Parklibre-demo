'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 const node=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
 const format=n=>n.toLocaleString('fr-FR');
 const login=el('login'),input=el('key'),panel=el('panel'),message=el('message');
 let token='',timer,request;
 function lock(text){
  token='';input.value='';
  request?.abort();request=null;
  clearTimeout(timer);
  panel.hidden=true;login.hidden=false;
  for(const id of ['period','totals','daily','details'])el(id).replaceChildren();
  message.textContent=text;
  login.querySelector('button').disabled=el('refresh').disabled=false;
 }
 function touch(){
  if(!token)return;
  clearTimeout(timer);
  timer=setTimeout(()=>lock('Session verrouillée après inactivité.'),300000);
 }
 for(const type of ['pointerdown','keydown','scroll'])window.addEventListener(type,touch,{passive:true});
 window.addEventListener('pagehide',()=>lock('Session verrouillée.'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)lock('Session verrouillée.')});
 el('lock').onclick=()=>lock('Session verrouillée.');
 function breakdown(title,rows,note){
  const card=node('article');
  card.append(node('h2',title));
  if(note)card.append(node('p',note));
  if(!rows.length)card.append(node('p','Aucun résultat à afficher.'));
  const max=Math.max(...rows.map(r=>r.n),1);
  for(const {label,n} of rows){
   const line=node('div');line.className='stat';
   line.append(node('span',label),node('b',format(n)));
   const bar=node('progress');bar.max=max;bar.value=n;bar.setAttribute('aria-hidden','true');
   card.append(line,bar);
  }
  el('details').append(card);
 }
 function render(data){
  const {days}=data;
  const date=d=>d.date.split('-').reverse().join('/');
  el('period').textContent='30 jours · du '+date(days[0])+' au '+date(days.at(-1))+' · UTC, journée en cours incluse';
  const sum=key=>days.reduce((a,d)=>a+d[key],0);
  el('totals').replaceChildren();
  for(const [key,label] of [['v','Visites'],['s','Recherches'],['r','Itinéraires']]){
   const card=node('div');card.className='stat';
   card.append(node('span',label),node('b',format(sum(key))));
   el('totals').append(card);
  }
  el('details').replaceChildren();
  const retention=node('article');
  retention.append(node('h2','Purge automatique'));
  const last=data.purge?.last;
  retention.append(node('p',last?
   (data.purge.recent?'Dernier passage confirmé le ':'Vérification nécessaire. Dernier passage enregistré le ')+
   last.slice(0,10).split('-').reverse().join('/')+' à '+last.slice(11,16)+' UTC.':
   'Aucun passage confirmé. Vérifie la tâche quotidienne après 00 h 05 UTC.'));
  el('details').append(retention);
  breakdown('Appareils',data.devices,'Catégories approximatives par visite.');
  breakdown('Villes recherchées',data.towns,'Villes de la liste de référence avec au moins 5 sélections sur la période.');
  breakdown('Recherches',[
   {label:'Adresses et lieux',n:sum('s')-data.searches.reduce((a,r)=>a+r.n,0)},...data.searches
  ],'Sélections de résultats et ouvertures de la recherche de recharge.');
  breakdown('Itinéraires',data.routes);
  const card=node('article'),fold=node('details'),table=node('table');
  fold.append(node('summary','Détail des 30 jours'));
  const head=table.createTHead().insertRow();
  for(const name of ['Jour','Visites','Rech.','Itin.'])head.append(node('th',name));
  const body=table.createTBody();
  for(const d of [...days].reverse()){
   const row=body.insertRow();
   row.append(node('th',date(d).slice(0,5)));
   for(const key of ['v','s','r'])row.append(node('td',format(d[key])));
  }
  fold.append(table);card.append(fold);el('daily').replaceChildren(card);
  login.hidden=true;panel.hidden=false;
  message.textContent=data.purgeBlocked?'Collecte suspendue. Aucune purge planifiée confirmée depuis 25 heures. Vérifie le Worker de purge.':data.active?'Collecte activée côté serveur':'Collecte désactivée côté serveur';
 }
 async function load(){
  if(request||!token)return;
  const current=request=new AbortController();
  const timeout=setTimeout(()=>current.abort(),10000);
  login.querySelector('button').disabled=el('refresh').disabled=true;
  message.textContent='Vérification en cours…';
  try{
   const response=await fetch('/analytics',{method:'POST',credentials:'omit',cache:'no-store',
    redirect:'error',referrerPolicy:'origin',signal:current.signal,headers:{Authorization:'Bearer '+token}});
   if(request!==current)return;
   if(!response.ok){
    const messages={
     401:'Clé refusée. Vérifie la clé enregistrée dans Mots de passe et le secret ANALYTICS_SECRET.',
     403:'Origine de la demande refusée. Ouvre directement le tableau de bord dans Safari.',
     404:'Configuration indisponible. Vérifie ANALYTICS_ORIGIN et la liaison ANALYTICS_DB du projet, puis redéploie.',
     503:'Lecture impossible. Vérifie la base D1 et la table audience, puis réessaie.'
    };
    lock(messages[response.status]||'Service momentanément indisponible.');
    return;
   }
   const data=await response.json();
   if(request===current&&!document.hidden)render(data);
  }catch{if(request===current)lock('Impossible de charger les statistiques.')}
  finally{
   clearTimeout(timeout);
   if(request===current){request=null;login.querySelector('button').disabled=el('refresh').disabled=false}
  }
 }
 login.onsubmit=e=>{
  e.preventDefault();
  const candidate=input.value.trim();
  input.value='';
  if(!/^[a-f0-9]{64}$/.test(candidate)){
   lock('Clé refusée. Colle les 64 caractères de ta clé Analytics. Aucun envoi effectué.');
   return;
  }
  token=candidate;
  touch();
  load();
 };
 el('refresh').onclick=load;
})();
