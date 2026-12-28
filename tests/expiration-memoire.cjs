const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(__dirname+'/../beta/index.html','utf8');
const body=name=>html.match(new RegExp('(?:async )?function '+name+'\\([^]*?\\n}'))[0];
assert.match(body('loadCurrentArea'),/releaseExpiredData\(Date.now\(\)\)/);
const cache=new Map(),areas=new Map(),source=new Map(),overpass=new Map();
const {cached,releaseExpiredData}=new Function('cache','lastValidAreas','sourceRetryAt','overpassRetryAt',
 body('cached')+'\n'+body('releaseExpiredData')+'\nreturn {cached,releaseExpiredData}')(cache,areas,source,overpass);
(async()=>{
 const signal=new AbortController().signal;
 for(let i=0;i<36;i++)await cached(i,async()=>[i],signal,i<30?300000:3600000);
 const now=cache.get(29).time+300000;
 for(let i=0;i<12;i++)areas.set(i,new Map([['old',{expiresAt:now}]]));
 areas.get(11).set('fresh',{expiresAt:now+1});
 for(const pauses of [source,overpass]){
  pauses.set('old',now);
  pauses.set('active',now+1);
 }
 releaseExpiredData(now);
 assert.deepEqual([...cache.keys()],[30,31,32,33,34,35]);
 assert.deepEqual([...areas.keys()],[11]);
 assert.deepEqual([...areas.get(11).keys()],['fresh']);
 for(const pauses of [source,overpass])assert.deepEqual([...pauses.keys()],['active']);
 releaseExpiredData(now+3600000);
 assert.equal(cache.size+areas.size+source.size+overpass.size,0);
})();
