import {attachLive} from './parklibre-live-map.mjs?v=208duo';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
