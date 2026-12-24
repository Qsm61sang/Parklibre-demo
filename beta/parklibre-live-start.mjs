import {attachLive} from './parklibre-live-map.mjs?v=204trajet';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
