import {bt} from './telas.js';
// fim de semana deixado no meio pelo botão Voltar: continua de onde parou enquanto a página estiver aberta
const chaveEv=(A,k)=>{const s=A.salvo[k],m=s?.m,c=k==='J'?m?.pilotos[s.j.id]?.cat:k==='K'?s?.cat:'f1',T=m?.temp[c];return T?[m.ano,c,T.etapa,k==='J'?m.pilotos[s.j.id].equipe:''].join('|'):null};
export const guardaEv=(A,ev)=>{const k=ev.ctx;if(ev.i>0&&!ev.fim)(A.evG=A.evG||{})[k]={ev,m:A.salvo[k].m,ch:chaveEv(A,k)};else if(A.evG)delete A.evG[k]};
export const evGuardado=(A,k)=>{const g=A.evG?.[k];return g&&g.m===A.salvo[k]?.m&&g.ch===chaveEv(A,k)?g.ev:null};
export const irEtapa=(A,k,d='')=>{const g=evGuardado(A,k);return bt('etapa'+k,g?`Continuar: ${g.atual.nome}`:'Ir para o fim de semana','','pri',d)};
export const abreEtapa=(A,k,cria)=>{const g=evGuardado(A,k);if(g){A.ev=g;return A.tela('evento')}A.abreEvento(cria())};
export const tomaEv=(A,k)=>{const g=evGuardado(A,k);if(A.evG)delete A.evG[k];return g};
