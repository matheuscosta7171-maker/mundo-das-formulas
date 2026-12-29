import {EQUIPES_F1} from '../dados/mundo.js';
import {nota,mediaEquipe} from './mundo.js';
// força de um carro com o seu piloto, usada para montar o grid quando não há classificação
export const forca=p=>nota(p.piloto)*.45+(p.equipe.motor?mediaEquipe(p.equipe):0)*.8;
// mundos salvos antes da revisão de 2026: atualiza só as equipes que ninguém editou nem desenvolveu
const ANTES={redbull:[92,91,91],ferrari:[91,93,92],mclaren:[95,90,91]};
export function forcaReal(m){for(const e of m?.equipes?.f1||[]){const a=ANTES[e.id],n=a&&EQUIPES_F1.find(x=>x.id===e.id);if(n&&e.motor===a[0]&&e.aero===a[1]&&e.chassi===a[2]){e.motor=n.motor;e.aero=n.aero;e.chassi=n.chassi}}}
