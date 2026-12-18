import {attachLive} from './parklibre-live-map.mjs?v=131nuit';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
