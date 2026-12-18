import {attachLive} from './parklibre-live-map.mjs?v=123parcus';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
