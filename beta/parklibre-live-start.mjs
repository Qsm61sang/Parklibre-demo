import {attachLive} from './parklibre-live-map.mjs?v=202bordeaux';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
