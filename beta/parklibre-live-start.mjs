import {attachLive} from './parklibre-live-map.mjs?v=101compare';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
