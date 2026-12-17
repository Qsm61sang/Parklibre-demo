import {attachLive} from './parklibre-live-map.mjs?v=104repli';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
