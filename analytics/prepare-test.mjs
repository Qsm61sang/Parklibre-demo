// Exécuter avec Wrangler 4 dans le PATH. Sans argument, aucune ressource distante.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
const args=process.argv.slice(2);
const remote=args.length===1&&args[0]==='--create-eu-test';
if(args.length&&!remote)throw Error('Option inconnue');
const name='parklibre-analytics-test';
const cwd=mkdtempSync(join(tmpdir(),'parklibre-test-'));
function run(...args){
 return execFileSync('wrangler',['d1',...args],{cwd,encoding:'utf8',timeout:90000,
  env:{...process.env,CI:'true',WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true'},
  stdio:['ignore','pipe','pipe']});
}
let stage='création de la base';
try{
 let id=randomUUID();
 if(remote){
  const output=run('create',name,'--jurisdiction','eu','--update-config=false');
  const ids=new Set(output.match(/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/gi));
  if(ids.size!==1)throw Error('UUID');
  id=[...ids][0];
 }
 writeFileSync(join(cwd,'wrangler.json'),JSON.stringify({
  name,compatibility_date:'2025-01-01',d1_databases:[{binding:'ANALYTICS_DB',database_name:name,database_id:id}]
 }));
 function sql(command){
  const response=JSON.parse(run('execute','ANALYTICS_DB',remote?'--remote':'--local','--json','--command='+command));
  if(!response.length||response.some(row=>!row.success))throw Error('D1');
  return response.at(-1).results;
 }
 stage='initialisation du schéma';
 sql(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 stage='vérification des colonnes et des compteurs';
 const columns=sql('PRAGMA table_info(audience)').map(c=>c.name);
 if(columns.join()!=='day,metric,n'||sql('SELECT COUNT(*) AS n FROM audience')[0].n!==0)throw Error('Schéma inattendu');
 console.log(name,remote?'UE distante':'locale', '· table audience vérifiée et vide');
 console.log('Configuration de test dans',cwd);
}catch{
 console.error('Échec pendant la phase de '+stage+'. Vérifier Wrangler et les droits D1. Aucune base existante ne sera reprise automatiquement.');
 process.exitCode=1;
}
