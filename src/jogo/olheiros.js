// Equipes de olho no jogador: o interesse sobe e desce a cada corrida e decide as propostas do fim da temporada
import {clamp} from '../sim/util.js';
import {mediaEquipe,equipeDe,posEsperada,tabela,noticia} from './mundo.js';
import {CATEGORIAS} from '../dados/categorias.js';
export const SOBE={f4:['f3'],f3:['f2'],f2:['f1','fe'],fe:['f1'],f1:['fe']};
export const NIVEL=v=>v>=75?'Quer contratar você':v>=55?'Interessada':v>=30?'Observando':'';
export const forcaEq=(e,cat)=>cat==='f1'?mediaEquipe(e):e.forca||0;
// 0 para a equipe mais fraca da categoria, 1 para a mais forte
export function degrau(m,cat,e){const L=[...m.equipes[cat]].sort((a,b)=>forcaEq(a,cat)-forcaEq(b,cat));return L.indexOf(e)/(L.length-1)}
// nota que cada equipe exige do piloto, conforme a categoria de onde ele vem
function exige(de,cat,g){if(cat===de)return cat==='f1'?26+g*52:cat==='fe'?24+g*34:({f4:6,f3:14,f2:26}[cat]||20)+g*22;return{f3:20+g*20,f2:34+g*22,f1:52+g*36,fe:36+g*24}[cat]??99}
const gosto=(m,ano,k)=>{let v=7+ano;for(const c of(m.sem||1)+k)v=Math.imul(v,31)+c.charCodeAt(0)|0;return((v>>>0)%17)-8};
// desempenho recente: reputação, corridas acima ou abaixo do esperado, posição no campeonato e relação com a equipe
export function desempenho(m,j,pos){const p=m.pilotos[j.id],T=m.temp[p.cat],F=j.forma||[],f=F.length?F.reduce((a,b)=>a+b,0)/F.length:0;const ps=pos??(T?.etapa>1?tabela(m,p.cat).findIndex(x=>x.id===p.id)+1:0);return j.rep+clamp(f*2.2,-14,14)+(!ps?0:ps===1?14:ps<=3?9:ps<=6?4:ps>12?-7:0)+(j.rel.equipe-60)*.06}
export function olha(m,j,{peso=.35,pos,ano=m.ano}={}){const p=m.pilotos[j.id],c=p.cat||p.ultCat,at=equipeDe(m,p),d=desempenho(m,j,pos),V=j.olho=j.olho||{},novas=[],vale=new Set();if(!c)return novas;
  for(const cat of[c,...(SOBE[c]||[])])for(const e of m.equipes[cat]){if(cat===c&&e.id===at?.id||(cat==='f1'||cat==='fe')&&p.idade<17)continue;const k=cat+'|'+e.id,alvo=clamp(50+(d-exige(c,cat,degrau(m,cat,e))+gosto(m,ano,k))*2.4,0,100),a=V[k]??Math.min(alvo,28),n=V[k]=Math.round((a+(alvo-a)*peso)*10)/10;vale.add(k);if(a<55&&n>=55)novas.push({cat,e,v:n})}
  for(const k in V)if(!vale.has(k))delete V[k];return novas}
export function deOlho(m,j,min=30){if(!j.olho)olha(m,j,{peso:.3});return Object.entries(j.olho).map(([k,v])=>{const[cat,id]=k.split('|');return{cat,v,e:m.equipes[cat]?.find(e=>e.id===id)}}).filter(x=>x.e&&x.v>=min).sort((a,b)=>b.v-a.v)}
export function aposCorridaO(m,j,dif){j.forma=[...(j.forma||[]),dif].slice(-6);const N=olha(m,j).sort((a,b)=>b.v-a.v),p=m.pilotos[j.id];if(N[0])noticia(m,`${N[0].e.nome} está de olho em ${p.nome}`,`A equipe da ${CATEGORIAS[N[0].cat].nome} acompanha as corridas do piloto para ${m.ano+1}.`,p.cat,'boato');return N}
