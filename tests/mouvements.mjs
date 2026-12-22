import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('../beta/index.html',import.meta.url),'utf8');
const frames=new Map(),seen=[];
let id=0;
const ctx={refreshPending:false,areaAbort:new AbortController(),renderSector:()=>seen.push(ctx.center),
 requestAnimationFrame:fn=>{frames.set(id,fn);return id++},cancelAnimationFrame:key=>frames.delete(key)};
const code=html.slice(html.indexOf('let sectorFrame='),html.indexOf('\n}',html.indexOf('function queueSectorFrame'))+2);
vm.runInNewContext(code,ctx);
function flush(){for(const fn of frames.values())fn();frames.clear()}
ctx.queueSectorFrame();
ctx.cancelSectorFrame();
assert.equal(frames.size,0);
for(let i=0;i<20;i++){ctx.center=i;ctx.queueSectorFrame()}
assert.equal(frames.size,1);
flush();
assert.deepEqual(seen,[19]);
ctx.queueSectorFrame();
ctx.renderSector=()=>seen.push('new');
flush();
ctx.queueSectorFrame();
ctx.refreshPending=true;
flush();
ctx.refreshPending=false;
ctx.queueSectorFrame();
ctx.areaAbort.abort();
flush();
assert.deepEqual(seen,[19]);
