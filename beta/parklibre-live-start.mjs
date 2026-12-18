import {attachLive} from './parklibre-live-map.mjs?v=130metpark';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
