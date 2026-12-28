import {attachLive} from './parklibre-live-map.mjs?v=231nantes';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
