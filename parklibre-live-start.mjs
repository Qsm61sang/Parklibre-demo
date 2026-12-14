import {attachLive} from './parklibre-live-map.mjs?v=096';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
