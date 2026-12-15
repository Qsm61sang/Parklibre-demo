import {attachLive} from './parklibre-live-map.mjs?v=101avis';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
