import assert from 'node:assert/strict';
import {pairSummary} from '../beta/parklibre-live-map.mjs';
const currency={format:n=>n.toFixed(2)+' €'};
const a={price:0,d:225},b={price:1.6,d:75};
assert.deepEqual(pairSummary(a,b,currency),['A · 1.60 € de moins','B · ≈ 2 min de marche en moins']);
assert.deepEqual(pairSummary(b,a,currency),['B · 1.60 € de moins','A · ≈ 2 min de marche en moins']);
assert.deepEqual(pairSummary(a,a,currency),['Même prix estimé','Même temps de marche estimé']);
assert.deepEqual(pairSummary({...a,price:null},b,currency),['Économie inconnue','B · ≈ 2 min de marche en moins']);
assert.deepEqual(pairSummary({...a,price:1.61,route:{minutes:4}},{...b,route:{minutes:8}},currency),['B · 0.01 € de moins','A · ≈ 4 min de marche en moins']);
