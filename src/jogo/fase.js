// Como cada equipe e cada piloto chega ao fim de semana. As fortes seguem favoritas, mas às vezes uma menor acerta o carro ou uma grande erra a mão.
// Os números estão na mesma escala do ritmo na pista: .01 equivale a perto de 1% de aderência.
import {Rng,clamp} from '../sim/util.js';
export const FASE={eq:.0032,pil:.0028,zebra:.45,erra:.35};
const media=e=>e.motor?(e.motor+e.aero+e.chassi)/3:null;
export function fases(parts,semente){
  const R=new Rng((semente||1)*2654435761%4294967296),Q=[...new Map(parts.map(p=>[p.equipe.id,p.equipe])).values()],F={},eq={};let zebra=null,erra=null;for(let i=0;i<5;i++)R.n();
  for(const e of Q)eq[e.id]=clamp(R.gauss(),-2.2,2.2)*FASE.eq;
  const M=Q.map(media),top=Math.max(...M);
  if(top&&Q.length>5){const men=Q.filter(e=>media(e)<top-5).sort((a,b)=>media(b)-media(a)),gr=Q.filter(e=>media(e)>=top-5);
    if(men.length&&R.chance(FASE.zebra)){const e=men[Math.min(men.length-1,Math.floor(R.n()**1.4*men.length))];zebra=e.id;eq[e.id]=clamp((top-media(e))*.0021,.012,.030)+R.faixa(-.005,.005)}
    if(gr.length>1&&R.chance(FASE.erra)){const e=R.um(gr);erra=e.id;eq[e.id]=-R.faixa(.006,.014)}}
  for(const p of parts)F[p.piloto.id]=eq[p.equipe.id]+clamp(R.gauss(),-2.2,2.2)*FASE.pil;
  return{F,zebra,erra}}
