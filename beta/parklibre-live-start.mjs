import {attachLive} from './parklibre-live-map.mjs?v=152relais';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
