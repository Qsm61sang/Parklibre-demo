import {attachLive} from './parklibre-live-map.mjs?v=214metpark';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
