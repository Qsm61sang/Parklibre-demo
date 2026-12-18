// N'écrit jamais dans beta/. Utiliser uniquement après examen de conformité.
import {readFileSync,writeFileSync,cpSync,mkdirSync} from 'node:fs';
import {resolve,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {cities,allowed} from './metrics.js';
import {setupAudience} from './client.js';
const origin=process.env.ANALYTICS_ORIGIN;
import {noticeHTML} from './notice.mjs';
const notice=new URL('/confidentialite-analytics',origin);
if(process.env.ANALYTICS_NO_IP_RETENTION!=='confirmed')throw Error('Garantie IP manquante');
const page=noticeHTML(process.env);
if(process.env.ANALYTICS_REVIEWED!=='yes'||new URL(origin).origin!==origin||
 !origin.startsWith('https://')||notice.origin!==origin||notice.pathname==='/'||
 notice.username||notice.password||notice.search||notice.hash)throw Error('Vérifier la revue, l’origine HTTPS et la notice.');
const out=resolve(process.argv[2]||'analytics-dist');
mkdirSync(out,{recursive:false});
cpSync(new URL('../beta/',import.meta.url),out,{recursive:true,
 filter:src=>!['analytics-cle.html','analytics-purge.html'].includes(basename(src))
});
writeFileSync(out+'/confidentialite-analytics.html',page,{flag:'wx'});
let html=readFileSync(out+'/index.html','utf8');
function replace(before,after){
 if(html.split(before).length!==2)throw Error('Point d’intégration à vérifier : '+before);
 html=html.replace(before,()=>after);
}
const hook="let offline = !navigator.onLine || Boolean(loadedFromOfflineShell);";
replace(hook,hook+'\nconst audience=('+setupAudience.toString()+')('+[origin,notice.href,cities,[...allowed]].map(x=>JSON.stringify(x)).join(',')+');');
for(const [anchor,metric] of [
 ["control.disabled=true;\n  message.textContent='Calcul en cours…';",'r.ign'],
 ["action.disabled=true;\n    hint.textContent='Calcul des trajets piétons…';",'r.compare'],
 ["output.textContent='Calcul du retour…';",'r.back'],
 ["byId('find-charge').onclick=async()=>{",'s.charge'],
 ["const pick=button(item.name,()=>{\n   showView('map',false);",'s.parking']
])replace(anchor,anchor+"\n  audience?.send('"+metric+"');");
replace('selectAddress(entries[0]);','audience?.city(entries[0].city||entries[0].towns?.[0]);selectAddress(entries[0]);');
replace('()=>selectAddress(entry));','()=>{audience?.city(entry.city||entry.towns?.[0]);selectAddress(entry)});');
const script=html.split('<script>')[1].split('</script>')[0];
const hash=createHash('sha384').update(script).digest('base64');
html=html.replace(/script-src 'self' 'sha384-[^']+'/,"script-src 'self' 'sha384-"+hash+"'");
writeFileSync(out+'/index.html',html);
const sw=readFileSync(out+'/sw.js','utf8');
writeFileSync(out+'/sw.js',sw.replace(/const cacheName = cachePrefix\+'([^']+)';/,
 (_,v)=>"const cacheName = cachePrefix+'"+v+"-audience-"+hash.slice(0,12)+"';"));
