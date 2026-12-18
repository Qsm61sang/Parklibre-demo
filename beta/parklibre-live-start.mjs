import {attachLive} from './parklibre-live-map.mjs?v=153baisse';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
