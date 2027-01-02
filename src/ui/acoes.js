// Ações dos botões das telas (data-a) e regras de cada modo de jogo
import {ajusta,aplicaPronto,pintaAcerto} from './acerto.js';
import * as SV from '../jogo/saves.js';
import {CATEGORIAS} from '../dados/categorias.js';
import {DESAFIOS} from '../dados/desafios.js';
import * as M from '../jogo/mundo.js';
import * as J from '../jogo/jogador.js';
import * as C from '../jogo/carreira.js';
import * as VD from '../jogo/vida.js';
import {Evento} from '../jogo/evento.js';
import {poeFoto,reduz,baixa,fotos,grava} from '../jogo/salvar.js';
import {ACOES} from './entrada.js';
import {h} from './hud.js';
import {acoesModos} from './modos.js';
import {Desenho} from './desenho.js';
import * as N from '../jogo/negocios.js';
import {ranking} from './telasJ.js';
import {MOMENTOS,partsDe} from '../dados/momentos.js';
import * as RV from '../jogo/rival.js';
import {tomaEv,abreEtapa,evGuardado} from './pausaEv.js';
import * as CM from '../jogo/caminho.js';
import {poeJeito,poeAjuda,acerta} from './jeito.js';
import {abreGuiaP} from './guiaPainel.js';
import {etapaRapida} from '../jogo/rapida.js';
import {clamp} from '../sim/util.js';
// a foto escolhida ao criar passa a pertencer só a esta carreira
export const guardaFoto=()=>{const f=fotos['p:novo'];if(!f)return;const k='eu'+Date.now().toString(36);poeFoto('p:'+k,f);poeFoto('p:novo',null);return k};
const clona=o=>JSON.parse(JSON.stringify(o));
import {conversa} from '../jogo/conversas.js';
import {entrevistaJ,entrevistaC,respondeEnt} from '../jogo/midia.js';
import {contaC,metadeDeBaixo} from '../jogo/feitos.js';
import {bt} from './telas.js';
import {voltasDe} from '../jogo/distancia.js';
import {forca} from '../jogo/forca.js';
export {forca};
const mostraParc=()=>document.querySelector('#parc')?.scrollIntoView({block:'center'});
const iguala=(L,cat)=>CATEGORIAS[cat].epoca?L.map(p=>({...p,perf:{pot:1,df:1,mu:1,conf:1}})):L;
const base=cat=>M.CATS.includes(cat)?cat:'f1';
// a Fórmula 1 tem três treinos livres, ou um só quando há corrida curta
const treinos=(A,cat,cu)=>Array(Math.max(0,cat==='f1'?cu?Math.min(1,A.cfg.treinos):+A.cfg.treinos:Math.min(1,A.cfg.treinos))).fill('treino');
const regras=A=>({danos:A.cfg.danos,falhas:A.cfg.falhas,sc:A.cfg.sc,punicoes:A.cfg.punicoes});
function mundoNovo(A){const m=clona(A.salvo.base);M.novaTemp(m);m.sem=Math.floor(Math.random()*1e6);return m}
const voltasQ=(v,d,cat)=>v==='real'||v==='meia'?voltasDe(d,cat,v==='real'?1:.5):+v;
const linhas=(t,L,f)=>`<div class="lin"><h2>${t}</h2><ul class="tp">${L.map(([a,b])=>`<li>${h(a)}<b>${f(b)}</b></li>`).join('')}</ul></div>`;
const mi=v=>`${v<0?'-':'+'}${Math.abs(v).toFixed(2).replace('.',',')} mi`;
const registra=(m,ev,R,e)=>{if(e.t==='quali'||e.t==='treino')return;M.registra(m,ev.cat,ev.def.id,R.map(r=>({id:r.id,fora:r.fora,melhor:r.melhor,grid:r.grid,tempo:r.tempo,gap:r.gap,gapVoltas:r.gapVoltas,motivo:r.motivo,voltas:r.voltas,nPar:r.paradas.length})),{curta:e.t==='curta',pole:ev.pole,principal:true});if(e.t==='corrida'){M.avanca(m,ev.cat);ev.vida=VD.passo(m,ev.cat,Object.fromEntries(R.filter(r=>r.fora&&r.motivo==='batida').map(r=>[r.id,r.fBat||8])),{...ctxVida(ev.ctx),lic:Object.fromEntries(R.map(r=>[r.id,r.lic||0]))})}};
// conta os acertos nas decisões e separa a mais marcante para a entrevista
const contaDec=(S,x,id)=>{const D=(S.decs||[]).filter(d=>d.id===id&&!d.auto&&d.ok!=null&&d.p<1),q=x.dec=x.dec||{ok:0,n:0};q.n+=D.length;q.ok+=D.filter(d=>d.ok).length;const u=[...D].sort((a,b)=>a.p-b.p),e=[...D].reverse().find(d=>!d.ok);return{acerto:u.find(d=>d.ok)?.t,erro:e?.t}};
// quem o jogo protege do mercado e dos acidentes em cada modo
const ctxVida=k=>{const s=window.jogo.salvo,f=window.jogo.cfg.fatais!==false,pun=window.jogo.cfg.punicoes!==false;return k==='J'?{jogadorId:s.J.j.id,fisico:s.J.j.ajuda?.fisico?.nota,fatais:f,pun}:k==='C'?{minhaEquipe:s.C.c.eq,jogadorId:s.C.c.dono?'eu':undefined,dono:s.C.c.dono,fatais:f,pun}:{protege:[s.K?.id],fatais:f,pun}};
const seguro=(b,t)=>{if(b.dataset.ok)return true;b.dataset.ok=1;b.textContent=t;b.classList.add('perigo');return false}; // confirmação no próprio botão
import {DIFS} from './ajusteTq.js';
// conjuntos de ajudas, do mais fácil ao mais exigente
export const NIVEIS={casual:['Casual',{dirig:'arcade',autoMarcha:true,abs:true,tc:true,ajudaDir:true,dirAj:3,ajudaFreio:true,linha:true,linhaC:false,asaMan:false,travaLargada:true,danos:.5,rebob:-1}],padrao:['Padrão',{dirig:'inter',autoMarcha:true,abs:true,tc:true,ajudaDir:true,dirAj:2,ajudaFreio:false,linha:true,linhaC:false,asaMan:false,travaLargada:true,danos:1,rebob:5,tqAce:false}],experiente:['Experiente',{dirig:'inter',autoMarcha:false,abs:true,tc:false,ajudaDir:false,ajudaFreio:false,linha:false,linhaC:true,asaMan:true,travaLargada:false,danos:1,rebob:3,tqAce:false}],simulacao:['Simulação',{dirig:'sim',autoMarcha:false,abs:false,tc:false,ajudaDir:false,ajudaFreio:false,linha:false,linhaC:true,asaMan:true,travaLargada:false,danos:1.25,rebob:3,tqAce:false}]};
export const AC={...acoesModos({mundoNovo,registra,Evento,regras,forca,clona,guardaFoto}),
  abaS(A,v){A.abaS=v;A.re()},verS(A,v){A.abaS=v;A.tela('saves')},
  abreS(A,v){const[k,i]=v.split('|');SV.troca(A.salvo,k,+i);M.poeLivres(A.salvo[k]?.m);M.dezCurtas(A.salvo[k]?.m);A.abaS=k;A.salva();if(evGuardado(A,k))return AC['etapa'+k](A);A.tela(k==='J'?'jogador':'carreira')},
  apagaS(A,v,b){if(!seguro(b,'Apagar para sempre?'))return;const[k,i]=v.split('|');SV.apaga(A.salvo,k,+i);A.salva();A.re()},
  visual(A){A.cfg.ini=A.cfg.ini%5+1;A.salva();A.tela('inicio')},vit(A,v){A.vit=v[0]==='='?+v.slice(1):(A.vit||0)+ +v;A.re()},
  tela(A,v){if(A.emPista&&v==='inicio')return A.abrePausa();if(v==='inicio'&&A.nomeTela!=='mais'&&A.deMais===A.nomeTela){A.deMais=null;return A.tela('mais')}if(A.nomeTela==='mais')A.deMais=v;else if(A.nomeTela==='inicio')A.deMais=null;A.tela(v)},
  voltaFicha(A){A.voltar()},
  zeraDuelo(A){A.salvo.duelos=[0,0];A.feito()},
  comecaDois(A){const q=A.dj,m=A.salvo.base,def=M.acharPista(m,q.pista),T=iguala(M.participantes(m,base(q.cat)),q.cat).sort((a,b)=>forca(b)-forca(a)),ids=q.j.map(j=>j.piloto),J=ids.map(i=>T.find(p=>p.piloto.id===i)),L=[...T.filter(p=>!ids.includes(p.piloto.id)).slice(0,+q.rivais)];
    L.splice(Math.ceil(L.length/2),0,...J);A.salvo.dj=clona(q);A.salva(); // os dois largam lado a lado, no meio do grid
    A.abreEvento(new Evento({tipo:'dois',dois:{ids,j:clona(q.j),div:q.div},cat:q.cat,def,voltas:+q.voltas,parts:L,meuId:ids[0],grid:L.map(p=>p.piloto.id),etapas:['corrida'],clima:q.clima,hora:q.hora||null,dif:q.dif,regras:{danos:Math.min(.5,A.cfg.danos),falhas:0,sc:0,punicoes:0},modo:'manual',extra:{semParadas:true},volta:'dois',semente:Date.now()%1e6,
      depois:(ev,R)=>{const r=ids.map(i=>R.find(x=>x.id===i)),n=q.j.map((j,i)=>j.nome.trim()||`Jogador ${i+1}`);if(r[0].fora&&r[1].fora)return'<p class="gdm vm">Os dois ficaram pelo caminho. Ninguém marcou.</p>';const v=r[0].fora?1:r[1].fora?0:r[0].pos<r[1].pos?0:1,D=A.salvo.duelos=A.salvo.duelos||[0,0];D[v]++;const p=x=>x.fora?'abandonou':`chegou em ${x.pos}º`;return`<p class="gdm vd">${h(n[v])} venceu o duelo!</p><p>${h(n[0])} ${p(r[0])} e ${h(n[1])} ${p(r[1])}. No placar geral, ${D[0]} a ${D[1]}.</p>`}}),true)},
  comecaRapida(A){const q=A.rq,m=A.salvo.base,as=A.nomeTela==='assistir',def=M.acharPista(m,q.pista);let L=iguala(M.participantes(m,base(q.cat)),q.cat).sort((a,b)=>forca(b)-forca(a));const eu=L.find(p=>p.piloto.id===q.piloto);L=L.slice(0,q.carros);if(!as&&!L.includes(eu))L[L.length-1]=eu;
    A.abreEvento(new Evento({tipo:as?'assistir':'rapida',cat:q.cat,def,voltas:voltasQ(q.voltas,def,q.cat),parts:L,meuId:as?null:q.piloto,etapas:q.etapas.split(','),clima:q.clima,hora:q.hora||null,dif:q.dif,regras:{...regras(A),formacao:q.formacao},forca,modo:q.modo==='simula'?'manual':q.modo,simula:!as&&q.modo==='simula',pontos:M.pontosDa(m,base(q.cat)),volta:A.nomeTela,semente:Date.now()%1e6}))},
  nuvem(A,v,b){A.nuvem.acao(v,b)},
  guiaPula(A){A.cfg.guia=true;A.salva();const e=A.evPend;A.evPend=null;e?A.abreEvento(...e):A.voltar()},
  // corrida guiada: oito carros, sem falhas nem punições
  guiaVai(A){A.cfg.guia=true;A.salva();const m=A.salvo.base,def=M.acharPista(m,'br-1940'),T=M.participantes(m,'f1').sort((a,b)=>forca(b)-forca(a)),L=T.slice(8,16),b=L[4],eu=A.salvo.J?.m.pilotos[A.salvo.J.j.id];L[4]={...b,piloto:{...b.piloto,id:'guia',nome:eu?.nome||'Você',sigla:eu?.sigla||'EU',capacete:eu?.capacete||{cor:'#ffd23b',cor2:'#0d5a4a',estilo:1},foto:null,fotoId:eu?.fotoId}};
    A.abreEvento(new Evento({tipo:'guia',cat:'f1',def,voltas:4,parts:L,meuId:'guia',grid:L.map(p=>p.piloto.id),etapas:['corrida'],clima:'seco',dif:25,regras:{danos:.25,falhas:0,sc:0,punicoes:0},forca,modo:'manual',volta:'inicio',semente:11,depois:()=>A.guia.resumo()}),true)},
  modoEv(A,v){const e=A.ev;e.modo=v;if(e.ctx==='K')A.salvo.K.modo=v;else if(e.ctx!=='C'||A.salvo.C.c.dono)A.cfg.modoIni=v;A.salva();A.re()},
  como(A,v){const e=A.ev;e.sim=v==='simula'?e.atual.t:null;if(v==='simula')return A.re();AC.modoEv(A,v==='manual'?'manual':e.modo==='auto'?'auto':'estr')},
  jeito(A,v){if(v==='auto'){AC.modoEv(A,'auto');return A.aviso('A equipe dirige, e as decisões cruciais param em você. Para voltar ao volante, escolha Correr.')}poeJeito(A,v);acerta(A)},ajVirar(A,v){poeAjuda(A,+v);acerta(A)},guiaPainel(A){abreGuiaP(A)},
  estilos(A){A.abreEst()},
  modoP(A,v){A.fechaPausa();A.modo(v)},
  distEv(A,v){const e=A.ev;e.poeDist(+v);if(e.ctx==='K')A.salvo.K.dist=+v;else A.cfg.dist=+v;A.salva();A.re()},correr(A){A.correEtapa()},simular(A){A.correEtapa(true)},pularTreino(A,v){const e=A.ev;do e.i++;while(v==='todos'&&e.atual?.t==='treino');A.salva();A.tela('evento')},
  saiEvento(A,v,b){const ev=A.ev,vai=()=>{A.ev=null;const t=ev?.tipo;A.vaiInicio(t==='rapida'||t==='assistir'?t:ev?.volta||'inicio')};if(!ev?.ctx){if(ev?.i>0&&!seguro(b,'Sair e perder as sessões feitas?'))return;return vai()}A.salva();if(ev.i>0&&!ev.fim)A.aviso('Seu fim de semana ficou guardado. Pode até fechar o jogo.');vai()},
  fimEvento(A){A.fechaEvento()},continua(A){if(A.args?.camp&&A.args.aba!=='camp'&&!A.args.velho&&!A.args.visto){A.args.visto=1;return A.tela('resultado',{...A.args,aba:'camp'},1)}if(A.args?.velho||!A.ev?.fim)A.tela('evento');else A.fechaEvento()},
  abaR(A,v){A.tela('resultado',{...A.args,aba:v,visto:1},1)},
  verEtapa(A,v){const e=A.ev.etapas[+v];if(e?.res)A.tela('resultado',{R:e.res,nome:e.nome,tipo:e.t,ev:A.ev,velho:true})},
  acPronto(A,v){aplicaPronto(A.ev,v);pintaAcerto(A.ev);A.salva()},
  acPasso(A,v){const[k,d]=v.split(':');ajusta(A.ev,{[k]:A.ev.acerto[k]+ +d});pintaAcerto(A.ev);A.salva()},
  acSug(A){ajusta(A.ev,A.ev.sug);A.ev.sug=null;A.salva();A.re();A.aviso('Acerto mudado como o piloto pediu.')},
  pneuIni(A,v){A.ev.pneu=A.ev.pneu===v?null:v;A.salva();A.re()},
  histCat(A,v){A.tela('historia',{...A.histArgs,cat:v},1)},histAba(A,v){v==='temporadas'?A.tela('campeonato',{cat:'f1',ano:2026,v:'historia'}):A.tela('historia',{...A.histArgs,aba:v},1)},
  campAno(A,v){A.tela('campeonato',{...A.campArgs,ano:+v},1)},anoH(A,v){const[cat,ano]=v.split('|'),c=A.nomeTela==='campeonato';A.tela('campeonato',{...(c?A.campArgs:{v:'historia'}),cat,ano:+ano,aba:'pilotos'},c?1:0)},etapaH(A,v){const[cat,ano,i]=v.split('|');A.tela('etapaH',{cat,ano:+ano,i:+i,m:A.campArgs?.m},A.nomeTela==='etapaH')},rkDe(A,v){A.rkDe=v;A.re()},rkO(A,v){A.rkO=v;A.re()},
  verCal(A,v){const s=A.salvo[v];A.tela('campeonato',{m:s.m,cat:v==='J'?s.m.pilotos[s.j.id].cat:'f1',aba:'calendario',v:v==='J'?'jogador':'carreira'})},calV(A,v){A.cfg.calV=v;A.salvaCfg();A.re()},
  campCat(A,v){A.tela('campeonato',{...A.campArgs,cat:v,ano:undefined},1)},campAba(A,v){A.tela('campeonato',{...A.campArgs,aba:v},1)},
  ficha(A,v){A.tela('ficha',{id:v})},fichaEq(A,v){const[cat,id]=v.split('|');A.tela('fichaEq',{cat,id})},
  foto(A,v){A.pegaArquivo('image/*,.heic,.heif',async f=>{A.aviso('Abrindo a foto...');try{poeFoto(v,await reduz(f));A.salva();A.re();A.aviso('Foto colocada.')}catch(e){A.aviso(e.message==='heic'?'Não consegui abrir a foto do iPhone (HEIC). Confira a internet ou use uma foto JPG.':'Não consegui abrir essa imagem. Use uma foto JPG, PNG ou HEIC.')}})},semFoto(A,v){poeFoto(v,null);A.salva();A.re()},
  fotoNovo(A){AC.foto(A,'p:novo')},palCap(A,v){const[q,a,b]=v.split('|'),o=q.split('.').reduce((x,k)=>x[k],A);o.capacete.cor=a;o.capacete.cor2=b;o.macacao=a;if(q!=='novo')A.salva();A.re()},
  // ---- Modo Jogador
  abaJ(A,v){A.tela('jogador',{aba:v},1)},
  patroJ(A,v){const{m,j}=A.salvo.J;A.feito(N.assinaPatro(m,j,+v))},contrataJ(A,v){A.feito(N.contrataJ(A.salvo.J.j,v))},dispensaJ(A,v,b){if(seguro(b,'Confirmar?')){N.dispensaJ(A.salvo.J.j,v);A.feito()}},focoJ(A,v){N.escolheFoco(A.salvo.J.j,v);A.feito()},testeJ(A){const{m,j}=A.salvo.J,r=N.teste(m,j);if(!r)A.aviso('Teste concluído: +30 de experiência e +6 pontos no carro.');A.feito(r)},
  escCat(A,v){A.escCat=v;A.re()},ovCat(A,v){A.ovCat=v;A.re()},ovO(A,v){A.ovO=v;A.re()},
  caminhoJ(A,v){const n=A.novo;n.cat=v==='base'?'f4':v==='f1'?'f1':['f3','f2','fe'].includes(n.cat)?n.cat:'f3';n.equipe='';n.fica='';A.re()},catJ(A,v){A.novo.cat=v;A.novo.equipe='';A.re()},equipeJ(A,v){const n=A.novo;if(n.equipe!==v)n.fica='';n.equipe=v;A.re();mostraParc()},ficaJ(A,v){A.novo.fica=v;A.re()},
  criaJ(A){const n=A.novo;if(n.nome.trim().length<3)return A.aviso('Escreva o nome do seu piloto.');if(n.equipe&&!J.dupla(A.salvo.base,n.cat,n.equipe).some(p=>p.id===n.fica)){mostraParc();return A.aviso('Escolha quem corre com você na equipe.')}const m=mundoNovo(A),j=J.criaJogador(m,{...clona(n),nome:n.nome.trim(),fotoId:guardaFoto()});M.preenche(m,{jogadorId:'eu',so:true});if(n.cat==='f1'){A.salvo.stats.f1=1}N.arrumaJ(m,j);A.salvo.J={m,j};A.salva();A.tela('jogador')},
  assumeJ(A,v){const m=mundoNovo(A);A.salvo.J={m,j:J.assumePiloto(m,v)};A.salva();A.tela('jogador')},
  apagaJ(A,v,b){if(seguro(b,'Apagar para sempre?')){A.salvo.J=null;A.salva();A.tela('jogador')}},apagaC(A,v,b){if(seguro(b,'Apagar para sempre?')){A.salvo.C=null;A.salva();A.tela('carreira')}},
  treina(A,v){const{m,j}=A.salvo.J;if(J.treina(m,j,v)){A.salva();A.re()}},entrevista(A,v){const k=A.entM||'J',s=A.salvo[k];respondeEnt(s.m,k==='J'?s.j:s.c,k,+v);A.novosFeitos(k);A.salva();A.re();document.getElementById('tela').scrollTop=0},abreEnt(A,v){A.entM=v;A.tela('entrevista')},saiEnt(A){const k=A.entM||'J',s=A.salvo[k];if(s)(k==='J'?s.j:s.c).entrevista=null;A.salva();const q=A.pilha.at(-1);if(q?.[1]?.extra)q[1].extra=q[1].extra.replace(/<button[^>]*data-a="abreEnt".*?<\/button>/,'');A.voltar()},
  areaV(A,v){A.areaV=v;A.re()},conversar(A,v){const k=A.ctxM==='C'?'C':'J',s=A.salvo[k],i=v.lastIndexOf('|');const r=conversa(s.m,k==='J'?s.j:s.c,k,v.slice(0,i),+v.slice(i+1));if(!r)return;A.salva();A.re();document.querySelector('.resp')?.scrollIntoView({block:'center'})},decide(A,v){A.cfg.decide=v;if(A.sessao){const S=A.sessao;S.decAuto=v==='ia';if(S.decAuto&&S.decisao?.cru)S.responde(S.decisao.rec,1)}A.salvaCfg();A.reCtrl()},
  etapaJ(A){abreEtapa(A,'J',()=>AC._evJ(A))},
  _evJ(A){const{m,j}=N.arrumaJ(A.salvo.J.m,A.salvo.J.j)&&A.salvo.J,p=m.pilotos[j.id],T=m.temp[p.cat],tensao=j.tensao/100,def=M.acharPista(m,T.cal[T.etapa]),cu=M.ehCurta(m,p.cat,T.etapa);
    return new Evento({tipo:'jogador',ctx:'J',cat:p.cat,def,frac:+A.cfg.dist,parts:M.participantes(m,p.cat),meuId:p.id,piaBox:{[p.equipe]:1.06-j.tec.mecanico.nota*.0013-(j.boxB?.07:0)},etapas:[...treinos(A,p.cat,cu),'quali',...(cu?['curta']:[]),'corrida'],dif:A.cfg.dif,regras:{...regras(A),formacao:A.cfg.formacao},forca,modo:A.cfg.modoIni,titulo:`Etapa ${T.etapa+1}: ${def.nome}`,pontos:M.pontosDa(m,p.cat),rivalId:j.rival,tensao,durab:p.cat==='f1'?m.regras.durab:1,volta:'jogador',semente:m.ano*50+T.etapa,mundo:m.sem,
      depois:(ev,R,e,S)=>{if(e.t==='treino'){const n=ev.vTreino||0,r=n&&N.aposTreino(m,j,n);return n?`<p class="nt">Suas ${n} voltas renderam +${r.g} pontos para o desenvolvimento do carro.${r.l.length?' Peça nova: '+r.l.join(', ')+'.':''}</p>`:''}if(e.t==='quali')return'';ev.camp=ranking(m,p.cat);N.anota(m,j,R,ev,e);registra(m,ev,R,e);if(e.t!=='corrida'){j.xp+=12;return'<p class="nt">+12 de experiência pela corrida curta.</p>'}const a=S.porId[j.id],eu=R.find(r=>r.id===j.id);eu.obedeceu=a.obedeceu;const dd=contaDec(S,j,j.id);if(eu.pos===1&&!eu.fora&&metadeDeBaixo(m,p))j.zebra=(j.zebra||0)+1;const o=J.aposCorrida(m,j,R),d=N.aposCorridaJ(m,j,R,ev,o),rl=RV.depois(m,j,R,a.toqRiv||0);j.entrevista=entrevistaJ(m,j,eu,R,dd);delete j.boxB;A.novosFeitos('J');return`<div class="tres">${linhas(`Experiência: +${o.xp}`,o.linhas,x=>'+'+x)}${linhas('Dinheiro',d.linhas,x=>x?(x>0?'+':'')+N.din(x):'')}${linhas('Carro',[['Seu desempenho',d.pts],...d.melhorias.map(x=>[x,'']),['Próxima peça',j.carro.pts+' de 100']],x=>typeof x==='number'?`+${x}`:x)}${rl.length?linhas('Rivalidade',rl,x=>x):''}</div>`+`<p class="nt">Reputação ${o.rep>=0?'+':''}${o.rep.toFixed(1)}. </p>${bt('abreEnt','Dar a entrevista','J','sec')}${o.olho?.length?`<p><b>${o.olho.slice(0,3).map(x=>h(x.e.nome)).join(', ')}</b> ${o.olho.length>1?'estão':'está'} de olho em você.</p>`:''}`}})},
  fechaAnoJ(A){const{m,j}=A.salvo.J,b=J.fimAno(m,j);CM.guardaAno(m,j);b.cresce=CM.cresce(m,j,b.n);if(b.pos===1){A.salvo.stats.tit=(A.salvo.stats.tit||0)+1;A.conquistas()}M.fechaTemporada(m,{jogadorId:j.id});j.balanco=b;j.entrevista=null;A.novosFeitos('J');J.geraOfertas(m,j,b.pos);j.fase='ofertas';A.salva();A.despede(m,'jogador')},
  assinaJ(A,v,b,fica){const{m,j}=A.salvo.J,o=j.ofertas[+v];if(!o)return;if(!fica&&!o.atual&&J.dupla(m,o.cat,o.eq).filter(p=>p.id!==j.id).length>1){A.iOf=+v;return A.tela('parceiroJ')}J.assina(m,j,o,fica);M.preenche(m,{jogadorId:j.id,so:true});j.fase=null;J.novoAno(m,j);if(o.cat==='f1'){A.salvo.stats.f1=1;A.conquistas()}A.salva();A.tela('jogador')},ficaOf(A,v){AC.assinaJ(A,A.iOf,null,v)},
  chamaC(A,v,b){const{m,j}=A.salvo.J,q=m.pilotos[v],at=J.titularC(m,j);if(!seguro(b,at?`Trocar ${at.sigla} por ${q.sigla}?`:'Confirmar?'))return;const r=J.trocaCompanheiro(m,j,v);if(!r)return A.aviso('Esse piloto não pode entrar agora.');A.aviso(`${r.entra.nome} é o seu novo companheiro.${r.sai?` ${r.sai.nome} está na aba Livres.`:''}`);A.salva();A.tela('jogador',{aba:'comp'},1)},
  filJ(A,v){A.filJ=v;A.re()},vista(A,v){A.cfg.vista=v;A.salva();A.re()},
  // etapa sem o jogador, que se recupera de uma lesão
  passaJ(A){const{m,j}=A.salvo.J,p=m.pilotos[j.id],c=p.cat;M.rapido(m,c);M.avanca(m,c);const o=VD.passo(m,c,null,ctxVida('J'));A.salva();A.aviso(o[0]?.x||'Etapa concluída.');A.re()},
  segueHom(A){const{fila=[],dest}=A.args;if(fila.length)A.tela('homenagem',{id:fila[0],fila:fila.slice(1),dest},1);else A.tela(dest,{},1)},
  homenagem(A,v){A.tela('homenagem',{id:v})},homenagens(A){A.tela('homenagens')},
  novoDepois(A){A.salvo.J=null;A.salva();A.tela('criar')},
  aposentar(A){A.tela('virar',{})},
  viraChefe(A,v,b){if(A.salvo.C){const l=SV.vaga(A.salvo,'C');if(l>=0)SV.troca(A.salvo,'C',l);else if(!seguro(b,'Substituir a carreira de equipe atual?'))return}const{m,j}=A.salvo.J,p=m.pilotos[j.id];M.aposenta(m,p);M.noticia(m,`${p.nome} vira chefe de equipe`,`Depois de ${p.st.gp} corridas no mesmo paddock, assume a ${m.equipes.f1.find(e=>e.id===v).nome}.`,'f1');const c=C.criaCarreira(m,{equipe:v,chefe:p.nome});M.preenche(m,{minhaEquipe:v,so:true});A.salvo.C={m,c};A.salvo.J=null;A.salvo.stats.chefe=1;A.conquistas();A.salva();A.tela('carreira')},
  // ---- Modo Carreira
  assumeC(A,v){const s=A.salvo.C;if(s?.c.demitido){const m=s.m;A.salvo.C={m,c:C.criaCarreira(m,{equipe:v,chefe:s.c.chefe})}}else{const m=mundoNovo(A);A.salvo.C={m,c:C.criaCarreira(m,{equipe:v})}}A.salva();A.tela('carreira')},
  criaC(A){const n=A.nova;if(n.nome.trim().length<3)return A.aviso('Escreva o nome da equipe.');const m=mundoNovo(A);A.salvo.C={m,c:C.criaCarreira(m,{nova:{...n,nome:n.nome.trim()}})};A.salva();A.tela('carreira')},
  abaC(A,v){A.tela('carreira',{aba:v},1)},vota(A,v){const{m,c}=A.salvo.C,[id,x]=v.split('|'),r=M.vota(m,id,x==='1',c.eq);c.votar=c.votar.filter(k=>k!==id);A.aviso(`${r.ok?'Aprovado':'Rejeitado'} por ${r.s} a ${r.n}.`);A.salva();A.re()},
  projeto(A,v){const{m,c}=A.salvo.C,[k,t]=v.split('|');A.feito(C.iniciaProjeto(m,c,k,+t))},fabrica(A,v){const{m,c}=A.salvo.C;A.feito(C.melhoraFabrica(m,c,v))},
  filC(A,v){A.filC=v;A.re()},negociar(A,v){A.tela('negociar',{id:v})},demiteP(A,v,b){if(!seguro(b,'Confirmar?'))return;const{m,c}=A.salvo.C;C.demitePiloto(m,c,v);A.feito()},
  propoe(A){const{m,c}=A.salvo.C,q=A.prop,r=C.propoe(m,c,q.id,+q.sal,+q.anos);if(r.ok){M.preenche(m,{minhaEquipe:c.eq,so:true,jogadorId:c.dono?'eu':undefined});A.prop=null;A.salva();A.aviso(r.msg);A.tela('carreira',{aba:'pilotos'})}else{q.msg=r.msg;A.re()}},
  demiteS(A,v,b){if(seguro(b,'Confirmar?')){C.demiteStaff(A.salvo.C.c,v);A.feito()}},contrataS(A,v){C.contrataStaff(A.salvo.C.c,v);A.feito()},
  patrocinio(A,v){const c=A.salvo.C.c,p=c.ofertasP.splice(+v,1)[0];if(p)c.patro.push(p);A.feito()},entraAc(A,v){const{m,c}=A.salvo.C;A.feito(C.entraAcademia(m,c,v))},saiAc(A,v){const{m,c}=A.salvo.C;C.saiAcademia(m,c,v);A.feito()},
  assedio(A,v){const{m,c}=A.salvo.C;A.aviso(C.respondeAssedio(m,c,+v));M.preenche(m,{minhaEquipe:c.eq,so:true,jogadorId:c.dono?'eu':undefined});A.feito()},
  etapaC(A){abreEtapa(A,'C',()=>AC._evC(A))},
  _evC(A){const{m,c}=A.salvo.C,T=m.temp.f1,def=M.acharPista(m,T.cal[T.etapa]),cu=M.ehCurta(m,'f1',T.etapa);M.preenche(m,{minhaEquipe:c.eq,so:true,jogadorId:c.dono?'eu':undefined});
    return new Evento({tipo:'carreira',ctx:'C',cat:'f1',def,frac:+A.cfg.dist,parts:M.participantes(m,'f1'),meusIds:C.escaladosC(m,c).map(p=>p.id).sort((a,b)=>(b==='eu')-(a==='eu')),etapas:[...treinos(A,'f1',cu),'quali',...(cu?['curta']:[]),'corrida'],dif:A.cfg.dif,regras:{...regras(A),formacao:A.cfg.formacao},forca,modo:c.dono?A.cfg.modoIni:'estr',titulo:`Etapa ${T.etapa+1}: ${def.nome}`,pontos:M.pontosDa(m,'f1'),durab:m.regras.durab,piaBox:{[c.eq]:C.tempoBox(c)-(c.boxB?.07:0)},volta:'carreira',semente:m.ano*50+T.etapa,mundo:m.sem,
      depois:(ev,R,e,S)=>{if(e.t==='treino'){const g=C.aposTreinoC(c,ev.vTreino||0);return g?`<p class="nt">As voltas do treino deixaram os projetos da fábrica ${(g*100).toFixed(1).replace('.',',')}% melhores.</p>`:''}if(e.t!=='quali')ev.camp=ranking(m,'f1');registra(m,ev,R,e);if(e.t!=='corrida')return'';const dd=S?.meu?contaDec(S,c,S.meu.id):{};contaC(c,R);const o=C.aposEtapa(m,c,R);c.n.proj=(c.n.proj||0)+o.prontos.length;c.entrevista=entrevistaC(m,c,R,dd);delete c.boxB;A.novosFeitos('C');return bt('abreEnt','Dar a entrevista','C','sec')+linhas('Finanças da etapa',o.linhas,mi)+`<p class="nt">Efeito do desempenho nos projetos da fábrica: ${o.embalo<0?'':'+'}${Math.round(o.embalo*100)}%.</p>`+(o.prontos.length?`<p class="nt">Chegou à pista: ${o.prontos.map(p=>`${p.n||C.AREAS[p.a][0]} +${p.ganho.toFixed(1)}`).join(', ')}.</p>`:'')+(c.assedio?'<p class="nt">Um rival fez proposta por um piloto seu. Veja na visão geral.</p>':'')}})},
  fechaAnoC(A){const{m,c}=A.salvo.C,r=C.fimAnoC(m,c);if(r.pos===1){A.salvo.stats.tiq=(A.salvo.stats.tiq||0)+1;A.conquistas()}M.fechaTemporada(m,{minhaEquipe:c.eq,jogadorId:c.dono?'eu':undefined});c.academia=c.academia.filter(id=>m.pilotos[id]&&!m.pilotos[id].apos);c.votar=M.pauta(m);C.novoAnoC(m,c);c.entrevista=null;A.novosFeitos('C');A.aviso(`${r.pos}º no mundial de equipes. ${r.ok?'A diretoria está satisfeita.':'A meta da diretoria não foi cumprida.'}`);if(r.demitido)c.demitido=true;A.salva();r.demitido?A.tela('virar',{demitido:true}):A.despede(m,'carreira')},
  // ---- simular pelo calendário: 'J|3' vai até a etapa de índice 3, uma corrida por vez, pelo mesmo caminho da corrida na pista
  async simCal(A,v,b){if(A.avMudo)return;const[k,ate]=v.split('|'),s=A.salvo[k],m=s.m,cat=k==='J'?m.pilotos[s.j.id].cat:'f1',T=m.temp[cat],n=+ate-T.etapa+1;if(n<1)return;if(n>1&&!seguro(b,`Simular ${n} corridas?`))return;
    const ano=m.ano,feitas=[],av=[],eu=k==='J'?s.j.id:null,p0=T.etapa?M.tabela(m,cat).findIndex(x=>x.id===eu)+1:0;A.avMudo=[];
    try{for(let q=0;q<n;q++){A.carregando(true,n>1?`Simulando a corrida ${q+1} de ${n}`:'Simulando',q/n);await new Promise(r=>setTimeout(r,16));const i0=T.res.length;
      if(k==='J'&&m.pilotos[eu].lesao){M.rapido(m,cat);M.avanca(m,cat);av.push(...VD.passo(m,cat,null,ctxVida('J')));feitas.push(T.res.length-1);continue}
      if(k==='C'&&C.meusPilotos(m,s.c).length<2){av.push({x:'Contrate dois pilotos para continuar a temporada.'});break}
      const ev=tomaEv(A,k,()=>k==='J'?AC._evJ(A):AC._evC(A));etapaRapida(ev,(R,e,S)=>{ev.depois(ev,R,e,S);A.contaStats(S,ev,e,R)});if(ev.vida)av.push(...ev.vida);feitas.push(T.res.length-1);if(T.res.length===i0)break;
      const p=eu&&m.pilotos[eu];if(p&&(p.morto||p.fim||!p.equipe))break}}finally{A.carregando(false)}
    A.novosFeitos(k);const ouro=A.avMudo;A.avMudo=null;
    A.salva();A.ctxM=k;A.campArgs={cat,aba:'calendario',v:k==='J'?'jogador':'carreira',m,ano};A.tela('simulado',{k,cat,ano,L:feitas,av:[...ouro,...av.map(x=>x.x||x.t||'')].filter(Boolean).slice(0,12),p0},A.nomeTela==='simulado')},
  rivalJ(A,v){RV.aceita(A.salvo.J.j,+v);A.salva();A.re()},
  // ---- Momentos históricos e desafios
  momento(A,v){const d=MOMENTOS.find(x=>x.id===v),L=partsDe(d,clamp),eu=L.find(p=>p.piloto.heroi);for(const p of L){const q=Object.values(A.salvo.base.pilotos).find(q=>q.nome===p.piloto.nome&&q.id.startsWith('p_'));if(q)p.piloto.fotoId=q.fotoId||q.id}
    A.abreEvento(new Evento({tipo:'desafio',cat:d.cat,def:M.acharPista(null,d.pista),voltas:d.voltas,parts:L,meuId:eu.piloto.id,grid:L.map(p=>p.piloto.id),etapas:['corrida'],clima:d.clima||'seco',dif:52,regras:{danos:A.cfg.danos,falhas:0,sc:0,punicoes:1},modo:A.cfg.modoIni,extra:{semParadas:true},titulo:`${d.ano}: ${d.n}`,volta:'momentos',semente:Date.now()%1e6,
      depois:(ev,R)=>{const r=R.find(r=>r.id===ev.meuId),ok=!r.fora&&r.pos<=d.meta,D=A.salvo.momentos=A.salvo.momentos||{};if(ok){D[d.id]=Math.min(D[d.id]||99,r.pos);A.salvo.stats.mom=Object.keys(D).length;A.conquistas()}return`<p class="gdm ${ok?'vd':'vm'}">${ok?'História refeita!':`Desta vez não deu: era preciso chegar ${d.meta===1?'em 1º':`até o ${d.meta}º lugar`}.`}</p><p>${h(d.h)}</p>`}}),true)},
  desafio(A,v){const s=A.desafioSemana(),d=v===s.id?s:DESAFIOS.find(x=>x.id===v),m=M.novoMundo(777);let L=iguala(M.participantes(m,base(d.cat)),d.cat).sort((a,b)=>forca(b)-forca(a));const eu=L[Math.min(2,L.length-1)],o=L.filter(x=>x!==eu);const g=o.map(x=>x.piloto.id);g.splice(Math.min(d.pos,L.length)-1,0,eu.piloto.id);
    A.abreEvento(new Evento({tipo:'desafio',cat:d.cat,def:M.acharPista(null,d.pista),voltas:d.voltas,parts:L,meuId:eu.piloto.id,grid:g,etapas:['corrida'],clima:d.clima||'seco',hora:d.hora||null,dif:d.dif,regras:{danos:1,falhas:0,sc:0,punicoes:1},modo:A.cfg.modoIni,extra:{des:d.des,semParadas:d.semParadas},titulo:d.n||'Desafio da semana',volta:'desafios',semente:Date.now()%1e6,
      depois:(ev,R)=>{const r=R.find(r=>r.id===ev.meuId),ok=!r.fora&&r.pos<=d.meta;const D=A.salvo.desafios=A.salvo.desafios||{};if(ok){D[d.id]=Math.min(D[d.id]||99,r.pos);A.salvo.stats.des=Object.keys(D).length;A.conquistas()}return`<p class="gdm ${ok?'vd':'vm'}">${ok?'Desafio cumprido!':`Desafio não cumprido: era preciso chegar ${d.meta===1?'em 1º':`entre os ${d.meta}`}.`}</p>`}}),true)},
  contraRelogio(A){A.solo(A.tr.cat,A.tr.pista)},tutorialVai(A){A.solo('f4','br-1940',true)},
  // ---- Editor
  abaE(A,v){A.tela('editor',{aba:v},1)},edCat(A,v){A.edCat=v;A.re()},
  calMove(A,v){const[i,d]=v.split('|').map(Number),L=A.calE();[L[i],L[i+d]]=[L[i+d],L[i]];A.edita()},calTira(A,v){A.calE().splice(+v,1);A.edita()},calPoe(A){A.calE().push(document.getElementById('calNova').value);A.edita()},
  ptsPadrao(A){const m=A.salvo.base;if(m.pontos)delete m.pontos[A.edCat||'f1'];A.edita()},
  pDesfaz(A){A.des?.desfaz()},pLimpa(A){A.des?.limpa()},
  pSalva(A){const m=A.salvo.base,r=A.des.gera(A.ptr);if(r.erro)return document.getElementById('pMsg').textContent=r.erro;m.pistasExtra=(m.pistasExtra||[]).filter(p=>p.id!==r.def.id);m.pistasExtra.push(r.def);A.ptr.id=r.def.id;A.aviso(`${r.def.nome} foi salva. Ela já aparece na Corrida Rápida.`);A.edita()},
  pTesta(A,v){A.rq.pista=v;A.tela('rapida')},pApaga(A,v,b){if(!seguro(b,'Apagar?'))return;const m=A.salvo.base;m.pistasExtra=m.pistasExtra.filter(p=>p.id!==v);if(m.cal)for(const c in m.cal)m.cal[c]=m.cal[c].filter(x=>x!==v);if(A.rq.pista===v)A.rq.pista='br-1940';if(A.tr.pista===v)A.tr.pista='br-1940';A.edita()},
  pEdita(A,v){const d=A.salvo.base.pistasExtra.find(p=>p.id===v);A.ptr={id:d.id,nome:d.nome,km:d.comprimento/1000,larg:d.largura,relevo:d.relevo,rua:d.rua,noite:d.noite,pts:d.desenho.map(p=>[...p])};A.re()},
  exporta(A){const o=JSON.stringify({jogo:'mundo-das-formulas',v:1,salvo:A.salvo,cfg:A.cfg,fotos});baixa(`mundo-das-formulas-${new Date().toISOString().slice(0,10)}.json`,o);A.aviso('Arquivo exportado.')},
  importa(A){A.pegaArquivo('.json,application/json',async f=>{try{const o=JSON.parse(await f.text());if(o.jogo!=='mundo-das-formulas'||!o.salvo?.base?.pilotos)throw 0;for(const k in o.fotos||{})poeFoto(k,o.fotos[k]);if(!grava({salvo:o.salvo,cfg:o.cfg}))return A.aviso('O navegador não tem espaço para este arquivo.');A.trava=true;location.reload()}catch{A.aviso('Este arquivo não é um progresso do jogo.')}})},
  baseNova(A,v,b){if(!seguro(b,'Perder as edições do mundo base?'))return;A.salvo.base=M.novoMundo();A.rq.piloto='';A.rq.pista='br-1940';A.tr.pista='br-1940';A.edita();A.aviso('Mundo original restaurado. Suas carreiras continuam salvas.')},
  // ---- Configurações
  abaCf(A,v){A.tela('config',{aba:v},1)},tecla(A,v,b){b.textContent='Aperte uma tecla';b.classList.add('pri');A.entrada.captura=c=>{if(c!=='Escape'||v==='menu'){const T=A.cfg.teclas=A.cfg.teclas||{};for(const k in ACOES)if(k!==v&&A.entrada.teclas(k).includes(c))T[k]=A.entrada.teclas(k).filter(x=>x!==c);T[v]=[c]}A.salvaCfg();A.re()}},teclasPadrao(A){A.cfg.teclas=null;A.salvaCfg();A.re()},
  // ---- Pausa e replay
  segue(A){A.fechaPausa()},voltaT(A){A.fechaPausa();A.abreVt()},
  tqDif(A,v){Object.assign(A.cfg,DIFS[v][1]);A.salvaCfg();A.reCtrl()},tqModo(A,v){A.cfg.tqDir=v;A.salvaCfg();if(v==='inclina')A.tq.sensor();A.reCtrl()},tqCentro(A){if(A.tq.bruto==null)return A.tq.sensor();A.cfg.tqZero={...A.cfg.tqZero,[A.ret?'ret':'deit']:Math.round(A.tq.bruto*10)/10};A.salvaCfg();A.aviso('Centro guardado.')},tqEdita(A){A.tq.aj.abre()},
  cheia(A){A.telaCheia()},nivel(A,v){Object.assign(A.cfg,NIVEIS[v][1]);A.salvaCfg();A.re()},reinicia(A,v,b){if(seguro(b,'Reiniciar mesmo?'))A.reinicia()},pula(A,v){A.pulaVoltas(+v)},simulaFim(A){A.fechaPausa();A.simulaAteFim()},sairPista(A,v,b){if(seguro(b,'Abandonar mesmo?'))A.sairDaPista()},pulaForm(A){A.pulaFormacao()},
  replay(A){A.abreReplay(false)},momentos(A){A.abreReplay(true)}
};
