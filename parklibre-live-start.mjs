import {attachLive} from './parklibre-live-map.mjs?v=097';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
