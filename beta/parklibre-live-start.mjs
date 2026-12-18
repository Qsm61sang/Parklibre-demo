import {attachLive} from './parklibre-live-map.mjs?v=140orleans';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
