import {attachLive} from './parklibre-live-map.mjs?v=215expiry';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
