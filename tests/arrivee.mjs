import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import model from '../beta/parking-model.js';
const source=name=>readFileSync(new URL('../beta/'+name,import.meta.url),'utf8');
const html=source('index.html'),js=source('parking-model.js');
const fields=Function(js.slice(js.indexOf('const parisClock='),js.indexOf('function plannedStay('))+
 html.slice(html.indexOf('function arrivalFields('),html.indexOf('for(const option of byId(\'arrival-options\')'))+'return arrivalFields')();
assert.deepEqual(fields(0),['','']);
for(const [time,delay,date,expected] of [
 ['2026-12-31T22:50Z',15,'2027-01-01','00:05'],
 ['2026-03-29T00:50Z',30,'2026-03-29','03:20'],
 ['2026-06-15T10:00Z',60,'2026-06-15','13:00']
]){
 const args=fields(delay,Date.parse(time));
 assert.deepEqual(args,[date,expected]);
 assert.equal(model.plannedStay(...args,60).start,Date.parse(time)+delay*60000);
}
assert.ok(model.plannedStay(...fields(30,Date.parse('2026-10-25T00:00Z')),60).error);
