import {purgeSQL,createCheck,markCheck} from './retention.js';
export default {
 async scheduled(controller,env){
  const db=env.ANALYTICS_DB;
  await db.prepare(createCheck).run();
  await db.batch([purgeSQL,markCheck].map(sql=>db.prepare(sql)));
 }
};
