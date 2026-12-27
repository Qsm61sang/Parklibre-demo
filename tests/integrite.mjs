import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const asset=file=>readFileSync(new URL('../beta/'+file,import.meta.url));
const hash=data=>'sha384-'+createHash('sha384').update(data).digest('base64');
const html=asset('index.html').toString();
const policy=html.split('\n').find(line=>line.includes('Content-Security-Policy'));
const early=html.split('<script type="text/javascript">')[1].split('</script>')[0];
assert(policy.includes(hash(early)),'préchargement du secteur');
for(const tag of ['script','style']){
 const body=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0];
 assert(policy.includes(hash(body)),tag);
}
const pinned=[...html.matchAll(/(?:src|href)="([^"]+)" integrity="([^"]+)"/g)];
assert(pinned.length>=6);
for(const [,file,integrity] of pinned)assert.equal(hash(asset(file)),integrity,file);
const worker=asset('sw.js').toString();
assert(!worker.includes('stats-avis')&&!worker.includes('bilan.html'));
assert(worker.includes(html.match(/<script type="module"[^>]+><\/script>/)[0]));
console.log(pinned.length,'fichiers et trois blocs intégrés vérifiés');
