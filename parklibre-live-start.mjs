import {attachLive} from './parklibre-live-map.mjs?v=100rc3g';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
