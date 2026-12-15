// One write per accepted vote. No request metadata or free text in KV.
export async function onRequest({request,env}){
 const headers={'Cache-Control':'no-store','Content-Type':'application/json'};
 const reply=(status,code)=>Response.json({code},{status,headers});
 if(!['GET','POST'].includes(request.method))return reply(405,'method');
 if(request.method==='POST' && request.headers.get('Origin')!==new URL(request.url).origin)return reply(403,'origin');
 if(!env.AVIS?.put)return reply(503,'unconfigured');
 if(request.method==='GET')return reply(200,'ready');
 const vote=request.headers.get('X-ParkLibre-Vote');
 if(!['oui','partiel','non'].includes(vote)||Number(request.headers.get('Content-Length'))>0)return reply(400,'invalid');
 const day=new Date().toISOString().slice(0,10);
 try{
  await env.AVIS.put('avis:'+vote+':'+day+':'+crypto.randomUUID(),'1',{expirationTtl:30*86400});
  return reply(201,'saved');
 }catch{
  return reply(503,'unavailable');
 }
}
