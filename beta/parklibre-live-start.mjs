import {attachLive} from './parklibre-live-map.mjs?v=150ecarts';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
