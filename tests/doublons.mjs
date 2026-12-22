import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../beta/index.html',import.meta.url),'utf8');
const api=Function('let favorites=[];const favoriteSnapshot=x=>x;'+
 html.slice(html.indexOf('function matchesFavorite('),html.indexOf('function parkingDetails('))+
 'return {toggleFavorite,updateFavoriteButton,ids:()=>favorites.map(x=>x.id)}')();
const row={id:'city',aliases:['osm1','osm2']};
const button={setAttribute(k,v){this[k]=v}};
api.toggleFavorite({id:'osm1'});
api.updateFavoriteButton(button,row);
assert.equal(button['aria-pressed'],'true');
api.toggleFavorite({id:'osm2'});
api.toggleFavorite({id:'near',possibleDuplicate:true});
api.toggleFavorite(row);
assert.deepEqual(api.ids(),['near']);
api.updateFavoriteButton(button,row);
assert.equal(button['aria-pressed'],'false');
api.toggleFavorite(row);
api.toggleFavorite({id:'osm1',tariffState:'conflict'});
assert.deepEqual(api.ids(),['near','city','osm1']);
