import {purgeSQL} from './retention.js';
export default {
 async scheduled(controller,env){
  await env.ANALYTICS_DB.prepare(purgeSQL).run();
 }
};
