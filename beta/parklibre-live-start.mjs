import {attachLive} from './parklibre-live-map.mjs?v=201status';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
