import {devices,routes,searches,cities} from '../analytics/metrics.js';
import {purgeSQL,recentCheck} from '../analytics/retention.js';

const allowed = new Set([devices,searches,routes].flatMap((labels,i)=>
 Object.keys(labels).map(key=>['v','s','r'][i]+'.'+key)));
const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
 'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer'};
function reply(status,data){
 return data ? Response.json(data,{headers,status}) : new Response(null,{status,headers});
}
async function authorized(request,secret){
 if(typeof secret!=='string'||!/^([a-f0-9]{64})$/.test(secret))return false;
 const token=request.headers.get('Authorization')||'';
 if(!/^Bearer [a-f0-9]{64}$/.test(token))return false;
 const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
 const [a,b]=await Promise.all([digest(secret),digest(token.slice(7))]);
 let mismatch=0;
 for(let i=0;i<32;i++)mismatch|=a[i]^b[i];
 return mismatch===0;
}
async function report(db){
 const sql=`SELECT day, metric, n FROM audience
  WHERE day BETWEEN date('now','-29 days') AND date('now') ORDER BY day`;
 const [,result]=await db.batch([db.prepare(purgeSQL),db.prepare(sql)]);
 const days=Array.from({length:30},(_,i)=>({
  date:new Date(Date.now()-(29-i)*86400000).toISOString().slice(0,10),v:0,s:0,r:0
 }));
 const byDate=new Map(days.map(d=>[d.date,d]));
 const totals=new Map();
 for(const {metric,day,n} of result.results){
  if(!allowed.has(metric)||!byDate.has(day))continue;
  byDate.get(day)[metric[0]]+=n;
  totals.set(metric,(totals.get(metric)||0)+n);
 }
 const breakdown=(prefix,labels)=>Object.entries(labels).map(([key,label])=>
  ({label,n:totals.get(prefix+'.'+key)||0})).filter(row=>row.n).sort((a,b)=>b.n-a.n);
 // Pas d'export quotidien par ville, ni de croisement avec l'appareil.
 const towns=breakdown('s',cities).filter(row=>row.n>=5);
 return {days,towns,devices:breakdown('v',devices),routes:breakdown('r',routes),
  searches:breakdown('s',{parking:searches.parking,charge:searches.charge}),
  active:false};
}
function enabled(env){
 return env.ANALYTICS_ENABLED==='yes' && env.ANALYTICS_REVIEWED==='yes' &&
  env.ANALYTICS_NO_IP_RETENTION==='confirmed' &&
  typeof env.ANALYTICS_SECRET==='string' && /^[a-f0-9]{64}$/.test(env.ANALYTICS_SECRET);
}
export async function onRequest({request,env}){
 const url=new URL(request.url);
 const origin=typeof env.ANALYTICS_ORIGIN==='string'?env.ANALYTICS_ORIGIN.trim().replace(/\/$/,''):'';
 const hasDB=typeof env.ANALYTICS_DB?.prepare==='function'&&typeof env.ANALYTICS_DB?.batch==='function';
 // Diagnostic de configuration sur le seul site de test, sans lecture des compteurs.
 if(url.origin==='https://parklibre-analytics-test.pages.dev'&&request.method==='GET'&&url.search==='?configuration'){
  const health={origin:origin===url.origin,d1:hasDB};
  // Contrôle de démarrage temporaire, sans accès aux données d’audience.
  if(hasDB&&health.origin&&Date.now()<Date.parse('2026-12-18T00:20:00Z')){
   try{
    const [result]=await env.ANALYTICS_DB.batch([env.ANALYTICS_DB.prepare(
     "SELECT EXISTS(SELECT 1 FROM analytics_purge WHERE id=1 AND completed BETWEEN unixepoch('2026-12-18 00:05:00') AND unixepoch()) AS ok")]);
    health.cron=result.results[0].ok===1;
   }catch{health.cron=false}
  }
  return reply(200,health);
 }
 if(!env.ANALYTICS_DB||url.protocol!=='https:'||origin!==url.origin)return reply(404);
 if(request.method!=='POST')return reply(405);
 if(url.search||request.headers.get('Origin')!==url.origin||
    (request.headers.has('Sec-Fetch-Site')&&request.headers.get('Sec-Fetch-Site')!=='same-origin'))return reply(403);
 // Aucune donnée libre ni corps de requête. Pas de lecture des en-têtes IP ou User-Agent.
 if(Number(request.headers.get('Content-Length')||0)!==0)return reply(400);
 // workerd peut représenter un POST vide par un flux de longueur nulle.
 if(request.body){
  const reader=request.body.getReader();
  try{
   if(!(await reader.read()).done){reader.cancel().catch(()=>{});return reply(400)}
  }catch{return reply(400)}
  finally{reader.releaseLock()}
 }
 const db=env.ANALYTICS_DB;
 try{
  if(request.headers.has('Authorization')){
   if(!await authorized(request,env.ANALYTICS_SECRET))return reply(401);
   const data=await report(db);
   data.purge={recent:false,last:null};
   try{
    const [check]=await db.batch([db.prepare(
     `SELECT ${recentCheck} AS ok, datetime(completed,'unixepoch') AS last FROM analytics_purge WHERE id=1`)]);
    const row=check.results[0];
    if(row)data.purge={recent:row.ok===1,last:row.last};
   }catch{/* La table technique apparaît après le premier passage du Worker. */}
   data.active=enabled(env)&&data.purge.recent;
   data.purgeBlocked=enabled(env)&&!data.purge.recent;
   return reply(200,data);
  }
  if(!enabled(env))return reply(404);
  const metric=request.headers.get('X-ParkLibre-Metric');
  if(!allowed.has(metric))return reply(400);
  if(request.headers.get('Sec-GPC')==='1'||request.headers.get('DNT')==='1')return reply(204);
  const [,write]=await db.batch([db.prepare(purgeSQL),db.prepare(`INSERT INTO audience(day,metric,n)
   SELECT date('now'),?,1 WHERE ${recentCheck}
   ON CONFLICT(day,metric) DO UPDATE SET n=n+1 RETURNING 1 AS counted`).bind(metric)]);
  if(!write.results?.length)return reply(503);
  return reply(204);
 }catch{return reply(503)}
}
