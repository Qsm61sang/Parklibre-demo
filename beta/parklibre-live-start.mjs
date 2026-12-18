import {attachLive} from './parklibre-live-map.mjs?v=137marseille';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
