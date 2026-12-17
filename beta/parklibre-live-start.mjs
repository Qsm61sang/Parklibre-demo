import {attachLive} from './parklibre-live-map.mjs?v=106carte';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
