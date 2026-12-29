import {LOGOS} from '../dados/logos.js';
export const logo=(cat,cl='')=>LOGOS[cat]?`<img class="lgc ${cl}" src="data:image/svg+xml,${encodeURIComponent(LOGOS[cat].svg)}" alt="${LOGOS[cat].nome}">`:'';
import {LOGOS_EQ} from '../dados/logosEquipes.js';
import {h} from './hud.js';
// logo da escuderia, se houver e se a equipe ainda tiver o nome real (o editor pode trocar)
const LQ=Object.values(LOGOS_EQ);
export const logoEq=(e,cor)=>{const q=e&&!e.minha&&LQ.find(x=>e.nome?.includes(x[0]));return q?`<svg class="lgE" viewBox="${q[1]}" role="img" aria-label="Logo ${q[0]}"${cor?` style="fill:${cor}"`:''}><path d="${q[2]}"/></svg>`:null};
// claro ou escuro, conforme a cor da equipe
export const contraste=c=>{const n=parseInt((c||'#666').slice(1),16),f=x=>((x&255)/255)**2.2;return f(n>>16)*.2126+f(n>>8)*.7152+f(n)*.0722>.36?'#101418':'#fff'};
// marca pequena da equipe: logo real ou as iniciais
export const marcaE=e=>e?`<span class="mkE" style="background:${e.cor};color:${contraste(e.cor)}">${logoEq(e)||h(e.nome.split(' ').filter(p=>/^[A-Z0-9]/.test(p)).slice(0,2).map(p=>p[0]).join(''))}</span>`:'';
