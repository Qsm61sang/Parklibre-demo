import {configured,active} from '../analytics/usage.js';
import {recentCheck} from '../analytics/retention.js';

export async function onRequest({request,env}){
  const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  const url=new URL(request.url);
  if(!configured(env,url.origin)) return reply(404);
  if(url.search||request.body||Number(request.headers.get('Content-Length'))>0) return reply(400);
  const db=env.ANALYTICS_DB;
  try{
    if(request.method==='GET') return reply(await active(db)?204:503);
    if(request.method!=='POST') return reply(405);
    if(request.headers.get('Origin')!==url.origin) return reply(403);
    const metric=request.headers.get('X-ParkLibre-Usage');
    if(!['visit','search','route'].includes(metric)) return reply(400);
    if(request.headers.get('Sec-GPC')==='1'||request.headers.get('DNT')==='1') return reply(204);
    const result=await db.prepare(`INSERT INTO audience(day,metric,n)
      SELECT date('now'),?,1 WHERE ${recentCheck}
      ON CONFLICT(day,metric) DO UPDATE SET n=n+1`).bind(metric).run();
    return reply(result.meta.changes===1?204:503);
  }catch{return reply(503)}
}
