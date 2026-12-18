import {attachLive} from './parklibre-live-map.mjs?v=143relais';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
