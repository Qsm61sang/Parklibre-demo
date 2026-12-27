import {attachLive} from './parklibre-live-map.mjs?v=213nantes';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
