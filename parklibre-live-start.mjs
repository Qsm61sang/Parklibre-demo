import {attachLive} from './parklibre-live-map.mjs?v=100stable';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
