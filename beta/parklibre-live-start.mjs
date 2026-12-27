import {attachLive} from './parklibre-live-map.mjs?v=226access';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
