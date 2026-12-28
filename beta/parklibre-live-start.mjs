import {attachLive} from './parklibre-live-map.mjs?v=237janvier';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
