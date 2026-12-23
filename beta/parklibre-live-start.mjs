import {attachLive} from './parklibre-live-map.mjs?v=199route';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
