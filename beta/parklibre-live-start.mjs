import {attachLive} from './parklibre-live-map.mjs?v=161planb';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
