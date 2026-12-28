import {recentCheck} from './retention.js';

export function configured(env,origin){
  return origin.startsWith('https://') && env.ANALYTICS_ORIGIN===origin &&
    env.ANALYTICS_ENABLED==='yes' && env.ANALYTICS_REVIEWED==='yes' &&
    env.ANALYTICS_NO_IP_RETENTION==='confirmed' && !!env.ANALYTICS_DB?.prepare;
}
export async function active(db){
  const row=await db.prepare('SELECT '+recentCheck+' AS ok').first();
  return row?.ok===1;
}
export async function usageReport(env,origin,days){
  if(!configured(env,origin)) return 'off';
  const db=env.ANALYTICS_DB;
  try{
    if(!await active(db)) return 'paused';
    const {results}=await db.prepare(
      "SELECT day,metric,n FROM audience WHERE day BETWEEN ? AND ? AND metric IN ('visit','search','route')"
    ).bind(days[0].date,days.at(-1).date).all();
    const counts=new Map(days.map(d=>[d.date,{visit:0,search:0,route:0}]));
    for(const {day,metric,n} of results){
      if(!Number.isSafeInteger(n)||n<0) return 'error';
      counts.get(day)[metric]=n;
    }
    for(const d of days) d.usage=counts.get(d.date);
    return 'active';
  }catch{return 'error'}
}
