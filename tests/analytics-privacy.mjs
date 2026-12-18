import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {setupAudience} from '../analytics/client.js';
import {cities,allowed} from '../analytics/metrics.js';

// Aucun réseau réel. Garder les requêtes ouvertes pour contrôler leur annulation.
const origin='https://park.test';
const calls=[],listeners={},accept={},decline={};
const navigator={onLine:true,userAgent:'iPhone fictif'};
const root={querySelector:()=>({}),querySelectorAll:()=>[accept,decline]};
const window={addEventListener:(name,fn)=>listeners[name]=fn};
const context={window,navigator,location:{origin},offline:false,loadedFromOfflineShell:false,
 document:{...window,createElement:()=>root,getElementById:()=>({parentElement:{after(){}}})},
 AbortController,setTimeout,clearTimeout,fetch(url,options){
  calls.push({url,options});
  return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(Error('arrêt'))));
 }};
const setup=runInNewContext('('+setupAudience.toString()+')',context);
const start=()=>setup(origin,'/notice',cities,[...allowed]);
for(const [key,value] of [['globalPrivacyControl',true],['doNotTrack','1']]){
 navigator[key]=value;
 assert.equal(start(),null);
 delete navigator[key];
}
const client=start();
client.city('Paris');
decline.onclick();
client.send('r.walk');
assert.equal(calls.length,0);
accept.onclick();
for(const raw of ['12 rue Exemple','48.123,2.456','192.0.2.1','Paris?nom=test','__proto__']){
 client.send('s.'+raw);
 client.send(raw);
}
client.city('12 rue Exemple');
client.city(' Paris ');
listeners.click({target:{closest:()=>new URL('https://maps.apple.com/?daddr=48.123,2.456&dirflg=w')}});
assert.deepEqual(calls.map(({options})=>options.headers['X-ParkLibre-Metric']),
 ['v.phone','s.other','s.paris','r.walk']);
for(const {url,options} of calls){
 assert.equal(url,'/analytics');
 assert.deepEqual(Object.keys(options.headers),['X-ParkLibre-Metric']);
 const {signal,headers,...rest}=options;
 assert.deepEqual(rest,{method:'POST',credentials:'omit',referrerPolicy:'origin',redirect:'error',cache:'no-store'});
 assert.equal(signal.aborted,false);
}
decline.onclick();
assert(calls.every(c=>c.options.signal.aborted));
accept.onclick();
client.send('s.charge');
assert.equal(calls.length,5);
listeners.pagehide();
assert(calls.at(-1).options.signal.aborted);
client.city('Paris');
assert.equal(calls.length,5);
console.log('Confidentialité client validée hors réseau');
