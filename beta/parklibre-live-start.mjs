import {attachLive} from './parklibre-live-map.mjs?v=144local';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
