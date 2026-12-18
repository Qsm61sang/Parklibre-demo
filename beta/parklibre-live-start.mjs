import {attachLive} from './parklibre-live-map.mjs?v=132parcus';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
