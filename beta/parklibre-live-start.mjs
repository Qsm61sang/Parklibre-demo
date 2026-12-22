import {attachLive} from './parklibre-live-map.mjs?v=168rennes';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
