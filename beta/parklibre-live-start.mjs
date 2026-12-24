import {attachLive} from './parklibre-live-map.mjs?v=209ecarts';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
