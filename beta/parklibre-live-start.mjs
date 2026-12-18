import {attachLive} from './parklibre-live-map.mjs?v=126choix';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
