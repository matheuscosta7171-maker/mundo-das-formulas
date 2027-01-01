import {bt} from './telas.js';
// fim de semana deixado no meio: fica dentro do próprio save (salvo.J, C ou K, campo ev), então sobrevive a fechar o jogo e vai junto para a nuvem
const chave=(s,k)=>{const m=s?.m,p=k==='J'?m?.pilotos[s.j?.id]:null,c=k==='J'?p?.cat:k==='K'?s?.cat:'f1',T=m?.temp?.[c];return T?[m.ano,c,T.etapa,p?.equipe||''].join('|'):null};
const CAMPOS=['i','semente','grid','vivos','elim','pole','opiniao','sug','vTreino','semT','acerto','fase','zebra','erra','frac','voltas','voltasCurta','modo','sim','pneu','dif','extra'];
// as corridas guardam só o id de piloto e equipe; os objetos voltam dos participantes
const enxuga=R=>R?.map(({piloto,equipe,...r})=>({...r,pl:piloto.id}));
export function guardaEv(A,ev){const k=ev?.ctx,s=A.salvo[k];if(!s)return;if(!(ev.i>0)||ev.fim){delete s.ev;return}const o={ch:chave(s,k),etapas:ev.etapas.map(e=>({...e,res:enxuga(e.res)}))};for(const c of CAMPOS)if(ev[c]!==undefined)o[c]=ev[c];s.ev=JSON.parse(JSON.stringify(o))}
const vale=(s,k)=>s?.ev&&s.ev.ch===chave(s,k)&&s.ev.etapas?.[s.ev.i]?s.ev:null;
// nome da sessão em que um save parou, ou vazio
export const sessaoDe=(s,k)=>vale(s,k)?.etapas[s.ev.i].nome||'';
export const evGuardado=(A,k)=>sessaoDe(A.salvo[k],k);
function volta(A,k,ev){const g=vale(A.salvo[k],k);if(!g)return ev;const q=JSON.parse(JSON.stringify(g)),P=new Map(ev.parts.map(p=>[p.piloto.id,p]));for(const c of CAMPOS)if(q[c]!==undefined)ev[c]=q[c];
  ev.etapas=q.etapas.map(e=>{if(e.res)e.res=e.res.filter(r=>P.has(r.pl)).map(({pl,...r})=>({...r,piloto:P.get(pl).piloto,equipe:P.get(pl).equipe,setores:r.setores?.every(x=>x!=null)?r.setores:null}));return e});return ev}
export const irEtapa=(A,k,d='')=>{const g=evGuardado(A,k);return bt('etapa'+k,g?`Continuar: ${g}`:'Ir para o fim de semana','','pri',d)};
export const abreEtapa=(A,k,cria)=>{if(evGuardado(A,k)){A.ctxM=k;A.ev=volta(A,k,cria());return A.tela('evento')}A.abreEvento(cria())};
// para simular o resto do fim de semana
export const tomaEv=(A,k,cria)=>{const ev=volta(A,k,cria());delete A.salvo[k].ev;return ev};
