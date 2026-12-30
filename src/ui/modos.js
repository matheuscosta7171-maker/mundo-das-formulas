// Contra o Relógio, Campeonato e Minha Equipe: telas e ações
import {CATEGORIAS} from '../dados/categorias.js';
import {PISTAS} from '../dados/pistas.js';
import {PAISES,PATROCINADORES} from '../dados/mundo.js';
import * as M from '../jogo/mundo.js';
import * as C from '../jogo/carreira.js';
import * as SV from '../jogo/saves.js';
import {tempoStr as T} from '../sim/util.js';
import {h} from './hud.js';
import {retrato,escudo,capacete,tracado} from './arte.js';
import {ranking} from './telasJ.js';
import {formCap} from './telas.js';
import {fotos} from '../jogo/salvar.js';
import {logo,marcaE} from './logo.js';
const bt=(a,t,v='',c='',x='')=>`<button class="bt ${c}" data-a="${a}" data-v="${h(v)}" ${x}>${t}</button>`;
const op=(L,s)=>L.map(([v,t])=>`<option value="${h(v)}" ${String(v)===String(s)?'selected':''}>${h(t)}</option>`).join('');
const campo=(l,c)=>`<label class="cm"><span>${l}</span>${c}</label>`;
const cab=(t,s,ac)=>`<div class="cab"><div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div><div class="ac">${ac}</div></div>`;
const volta=()=>bt('tela','Voltar','inicio','sec');
const cats=M.CATS.map(c=>[c,CATEGORIAS[c].nome]);
export const TELAS_MODOS={
  relogio(A){const q=A.tr,m=A.salvo.base,L=[...PISTAS,...(m.pistasExtra||[])].sort((a,b)=>a.nome.localeCompare(b.nome));const n=L.filter(d=>A.salvo.recordes[d.id+'|'+q.cat]).length;
    return cab('Contra o Relógio','Só você, a pista e o fantasma da sua melhor volta.',logo(q.cat,'gr')+volta())+`<div class="fx ln2">${campo('Categoria',`<select data-m="tr.cat">${op(Object.values(CATEGORIAS).map(c=>[c.id,c.nome]),q.cat)}</select>`)}<p class="nt">Você tem tempo marcado em ${n} de ${L.length} pistas. Escolha uma para sair.</p></div><div class="cards rlg">${L.map(d=>{const r=A.salvo.recordes[d.id+'|'+q.cat];return`<button data-a="relogioVai" data-v="${h(d.id)}" class="${r?'ok':''}">${tracado(d)}<b>${h(d.nome)}</b><span>${h(d.pais||'')} · ${(d.comprimento/1000).toFixed(3).replace('.',',')} km</span><small>${r?`${T(r.t)}, ${h(r.q)}`:'Sem tempo'}</small></button>`}).join('')}</div>`},
  camp(A){const k=A.salvo.K;if(!k){const q=A.nk,m=A.salvo.base,L=M.participantes(m,q.cat).sort((a,b)=>M.nota(b.piloto)-M.nota(a.piloto));if(!L.some(x=>x.piloto.id===q.piloto))q.piloto=L[0].piloto.id;const e=L.find(x=>x.piloto.id===q.piloto),tot=m.temp[q.cat].cal.length;
      return cab('Campeonato','Uma temporada com o piloto que você escolher, sem contratos nem finanças.',logo(q.cat,'gr')+volta())+`<div class="duas"><section class="fx">${campo('Categoria',`<select data-m="nk.cat">${op(cats,q.cat)}</select>`)}${campo('Etapas',`<select data-m="nk.n">${op([[3,'3 etapas'],[5,'5 etapas'],[8,'8 etapas'],[12,'12 etapas'],[99,`Calendário completo (${tot})`]],q.n)}</select>`)}${campo('Fim de semana',`<select data-m="nk.etapas">${op([['quali,corrida','Classificação e corrida'],['corrida','Só a corrida'],['treino,quali,corrida','Treino, classificação e corrida'],['treino,treino,treino,quali,corrida','Três treinos livres, classificação e corrida']],q.etapas)}</select>`)}${campo('Voltas',`<select data-m="nk.dist">${op([[.1,'10% da distância real'],[.15,'15%'],[.25,'25%'],[.5,'50%'],[1,'100%']],q.dist)}</select>`)}${campo(`Dificuldade <b>${q.dif}</b>`,`<input type="range" min="0" max="100" step="5" data-m="nk.dif" value="${q.dif}">`)}${campo('Como jogar',`<select data-m="nk.modo">${op([['manual','Correr'],['estr','Simulação assistida, eu decido'],['auto','Simulação assistida, a IA decide']],q.modo)}</select>`)}</section>
      <section class="lad"><div class="esc-p">${retrato(e.piloto,e.equipe.cor,e.equipe.cor2)}<div><h2>${h(e.piloto.nome)}</h2><p>${h(e.equipe.nome)}, nº ${e.piloto.numero}</p>${bt('criaK','Começar o campeonato','','pri')}</div></div></section></div><h2>Escolha o piloto</h2><div class="cards pil">${L.map(({piloto:p,equipe:e})=>`<button data-a="pilotoK" data-v="${p.id}" aria-pressed="${p.id===q.piloto}">${retrato(p,e.cor,e.cor2)}<b>${h(p.nome)}</b><span>${marcaE(e)}${h(e.nome)}</span></button>`).join('')}</div>`}
    const{m,cat,id}=k,p=m.pilotos[id],eq=M.equipeDe(m,p),X=m.temp[cat],L=M.tabela(m,cat),pos=L.findIndex(x=>x.id===id)+1,d=X.cal[X.etapa]&&M.acharPista(m,X.cal[X.etapa]),cp=m.pilotos[L[0].id];
    return cab('Campeonato',`${CATEGORIAS[cat].nome}, ${h(p.nome)} pela ${h(eq.nome)}`,logo(cat,'gr')+volta())+`<div class="hub"><section class="gr2">${d?`<h2>Etapa ${X.etapa+1} de ${X.cal.length}, ${h(d.nome)}</h2>${tracado(d,'big')}<div class="lb">${bt('etapaK','Ir para o fim de semana','','pri')}</div>`:`<h2>${cp.id===id?'Você é o campeão!':`${h(cp.nome)} é o campeão`}</h2><div class="esc-p">${retrato(cp,M.equipeDe(m,cp).cor,M.equipeDe(m,cp).cor2)}<div><p>${L[0].pts} pontos e ${L[0].v} ${L[0].v===1?'vitória':'vitórias'}. Você terminou em ${pos}º.</p>${bt('apagaK','Novo campeonato','','pri')}</div></div>`}</section>
      <section>${retrato(p,eq.cor,eq.cor2)}<h2>${pos}º lugar</h2><p>${L[pos-1].pts} pontos, ${L[pos-1].v} ${L[pos-1].v===1?'vitória':'vitórias'}</p>${bt('tela','Tabelas completas','campK','sec')} ${d?bt('apagaK','Apagar este campeonato','','lk'):''}</section>
      <section class="gr2"><h2>Classificação</h2><ol class="ckl">${L.slice(0,10).map((x,i)=>{const q=m.pilotos[x.id],e=M.equipeDe(m,q);return`<li class="${x.id===id?'eu':''}"><em>${i+1}</em>${retrato(q,e.cor,e.cor2)}<b>${h(q.nome)}</b><span>${marcaE(e)}${h(e.nome)}</span><strong>${x.pts}</strong></li>`}).join('')}</ol></section></div>`},
  campK(A){const k=A.salvo.K;return A.TELAS.campeonato(A,{cat:k.cat,v:'camp',m:k.m})},
  // formulário para fundar a equipe, dentro do Modo Carreira
  _funda(A){const n=A.nova,p=A.novo,pi=n.pilota!==false;
    return`<div class="duas"><section class="fx"><h2>Equipe</h2>${campo('Nome da equipe',`<input data-m="nova.nome" maxlength="22" value="${h(n.nome)}" placeholder="Nome da equipe">`)}${campo('Cor principal',`<input type="color" data-m="nova.cor" value="${n.cor}">`)}${campo('Cor secundária',`<input type="color" data-m="nova.cor2" value="${n.cor2}">`)}${campo('Logo',`<input type="range" min="0" max="5" data-m="nova.logo" value="${n.logo}">`)}${campo('Patrocinador',`<select data-m="nova.patr">${op(PATROCINADORES.map(p=>[p,p]),n.patr)}</select>`)}${campo('Quero pilotar um dos carros',`<input type="checkbox" data-m="nova.pilota" ${pi?'checked':''}>`)}
      ${pi?`<h2>Piloto e dono</h2>${campo('Seu nome',`<input data-m="novo.nome" maxlength="28" value="${h(p.nome)}" placeholder="Nome e sobrenome">`)}${campo('País',`<select data-m="novo.pais">${op(Object.entries(PAISES).sort((a,b)=>a[1].localeCompare(b[1])),p.pais)}</select>`)}${campo('Número',`<input type="number" min="1" max="99" data-m="novo.numero" value="${p.numero}">`)}<div class="lb">${bt('fotoNovo',fotos['p:novo']?'Trocar a foto':'Usar uma foto minha','','sec')}${fotos['p:novo']?bt('semFoto','Tirar a foto','p:novo','sec'):''}</div>${formCap('novo',p)}`:''}</section>
      <section class="lad prv">${escudo({id:'n',...n})}${pi?retrato({id:'novo',nome:p.nome||'seu piloto',aparencia:p.aparencia,macacao:p.macacao},p.capacete.cor,p.capacete.cor2)+capacete(p.capacete):''}<p class="nt">${pi?'Ela entra no lugar da equipe mais fraca do grid. O segundo carro fica com o melhor piloto que já estava lá, e você pode trocá-lo depois.':'Ela entra no lugar da equipe mais fraca do grid e fica com os dois pilotos de lá, que você pode trocar depois.'}</p>${bt(pi?'criaD':'criaC','Fundar a equipe','','pri')}</section></div>`}
};
const seguro=(b,t)=>{if(b.dataset.ok)return true;b.dataset.ok=1;b.textContent=t;b.classList.add('perigo');return false};
export const acoesModos=({mundoNovo,registra,Evento,regras,forca,clona,guardaFoto})=>({
  abaIC(A,v){A.abaIC=v;A.re()},
  relogioVai(A,v){A.tr.pista=v;A.solo(A.tr.cat,v)},
  pilotoK(A,v){A.nk.piloto=v;const y=document.getElementById('tela').scrollTop;A.re();document.getElementById('tela').scrollTop=y},
  criaK(A){const q=A.nk,m=mundoNovo(A),X=m.temp[q.cat];if(+q.n<X.cal.length){const L=X.cal,n=+q.n;X.cal=Array.from({length:n},(_,i)=>L[Math.round(i*(L.length-1)/(n-1))])}A.salvo.K={m,cat:q.cat,id:q.piloto,dif:+q.dif,dist:+q.dist,etapas:q.etapas,modo:q.modo};A.ctxM='K';A.salva();A.tela('camp',{},1)},
  apagaK(A,v,b){const k=A.salvo.K,X=k.m.temp[k.cat];if(X.etapa<X.cal.length&&!seguro(b,'Apagar mesmo?'))return;A.salvo.K=null;A.salva();A.tela('camp',{},1)},
  etapaK(A){const k=A.salvo.K,{m,cat,id}=k,X=m.temp[cat],def=M.acharPista(m,X.cal[X.etapa]);const voltas=Math.max(3,Math.round(def.voltas*k.dist*({f2:.75,f3:.6,f4:.55,fe:.7}[cat]||1)));
    A.abreEvento(new Evento({tipo:'camp',ctx:'K',cat,def,voltas,parts:M.participantes(m,cat),meuId:id,etapas:k.etapas.split(','),dif:k.dif,regras:{...regras(A),formacao:A.cfg.formacao},forca,modo:k.modo,titulo:`Etapa ${X.etapa+1}: ${def.nome}`,pontos:M.pontosDa(m,cat),volta:'camp',semente:Date.now()%1e6,
      depois:(ev,R,e)=>{const an=ranking(m,cat);registra(m,ev,R,e);if(e.t!=='treino'&&e.t!=='quali')ev.camp=an;if(e.t!=='corrida')return'';const L=M.tabela(m,cat),i=L.findIndex(x=>x.id===id);if(X.etapa>=X.cal.length&&i===0){A.salvo.stats.tit=(A.salvo.stats.tit||0)+1;A.conquistas()}return`<p class="nt">Você está em ${i+1}º no campeonato, com ${L[i].pts} pontos.</p>`}}))},
  criaD(A){const n=A.nova,d=A.novo;if(n.nome.trim().length<3)return A.aviso('Escreva o nome da equipe.');if(d.nome.trim().length<3)return A.aviso('Escreva o nome do piloto.');if(A.salvo.C){const l=SV.vaga(A.salvo,'C');if(l<0)return A.aviso('Os três saves de Carreira estão ocupados. Apague um em Saves.');SV.troca(A.salvo,'C',l)}
    const m=mundoNovo(A),c=C.criaCarreira(m,{nova:{...n,nome:n.nome.trim()},chefe:d.nome.trim()});C.pilotoDono(m,c,{...clona(d),nome:d.nome.trim(),fotoId:guardaFoto()});A.salvo.C={m,c};A.ctxM='C';A.salva();A.tela('carreira')}
});
