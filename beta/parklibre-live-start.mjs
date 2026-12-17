import {attachLive} from './parklibre-live-map.mjs?v=101minimum';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
