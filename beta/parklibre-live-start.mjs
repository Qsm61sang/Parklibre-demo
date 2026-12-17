import {attachLive} from './parklibre-live-map.mjs?v=107groupe';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
