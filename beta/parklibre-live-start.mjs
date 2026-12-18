import {attachLive} from './parklibre-live-map.mjs?v=151priorite';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
