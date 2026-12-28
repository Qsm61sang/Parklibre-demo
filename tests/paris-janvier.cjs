const assert = require('node:assert/strict');
const fs = require('node:fs');
const {display} = require('../beta/data-policy.js');
const dir = __dirname + '/../beta/data/tiles/';
const midnight = Date.parse('2027-01-01T00:00:00+01:00');
let count = 0;
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const data = fs.readFileSync(dir + file, 'utf8');
  if (!data.includes('2027-01-01T01:00:00.000Z')) continue;
  for (const row of JSON.parse(data)) {
    if (!row.id.startsWith('paris:') || row.tariffExpiry !== '2027-01-01T01:00:00.000Z') continue;
    count++;
    const before = display(row, midnight - 1);
    assert.equal(Date.parse(before.tariffExpiry), midnight, row.id);
    assert.equal(Boolean(before.prices), row.tariffState !== 'disputed', row.id);
    for (const time of [midnight, midnight + 3600000, midnight + 7200000]) {
      for (const item of [row, before]) {
        const view = display(item, time);
        assert.equal(view.tariffState, 'expired', row.id);
        for (const field of ['rates','prices','officialQuotes','referenceRates']) assert.equal(view[field], undefined);
      }
    }
  }
}
assert.equal(count, 45);
console.log(count, 'fiches vérifiées');
