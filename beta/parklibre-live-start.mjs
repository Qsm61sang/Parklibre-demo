import {attachLive} from './parklibre-live-map.mjs?v=149groupes';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
