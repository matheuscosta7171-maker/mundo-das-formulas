// Número real de voltas de cada categoria. F1: voltas oficiais de cada GP; sprint com 100 km.
// F2 (regulamento FIA 2026, art. 5.3): 170 km ou 60 min; sprint 120 km ou 45 min; Mônaco 140 e 100 km; Budapeste 160 km.
// F3: 45 min e 40 min, com voltas definidas por etapa. F4: 30 min + 1 volta e 20 min + 1 volta (F4 Brasil 2026). Fórmula E 2026/27: E-Prix de 40 min.
import {CATEGORIAS} from '../dados/categorias.js';
import {perfisDe} from '../sim/carro.js';
import {pistaSim} from './evento.js';
const F3={'au-1953':[23,20],'gb-1948':[22,18],'be-1925':[15,12]}; // conferidas na programação de 2026
export const DIST=[[1,'Real'],[.5,'Metade'],[.25,'Um quarto'],[.1,'Curta']];
export const tempoVolta=(def,cat)=>perfisDe(pistaSim(def),CATEGORIAS[cat]).tempo(.94)*1.01;
export function voltasReais(def,cat,curta=false){
  const km=def.comprimento/1000,f1=def.voltas||Math.ceil(305/km),ate=(k,min)=>Math.min(Math.ceil(k/km),Math.ceil(min*60/tempoVolta(def,cat)));
  if(cat==='f2')return def.id==='mc-1929'?ate(curta?100:140,curta?45:60):ate(curta?120:def.id==='hu-1986'?160:170,curta?45:60);
  if(cat==='f3')return F3[def.id]?.[curta?1:0]||ate(curta?105:125,curta?40:45);
  if(cat==='f4')return Math.ceil((curta?20:30)*60/tempoVolta(def,cat))+1;
  if(cat==='fe')return Math.ceil(40*60/tempoVolta(def,cat));
  return curta?Math.ceil(100/km):f1}
export const voltasDe=(def,cat,f=1,curta=false)=>Math.max(3,Math.round(voltasReais(def,cat,curta)*f));
