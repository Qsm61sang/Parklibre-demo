import {attachLive} from './parklibre-live-map.mjs?v=0971';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
