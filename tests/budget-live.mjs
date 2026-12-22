import assert from 'node:assert/strict';
import {budgetSummary} from '../beta/parklibre-live-map.mjs';
const end=Date.parse('2027-01-01T00:00:00+01:00');
const summary=(prices,until=end,city='Lille')=>budgetSummary(prices.map(price=>({price})),2,city,until);
assert.equal(summary([0,2]),'');
assert.equal(summary([0,2,2.01]),' · 1 hors budget');
assert.equal(summary([0,3,null],end-1),' · 1 hors budget · 1 tarif inconnu');
assert.equal(summary([null,null]),' · 2 tarifs inconnus · Grille non validée jusqu’à la fin du séjour.');
assert.equal(summary([null],end,'Rennes Citédia'),' · 1 tarif inconnu');
