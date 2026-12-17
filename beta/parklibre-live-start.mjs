import {attachLive} from './parklibre-live-map.mjs?v=110fraicheur';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
