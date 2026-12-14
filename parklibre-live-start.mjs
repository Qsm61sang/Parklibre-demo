import {attachLive} from './parklibre-live-map.mjs?v=100rc8';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
