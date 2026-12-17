import {attachLive} from './parklibre-live-map.mjs?v=101panne';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
