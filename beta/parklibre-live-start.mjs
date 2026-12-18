import {attachLive} from './parklibre-live-map.mjs?v=133soir';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
