// Saves separados: três de Jogador (J) e três de Carreira (C).
// O save em uso fica em salvo.J / salvo.C; os outros ficam guardados em salvo.saves, sem cópia dupla.
import * as M from './mundo.js';
import {CATEGORIAS} from '../dados/categorias.js';
export const VAGAS=3;
export function arruma(s){s.saves=s.saves||{J:[],C:[]};s.ativo={J:0,C:0,...s.ativo};for(const k of['J','C'])while(s.saves[k].length<VAGAS)s.saves[k].push(null);return s}
export const le=(s,k,i)=>i===s.ativo[k]?s[k]:s.saves[k][i];
export function troca(s,k,i){if(i===s.ativo[k])return;s.saves[k][s.ativo[k]]=s[k];s[k]=s.saves[k][i];s.saves[k][i]=null;s.ativo[k]=i}
export function apaga(s,k,i){if(i===s.ativo[k])s[k]=null;else s.saves[k][i]=null}
export const vaga=(s,k)=>{for(let i=0;i<VAGAS;i++)if(!le(s,k,i))return i;return-1};
export function ultimo(s,k){let b=null;for(let i=0;i<VAGAS;i++){const x=le(s,k,i);if(x&&(!b||(x.t||0)>(b.x.t||0)||(i===s.ativo[k]&&(x.t||0)===(b.x.t||0))))b={x,i,k}}return b}
export function resumo(s,k,i){const x=le(s,k,i);if(!x)return null;const m=x.m;let cat,nome,eq,pos,p=null,extra;
  if(k==='J'){p=m.pilotos[x.j.id];cat=p.cat||'f1';nome=p.nome;eq=M.equipeDe(m,p);const q=M.tabela(m,cat).findIndex(y=>y.id===p.id);pos=q+1;extra=`Reputação ${Math.round(x.j.rep)}`}
  else{cat='f1';eq=m.equipes.f1.find(e=>e.id===x.c.eq);nome=eq.nome;pos=M.tabelaEq(m,'f1').findIndex(y=>y.id===eq.id)+1;extra=`Caixa ${x.c.caixa.toFixed(1).replace('.',',')} mi`}
  const T=m.temp[cat],fim=T.etapa>=T.cal.length,prox=fim?null:M.acharPista(m,T.cal[T.etapa]);
  return{k,i,x,m,p,eq,cat,nome,pos,extra,ano:m.ano,etapa:T.etapa,total:T.cal.length,fim,prox,linha:k==='J'?`${CATEGORIAS[cat].nome}, ${eq?.nome||'sem equipe'}`:`Chefe: ${x.c.chefe}`,demitido:!!x.c?.demitido,quando:x.t?new Date(x.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}}
