const form = document.querySelector('form');
const input = form.querySelector('input');
const panel = document.querySelector('section');
const msg = document.querySelector('#msg');
const chart = panel.querySelector('article');
let active;
function lock() {
  active?.abort();
  input.value = '';
  panel.hidden = true;
  panel.querySelector('strong').textContent = '';
  chart.replaceChildren();
  form.hidden = false;
  msg.textContent = '';
}
panel.querySelector('button').onclick = lock;
window.addEventListener('pagehide', lock);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (!panel.hidden || active)) lock();
});
form.onsubmit = async event => {
  event.preventDefault();
  if (active) return;
  active = new AbortController();
  form.querySelector('button').disabled = true;
  msg.textContent = 'Lecture des votes…';
  const secret = input.value.trim();
  input.value = '';
  try {
    const res = await fetch('/stats-avis', {
      method:'POST', credentials:'omit', cache:'no-store', redirect:'error',
      headers:{Authorization:'Bearer '+secret}, signal:active.signal
    });
    if (active.signal.aborted) return;
    if (res.status === 401) return void (msg.textContent = 'Code incorrect.');
    if (res.status === 503) {
      const {code} = await res.json();
      msg.textContent = {
        storage:'Vérifie la liaison KV AVIS dans Cloudflare.',
        missing:'Le secret AVIS_SECRET est absent de ce déploiement. Vérifie les paramètres de production.',
        invalid:'Le code enregistré doit contenir au moins 20 caractères hors espaces de début et de fin.'
      }[code] || 'Accès à configurer dans Cloudflare.';
      return;
    }
    if (!res.ok) throw Error();
    const {oui,partiel,non} = await res.json();
    if (active.signal.aborted) return;
    const total = oui + partiel + non;
    panel.querySelector('strong').textContent = total + (total > 1 ? ' votes' : ' vote');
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
    msg.textContent = '';
    form.hidden = true;
    panel.hidden = false;
  } catch {
    if (!active.signal.aborted) msg.textContent = 'Lecture impossible. Réessaie dans un instant.';
  } finally {
    active = null;
    form.querySelector('button').disabled = false;
  }
};
