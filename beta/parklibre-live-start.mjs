import {attachLive} from './parklibre-live-map.mjs?v=205compact';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
