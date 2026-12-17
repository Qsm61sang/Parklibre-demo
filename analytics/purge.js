export const purgeSQL="DELETE FROM audience WHERE day < date('now','-29 days')";
export default {
 async scheduled(controller,env){
  await env.ANALYTICS_DB.prepare(purgeSQL).run();
 }
};
