// Exécute la suite de démarrage avec la mesure facultative dans une copie jetable.
// L'exception HTTP ne concerne que le serveur de test de bouclage.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const site=execFileSync(process.execPath,['tests/analytics-build.mjs'],{encoding:'utf8'}).trim();
assert.equal(dirname(dirname(site)),tmpdir());
assert.match(basename(dirname(site)),/^pl-test-[a-zA-Z0-9]+$/);
assert.equal(basename(site),'site');
try{
 const file=join(site,'index.html');
 const html=readFileSync(file,'utf8').replaceAll('https://park.test','http://127.0.0.1:18794');
 const hash=createHash('sha384').update(html.split('<script>')[1].split('</script>')[0]).digest('base64');
 writeFileSync(file,html.replace(/script-src 'self' 'sha384-[^']+'/,"script-src 'self' 'sha384-"+hash+"'"));
 execFileSync(process.execPath,['tests/demarrage.cjs',site],{stdio:'inherit'});
}finally{rmSync(site,{recursive:true,force:true})}
