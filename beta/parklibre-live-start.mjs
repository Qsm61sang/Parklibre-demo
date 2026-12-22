import {attachLive} from './parklibre-live-map.mjs?v=169budget';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
