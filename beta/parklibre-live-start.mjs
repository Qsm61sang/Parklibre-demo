import {attachLive} from './parklibre-live-map.mjs?v=145reouverture';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
