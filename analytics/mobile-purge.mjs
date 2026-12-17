import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const worker=read('retention.js').replace(/^export /gm,'')+read('purge.js').replace(/^import .*\n/,'');
if(process.argv[2]==='--worker'){process.stdout.write(worker);process.exit(0)}
const js=`document.querySelector('button').onclick=async()=>{
 const code=document.querySelector('textarea'),state=document.querySelector('output');
 try{await navigator.clipboard.writeText(code.value);state.textContent='Code copié. Colle-le dans le nouveau Worker de test.'}
 catch{code.parentElement.open=true;code.focus();code.select();state.textContent='Maintiens le doigt sur le texte puis choisis Tout sélectionner et Copier.'}
};`;
const hash=createHash('sha256').update(js).digest('base64');
const page=`<!doctype html>
<html lang="fr" translate="no"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Purge D1 · ParkLibre</title>
<style>body{background:#0c1625;color:#eef6fa;font:17px/1.5 system-ui;max-width:520px;margin:auto;padding:20px;overflow-wrap:anywhere}h1{font-size:1.75rem}b,output,h1{color:#7df2c0}li{margin:1em 0}ol{padding-left:22px}button,textarea{width:100%;border:0;border-radius:12px;padding:14px;box-sizing:border-box;font:inherit}button{background:#7df2c0;font-weight:700;color:#09241e}textarea{margin-top:16px;background:#152337;color:white;font:16px monospace}output{display:block}</style>
<main><b>ParkLibre · Test</b><h1>Purge quotidienne D1</h1>
<p>Ce code supprime les compteurs antérieurs aux 30 derniers jours UTC. Il ne contient aucune clé et ne lance aucune collecte.</p>
<button>Copier le code du Worker</button><output></output>
<details><summary>Lire le code</summary><textarea aria-label="Code du Worker" readonly rows="12">${worker.replaceAll('&','&amp;').replaceAll('<','&lt;')}</textarea></details>
<ol>
<li>Dans Cloudflare, ouvre <b>Travailleurs et pages → Créer une application → Bonjour le monde</b>. Nomme le nouveau Worker <b>parklibre-purge-test</b> et déploie-le.</li>
<li>Ouvre <b>Modifier le code</b>. Remplace tout le modèle par le code copié ici et déploie. Ce Worker utilise uniquement un déclencheur planifié.</li>
<li>Dans <b>Liaisons</b>, ajoute une base D1 avec le nom de variable <b>ANALYTICS_DB</b>. Choisis uniquement <b>parklibre-analytics-test</b> et enregistre.</li>
<li>Dans <b>Paramètres → Événements déclencheurs</b> (Trigger Events), ajoute un déclencheur Cron en mode personnalisé. Saisis <b>5 0 * * *</b> puis enregistre. Vérifie que le calendrier indique chaque jour à 00 h 05 UTC.</li>
<li>Après le premier passage, ouvre le bilan privé et touche <b>Actualiser</b>. La rubrique Purge automatique doit indiquer une date récente. Laisse la collecte désactivée.</li>
</ol></main><script>${js}</script></html>`;
writeFileSync(new URL('../beta/analytics-purge.html',import.meta.url),page);
