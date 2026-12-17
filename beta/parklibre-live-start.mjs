import {attachLive} from './parklibre-live-map.mjs?v=101group';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
