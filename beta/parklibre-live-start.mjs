import {attachLive} from './parklibre-live-map.mjs?v=136lyon';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
