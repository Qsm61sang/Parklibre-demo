import assert from 'node:assert/strict';
import {normalize,normalizeBordeaux,normalizeRegional,measurementTime} from '../beta/parklibre-live.mjs';
const now=Date.parse('2026-03-02T12:00:00Z');
for(const [stamp,expected] of [
 ['2026-03-02T13:00:00+01:00',3],['2026-03-02T11:45:00Z',3],
 ['2026-03-02T11:44:59.999Z',null],['2026-03-02T12:00:01Z',null],
 ['2026-03-02T12:00:00',null],['2026-02-30T12:00:00Z',null],[null,null]
]){
 const rows=[
 normalize({grp_identifiant:1,grp_horodatage:stamp,grp_disponible:3,grp_exploitation:10,grp_statut:5},now),
 normalizeBordeaux({gid:1,connecte:1,etat:'LIBRE',libres:3,total:10,mdate:stamp},now),
 normalizeRegional('La Rochelle',{id:'17300-P-1',name:'Test',location:{lat:46.15,lon:-1.15},updatedAt:stamp,free:3,capacity:10},now)];
 for(const row of rows) assert.equal(row.free,expected,stamp||'sans date');
}
assert.ok(Number.isFinite(measurementTime('2024-02-29T23:59:59Z')));
