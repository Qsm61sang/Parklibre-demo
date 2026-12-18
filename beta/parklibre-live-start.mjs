import {attachLive} from './parklibre-live-map.mjs?v=141reprise';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
