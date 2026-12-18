import {attachLive} from './parklibre-live-map.mjs?v=124operateurs';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
