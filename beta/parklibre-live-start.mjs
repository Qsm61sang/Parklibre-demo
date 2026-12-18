import {attachLive} from './parklibre-live-map.mjs?v=122coherence';
if(typeof map !== 'undefined' && typeof L !== 'undefined') attachLive(map,L,markerLayer);
