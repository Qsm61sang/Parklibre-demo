import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=file=>readFileSync(new URL('../beta/'+file,import.meta.url),'utf8');
const site='https://parklibre-5rj.pages.dev/';
assert(read('robots.txt').includes('Sitemap: '+site+'sitemap.xml'));
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(urls,[site,site+'decouvrir',site+'sources',site+'nantes']);
for(const url of urls){
 const html=read((url.slice(site.length)||'index')+'.html');
 assert(html.includes('rel="canonical" href="'+url+'"'));
 assert.match(html,/<meta name="description" content="[^"]+"/);
 assert.doesNotMatch(html,/<meta name="robots"[^>]*noindex/);
}
const data=JSON.parse(read('index.html').match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
assert.equal(data['@type'],'WebSite');
assert.equal(data.url,site);
assert.equal(data.name,'ParkLibre');
for(const file of ['bilan.html','code-bilan.html'])assert.match(read(file),/name="robots" content="noindex/);
