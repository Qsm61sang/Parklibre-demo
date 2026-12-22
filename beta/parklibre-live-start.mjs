import {attachLive} from './parklibre-live-map.mjs?v=155conseil';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
