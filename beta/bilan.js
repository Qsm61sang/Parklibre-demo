const form = document.querySelector('form');
const input = form.querySelector('input');
const panel = document.querySelector('section');
const msg = document.querySelector('#msg');
const chart = panel.querySelector('article');
const rows = panel.querySelector('tbody');
const range = panel.querySelector('#range');
const periods = [...panel.querySelectorAll('nav button')];
const usage=document.querySelector('#usage');
let usageState;
let days = [];
let active, idleTimer;
function resetIdleTimer(){
  if (panel.hidden) return;
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{
    lock();
    msg.textContent='Résultats masqués après 5 minutes d’inactivité.';
  },300000);
}
for (const event of ['pointerdown','keydown','scroll']){
  document.addEventListener(event,resetIdleTimer,{passive:true,capture:true});
}
function lock() {
  clearTimeout(idleTimer);
  active?.abort();
  input.value = '';
  days = [];
  usage.replaceChildren();
  usageState=null;
  range.textContent = '';
  rows.replaceChildren();
  panel.querySelector('details').open = false;
  panel.hidden = true;
  panel.querySelector('strong').textContent = '';
  chart.replaceChildren();
  form.hidden = false;
  msg.textContent = '';
}
panel.querySelector('section > button').onclick = lock;
window.addEventListener('pagehide', lock);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) lock();
});
form.onsubmit = async event => {
  event.preventDefault();
  if (active || document.hidden) return;
  const secret = input.value.trim();
  input.value = '';
  if (/^PL-TEST-[a-f0-9]{64}$/i.test(secret)) {
    msg.textContent = 'C’est une empreinte de test. Utilise le code privé enregistré dans Mots de passe.';
    input.focus();
    return;
  }
  if (!secret) return void (msg.textContent = 'Saisis ton code privé.');
  active = new AbortController();
  const timeout=setTimeout(()=>{
    active.abort();
    msg.textContent='Le serveur met trop de temps à répondre. Réessaie.';
  },15000);
  form.querySelector('button').disabled = true;
  msg.textContent = 'Lecture des votes…';
  try {
    const res = await fetch('/stats-avis', {
      method:'POST', credentials:'omit', cache:'no-store', redirect:'error',
      headers:{Authorization:'Bearer '+secret}, signal:active.signal
    });
    if (active.signal.aborted) return;
    if (res.status === 401) return void (msg.textContent = 'Code incorrect.');
    if (res.status === 503) {
      const {code} = await res.json();
      if (active.signal.aborted) return;
      msg.textContent = {
        storage:'Vérifie la liaison KV AVIS dans Cloudflare.',
        missing:'Accès privé non configuré pour cette adresse. Vérifie le lien du bilan.',
        invalid:'Le code enregistré doit contenir au moins 20 caractères hors espaces de début et de fin.'
      }[code] || 'Accès à configurer dans Cloudflare.';
      return;
    }
    if (!res.ok) throw Error();
    const data = await res.json();
    if (active.signal.aborted) return;
    days = data.days;
    usageState=data.usage;
    showPeriod(30);
    msg.textContent = '';
    form.hidden = true;
    panel.hidden = false;
    resetIdleTimer();
  } catch {
    if (!active.signal.aborted) msg.textContent = 'Lecture impossible. Réessaie dans un instant.';
  } finally {
    clearTimeout(timeout);
    active = null;
    form.querySelector('button').disabled = false;
  }
};

function showPeriod(length) {
    const selected = days.slice(-length);
    const heading=document.createElement('h2'),note=document.createElement('p');
    heading.textContent='Participation volontaire';
    usage.replaceChildren(heading);
    const metrics=[['visit','Visites'],['search','Recherches'],['route','Itinéraires']];
    if(usageState==='active'&&selected.every(d=>metrics.every(([key])=>Number.isSafeInteger(d.usage?.[key])))){
      const totals=document.createElement('dl');
      for(const [key,label] of metrics){
        const dt=document.createElement('dt'),dd=document.createElement('dd');
        dt.textContent=label;
        dd.textContent=selected.reduce((sum,d)=>sum+d.usage[key],0).toLocaleString('fr-FR');
        totals.append(dt,dd);
      }
      usage.append(totals);
      note.textContent='Une visite par page avec accord. Les recherches comptent les résultats sélectionnés et les itinéraires comptent les demandes, même en cas d’échec. Ces totaux ne mesurent pas les personnes uniques.';
    }else{
      note.textContent=usageState==='off'?'Statistiques d’usage désactivées.':usageState==='paused'?'Collecte suspendue. Vérifie la purge quotidienne.':'Statistiques d’usage indisponibles.';
    }
    usage.append(note);
    const date = d => d.date.slice(5).split('-').reverse().join('/');
    range.textContent = 'Du '+date(selected[0])+' au '+date(selected.at(-1))+' · UTC';
    periods.forEach((button,i)=>button.setAttribute('aria-pressed',length === [7,30][i]));
    chart.replaceChildren();
    rows.replaceChildren();
    for (const day of [...selected].reverse()) {
      const row = rows.insertRow();
      const label = document.createElement('th');
      label.scope = 'row';
      label.textContent = date(day);
      row.append(label);
      for (const n of [day.oui, day.partiel, day.non, day.oui+day.partiel+day.non]) {
        row.insertCell().textContent = n;
      }
    }
    const sum = key => selected.reduce((n,d)=>n+d[key],0);
    const oui=sum('oui'), partiel=sum('partiel'), non=sum('non');
    const total = oui + partiel + non;
    panel.querySelector('strong').textContent = total ? total + (total > 1 ? ' votes' : ' vote') : 'Aucun vote';
    for (const [label,n] of [['Oui',oui],['En partie',partiel],['Non',non]]) {
      const row = document.createElement('div');
      const value = document.createElement('b');
      const bar = document.createElement('progress');
      const share = total ? (n/total).toLocaleString('fr-FR',{style:'percent',maximumFractionDigits:1}) : '—';
      value.textContent = n+' · '+share;
      row.append(label,value);
      bar.max = total || 1;
      bar.value = n;
      bar.setAttribute('aria-label',label);
      chart.append(row,bar);
    }
}
periods.forEach((button,i)=>button.onclick = ()=>showPeriod([7,30][i]));
