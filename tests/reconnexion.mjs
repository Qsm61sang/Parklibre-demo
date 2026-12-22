import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('../beta/index.html',import.meta.url),'utf8');
const code=html.slice(html.indexOf('let probeTimer,'),html.indexOf("map.on('moveend'",html.indexOf('let probeTimer,')));
const listeners={},timers=new Set();
let calls=0,events=0,resolve;
const listen=(event,fn)=>listeners[event]=fn;
const ctx={AbortController,Event,offline:true,navigator:{onLine:true},
 document:{hidden:false,addEventListener:listen},
 window:{addEventListener:listen,dispatchEvent:e=>{assert.equal(e.type,'parklibre-origin-online');events++}},
 resumeOnline:()=>ctx.offline=false,
 setTimeout:(fn,delay)=>{const t={fn,delay};timers.add(t);return t},
 clearTimeout:t=>timers.delete(t),
 fetch:async()=>{calls++;return {ok:false}}};
vm.runInNewContext(code,ctx);
await listeners.online();
for(const delay of [2000,4000,8000,16000,30000,30000]){
 assert.equal(timers.size,1);
 const [timer]=timers;
 assert.equal(timer.delay,delay);
 await timer.fn();
}
ctx.document.hidden=true;
listeners.visibilitychange();
assert.equal(timers.size,0);
await listeners.online();
assert.equal(calls,7);
ctx.document.hidden=false;
ctx.fetch=()=>new Promise(r=>{calls++;resolve=r});
const pending=listeners.online();
await listeners.online();
assert.equal(calls,8);
listeners.offline();
resolve({ok:true});
await pending;
assert.ok(ctx.offline);
ctx.fetch=async()=>({ok:true});
await listeners.online();
assert.equal(ctx.offline,false);
assert.equal(events,1);
assert.equal(timers.size,0);
