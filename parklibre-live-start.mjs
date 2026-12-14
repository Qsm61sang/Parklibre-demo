import {attachLive} from './parklibre-live-map.mjs?v=100rc3p';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
