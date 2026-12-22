import assert from 'node:assert/strict';
import {nightSites} from '../beta/live-rates.mjs';
import {naolibNight,plannedStay} from '../beta/parking-model.js';
import {nextTariffCheck} from '../beta/parklibre-live-map.mjs';

const before=plannedStay('2026-12-31','22:59',60);
const limit=plannedStay('2026-12-31','23:00',60);
const expiry=Date.parse('2027-01-01T00:00:00+01:00');
assert.equal(limit.end,expiry);
assert.equal(nextTariffCheck('Nantes',before.start-1000),before.start);
assert.equal(nextTariffCheck('Nantes',expiry-1),expiry);
assert.equal(nextTariffCheck('Nantes',expiry),Infinity);
assert.equal(nextTariffCheck('Rennes',before.start),Infinity);
const sites=Object.values(nightSites());
assert.ok(sites.length);
for(const site of sites){
 assert.equal(Date.parse(site.tariffExpiry),expiry);
 assert.ok(naolibNight(site,60,'22:59',before,before.start-60000)?.price>0);
 assert.equal(naolibNight(site,60,'23:00',limit,limit.start-60000),null);
}
console.log(sites.length,'parkings vérifiés');
