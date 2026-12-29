// Rivalidade do Modo Jogador: duelo em números, provocações, apostas e troca de rival. Tudo sai do resultado real das corridas.
import {clamp} from '../sim/util.js';
import {noticia,sorte,tabela,pilotosDe} from './mundo.js';
export const APOSTA={frente:'terminar à frente do rival',podio:'subir ao pódio e chegar à frente do rival',cinco:'chegar pelo menos cinco posições à frente do rival'};
export const FASES=[[0,'Respeito'],[30,'Disputa'],[55,'Tensão'],[78,'Guerra aberta']];
export const fase=t=>[...FASES].reverse().find(f=>t>=f[0])[1];
export function duelo(j){if(!j.riv||j.riv.id!==j.rival)j.riv={id:j.rival,c:0,eu:0,ele:0,toques:0,ult:[],desafio:null,ganhos:0,perdas:0};return j.riv}
const DES=[['frente','terminar na minha frente',10],['podio','subir ao pódio e chegar na minha frente',18],['cinco','chegar pelo menos cinco posições na minha frente',22]];
const ok=(k,eu,rv)=>!eu.fora&&(rv.fora||eu.pos<rv.pos)&&(k==='podio'?eu.pos<=3:k==='cinco'?rv.fora||rv.pos-eu.pos>=5:true);
// antes da etapa o rival pode propor uma aposta; quanto maior a tensão, maior a chance
export function provoca(m,j,ev){const D=duelo(j),r=m.pilotos[j.rival];if(!r||D.desafio||D.etapa===ev)return;D.etapa=ev;const R=sorte();if(!R.chance(.3+j.tensao*.006))return;const[k,t,v]=R.um(j.tensao>55?DES:DES.slice(0,2));D.desafio={k,t,v,ok:null}}
export function aceita(j,sim){const D=duelo(j);if(!D.desafio)return;if(sim){D.desafio.ok=true;j.tensao=clamp(j.tensao+6,0,100)}else{D.desafio=null;j.rel.imprensa=clamp(j.rel.imprensa-3,0,100)}}
export function depois(m,j,res,toques){const D=duelo(j),p=m.pilotos[j.id],r=m.pilotos[j.rival],eu=res.find(x=>x.id===j.id),rv=res.find(x=>x.id===j.rival),L=[];if(!r||!eu||!rv)return L;const venci=!eu.fora&&(rv.fora||eu.pos<rv.pos);D.c++;venci?D.eu++:D.ele++;D.ult.unshift(venci?1:0);D.ult.length=Math.min(8,D.ult.length);
  if(toques){D.toques+=toques;j.tensao=clamp(j.tensao+12*toques,0,100);r.moral=clamp(r.moral-2,20,100);L.push([`Toque com ${r.nome}`,'tensão sobe']);noticia(m,`${p.nome} e ${r.nome} se tocam na pista`,`"Ele sabe o que fez", disse ${r.nome.split(' ').pop()} ao sair do carro. O duelo está em ${D.eu} a ${D.ele}.`,p.cat)}
  const perto=!eu.fora&&!rv.fora&&Math.abs(eu.pos-rv.pos)===1;j.tensao=clamp(j.tensao+(perto?5:-2),5,100);
  const d=D.desafio;if(d?.ok){const g=ok(d.k,eu,rv);if(g){j.rep=clamp(j.rep+d.v*.15,0,100);j.xp+=d.v*3;p.moral=clamp(p.moral+4,20,100);D.ganhos++;L.push(['Aposta ganha',`+${d.v*3} de experiência`]);noticia(m,`${p.nome} vence a aposta contra ${r.nome}`,`O desafio era ${APOSTA[d.k]}. O paddock comentou o assunto a noite toda.`,p.cat)}else{j.rep=clamp(j.rep-d.v*.08,0,100);p.moral=clamp(p.moral-4,20,100);D.perdas++;L.push(['Aposta perdida','reputação cai']);noticia(m,`${r.nome} leva a melhor na aposta`,`"Fala menos e acelera mais", provocou depois da corrida.`,p.cat)}}D.desafio=null;
  // depois de quatro corridas sem disputa, quem está mais perto no campeonato vira o novo rival
  const T=tabela(m,p.cat),i=T.findIndex(x=>x.id===p.id),k=T.findIndex(x=>x.id===r.id);if(D.c>=4&&j.tensao<45&&Math.abs(i-k)>5&&m.temp[p.cat].etapa>4){const n=[T[i-1],T[i+1]].filter(Boolean).map(x=>m.pilotos[x.id]).find(q=>q.equipe!==p.equipe&&q.id!==r.id);if(n){if(r.rival===p.id)r.rival=pilotosDe(m,p.cat).find(q=>q.id!==r.id&&q.id!==p.id)?.id;j.rival=n.id;p.rival=n.id;n.rival=p.id;j.tensao=35;duelo(j);L.push(['Novo rival',n.nome]);noticia(m,`${n.nome} vira o alvo de ${p.nome}`,'Os dois brigam pela mesma posição no campeonato e já trocam provocações.',p.cat)}}
  L.unshift([`Duelo com ${m.pilotos[D.id]?.nome||r.nome}`,`${D.eu} a ${D.ele}`]);return L}
