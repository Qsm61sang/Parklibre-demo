import {attachLive} from './parklibre-live-map.mjs?v=154compromis';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
