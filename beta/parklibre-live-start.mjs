import {attachLive} from './parklibre-live-map.mjs?v=101clock';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
