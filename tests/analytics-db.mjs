import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
export function localDatabase(file=':memory:'){
 const db=new DatabaseSync(file);
 db.exec('PRAGMA busy_timeout=10000');
 db.exec(readFileSync(new URL('../analytics/schema.sql',import.meta.url),'utf8'));
 const env={
  ANALYTICS_DB:{
   prepare(sql){
    const stmt=db.prepare(sql);
    let values=[];
    return {bind(...args){values=args;return this},run(){return {results:stmt.all(...values)}}};
   },
   async batch(statements){
    db.exec('BEGIN');
    try{const results=statements.map(s=>s.run());db.exec('COMMIT');return results}
    catch(e){db.exec('ROLLBACK');throw e}
   }
  },
  ANALYTICS_SECRET:randomBytes(32).toString('hex'),ANALYTICS_ORIGIN:'https://park.test'
 };
 return {db,env};
}
