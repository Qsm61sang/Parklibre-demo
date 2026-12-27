import {attachLive} from './parklibre-live-map.mjs?v=224access';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
