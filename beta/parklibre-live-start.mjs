import {attachLive} from './parklibre-live-map.mjs?v=207retour';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
