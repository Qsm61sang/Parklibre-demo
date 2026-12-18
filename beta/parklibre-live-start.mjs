import {attachLive} from './parklibre-live-map.mjs?v=138grenoble';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
