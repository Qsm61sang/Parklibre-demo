import {attachLive} from './parklibre-live-map.mjs?v=135rennes';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
