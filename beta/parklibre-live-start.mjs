import {attachLive} from './parklibre-live-map.mjs?v=210gps';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
