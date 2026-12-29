// Conversa por rádio entre o engenheiro e quem corre. Cada frase sai de um número real da sessão.
import {PNEUS} from '../dados/categorias.js';
import {tempoStr as T} from '../sim/util.js';
import {h} from './hud.js';
const $=s=>document.querySelector(s),um=L=>L[Math.floor(Math.random()*L.length)],v1=x=>x.toFixed(1).replace('.',',');
const sob=a=>a.piloto.nome.split(' ').pop(),pn=c=>PNEUS[c].nome.toLowerCase(),seg=s=>s<90?`${Math.round(s/5)*5} segundos`:`${Math.round(s/60)} minutos`;
// respostas às perguntas que a pessoa pode fazer; todas consultam a sessão na hora
const PERG={
  pneu:['Como estão os pneus?',(S,a)=>{const p=a.c.pneu,d=Math.max(...p.des),r=Math.max(0,Math.floor(S.vidaVoltas(p.c)*Math.max(0,.85-d)));return`Pneu ${pn(p.c)} com ${Math.round(d*100)}% de desgaste. ${d>.7?'Está no fim, pense em parar.':S.tipo==='corrida'?`Calculo mais ${r} ${r===1?'volta boa':'voltas boas'}.`:'Ainda tem borracha.'}`}],
  dif:['Qual a diferença?',(S,a)=>{if(S.tipo!=='corrida')return a.melhorV?`Você está em ${a.pos}º, com ${T(a.melhorV)}. O melhor tempo é ${T(S.melhor.volta)}.`:`Ainda sem tempo. O melhor é ${T(S.melhor.volta)}.`;const f=S.ordem[a.pos-2],b=S.ordem[a.pos],L=[];if(f&&a.gapF!=null)L.push(`${sob(f)} está ${v1(Math.max(0,a.gapF))} s à frente`);if(b&&a.gapT!=null&&!b.fora)L.push(`${sob(b)} vem ${v1(Math.max(0,a.gapT))} s atrás`);return L.length?`P${a.pos}. ${L.join(' e ')}.`:`P${a.pos}. Sem ninguém por perto.`}],
  clima:['Vai chover?',(S,a)=>{const k=S.clima,L=k.previsao(S.t),q=L.slice(1).sort((x,y)=>y.p-x.p)[0];if(k.agua>.12)return`Pista com ${Math.round(k.agua*100)}% de água. O pneu certo agora é o ${pn(S.melhorPneu(k.agua))}.`;return q&&q.p>.3?`Vejo ${Math.round(q.p*100)}% de chance de chuva em cerca de ${seg(q.t)}.`:'Céu firme. Não esperamos chuva por agora.'}],
  estr:['Qual é o plano?',(S,a)=>{if(S.tipo!=='corrida')return'Volta limpa, sem tráfego. O tempo é o que conta.';const r=Math.max(0,S.voltas-a.voltas);if(S.cat.semParada)return`Faltam ${r} voltas, sem parada. Cuide da energia.`;if(a.pedido)return`Box nesta volta, pneu ${pn(a.pedido)}.`;const p=S.previsao(a),pl=a.plano[0];return pl?`Parada prevista na volta ${pl.volta}. Se parar agora, volta em ${p.pos}º.`:`Faltam ${r} voltas. O plano é ir até o fim com este pneu. Se parar agora, volta em ${p.pos}º.`}],
  carro:['O carro está inteiro?',(S,a)=>{const D=a.c.dano,L=[];if(D.frente>.08)L.push(`asa dianteira com ${Math.round(D.frente*100)}% de dano`);if(D.lado>.08)L.push(`lateral com ${Math.round(D.lado*100)}%`);if(D.traseira>.08)L.push(`traseira com ${Math.round(D.traseira*100)}%`);if(a.alerta)L.push('um sensor fora do normal, tire um pouco o pé');return L.length?`Temos ${L.join(', ')}.`:'Tudo certo por aqui. Nenhum dano e temperaturas normais.'}]
};
export class Conversa{
  constructor(A){this.A=A;this.e=$('#cv');this.q=$('#cq');this.fila=[];this.q.addEventListener('click',e=>{const k=e.target.closest('[data-q]')?.dataset.q;if(k==='x')return this.fecha();if(k)this.pergunta(k)})}
  nova(S){this.S=S;this.fila=[];this.ate=0;this.t=0;this.prox=S.t+(S.tipo==='corrida'?0:4);this.m={pos:null,volta:-1,fatos:{}};this.some();const k=this.A.engenheiro?.();this.eng=k||'Engenheiro';this.ini=false}
  cala(){this.fila=[];this.atual=null;this.e.hidden=true}
  some(){this.e.hidden=true;this.q.hidden=true;this.atual=null;this.fila=[]}
  fecha(){this.q.hidden=true}
  menu(){const S=this.A.sessao;if(!S?.meu||!this.A.emPista||S.meu.fora||S.tipo==='solo')return;if(!this.q.hidden)return this.fecha();this.q.hidden=false;this.fechaEm=9;this.q.innerHTML=`<b>Falar com ${this.eng==="Engenheiro"?"o engenheiro":h(this.eng)}</b>${Object.entries(PERG).map(([k,[t]])=>`<button data-q="${k}">${t}</button>`).join('')}<button data-q="x" class="x">Fechar</button>`}
  pergunta(k){const S=this.A.sessao,a=S?.meu;this.fecha();if(!a)return;this.fila=[];this.atual=null;this.diz('eu',PERG[k][0],9);this.diz('eng',PERG[k][1](S,a),9)}
  diz(q,t,p=3){this.fila.push({q,t,p});if(this.fila.length>4)this.fila.splice(1,1)}
  // fala do engenheiro com a resposta do piloto
  troca(t,r,p){this.diz('eng',t,p);if(r)this.diz('eu',um(r),p)}
  uma(k,espera){const F=this.m.fatos,t=this.S.t;if(F[k]!=null&&t<F[k])return false;F[k]=t+espera;return true}
  passo(dt){const A=this.A,S=A.sessao,a=S?.meu;if(this.S!==S||!a)return;if(!this.q.hidden&&!A.pausa&&(this.fechaEm-=dt)<=0)this.fecha();const tapa=!$('#pit').hidden||!$('#dec').hidden||!$('#bx').hidden;
    if(this.atual){this.atual.r-=dt;if(this.atual.r<=0){this.atual=null;this.e.hidden=!this.fila.length}}
    if(!this.atual&&this.fila.length&&!tapa){const f=this.fila.shift();this.atual={...f,r:Math.max(2.1,f.t.length*.052)};this.e.className=f.q;this.e.innerHTML=`<b>${f.q==='eu'?h(sob(a)):h(this.eng)}</b><p>${h(f.t)}</p>`;this.e.hidden=false;A.som.bip(f.q==='eu'?520:700,.05,.06);if(A.cfg.voz)A.som.fala(f.t)}
    else if(tapa)this.e.hidden=true;
    document.body.classList.toggle('falando',!this.e.hidden);
    if(!A.cfg.conversa||A.pausa||a.fora||S.tipo==='solo'||(this.t-=dt)>0)return;this.t=.6;if(S.t<this.m.ult)this.m.fatos={};this.m.ult=S.t;this.observa(S,a)}
  // olha a sessão e decide se há algo que vale dizer
  observa(S,a){const m=this.m,c=a.c,co=S.tipo==='corrida';if(this.atual||this.fila.length)return;
    if(!co){if(a.garagem){if(this.uma('gar',90))this.troca(S.tipo==='treino'?'Treino livre. Rode, sinta o carro e me diga o que mudar no acerto.':'Classificação. Uma volta limpa vale tudo.',['Entendido.','Vamos nessa.'],4);return}
      if(a.histV.length>(m.nv||0)){m.nv=a.histV.length;if(a.ultima)this.troca(a.ultima===a.melhorV?`${T(a.ultima)}, sua melhor volta. Você está em ${a.pos}º.`:`${T(a.ultima)}. Sua melhor segue ${T(a.melhorV)}.`,a.pos<=3?['Dá para baixar mais.','O carro está bom.']:['Perdi tempo na saída das curvas.','Vou tentar outra vez.'],5)}return}
    if(S.estado==='luzes'){if(!this.ini){this.ini=true;this.troca(`Você larga em ${a.grid}º. Cuidado na primeira curva e traga o carro inteiro.`,['Copiado, vamos para cima.','Pronto para a largada.'],5)}return}
    if(S.estado!=='corrida')return;const volta=Math.max(0,a.voltas),falta=S.voltas-volta;
    if(m.pos==null){m.pos=a.grid;m.pv=a.pos}
    const t0=S.t-S.tVerde,rv=S.porId[S.rivalId];
    if(rv&&!rv.fora&&t0>30){if((a.toqRiv||0)>(m.tr||0)){m.tr=a.toqRiv;return this.troca(`Toque com ${sob(rv)}. A direção de prova está olhando.`,['Ele fechou a porta em cima de mim!','Isso não vai ficar assim.'],5)}if(rv===S.ordem[a.pos-2]&&a.gapF<1.2&&this.uma('rvF',70))return this.troca(`É ${sob(rv)} na sua frente, a ${v1(Math.max(0,a.gapF))} s.`,['É esse que eu quero.','Deixa comigo.'],4);if(rv===S.ordem[a.pos]&&a.gapT!=null&&a.gapT<1&&this.uma('rvT',70))return this.troca(`${sob(rv)} está colado em você. Ele vai tentar.`,['Por aqui ele não passa.','Já vi no espelho.'],4)}
    if(t0>22&&!m.larg){m.larg=1;const g=a.grid-a.pos;m.pv=a.pos;return this.troca(g>0?`Ótima largada, ganhou ${g} ${g>1?'posições':'posição'}. P${a.pos}.`:g<0?`Perdemos ${-g} ${g<-1?'posições':'posição'} na largada. P${a.pos}. Calma, a corrida é longa.`:`Largada limpa, P${a.pos}. Mantenha o foco.`,g>0?['Isso! Vamos em busca do próximo.']:g<0?['Fiquei preso no tráfego. Vou recuperar.']:['Copiado.'],5)}
    if(t0<24||a.trilho)return;
    if(m.np!==a.paradas.length){const ja=m.np!=null;m.np=a.paradas.length;m.pv=a.pos;if(ja&&m.np){const q=a.paradas[m.np-1];return this.troca(`Parada de ${v1(q.tempo)} s. ${q.base?q.tempo<q.base?'A equipe voou!':'Dava para ser mais rápido.':''} Pneu ${pn(q.para)}, você volta em ${a.pos}º.`.replace('  ',' '),['Boa, pessoal!','Pneus novos, vamos atacar.'],5)}}
    if(S.neutra&&this.uma('neutra',100))return this.troca(S.neutra==='sc'?'Safety car na pista. Junte no pelotão e aqueça os pneus.':S.neutra==='vsc'?'Safety car virtual. Respeite o tempo e não passe ninguém.':'Bandeira vermelha. Traga o carro com calma.',['Copiado, reduzindo.'],6);
    const dt=c.danoTotal;if(dt>(m.dano||0)+.08){m.dano=dt;return this.troca(`Vi o contato. ${PERG.carro[1](S,a)}`,['Perdi um pouco de equilíbrio.','Dá para continuar.'],6)}
    if(S.clima.agua>.1&&!'IW'.includes(c.pneu.c)&&this.uma('molha',80))return this.troca(`A pista está molhada e você está de pneu liso. O ${pn(S.melhorPneu(S.clima.agua))} rende mais agora.`,['Está escorregando muito. Prepare os pneus.','Mais uma volta e eu paro.'],6);
    if(S.clima.agua<.05&&'IW'.includes(c.pneu.c)&&this.uma('seca',80))return this.troca('A pista secou. Está na hora de voltar para pneu liso.',['Concordo, vamos ao box.'],6);
    const q=S.clima.previsao(S.t).slice(1).find(q=>q.p>.55);if(q&&S.clima.agua<.05&&this.uma('prev',150))return this.troca(`Chuva chegando: ${Math.round(q.p*100)}% de chance em cerca de ${seg(q.t)}.`,['Copiado, fico de olho.','Me avise a hora de parar.'],5);
    const d=Math.max(...c.pneu.des);if(d>.68&&this.uma('gasto'+a.paradas.length,300))return this.troca(`Seus pneus já passaram de ${Math.floor(d*100)}% de desgaste.${falta>2&&!S.cat.semParada?' Quando quiser, é só pedir o box.':' Leve até o fim com cuidado.'}`,['Estou sentindo. A traseira escapa.'],5);
    if(falta===1&&this.uma('ultima',999))return this.troca(`Última volta! P${a.pos}. Sem erros agora.`,['Vou levar até o fim.','Tudo ou nada.'],7);
    if(a.pos!==m.pv&&this.uma('pos',14)){const g=m.pv-a.pos;m.pv=a.pos;return this.troca(g>0?um([`Boa! Você está em ${a.pos}º agora.`,`Bela ultrapassagem, P${a.pos}.`]):`Perdemos a posição. Você está em ${a.pos}º.`,g>0?['Quem é o próximo?','Isso aí!']:['Vou atrás dele.','Preciso de mais ritmo na reta.'],5)}
    const f=S.ordem[a.pos-2],b=S.ordem[a.pos];
    if(f&&!f.trilho&&a.gapF<1&&this.uma('perto',45))return this.troca(`${sob(f)} está a ${v1(Math.max(0,a.gapF))} s. ${S.cat.ele?'Guarde energia para a reta.':'Prepare a manobra.'}`,['Estou vendo. Vou tentar por dentro.','Só preciso de uma boa saída de curva.'],4);
    if(b&&!b.trilho&&!b.fora&&a.gapT<.9&&this.uma('atras',50))return this.troca(`${sob(b)} está colado, ${v1(Math.max(0,a.gapT))} s atrás.`,['Vou fechar a porta.','Deixa comigo.'],4);
    if(volta!==m.volta){m.volta=volta;if(volta>0&&volta%2===0&&this.uma('info',35))return this.troca(`${PERG.dif[1](S,a)} Faltam ${falta} voltas.`,['Copiado.','Entendido, sigo no ritmo.'],3)}}
}
