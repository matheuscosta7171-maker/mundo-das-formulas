import {LOGOS} from '../dados/logos.js';
export const logo=(cat,cl='')=>LOGOS[cat]?`<img class="lgc ${cl}" src="data:image/svg+xml,${encodeURIComponent(LOGOS[cat].svg)}" alt="${LOGOS[cat].nome}">`:'';
