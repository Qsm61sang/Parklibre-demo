import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const asset=file=>readFileSync(new URL('../beta/'+file,import.meta.url));
const html=asset('index.html').toString();
assert.ok(html.indexOf('rel="stylesheet"')<html.indexOf('rel="modulepreload"'));
const modules=[...html.matchAll(/rel="modulepreload" fetchpriority="low" href="([^"]+)"/g)];
assert.equal(new Set(modules.map(m=>m[1])).size,4);
for(const [,src,hash] of html.matchAll(/<script src="([^"]+)" integrity="([^"]+)"/g)){
 assert.ok(html.includes('rel="preload" as="script" href="'+src+'" integrity="'+hash+'"'));
}
const worker=asset('sw.js').toString();
const build=Function('self',worker.slice(0,worker.indexOf("self.addEventListener('install'"))+'return offlineDocument')({registration:{scope:'https://example.org/beta/'}});
const response=await build({match:async url=>new Response(asset(new URL(url).pathname.slice(6)||'index.html'))});
const packed=await response.text();
assert.doesNotMatch(packed,/<link rel="(?:module)?preload"|<script src=|<script type="module" src=/);
assert.match(packed,/function attachLive\(/);
for(const [,script] of packed.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(script);
console.log('Octets des modules Live avant compression',modules.reduce((n,m)=>n+asset(m[1]).length,0));
