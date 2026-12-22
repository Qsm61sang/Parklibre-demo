import {attachLive} from './parklibre-live-map.mjs?v=163fraicheur';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
