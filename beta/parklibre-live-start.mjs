import {attachLive} from './parklibre-live-map.mjs?v=101quick';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
