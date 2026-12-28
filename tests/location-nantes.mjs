import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../beta/nantes.html',import.meta.url),'utf8');
const block=html.split('<aside id="au-mois"')[1].split('</aside>')[0];
assert(html.indexOf('<aside')>html.lastIndexOf('</article>'));
assert.deepEqual([...block.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['https://www.yespark.fr/location-parking/nantes']);
assert.match(block,/rel="noreferrer" referrerpolicy="no-referrer"/);
assert.match(block,/non rémunéré/);
assert.doesNotMatch(html,/<(?:script|iframe|img|form)\b|\bping=|\bonclick=/i);
