// Quem faz o quê ao dirigir: um seletor com jeitos prontos e a lista de ajudas, uma por uma.
// O jeito nunca é guardado: ele é lido das próprias ajudas, então não contradiz os níveis Fácil, Médio e Difícil.
import {DIFS,difDe} from './ajusteTq.js';
import {nivelDir} from './entrada.js';
export {nivelDir};
export const NIVEL_AJ=[[0,'Desligada'],[1,'Leve'],[2,'Média'],[3,'Forte']];
export function poeAjuda(A,n){A.cfg.ajudaDir=n>0;if(n)A.cfg.dirAj=n;A.salvaCfg()}
export const JEITOS={auto:['Tudo automático','A IA dirige, para nos boxes e decide. Você assiste e pode assumir quando quiser.'],virar:['Só virar','Você cuida só da direção. O carro acelera, freia nas curvas e troca de marcha sozinho.'],assist:['Com assistências','Você acelera, freia e vira, com as ajudas que escolher na lista de assistências.'],tudo:['Tudo comigo','Sem nenhuma ajuda: a traseira escapa, a roda trava, e a asa é sua.']};
export const soz=A=>!!A.cfg.tqAce||!!A.toque&&A.cfg.tqDir==='lados';
export function jeitoDe(A){const c=A.cfg,s=soz(A),arc=c.dirig==='arcade';if(s&&c.ajudaFreio&&c.autoMarcha)return'virar';return!s&&!arc&&!['ajudaFreio','ajudaDir','tc','abs','linha'].some(k=>c[k])&&(!c.autoMarcha||A.toque)?'tudo':'assist'}
// tocar nos lados acelera sempre sozinho: quem quer o acelerador passa para as setas
const setas=A=>{if(A.toque&&A.cfg.tqDir==='lados'){A.cfg.tqDir='botoes';A.aviso('Tocar nos lados sempre acelera sozinho. Mudei para as setas.')}};
export function poeJeito(A,v){const c=A.cfg;if(v===jeitoDe(A))return;if(v!=='virar')setas(A);
  if(v==='virar')Object.assign(c,DIFS.facil[1],{danos:c.danos,tqK:c.tqK});
  else if(v==='assist')Object.assign(c,DIFS.medio[1],{danos:c.danos,tqK:c.tqK});
  // na tela o câmbio continua automático até a pessoa desmarcar: aí aparecem os botões de marcha
  else Object.assign(c,DIFS.dificil[1],{danos:c.danos,tqK:c.tqK,abs:false,linhaC:false,largAuto:false,autoMarcha:!!A.toque});
  A.salvaCfg()}
const AJU=[['tqAce','Acelerar sozinho'],['ajudaFreio','Freio automático nas curvas'],['autoMarcha','Câmbio automático'],['tc','Controle de tração'],['abs','Freio que não trava'],['linha','Linha ideal na pista'],['largAuto','Acelerar sozinho na largada'],['retro','Retrovisor no alto da tela']];
const vale=(A,k)=>k==='tqAce'?soz(A):(k==='tc'||k==='abs')&&A.cfg.dirig==='arcade'?true:!!A.cfg[k];
export function mudaAjuda(A,k,v){const c=A.cfg;if(k==='tqAce'&&!v)setas(A);if((k==='tc'||k==='abs')&&!v&&c.dirig==='arcade'){c.dirig='inter';c.tc=c.abs=true}c[k]=v;A.salvaCfg();acerta(A)}
// pista: já na pista, "Quem dirige" oferece o automático, então aqui ficam só os três jeitos da pessoa
export function blocoJeito(A,{corr=true,pista=false}={}){const j=jeitoDe(A);
  return`<div class="jei"><b>Jeito de dirigir</b><div class="sg">${Object.entries(JEITOS).filter(([k])=>!pista||k!=='auto').map(([k,[n]])=>`<button data-a="jeito" data-v="${k}" aria-pressed="${k===j}">${n}</button>`).join('')}</div><p class="nt" data-jt>${JEITOS[j][1]}</p><b>Ajuda para virar</b><div class="sg q4">${NIVEL_AJ.map(([n,t])=>`<button data-a="ajVirar" data-v="${n}" aria-pressed="${n===nivelDir(A.cfg)}">${t}</button>`).join('')}</div><p class="nt">Quanto o carro acompanha a curva sozinho. Se estiver duro de virar, aumente.</p><div class="ajs">${AJU.filter(([k])=>corr||k!=='largAuto').map(([k,t])=>`<label class="ck"><input type="checkbox" data-tq="${k}" ${vale(A,k)?'checked':''}> ${t}</label>`).join('')}</div><button class="bt sec gpb" data-a="guiaPainel">O que é cada item do painel</button></div>`}
// acerta o que já está na tela sem redesenhar, para a rolagem não pular
export function acerta(A){const j=jeitoDe(A),q=s=>document.querySelectorAll(s),d=difDe(A.cfg);q('[data-a=jeito]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===j));q('[data-a=ajVirar]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===nivelDir(A.cfg)));q('[data-jt]').forEach(e=>e.textContent=JEITOS[j][1]);q('.ajs [data-tq]').forEach(e=>e.checked=vale(A,e.dataset.tq));q('[data-a=tqDif]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===d));q('[data-a=tqModo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===A.cfg.tqDir));q('[data-nd]').forEach(e=>e.textContent=DIFS[d]?.[2]||'Ajudas escolhidas por você.')}
