import {attachLive} from './parklibre-live-map.mjs?v=142quota';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
