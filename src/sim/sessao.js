// Sessão de pista: corrida, classificação, treino ou desafio. Tudo o que as tabelas mostram nasce aqui.
import {daEstilos} from './estilos.js';
import {clamp,lerp,ang,suave,Rng,tempoStr,TAU} from './util.js';
import {Carro,perfisDe,gripAgua} from './carro.js';
import {pilotar,decidir,tentaBote,gerirAsa,vizinhos,RITMO} from './ia.js';
import {taticas,melhor,efeito} from './decisoes.js';
import {cruciais,fechaConta,poeFase,faseDe} from './cruciais.js';
// decisões que valem a corrida: aparecem até no Automático, e a interface para o relógio enquanto a pessoa pensa
const CRU=new Set(['larg2','virada','cartada','scbox','clima','alerta','danos']);
// estas já têm a própria conta em cruciais.js: o adiamento da parada não pode engolir uma delas
const UNICA=new Set(['larg2','virada','cartada','scbox']);
import {Clima} from './clima.js';
import {PNEUS} from '../dados/categorias.js';
// todos os campos já nascem no carro, na mesma ordem: com objetos iguais o navegador lê muito mais rápido
const CAMPOS='passo plano estilo est p0 salto v0 tLento liftar gasFim reacao traLarg gapVoltas emFreada _g azul defende espera preso asaDisp sup naZebra vmaxL aquec nRe asaPed esforco uSet setAnt tMelhor setMelhor volBox volInv man fBat defT tToque tocou erro alerta cede cedeT chegouBox distFora ex exAte foraP foiManual fxBox fxN giros lentaParada lento lic naVolta noSlot obedeceu paraEm pedido perde perg pisou planoBox poupa proxPneu querAtaque queimou re recolhido reinTIni ritmoMeu saida saindoBox tFora tat tentativas toqRiv viuNeutra mist lentaV fogo adia vizR ousa frio onda exd reboque embalo mando troco trocoEm boteAte boteC botes busca cruc firme vai exb boteFim fase faseIni faseAte conta reserva arranque ficaSC fxFase junta'.split(' ');
const TRA=4.2,JUNTA=.5;export const DT=1/120,MARCA=40;let SALTO=2;export const poeSalto=n=>SALTO=n;
const AT0={vel:75,agr:60,cons:75,larg:70,def:65,pneus:70,chuva:65},hab=a=>a.vel*.7+a.cons*.3,KHAB=c=>c.id==='f1'?.001:.0006; // os rivais usam menos da metade, para o pelotão não se espalhar. Na Fórmula 1 os carros são mais diferentes entre si, então o piloto pesa mais para aparecer
const mod=(a,n)=>((a%n)+n)%n;
export class Sessao{
  constructor(o){
    this.o=o;this.pista=o.pista;this.cat=o.cat;this.tipo=o.tipo||'corrida';this.voltas=o.voltas||0;this.duracao=o.duracao||0;
    this.rng=new Rng(o.semente||Date.now()%1e9);this.dif=o.dificuldade??70;this.regras=Object.assign({danos:1,falhas:1,sc:1,punicoes:1,formacao:false},o.regras);
    this.t=0;this.n=0;this.tVerde=0;this.eventos=[];this.msgs=[];this.decisao=null;this.meu=null;this.neutra=null;this.sc=null;this.scAlvo=null;this.amarelas=[];this.incertezaAgua=0;
    const P=this.pista,L=P.L;this.pf=perfisDe(P,this.cat);this.vRef=this.pf.tempo(.94);
    const durEst=this.voltas?this.voltas*this.vRef:this.duracao;this.durEst=durEst;
    this.clima=new Clima(this.rng,{prob:P.def.chuva??.2,temp:P.def.temp??24,dur:durEst,...(o.clima||{})});
    this.setores=[P.def.setores?.[0]??.29,P.def.setores?.[1]??.71].map(f=>f*L);
    this.melhor={volta:Infinity,setor:[Infinity,Infinity,Infinity],quem:null};
    const cheia=P.def.voltas||60;const V=this.voltas; // corrida curta gasta o pneu mais rápido, mas na medida de uma parada
    this.escDes=(V?(V>=8?Math.max(1,Math.min(cheia/V,17*4309/L/(V*lerp(.55,.28,clamp((V-8)/22,0,1))))):Math.min(cheia/this.voltas,17*4309/L/(this.voltas*1.12))):1)*(o.escDes??1);
    // F3, F4 e corridas curtas não têm parada: o pneu da largada dura a prova inteira
    this.semTroca=this.tipo==='corrida'&&V>=8&&(!!o.sprint||!!this.cat.direto);if(this.semTroca)this.escDes=Math.min(this.escDes,PNEUS.M.vida*4309/L/(V*1.28));
    this.regraTroca=!!this.cat.obrigaTroca&&this.tipo==='corrida'&&this.voltas>=8&&!o.sprint;
    if(this.cat.ataquePot&&this.tipo==='corrida'){let c=P.curvas.filter(c=>Math.abs(P.sRel(c.s))>300).sort((a,b)=>Math.abs(Math.abs(a.k)-.025)-Math.abs(Math.abs(b.k)-.025))[0]||P.curvas[0];if(c)this.zonaAtq={s:c.s,d:-c.lado*(P.meia-.9)}}
    this.vagas=[...new Set(o.participantes.map(p=>p.equipe.id))];
    // habilidade média do grid: cada piloto rende conforme está acima ou abaixo dela, no automático e no Manual
    {const A=o.participantes.map(p=>({...AT0,...p.piloto.at})),n=Math.max(1,A.length);this.refHab=A.reduce((s,a)=>s+hab(a),0)/n;this.refLarg=A.reduce((s,a)=>s+a.larg,0)/n;this.refChuva=A.reduce((s,a)=>s+a.chuva,0)/n}
    this.comps=o.participantes.map((p,i)=>this._cria(p,i));
    this.porId=Object.fromEntries(this.comps.map(a=>[a.id,a]));daEstilos(this.comps);
    // na corrida ninguém anda no limite como na classificação: o ritmo se aproxima da média do grid, sem mudar quem é mais forte; o que a pessoa evoluiu fica inteiro
    {const md=this.comps.reduce((s,a)=>s+a.passo,0)/this.comps.length;for(const a of this.comps)a.junta=clamp((md-a.passo+(a.jogador?a.mao:0))*JUNTA,-.02,.025)}for(const a of this.comps)if(a.est.des)a.c.escDes*=a.est.des;
    this.ordem=[...this.comps];this.chegada=[];this.historico=[];this.voltaLider=0;this.bandeirada=null;
    if(this.tipo==='corrida'){this.regras.formacao?this._formacao():this._grade();}else this._garagens();
    for(const a of this.comps){a.p0={x:a.c.x,z:a.c.z,th:a.c.th}}
  }
  _cria(p,i){
    const c=new Carro(this.cat,p.perf);if(p.acerto)Object.assign(c.acerto,p.acerto);const at=Object.assign({...AT0},p.piloto.at),dH=hab(at)-this.refHab;
    const moral=(p.piloto.moral??70)-70,meuP=p.jogador;
    const dif=meuP?0:(this.dif-70)*.00055-Math.max(0,40-this.dif)*.0009; // abaixo de 40 o grid fica bem mais lento, para quem está começando
    const a={id:p.id||p.piloto.id,i,piloto:{...p.piloto,at},equipe:p.equipe,c,jogador:!!meuP,modo:'auto',viz:[],s:0,d:0,idx:0,dist:0,voltas:0,grid:p.grid??i+1,pos:i+1,sg:0,sv:0,
      uso:(this.cat.margem||1)*(this.pista.rua?.985:1)*(.915+at.vel*.00052+moral*.00012+dif+(p.piloto.conf!=null?(p.piloto.conf-60)*.0001:0)+(p.fase||0)),mao:this.o.habMao!==false||!meuP?clamp(dH*KHAB(this.cat)*(meuP?1:.45),-.014,.024):0,maoM:this.o.habMao!==false&&meuP?clamp(dH*.001,-.008,.024):0,maoAgua:this.o.habMao!==false||!meuP?clamp((at.chuva-this.refChuva)*.0009,-.015,.03):0,maoLarg:meuP&&this.o.habMao!==false?clamp(1+(at.larg-this.refLarg)*.0016,.96,1.06):1,humor:1,cmdo:{ritmo:1,energia:1,postura:'neutro',ordem:'livre'},
      rival:p.piloto.rival,ultima:null,melhorV:null,melhorS:[Infinity,Infinity,Infinity],setAtual:[],tIni:0,tSet:0,marcas:[],stints:[],paradas:[],punicao:0,punPend:0,limites:0,posVolta:[],gapF:null,gapL:null,gapT:null,histV:[],
      fora:false,motivo:'',fim:null,trilho:null,garagem:false,ataques:this.cat.ataquePot?2:0,podeAsa:false,ultrap:0,erros:0,sub:0,subN:0,vmax:0,invest:null};for(const k of CAMPOS)a[k]=undefined;
    c.pneu={c:p.pneu||(this.cat.pneus[0]==='S'?(!this.semTroca&&this.rng.chance(.4)&&(this.voltas>=12||this.tipo!=='corrida'||this.vidaVoltas('S')>this.voltas*1.2)?'S':'M'):this.cat.pneus[0]),idade:0,des:[p.des||0,p.des||0],t:[80,80],voltaIni:0};
    a.passo=a.uso+a.mao+(c.perf.pot-1)*.35+(c.perf.df-1)*.4+(c.perf.mu-1); // ritmo de base do conjunto, para saber quem vale a pena segurar
    c.escDes=this.escDes*(1.45-at.pneus*.006);
    if(this.clima.agua>.12)c.pneu.c=this.melhorPneu(this.clima.agua);
    if(this.cat.eletrico){const lapE=this._energiaVolta();c.batMax=this.tipo==='corrida'?Math.max(1,this.voltas)*lapE*.94:lapE*9;c.bat=c.batMax;this.lapE=lapE}
    c.comb=this.cat.ice?(this.tipo==='corrida'?this.voltas*this._combVolta()*1.18+1.2:this._combVolta()*5):0;c.comb0=c.comb;
    if(p.comb!=null)c.comb=p.comb;
    a.plano=this._plano(a,p.estrategia);a.stints.push({c:c.pneu.c,ini:0});return a;
  }
  _combVolta(){return this.cat.consumo*this.vRef*.60}
  _energiaVolta(){return this.cat.ele*this.vRef*.40}
  melhorPneu(w){let b=null,m=0;for(const k of this.cat.pneus){const g=PNEUS[k].grip*gripAgua(k,w);if(g>m){m=g;b=k}}return b}
  vidaVoltas(k){return PNEUS[k].vida*4309/this.pista.L/this.escDes}
  _plano(a,e){ // paradas previstas [{volta, pneu}]
    if(this.tipo!=='corrida'||this.cat.semParada||this.semTroca||this.voltas<6||this.o.semParadas)return[];
    if(e)return e.map(x=>({...x}));
    const sec=this.cat.pneus.filter(k=>k!=='I'&&k!=='W'),V=this.voltas,r=this.rng,ini=a.c.pneu.c;if(!sec.includes(ini))return[];
    const f=k=>this.vidaVoltas(k);const op=[];
    for(const k of sec)if(k!==ini||!this.regraTroca){const cob=f(ini)*.9+f(k)*.95;if(cob>=V*.92)op.push([k])}
    for(const k of sec)for(const q of sec)if(k!==ini||q!==ini)op.push([k,q]);
    if(!this.regraTroca&&f(ini)>V*1.05&&!r.chance(.15))return[];
    if(!op.length)return[];const nec=op.filter(x=>x.length===1),esc=nec.length&&r.chance(.72)?r.um(nec):r.um(op.filter(x=>x.length===2).length?op.filter(x=>x.length===2):op);
    const seq=[ini,...esc],tot=seq.reduce((s,k)=>s+f(k),0);let ac=0;return esc.map((k,i)=>{ac+=f(seq[i])/tot*V;return{volta:clamp(Math.round(ac+r.faixa(-1.2,1.2)*V/40),2,V-2),pneu:k}})
  }
  slot(g){return{s:-(6+(g-1)*8),d:(g%2?1:-1)*(this.pista.meia*.5)*(this.poleLado||1)}}
  coloca(a,dist,d,v=0){const P=this.pista,p=P.pos(dist,d),c=a.c;c.x=p.x;c.z=p.z;c.th=p.th;c.vx=v;c.vy=c.r=0;c.delta=0;a.dist=dist;a.s=mod(dist,P.L);a.d=d;a.idx=P.i(dist);a.sg=d-P.amostra(P.linha,dist);a.sv=0;a.p0={x:c.x,z:c.z,th:c.th};a.salto=true}
  _grade(){for(const a of this.comps){const q=this.slot(a.grid);this.coloca(a,q.s,q.d);a.voltas=0}this.estado='luzes';this.luz=0;this.tLuz=this.t+1.2;this.apaga=this.tLuz+5+this.rng.faixa(.4,2.2);this.ordem=[...this.comps].sort((a,b)=>a.grid-b.grid);this.ordem.forEach((a,i)=>a.pos=i+1)}
  _formacao(){const L=this.pista.L;for(const a of this.comps){const q=this.slot(a.grid);this.coloca(a,q.s-L,q.d);a.paraEm=q.s}this.estado='formacao';this.t0F=this.t;this.ordem=[...this.comps].sort((a,b)=>a.grid-b.grid);this.ordem.forEach((a,i)=>a.pos=i+1);this.msg('Volta de apresentação','info')}
  vagaDe(a){return this.pista.vaga(this.vagas.indexOf(a.equipe.id),this.vagas.length)}
  _garagens(){this.estado='livre';this.tVerde=0;
    this.comps.forEach((a,i)=>{const B=this.pista.box;this.coloca(a,this.vagaDe(a)+(i%2?2.8:-2.8),B.lado*B.vaga);a.garagem=true;a.trilho={fase:'garagem'};a.saida=this.tipo==='solo'?0:this.rng.faixa(2,Math.min(70,this.duracao*.22))+i*1.5;a.tentativas=0;
      if(this.tipo==='solo'){a.garagem=false;a.trilho=null;this.coloca(a,-420,this.pista.amostra(this.pista.linha,-420),38);a.lento=null}});
    this.msg(this.tipo==='solo'?'Pista livre. Boa volta!':'Pista aberta','verde')}
  msg(txt,tipo='info',quem){const m={t:this.t,txt,tipo,quem,volta:this.voltaLider};this.msgs.push(m);this.eventos.push({ev:'msg',...m})}
  evento(ev,o){this.eventos.push({ev,t:this.t,...o})}
  dica(a,txt){this.radio(a,txt);if(a===this.meu)this.evento('dica',{id:a.id,txt})} // aviso do engenheiro: aparece na tela e some sozinho
  radio(a,txt){if(a===this.meu||a.jogador)this.msg(txt,'radio',a.id)}
  // ---------------------------------------------------------------- passo principal
  tick(){
    const k=this.simulando&&!(this.n%SALTO)?SALTO:1,dt=DT*k,C=this.comps;this.n+=k;this.t+=dt; // simulando sem mostrar, o passo é maior e o resto do modelo é o mesmo
    if(this.n%12===0){this.clima.passo(DT*12,this.t,this);this.incertezaAgua=Math.min(1,this.clima.agua*1.6);this._direcao(DT*12)}
    if(this.estado==='luzes')this._luzes();
    if(this.sc)this._safety(dt);
    for(const a of C){if(a.recolhido)continue;const c=a.c;a.p0.x=c.x;a.p0.z=c.z;a.p0.th=c.th;
      if(a.trilho)this._trilho(a,dt);
      else if(a.fora)this._encosta(a,dt);
      else if(a.perde)this._roda(a,dt);
      else this._anda(a,dt)}
    this._colisoes();
    if(this.n%6===0)this._ordena();
    if(this.n%120===0)for(const a of C)if(!a.fora){this._segundo(a)}
  }
  // ritmo de corrida: cada carro tem fases boas e ruins que duram algumas voltas, e já começa a prova numa delas
  get kOnda(){return this.cat.id==='f1'?.0026:this.cat.id==='f3'||this.cat.id==='f4'?.0045:.0036}
  _luzes(){const k=Math.floor(this.t-this.tLuz)+1;const l=clamp(k,0,5);if(l!==this.luz&&this.t<this.apaga){this.luz=l;this.evento('luz',{n:l})}
    for(const a of this.comps)if(a.modo==='manual'&&Math.abs(a.c.vx)>.6&&!a.queimou){a.queimou=true;if(this.regras.punicoes)this.punir(a,5,'queimou a largada')}
    if(this.t>=this.apaga){this.luz=0;this.estado='corrida';this.tVerde=this.t;this.evento('largada',{});this.msg(this.reinicio?'Relargada!':'Largada autorizada!','verde');
      for(const a of this.comps){if(a.fora)continue;const at=a.piloto.at;const ruim=this.rng.chance(.07),g=()=>clamp(this.rng.gauss(),-2.2,2.2);a.reacao=this.t+Math.max(.12,.451-at.larg*.003+g()*.06+(ruim?this.rng.faixa(.15,.5):0));a.traLarg=clamp(1+(at.larg-76)*.0016+g()*.05-(ruim?.12:0),.76,1.1);a.ousa=clamp(g()*.8+(at.agr-65)/45+(at.larg-72)/40,-2,2);a.frio=g()*.0055+(at.larg-75)*.00008;a.exd=null;if(a.arranque){a.reacao+=a.arranque.r;a.traLarg=clamp(a.traLarg+a.arranque.t,.72,1.22);if(a.arranque.b)a.boteAte=this.t+a.arranque.b;if(a.arranque.v)a.vai=this.t+12;a.ousa=clamp(a.ousa+a.arranque.o,-2,2.4);a.arranque=null}if(!this.reinicio){a.onda=g()*this.kOnda*1.8;a.tIni=this.t;a.tSet=this.t;a.marcas.length=0}else if(a.reinTIni)a.tIni=a.reinTIni}
    }}
  _anda(a,dt){
    const P=this.pista,c=a.c,parado=this.estado==='luzes'||(this.estado==='corrida'&&this.t<(a.reacao||0)&&a.modo!=='manual');
    c.agua=this.clima.agua;c.borracha=this.clima.borracha;c.tar=this.clima.temp;
    c.incl=P.incl[a.idx];c.energia=a.cmdo.energia;c.cuidado=RITMO[a.cmdo.ritmo].c;c.boost=0;c.bote=this.t<(a.boteAte||0)&&!this.neutra&&a.modo!=='manual'?this.cat.bote||.2:0;c.ex=(this.t<(a.exAte||0)?a.ex:0)+faseDe(this,a)+(a.modo==='manual'?a.maoM:a.mao)+a.maoAgua*Math.min(1,this.clima.agua*2); // o talento vira aderência de verdade: só pedir mais ritmo esbarra no limite do carro
    if(a.modo==='manual'&&!(parado&&this.o.travaLargada)){this.manual&&this.manual(a,dt);a.sg=a.d-P.amostra(P.linha,a.s);a.sv=0;c.cuidado=1.05;if(!this.o.ajudaAsa)gerirAsa(this,a)}
    else if(parado){const pe=a.modo==='manual'&&this.estado==='luzes'&&this.pedal?this.pedal(a,dt):-1;c.cmd.ace=pe>=0?pe:this.luz>=4?.4:0;c.cmd.fre=1;c.cmd.dir=0;if(Math.abs(c.vx)<.5){c.vx=c.vy=c.r=0;c.rpm+=(pe>=0?(.35+.52*pe+(pe>.5?.05*Math.sin(this.t*21):0))*this.cat.rpm-c.rpm:(this.luz>=4?.78:.35)*this.cat.rpm-c.rpm)*(pe>=0?.09:.05);a.v0=0;this._proj(a,dt);return}}
    else{if(dt>DT){pilotar(this,a,dt);}else if((this.n+a.i)&1){pilotar(this,a,dt*2);}c.boost=(a.cmdo.energia===2&&a.podeAsa&&this.cat.ultrapassagem)?1:0}
    if(this.estado==='formacao'){const at=this.t0F+a.grid*.45;if(this.t<at){c.cmd.ace=0;c.cmd.fre=1}
      if(a.paraEm-a.dist<.9&&c.vx<4){const q=this.slot(a.grid);if(Math.abs(c.vx)<1.2||a.paraEm-a.dist<.05){this.coloca(a,q.s,q.d);a.noSlot=true;a.trilho={fase:'slot'}}}}
    // superfície sob cada lado do carro
    const m=P.meia,sup=a.sup||(a.sup={e:1,d:1,re:0,rd:0}),i=a.idx;
    for(const l of[-1,1]){const q=a.d+l*.85,ab=Math.abs(q);let g=1,r=0;const zeb=q>0?P.zebD[i]:P.zebE[i];
      if(ab>m){if(zeb&&ab<m+1.3)g=.95;else if(P.rua||(P.noBox(a.s)&&Math.sign(q)===P.box.lado)){g=.94;r=.2}else{g=.50-.16*this.clima.agua;r=2.4}}
      if(l<0){sup.e=g;sup.re=r}else{sup.d=g;sup.rd=r}}
    a.naZebra=Math.abs(a.d)>m-.7&&(a.d>0?P.zebD[i]:P.zebE[i]);
    if(a.naZebra&&c.vx>25)a.esforco=(a.esforco||0)+dt*.6;
    const vA=c.vx;c.passo(dt,sup);if(this.estado==='corrida'&&a.traLarg&&this.t-this.tVerde<TRA&&c.vx>vA)c.vx=vA+(c.vx-vA)*(a.modo==='manual'?a.maoLarg:a.traLarg); // cada um traciona de um jeito na largada
    this._proj(a,dt);this._muro(a,dt);
    if(c.vx>a.vmax)a.vmax=c.vx;
    if(Math.abs(c.ay)>12&&c.vx>20&&this.n%4===0){a.sub+=Math.abs(c.af||0)-Math.abs(c.ar||0);a.subN++}
    // entrada nos boxes: passa a andar no trilho do limitador
    const r=P.sRel(a.s),B=P.box;
    if(r>=B.mIni&&r<B.mIni+8&&a.d*B.lado>P.meia+.6&&this.estado!=='luzes'&&this.estado!=='formacao'&&!a.saindoBox&&!(a.modo==='manual'&&!a.pedido&&!(a.punPend>0)&&this.t-(a.tToque??-9)<2.5))this._entraBox(a); // no Manual, quem foi empurrado para a entrada dos boxes sem ter pedido continua na corrida
  }
  _proj(a,dt){const P=this.pista,c=a.c,p=P.projeta(c.x,c.z,a.idx);a.idx=p.i;let ds=p.s-a.s;if(ds>P.L/2)ds-=P.L;else if(ds<-P.L/2)ds+=P.L;const d0=a.dist;a.dist+=ds;a.s=p.s;a.d=p.d;this._crono(a,d0,a.dist,dt)}
  _crono(a,d0,d1,dt){ // cruzamentos com interpolação dentro do passo
    if(d1<=d0||this.estado==='formacao'||this.estado==='luzes')return;const L=this.pista.L,tq=x=>this.t-dt*(d1-x)/(d1-d0);
    const m0=Math.floor(d0/MARCA),m1=Math.floor(d1/MARCA);if(m1>m0)for(let k=m0+1;k<=m1;k++)if(k>=0&&a.marcas[k]===undefined)a.marcas[k]=tq(k*MARCA);
    const v=Math.floor(d0/L);
    for(let k=0;k<2;k++){const x=v*L+this.setores[k];if(d0<x&&d1>=x&&a.setAtual.length===k){const t=tq(x);if(v>=0||0){a.setAtual.push(t-a.tSet);a.tSet=t;this._setor(a,k,a.setAtual[k])}}}
    const v1=Math.floor(d1/L);if(v1>v&&v1>(a.vmaxL??-1)){this._volta(a,tq(v1*L),v1)}
  }
  _setor(a,k,t){a.uSet=a.uSet||[];if(k===0){a.setAnt=a.uSet;a.uSet=[]}a.uSet[k]=t;if(a.volInv)return;if(t<a.melhorS[k])a.melhorS[k]=t;if(t<this.melhor.setor[k])this.melhor.setor[k]=t}
  _volta(a,t,v1){
    a.vmaxL=v1;if(this.tipo!=='corrida'&&a.trilho)return;
    if(v1===0||(this.tipo!=='corrida'&&a.aquec)){a.aquec=false;if(this.tipo!=='corrida'){a.tIni=a.tSet=t;a.setAtual=[];a.volInv=false;if(a.lento==='saida'||a.modo==='manual'){a.lento=null;a.naVolta=true}}return}
    const T=t-a.tIni,comp=a.setAtual.length===2;
    if(comp){const s3=t-a.tSet;this._setor(a,2,s3);
      const val=!a.volInv&&!a.lentaV;a.ultima=T;a.histV.push({v:v1,t:T,s:[...a.setAtual,s3],p:a.c.pneu.c,inv:!val,box:!!a.volBox});
      if(!a.volInv&&(a.melhorV==null||T<a.melhorV)){a.melhorV=T;a.tMelhor=this.t;a.setMelhor=[...a.setAtual,s3];
        if(T<this.melhor.volta){this.melhor.volta=T;this.melhor.quem=a.id;if(v1>1||this.tipo!=='corrida')this.msg(`Volta mais rápida: ${a.piloto.sigla} ${tempoStr(T)}`,'roxo',a.id);this.evento('melhorVolta',{id:a.id,tempo:T})}}
      this.evento('volta',{id:a.id,n:v1,tempo:T,val})}
    a.volBox=false;a.volInv=false;a.setAtual=[];a.tIni=a.tSet=t;a.c.pneu.idade++;
    a.onda=(a.onda||0)*.85+clamp(this.rng.gauss(),-2.2,2.2)*this.kOnda;a.humor=1+this.rng.gauss()*(1-a.piloto.at.cons/100)*.012+(this.tipo==='corrida'?a.onda:0);
    if(this.tipo==='corrida'){
      a.voltas=v1;if(v1>this.voltaLider){this.voltaLider=v1;if(this.voltas&&v1===this.voltas-1){this.msg('Última volta','info');const b=this.ordem.find(b=>b!==a&&b.pos===2&&!b.fora),g=b?this.intervalo(a,b):null;this.evento('ultimaVolta',{id:a.id,id2:b?.id,dif:g==null?null:Math.abs(g)})}}
      if(this.bandeirada==null&&v1>=this.voltas&&!this.o.infinita){this.bandeirada=t;this.estado='final';this.msg(`Bandeirada! ${a.piloto.nome} cruza em primeiro`,'final',a.id);this.evento('bandeirada',{id:a.id})}
      if(this.bandeirada!=null&&!a.fim){a.fim={t,tBruto:t-this.tVerde0(),voltas:v1};this.chegada.push(a.id);if(this.regraTroca&&!this.choveu&&new Set(a.stints.map(s=>s.c)).size<2){this.punir(a,30,'não usou dois compostos')}}
    }else{
      // com tempo no relógio, emenda outra volta rápida: no treino até três, na classificação quando o trânsito estragou a primeira
      if(a.naVolta&&a.modo!=='manual'&&this.t<this.duracao&&(a.giros=(a.giros||0)+1)<(this.tipo==='treino'?3:T>this.melhor.volta*1.006&&(a.tentativas>1||this.duracao-this.t<this.vRef*3.1)?3:1)){return}
      if(a.naVolta){a.giros=0;a.naVolta=false;a.tentativas++;a.lento='retorno';a.pedido=a.pedido||a.c.pneu.c;if(a.modo!=='auto'&&this.t<this.duracao){a.lento=a.modo==='manual'?null:'retorno'}if(a.modo==='manual'){a.pedido=null;a.lento=null;a.naVolta=this.t<this.duracao}}
      if(this.tipo==='solo'){a.lento=null;a.pedido=null}}
  }
  tVerde0(){return this.tInicio??(this.tInicio=this.tVerde)}
  // ---------------------------------------------------------------- muros e batidas
  _muro(a){const P=this.pista,c=a.c,i=a.idx,r=P.sRel(a.s),B=P.box;let e=P.muroE[i]+1,d=P.muroD[i]-1;
    if(r>B.mIni+(a.pedido?9:-4)&&r<B.mFim+4){if(B.lado<0){if(a.d>-(B.muro)-.2)e=-B.muro+1}else if(a.d<B.muro+.2)d=B.muro-1}
    if(a.d>=e&&a.d<=d)return;const l=a.d>d?1:-1,lim=l>0?d:e,t=P.th[i],nx=-Math.sin(t)*l,nz=Math.cos(t)*l,pen=Math.abs(a.d-lim);
    c.x-=nx*pen;c.z-=nz*pen;a.d=lim;const co=Math.cos(c.th),si=Math.sin(c.th);let wx=c.vx*co-c.vy*si,wz=c.vx*si+c.vy*co;const vn=wx*nx+wz*nz;
    if(vn>0){wx-=nx*vn*1.25;wz-=nz*vn*1.25;const f=1-Math.min(.25,vn*.02+.004);wx*=f;wz*=f;c.vx=wx*co+wz*si;c.vy=-wx*si+wz*co;
      const er=ang(c.th-t-(Math.abs(ang(c.th-t))>Math.PI/2?Math.PI:0));c.r=c.r*.6-er*Math.min(4,vn*.4);
      if(vn>2.2){const f=this.regras.danos*(vn-2)*.02;const frente=Math.cos(ang(c.th-t))*0+Math.abs(Math.sin(er))>.35;c.dano[frente?'frente':'lado']+=f*(frente?1:.8);if(!frente)c.dano.traseira+=f*.35;this._limDano(a);
        a.fBat=Math.max(vn,(a.fBat||0)*.5);this.evento('batida',{id:a.id,f:vn,x:c.x,z:c.z});if(vn>7)this.msg(`${a.piloto.sigla} bate no muro (${P.local(a.s)})`,'alerta',a.id);if(c.danoTotal>.66||vn>24)this.abandona(a,'batida')}}
  }
  _limDano(a){const d=a.c.dano;for(const k in d)d[k]=clamp(d[k],0,1)}
  _colisoes(){const C=this.comps,n=C.length,L=this.pista.L;
    for(let i=0;i<n;i++){const a=C[i];if(a.recolhido||a.garagem)continue;for(let j=i+1;j<n;j++){const b=C[j];if(b.recolhido||b.garagem)continue;
      const X=b.c.x-a.c.x,Z=b.c.z-a.c.z;if(X*X+Z*Z>36)continue;if(this.pista.cruz.length){const g=Math.abs(a.s-b.s);if(Math.min(g,L-g)>80)continue}if((a.trilho||b.trilho)||this.tipo!=='corrida'&&a.modo!=='manual'&&b.modo!=='manual'&&!!a.lento!==!!b.lento)continue;this._toca(a,b)}}}
  _toca(a,b){const A=a.c,B=b.c,ca=Math.cos(A.th),sa=Math.sin(A.th),cb=Math.cos(B.th),sb=Math.sin(B.th);let m=0,bx,bz,px,pz;const R=1.86;
    for(const p of[-1.8,0,1.8])for(const q of[-1.8,0,1.8]){const ax=A.x+ca*p,az=A.z+sa*p,dx=B.x+cb*q-ax,dz=B.z+sb*q-az,D=Math.hypot(dx,dz)||.01,o=R-D;if(o>m){m=o;bx=dx/D;bz=dz/D;px=ax+dx/2;pz=az+dz/2}}
    if(m<=0)return;A.x-=bx*m*.5;A.z-=bz*m*.5;B.x+=bx*m*.5;B.z+=bz*m*.5;
    const vel=(c,co,si,rx,rz)=>[c.vx*co-c.vy*si-c.r*rz,c.vx*si+c.vy*co+c.r*rx];const ra=[px-A.x,pz-A.z],rb=[px-B.x,pz-B.z];
    const va=vel(A,ca,sa,...ra),vb=vel(B,cb,sb,...rb),vn=(va[0]-vb[0])*bx+(va[1]-vb[1])*bz;if(vn<=0)return;
    const xa=ra[0]*bz-ra[1]*bx,xb=rb[0]*bz-rb[1]*bx,J=1.12*vn/(1/A.massa+1/B.massa+xa*xa/A.Iz*.4+xb*xb/B.Iz*.4);
    const ap=(c,co,si,s,x)=>{const wx=-s*J*bx/c.massa,wz=-s*J*bz/c.massa;c.vx+=wx*co+wz*si;c.vy+=-wx*si+wz*co;c.r-=s*J*x/c.Iz*.4};ap(A,ca,sa,1,xa);ap(B,cb,sb,-1,xb);
    // encostada leve de roda com roda não estraga o carro; antes, a soma delas na primeira volta tirava 10% da asa de meio grid e espalhava a corrida
    if(vn>1.6){const D=this.regras.danos*(this.tipo==='corrida'?1:.3)*Math.max(0,vn-5.5)*.02;const parte=(c,co,si,r)=>{const f=r[0]*co+r[1]*si;return f>1.1?'frente':f<-1.1?'traseira':'lado'};const pa=parte(A,ca,sa,ra),pb=parte(B,cb,sb,rb);
      A.dano[pa]+=D*(pa==='lado'?.5:1);B.dano[pb]+=D*(pb==='lado'?.5:.8);this._limDano(a);this._limDano(b);a.fBat=Math.max(vn,(a.fBat||0)*.5);b.fBat=Math.max(vn,(b.fBat||0)*.5);this.evento('batida',{id:a.id,id2:b.id,f:vn,x:px,z:pz});
      if(vn>3.2&&(this.dbgT&&this.dbgT(a,b,vn,pa,pb),1)&&this.t-(a.tToque||-9)>6&&this.t-(b.tToque||-9)>6){a.tToque=b.tToque=this.t;a.tocou=b.id;b.tocou=a.id;if(this.rivalId&&(a===this.meu&&b.id===this.rivalId||b===this.meu&&a.id===this.rivalId)){this.meu.toqRiv=(this.meu.toqRiv||0)+1;this.evento('rival',{id:a.id})}this.msg(`Toque entre ${a.piloto.sigla} e ${b.piloto.sigla} (${this.pista.local(a.s)})`,'alerta',a.id);
        const culp=pa==='frente'&&pb!=='frente'?a:pb==='frente'&&pa!=='frente'?b:null;if(this.regras.punicoes&&this.estado==='corrida'&&vn>4.2){const inv={a,b,culp,t:this.t+this.rng.faixa(14,30),f:vn};(this.invs=this.invs||[]).push(inv);a.invest=b.invest=inv;this.msg(`Incidente ${a.piloto.sigla} e ${b.piloto.sigla} sob investigação`,'info')}}
      for(const q of[a,b])if(q.c.danoTotal>.66)this.abandona(q,'batida')}
  }
  punir(a,s,motivo){a.lic=(a.lic||0)+(/toque/.test(motivo)?s>=10?3:2:/limites/.test(motivo)?1:0);a.punPend+=s;a.punicao+=s;this.msg(`${a.piloto.sigla}: punição de ${s} s, ${motivo}`,'punicao',a.id)}
  abandona(a,motivo){if(a.fora||a.fim)return;a.fora=true;a.perde=null;a.motivo=motivo;a.fBat=motivo==='batida'?Math.max(a.fBat||0,6):0;a.tFora=this.t;a.distFora=a.dist;if(a===this.meu&&a.modo==='manual')this.evento('perdeuControle',{});
    this.msg(`${a.piloto.nome} abandona: ${motivo}`,'alerta',a.id);this.evento('abandono',{id:a.id,motivo,local:this.pista.local(a.s),volta:Math.max(1,a.voltas+1),com:this.t-(a.tToque||-99)<6?a.tocou||null:null});if(this.estado==='corrida')this._avaliaNeutra(a,motivo)}
  // carro parado: bandeira amarela na hora e, alguns segundos depois, a direção de prova decide se neutraliza
  _avaliaNeutra(a,motivo){const P=this.pista,rest=this.voltas-this.voltaLider;this.nFora=(this.nFora||[]).filter(t=>this.t-t<25);this.nFora.push(this.t);
    this.amarela(a.s,14+this.rng.faixa(0,8));if(!this.regras.sc||this.neutra||rest<2||this.dirSC)return;
    if(this.nFora.length>=4&&rest>3){this._vermelha('vários carros parados na pista');return}
    const bat=motivo==='batida',r=this.rng.n(),f=(P.rua?1.2:1)*(this.nFora.length>1?1.25:1),q=(bat?.62:motivo==='rodada'?.42:.2)*f,v=bat?.25:.26;
    if(r<q+v)this.dirSC={t:this.t+this.rng.faixa(4,8),tipo:r<q?'sc':'vsc',id:a.id,motivo,local:P.local(a.s),s:a.s}}
  _neutraliza(q){this.causa=q;q.volta=this.voltaLider;if(q.tipo==='sc')this._chamaSC(q.local);else{this.neutra='vsc';this.tNeutra=this.t+this.rng.faixa(22,42);this.msg('Safety car virtual acionado','sc');this.evento('sc',{tipo:'vsc'})}}
  // perda de controle: o carro roda de verdade, e o que vier (muro, brita, outro carro) sai da física
  _perdeControle(a){const l=this.rng.chance(.5)?1:-1,v=a.c.vx;a.perde={ate:this.t+this.rng.faixa(3,4.2),l,s:a.s};a.c.r+=l*this.rng.faixa(1.6,2.8);a.c.vy-=l*v*.09;this.msg(`${a.piloto.sigla} perde o controle (${this.pista.local(a.s)})`,'alerta',a.id)}
  _roda(a,dt){const c=a.c;c.cmd.ace=0;c.cmd.fre=c.vx>30?.12:.4;c.cmd.dir=a.perde.l*.12;const s=a.sup||{e:1,d:1,re:0,rd:0};c.tc=c.abs=true;c.passo(dt,s);this._projSem(a);this._muro(a);
    if(!a.fora&&(this.t>a.perde.ate||Math.hypot(c.vx,c.vy)<1.5)){const bateu=c.danoTotal>.12||a.fBat>3;a.perde=null;this.abandona(a,bateu?'batida':'rodada')}}
  _acidentes(a,dt){if(this.tipo!=='corrida'||this.estado!=='corrida'||!this.regras.falhas||!this.regras.danos||a.modo==='manual'||a.perde||a.trilho||this.neutra||a.c.vx<28||this.voltas<4)return;
    const at=a.piloto.at,meu=a===this.meu,ini=this.voltaLider<1&&this.t-this.tVerde>6?2.2:1,perto=a.gapT!=null&&a.gapT<.6||a.gapF!=null&&a.gapF<.5?1.7:.8,agua=1+Math.min(1,this.clima.agua*1.6)*(1.4-at.chuva/100);
    const f=clamp((100-at.cons)/17,.45,1.8)*ini*perto*agua*(this.pista.rua?1.25:1)*[.6,1,1.25,1.7][a.cmdo.ritmo]*(meu?.4:1);if(this.rng.n()<this.taxaAc*f*dt)this._perdeControle(a)}
  amarela(s,dur){const P=this.pista,k=s<this.setores[0]?0:s<this.setores[1]?1:2;const x=this.amarelas.find(q=>q.k===k);if(x)x.ate=Math.max(x.ate,this.t+dur);else{this.amarelas.push({k,s,ate:this.t+dur});this.msg(`Bandeira amarela no setor ${k+1}`,'amarela')}}
  amarelaEm(s){if(!this.amarelas.length)return false;const L=this.pista.L;for(const q of this.amarelas){const g=mod(q.s-s,L);if(g<220||g>L-60)return true}return false}
  _encosta(a,dt){const c=a.c,P=this.pista;const l=a.d>=0?1:-1;c.cmd.ace=0;c.cmd.fre=c.vx>12?.25:.7;const al=l*(P.meia+3.2);const u=clamp((al-a.d)*.03,-.2,.2);
    c.cmd.dir=clamp(ang(P.dir(a.s)+u-c.th),-.3,.3);if(Math.abs(c.vx)<.3){c.vx=c.vy=c.r=0}else{const s=a.sup||{e:1,d:1,re:0,rd:0};c.tc=c.abs=true;c.passo(dt,s)}this._projSem(a);this._muro(a);
    const lim=this.neutra==='sc'?14:20;if(c.vx<.5&&this.t-a.tFora>lim)a.recolhido=true;if(this.t-a.tFora>45)a.recolhido=true}
  _projSem(a){const p=this.pista.projeta(a.c.x,a.c.z,a.idx);a.idx=p.i;a.s=p.s;a.d=p.d}
  resgata(a){const P=this.pista;if(a.c.danoTotal>.4){this.abandona(a,'danos');return}let d=P.amostra(P.linha,a.s);this.coloca(a,a.dist,d,6);a.c.marcha=1;this.msg(`${a.piloto.sigla} é ajudado pelos fiscais`,'info',a.id)}
  // ---------------------------------------------------------------- boxes
  podeBox(a){return !!a.pedido&&!a.fim&&!(this.cat.semParada&&this.tipo==='corrida'&&a.c.danoTotal<.15&&!this.choveu)}
  _entraBox(a){const c=a.c;a.trilho={fase:'entra',dl:a.d};a.volBox=true;a.man=null;
    if(c.vx>this.pista.box.limite+(a.modo==='manual'?2.5:6)&&this.tipo==='corrida'&&this.regras.punicoes)this.punir(a,5,'excesso de velocidade nos boxes');
    if(!a.pedido){a.trilho.passa=!(a.punPend>0||a.modo==='manual');a.pedido=a.proxPneu||this.escolhePneu(a)}
    this.evento('box',{id:a.id})}
  escolhePneu(a){const w=this.clima.agua+this.clima.tendencia*.18;if(w>.1){const k=this.melhorPneu(clamp(w,0,1));return k}
    const sec=this.cat.pneus.filter(k=>k!=='I'&&k!=='W'),rest=this.voltas-a.voltas;const usados=new Set(a.stints.map(s=>s.c));
    let ok=sec.filter(k=>this.vidaVoltas(k)*1.02>=rest);if(this.regraTroca&&usados.size<2)ok=ok.filter(k=>!usados.has(k));
    if(ok.length)return ok[0];const r=sec.filter(k=>!(this.regraTroca&&usados.size<2&&usados.has(k)));return r[r.length-1]||sec[sec.length-1]}
  tempoParada(a,novo){const c=a.c;let t=this.cat.troca*(a.equipe.box??1)*(1+Math.abs(this.rng.gauss())*.09);if(this.rng.chance(.035)){t+=this.rng.faixa(1.5,5);a.lentaParada=true}else a.lentaParada=false;
    const cons=c.dano.frente>.2?4.5:0;return t+cons+(c.dano.traseira>.3?4:0)}
  _trilho(a,dt){
    const P=this.pista,B=P.box,c=a.c,T=a.trilho,L=P.L;c.agua=this.clima.agua;c.cmd.dir=0;
    if(T.fase==='slot'||T.fase==='garagem'){c.vx=0;c.cmd.ace=0;c.rpm+=(this.cat.rpm*.34-c.rpm)*.02;
      if(T.fase==='garagem'){for(let e=0;e<2;e++)c.pneu.t[e]+=(82-c.pneu.t[e])*dt*.1;
        if(a.saida!=null&&this.t>a.saida&&this.t<this.duracao-this.vRef*1.35){const cr=this.comps.some(b=>b!==a&&b.trilho&&!b.garagem&&Math.abs(b.s-a.s)<16);if(!cr){a.garagem=false;a.saida=null;T.fase='sai';a.lento='saida';a.aquec=true;c.pneu={c:this.o.pneuQuali||a.pneuProx||(this.clima.agua>.1?this.melhorPneu(this.clima.agua):this.cat.pneus[0]),idade:0,des:[0,0],t:[82,82],voltaIni:a.voltas};c.bat=c.batMax;c.comb=this._combVolta()*5}}}
      return}
    const vg=this.vagaDe(a),r=P.sRel(a.s);let va=B.limite,dAlvo=B.lado*B.faixa;
    if(T.fase==='entra'&&!T.passa){let dist=vg-r;const oc=this.comps.find(b=>b!==a&&b.trilho&&b.equipe.id===a.equipe.id&&b.trilho.fase==='para');if(oc&&this.tipo==='corrida')dist-=6.5;
      if(dist<26)dAlvo=B.lado*(oc?lerp(B.faixa,B.vaga,.6):B.vaga);va=Math.min(va,Math.sqrt(2*8*Math.max(0,dist)));
      if(dist<.12&&!oc){c.vx=0;T.fase='para';a.chegouBox=this.t;
        if(this.tipo!=='corrida'){a.garagem=true;T.fase='garagem';a.lento=null;a.pedido=null;const q=this.t+this.rng.faixa(15,45);a.saida=(a.tentativas<3||this.tipo==='treino')?q:null;c.dano={frente:0,traseira:0,lado:0};return}
        const tp=this.tempoParada(a);T.serv=tp;T.pun=a.punPend;T.ate=this.t+tp+a.punPend;a.punicao-=a.punPend;a.punPend=0;if(this.boxMao&&a===this.meu&&a.modo==='manual'){T.mao=true;T.ini=this.t+T.pun;T.base=tp;T.prog=0;T.forca=0;T.toques=0}this.evento('parou',{id:a.id})}}
    if(T.fase==='para'){c.vx=0;
      // parada na mão: cada toque dá força à equipe, e a força decide a velocidade da troca
      if(T.mao&&this.t>=T.ini){T.forca=Math.max(0,T.forca-T.forca*1.15*dt);const v=lerp(1/1.45,1/.7,Math.min(1,T.forca))/T.base;T.prog=Math.min(1,T.prog+v*dt);T.serv=this.t-T.ini+(1-T.prog)/v;T.ate=T.ini+T.serv;if(T.prog>=1)T.ate=this.t}
      if(this.t>=T.ate){const novo=a.pedido;a.paradas.push({volta:Math.max(1,Math.floor(a.dist/L)+1),tempo:T.serv,pun:T.pun,...(T.mao?{base:T.base,toques:T.toques}:{}),de:c.pneu.c,para:novo,pos:a.pos,prev:this.previsao(a).pos});
          c.pneu={c:novo,idade:0,des:[0,0],t:[78,78],voltaIni:a.voltas};a.stints.push({c:novo,ini:Math.floor(a.dist/L)+1});if(c.dano.frente>.2)c.dano.frente=0;c.dano.traseira*=.35;c.dano.lado*=.5;
          a.pedido=null;a.proxPneu=null;a.plano=a.plano.filter(q=>q.volta>a.voltas+2);if(a.planoBox)a.planoBox=null;T.fase='sai';this.msg(`${a.piloto.sigla} para ${T.serv.toFixed(1)} s: ${PNEUS[novo].nome}`,'box',a.id);this.evento('saiu',{id:a.id})}
      return}
    if(T.fase==='sai'){const f=r-vg;if(f<9)dAlvo=B.lado*lerp(B.vaga,B.faixa,suave(0,9,f))}
    for(const b of this.comps){if(b===a||!b.trilho||b.garagem||b.trilho.fase==='para')continue;let g=b.s-a.s;if(g>L/2)g-=L;else if(g<-L/2)g+=L;if(g>0&&g<22&&Math.abs(b.d-a.d)<2.4)va=Math.min(va,Math.max(0,b.c.vx+(g-7.5)*.9))}
    const ac=clamp((va-c.vx)*8,-22,9);c.vx=Math.max(0,c.vx+ac*dt);c.vy=0;c.r=0;c.cmd.ace=ac>1?.5:.15;c.cmd.fre=ac<-3?.4:0;c.ax=ac;c.ay=0;c.asaAberta=0;
    const rate=clamp((dAlvo-a.d)*1.6,-c.vx*.28,c.vx*.28);const nd=a.d+rate*dt,ns=a.s+c.vx*dt/Math.max(.6,1-P.k[a.idx]*a.d);
    const p=P.pos(ns,nd);c.x=p.x;c.z=p.z;c.th=p.th+Math.atan2(rate,Math.max(3,c.vx))*(c.vx>1?1:0);c.delta=clamp((dAlvo-a.d)*.05,-.2,.2);c.rpm+=(Math.max(.35,c.vx/ (this.cat.marchas[1]?this.cat.marchas[1]/3.6:60))*this.cat.rpm-c.rpm)*.1;c.marcha=c.vx>1?Math.min(2,this.cat.marchas.length):1;
    const d0=a.dist;a.dist+=ns-a.s;a.s=mod(ns,L);a.d=nd;a.idx=P.i(ns);this._crono(a,d0,a.dist,dt);
    if(r>=B.mFim-1&&r<B.mFim+30){a.trilho=null;a.saindoBox=true;a.sg=a.d-P.amostra(P.linha,a.s);a.sv=0;a.idx=P.projeta(c.x,c.z).i}
  }
  // um toque da pessoa durante a troca; devolve se valeu
  toqueBox(){const T=this.meu?.trilho;if(!T?.mao||T.fase!=='para'||this.t<T.ini||T.prog>=1)return false;if(T.ult!=null&&this.t-T.ult<.045)return false;T.ult=this.t;T.toques++;T.forca=Math.min(1.1,T.forca+.17);return true}
  perdaBox(){const B=this.pista.box,vm=this.pista.L/this.vRef*1.15;return B.comp/B.limite-B.comp/vm+this.cat.troca+1.5}
  previsao(a){const p=this.perdaBox();const f=this.neutra==='sc'?.55:this.neutra?.65:1;let pos=1;for(const b of this.ordem){if(b===a||b.fora)continue;const g=this.intervalo(b,a);if(b.pos<a.pos||(g!=null&&g<p*f&&!b.trilho))pos++}return{pos,perda:p*f}}
  // ---------------------------------------------------------------- classificação e diferenças
  intervalo(a,b){ // quanto a está atrás de b (s); negativo se à frente
    if(!a.marcas.length||!b.marcas.length)return null;const k=Math.min(a.marcas.length,b.marcas.length)-1;if(k<0)return null;let ta=a.marcas[k],tb=b.marcas[k];if(ta===undefined||tb===undefined)return null;return ta-tb}
  _ordena(){
    const C=this.ordem;
    if(this.tipo!=='corrida'){C.sort((a,b)=>(a.melhorV??1e9)-(b.melhorV??1e9)||(a.tMelhor||0)-(b.tMelhor||0)||a.i-b.i);C.forEach((a,i)=>a.pos=i+1);
      const l=C[0].melhorV;C.forEach((a,i)=>{a.gapL=a.melhorV!=null&&i?a.melhorV-l:null;a.gapF=i&&a.melhorV!=null?a.melhorV-C[i-1].melhorV:null});return}
    if(this.estado==='luzes'||this.estado==='formacao')return;
    C.sort((a,b)=>{const fa=a.fora&&!a.fim,fb=b.fora&&!b.fim;if(fa!==fb)return fa?1:-1;if(fa&&fb)return b.distFora-a.distFora;
      if(a.fim&&b.fim)return b.fim.voltas-a.fim.voltas||(a.fim.t+a.punicao)-(b.fim.t+b.punicao);if(a.fim||b.fim){const x=a.fim?a.fim.voltas*this.pista.L+1e4:a.dist,y=b.fim?b.fim.voltas*this.pista.L+1e4:b.dist;return y-x}return b.dist-a.dist});
    for(let i=0;i<C.length;i++){const a=C[i];if(a.pos!==i+1&&!a.fora&&this.estado==='corrida'){if(a.pos>i+1&&!a.trilho&&this.t-this.tVerde>12){const b=C[i+1];if(b&&!b.trilho&&!b.fora&&b.pos===i+1&&!this.neutra){a.ultrap++;b.troco=this.t+25;b.trocoEm=a.id;this.evento('ultrap',{id:a.id,sobre:b.id,pos:i+1});if(i<3||a===this.meu||b===this.meu)this.msg(`${a.piloto.sigla} passa ${b.piloto.sigla} e assume o ${i+1}º lugar`,'info',a.id)}}}a.pos=i+1}
    const l=C[0];for(let i=0;i<C.length;i++){const a=C[i],f=C[i-1];
      if(a.fora){a.gapL=a.gapF=null;continue}
      if(a.fim&&l.fim){a.gapVoltas=l.fim.voltas-a.fim.voltas;a.gapL=(a.fim.t+a.punicao)-(l.fim.t+l.punicao);a.gapF=f&&f.fim?(a.fim.t+a.punicao)-(f.fim.t+f.punicao):null}
      else{a.gapL=i?this.intervalo(a,l):null;a.gapF=i?this.intervalo(a,f):null;a.gapVoltas=l.fim?0:Math.max(0,Math.floor((l.dist-a.dist)/this.pista.L))}
      const t=C[i+1];a.gapT=t&&!t.fora?this.intervalo(t,a):null}
    if(this.voltaLider>this.historico.length){this.historico.push(Object.fromEntries(C.map(a=>[a.id,a.pos])))}
  }
  ordemEquipe(a,b){return a.equipe.id===b.equipe.id&&this.voltas>0&&this.tipo==='corrida'&&(a.cmdo.ordem==='manter'||b.cmdo.ordem==='manter')}
  // ---------------------------------------------------------------- direção de prova
  _direcao(dt){
    for(let i=this.amarelas.length-1;i>=0;i--)if(this.t>this.amarelas[i].ate){const k=this.amarelas[i].k;this.amarelas.splice(i,1);if(!this.neutra)this.msg(`Setor ${k+1} liberado`,'verde')}
    if(this.estado==='formacao'){if(this.comps.every(a=>a.noSlot||a.fora)){for(const a of this.comps){a.trilho=null;a.paraEm=null}this.regras.formacao=false;this.estado='luzes';this.luz=0;this.tLuz=this.t+2;this.apaga=this.tLuz+5+this.rng.faixa(.4,2.2)}else if(this.t-this.t0F>this.vRef*2.6){for(const a of this.comps){a.trilho=null;a.paraEm=null}this._grade()}}
    if(this.invs)for(let i=this.invs.length-1;i>=0;i--){const q=this.invs[i];if(this.t<q.t)continue;this.invs.splice(i,1);q.a.invest=q.b.invest=null;
      if(q.culp&&!q.culp.fora&&this.rng.n()<.3+q.f*.05)this.punir(q.culp,q.f>8?10:5,`causou o toque com ${(q.culp===q.a?q.b:q.a).piloto.sigla}`);else this.msg(`${q.a.piloto.sigla} e ${q.b.piloto.sigla}: sem punição`,'info')}
    if(this.dirSC&&this.t>this.dirSC.t){const q=this.dirSC;this.dirSC=null;if(!this.neutra&&this.estado==='corrida'&&this.voltas-this.voltaLider>1)this._neutraliza(q)}
    if(this.neutra==='vsc'&&this.t>this.tNeutra){this.neutra=null;this.msg('Fim do safety car virtual','verde');this.evento('verde',{})}
    if(this.neutra==='vermelha')this._faseVermelha();
    if(this.estado==='corrida'&&!this.neutra&&this.regras.sc&&this.clima.agua>.93&&this.clima.chuva>.85&&!this.jaVerm&&this.voltas-this.voltaLider>3){this.jaVerm=true;this._vermelha('chuva forte')}
    if(this.clima.agua>.15)this.choveu=true;
    const L=this.pista.L;
    for(const a of this.comps){if(a.fora||a.garagem)continue;const c=a.c;if(this.tipo==='corrida'&&this.estado==='corrida'&&!this.neutra&&a.modo!=='manual'&&!a.trilho)tentaBote(this,a);
      // vácuo, ar sujo e zona de asa
      let vac=0,suj=0,sb=null;if(!a.trilho)for(const b of this.comps){if(b===a||b.recolhido||b.trilho)continue;let g=b.s-a.s;if(g<-L/2)g+=L;if(g>4&&g<90){const l=Math.abs(b.d-a.d),w=Math.exp(-g/40)*clamp(1.5-l/2.6,0,1)*clamp(b.c.vx/60,0,1);if(w>vac)vac=w;const q=Math.exp(-g/26)*clamp(1.5-l/3,0,1);if(q>suj){suj=q;sb=b}}}if(sb)suj*=1-clamp((a.passo-sb.passo)*16,0,.45)
      c.vacuo+=(vac-c.vacuo)*.3;c.arSujo+=(suj-c.arSujo)*.3;
      a.podeAsa=(a.gapF!=null&&a.gapF<1&&this.voltaLider>=1&&!this.neutra&&this.tipo==='corrida')||(this.tipo!=='corrida');
      if(c.ataque>0){c.ataque-=dt;if(c.ataque<=0)this.radio(a,'Modo de ataque encerrado.')}
      if(this.zonaAtq&&a.querAtaque){let g=Math.abs(this.pista.sRel(this.zonaAtq.s-a.s));if(g<16&&Math.abs(a.d-this.zonaAtq.d)<1.7){c.ataque=clamp(this.durEst*.09,30,240);a.ataques--;a.querAtaque=false;this.msg(`${a.piloto.sigla} ativa o modo de ataque`,'info',a.id)}}
      // limites de pista
      const fora=Math.abs(a.d)>this.pista.meia+1.15&&!a.trilho&&!a.saindoBox&&!((this.pista.noBox(a.s)||this.pista.noBox(a.s-40)||this.pista.noBox(a.s+30))&&Math.sign(a.d)===this.pista.box.lado);
      if(fora&&!a.foraP&&c.vx>15&&this.estado!=='formacao'){a.foraP=true;this.dbgF&&this.dbgF(a);a.volInv=this.tipo!=='corrida'||a.volInv;a.limites++;if(this.tipo!=='corrida')this.evento('limite',{id:a.id});
        if(this.tipo==='corrida'&&this.regras.punicoes&&this.estado==='corrida'&&!this.pista.rua){if(a.limites===3)this.msg(`${a.piloto.sigla}: aviso por limites de pista`,'info',a.id);if(a.limites>=4&&a.limites%2===0)this.punir(a,5,'limites de pista')}}
      if(!fora&&a.foraP&&Math.abs(a.d)<this.pista.meia)a.foraP=false;
      // carro lento ou parado gera amarela
      if(this.estado==='corrida'&&this.t-this.tVerde>10&&!a.trilho&&c.vx<9&&!this.neutra){a.tLento=(a.tLento||0)+dt;if(a.tLento>1.6)this.amarela(a.s,5)}else a.tLento=0;
      // falhas mecânicas
      this._falhas(a,dt);this._acidentes(a,dt);
      // erros humanos na freada
      if(a.modo!=='manual'&&!a.trilho&&(this.estado==='corrida'||this.estado==='livre')&&!this.neutra){const v0=this.pf.v(a.s,.95),v1=this.pf.v(a.s+c.vx*.9+8,.95);if(v0-v1>9&&!a.emFreada){a.emFreada=true;
          const at=a.piloto.at,rf=this.voltas&&this.voltas-a.voltas<=2,p=.0016+(1-at.cons/100)*.011*a.est.freia*(1+.5*(a.cmdo.ritmo-1))*(a.gapT!=null&&a.gapT<.7?1+a.est.res*(rf?.8:.5):1)*(1+this.clima.agua*1.6*(1.2-at.chuva/100))*(Math.max(...c.pneu.des)>.75?1.5:1);
          if(this.rng.n()<p){a.erros++;a.erro={ate:this.t+2.6,f:this.rng.faixa(1.05,1.17)};this.evento('erro',{id:a.id});if(a.pos<=5||a===this.meu)this.msg(`${a.piloto.sigla} erra a freada (${this.pista.local(a.s+90)})`,'info',a.id)}
        }else if(v0-v1<3)a.emFreada=false}
      if(this.cat.eletrico&&this.tipo==='corrida'&&a.modo!=='manual'){const rest=Math.max(.05,this.voltas-a.dist/L),por=c.bat/rest/this.lapE;const e=a.cmdo.energia;a.liftar=por<(e===2?.8:e===0?1.08:.96);c.limPot=e===2?1:clamp(por*1.02,.72,1)}
      if(this.cat.ice&&this.tipo==='corrida'&&!this.o.infinita&&a.modo!=='manual'){const rest=Math.max(.05,this.voltas-a.dist/L);a.liftar=c.comb/rest<this._combVolta()*.93}
    }
  }
  _falhas(a,dt){
    if(this.tipo!=='corrida'||!this.regras.falhas||this.estado!=='corrida')return;const c=a.c,conf=(this.perfConf(a));
    if(a.alerta){const p=a.cmdo.ritmo===0||a.poupa?.35:1;a.alerta.t-=dt*p;c.falha[a.alerta.k]=Math.min(.55,c.falha[a.alerta.k]+dt*.004*p);
      if(a.cmdo.ritmo===0||a.poupa||a.modo==='manual'&&c.cmd.ace<.7)a.alerta.alivio+=dt;
      if(a.alerta.alivio>a.alerta.cura){this.radio(a,'Os números voltaram ao normal. Pode retomar o ritmo.');c.falha[a.alerta.k]*=.4;a.alerta=null;return}
      if(a.alerta.t<=0){const n={motor:'falha no motor',cambio:'falha no câmbio',energia:'falha no sistema de energia'}[a.alerta.k];if(this.rng.chance(.62)){this.abandona(a,n)}else{c.falha[a.alerta.k]=.4;a.alerta=null}}return}
    const base=(a===this.meu?.05:.13)/Math.max(200,this.durEst)*(2-conf)*(1-conf*.35);const f=[.55,1,1.5,2.4][a.cmdo.ritmo]*(1+Math.max(0,this.clima.temp-24)*.03)*(1+Math.min(1.5,(a.esforco||0)/Math.max(60,this.durEst*.05)))*(this.neutra?.2:1);
    if(this.rng.n()<base*f*dt*1.6){const k=this.rng.um(this.cat.ele?['motor','cambio','energia']:['motor','motor','cambio']);a.alerta={k:this.cat.eletrico&&k==='motor'?'energia':k,t:this.durEst*this.rng.faixa(.03,.09)+15,alivio:0,cura:this.durEst*.03+12};
      this[a.modo==='manual'?'dica':'radio'](a,`Atenção: ${ {motor:'temperatura do motor subindo',cambio:'vibração no câmbio',energia:'perda no sistema de energia'}[a.alerta.k]}. Reduza o ritmo.`);this.evento('alerta',{id:a.id})}
  }
  perfConf(a){return clamp(a.c.perf.conf??1,.3,1.6)}
  _chamaSC(local){const P=this.pista;this.nSC=(this.nSC||0)+1;this.neutra='sc';this.sc={s:mod(P.box.fim-6,P.L),d:P.box.lado*(P.meia+2),v:0,puxa:false,t:this.t,min:this.t+Math.min(75,this.vRef*.9),sai:false,th:0,x:0,z:0,y:0};this.msg(`Safety car na pista (${local})`,'sc');this.evento('sc',{tipo:'sc'})}
  _safety(dt){const S=this.sc,P=this.pista,L=P.L,lider=this.ordem.find(a=>!a.fora&&!a.trilho)||this.ordem[0];
    const g=mod(S.s-lider.s,L);
    if(!S.puxa&&!S.saindo){if(g<330){S.puxa=true}else if(this.t-S.t>this.vRef*2.5){this.sc=null;this.scAlvo=null;this.neutra=null;this.evento('verde',{});return}}
    let va=0;if(S.puxa){const vp=this.pf.v(S.s+S.v*.3,.62);va=Math.min(vp*.86,S.saindo?70:56);if(g>70&&!S.saindo)va=Math.min(va,34)}
    S.v+=clamp((va-S.v)*2,-14,8)*dt;S.s=mod(S.s+S.v*dt,L);
    const r=P.sRel(S.s),B=P.box,l=P.amostra(P.linha,S.s);
    let da=l;if(S.saindo&&r>B.ini-40&&r<B.fim)da=P.dBox(S.s);else if(r>B.mFim&&r<B.fim+30&&!S.saindo&&S.v<30)da=P.dBox(S.s);S.d+=clamp((da-S.d)*2,-S.v*.2,S.v*.2)*dt;
    const p=P.pos(S.s,S.d);S.x=p.x;S.z=p.z;S.y=p.y;S.th=p.th;this.scAlvo=S.puxa&&!S.saindo?{s:S.s,v:S.v}:null;
    if(S.puxa&&!S.saindo&&this.t>S.min){const vivos=this.ordem.filter(a=>!a.fora&&!a.trilho&&!a.fim);const u=vivos.reduce((m,a)=>Math.max(m,mod(S.s-a.s,L)),0);const junto=u<vivos.length*34+80;
      if((junto||this.t-S.t>this.vRef*(this.voltas<15?1.7:3.4))&&r<-L*.12&&r>-L*.42){S.saindo=true;this.msg('Safety car entra nos boxes nesta volta','sc')}}
    if(S.saindo){if(r>B.mIni+20&&r<0||r>=0&&r<L*.2){S.fora=true}
      const lr=P.sRel(lider.s);if(S.fora&&lr>=-60&&lr<L*.3){this.sc=null;this.scAlvo=null;this.neutra=null;this.msg('Bandeira verde, corrida reiniciada','verde');this.evento('verde',{})}}
  }
  get taxaAc(){return .055/Math.max(200,this.durEst)*Math.min(1,this.voltas/10)}
  _vermelha(m){this.dirSC=null;this.causa={tipo:'vermelha',txt:m,volta:this.voltaLider};this.neutra='vermelha';this.sc=null;this.scAlvo=null;this.tVerm=this.t;this.msg(`Bandeira vermelha: ${m}`,'vermelha');this.evento('sc',{tipo:'vermelha'})}
  _faseVermelha(){if(this.t-this.tVerm<16)return;const L=this.pista.L;this._ordena();const vivos=this.ordem.filter(a=>!a.fora);const lider=vivos[0],V=Math.floor(lider.dist/L)+1;
    vivos.forEach((a,i)=>{const at=Math.floor((lider.dist-a.dist)/L);const q=this.slot(i+1);a.trilho=null;a.saindoBox=false;a.pedido=null;a.grid=a.grid;const nd=(V-at)*L+q.s;this.coloca(a,nd,q.d);a.setAtual=[];a.volInv=true;a.reinTIni=a.tIni;a.vmaxL=V-at-1;
      const c=a.c;c.dano={frente:0,traseira:0,lado:0};const w=this.clima.agua;const novo=w>.1?this.melhorPneu(w):(Math.max(...c.pneu.des)>.25?this.escolhePneu(a):c.pneu.c);c.pneu={c:novo,idade:0,des:[0,0],t:[80,80],voltaIni:a.voltas};a.stints.push({c:novo,ini:V,verm:true});a.marcas.length=Math.max(0,Math.min(a.marcas.length,Math.floor(nd/MARCA)));a.plano=a.plano.filter(p=>p.volta>a.voltas+2)});
    for(const a of this.comps)if(a.fora)a.recolhido=true;
    this.neutra=null;this.amarelas=[];this.reinicio=true;this.estado='luzes';this.luz=0;this.tLuz=this.t+2;this.apaga=this.tLuz+5+this.rng.faixa(.4,2);this.evento('regrid',{});this.msg('Relargada parada, na ordem atual','info')}
  // ---------------------------------------------------------------- por segundo: estratégia e engenheiro
  _segundo(a){
    if(a.fxBox&&!a.trilho&&a.paradas.length>a.fxN){efeito(this,a,a.fxBox,a.fxBox>0?55:25);a.fxBox=0}if(a.fxFase&&!a.trilho&&a.paradas.length>a.fxN){poeFase(this,a,...a.fxFase);a.fxFase=null}if(!a.alerta)a.poupa=a.firme=false;if(this.neutra){if(a.fase&&this.t>=a.faseIni)a.faseAte+=1;if(a.conta)a.conta.ate+=1}
    if((a.modo==='auto'||a.modo==='estr')&&!a.fim)this._decide(a);else if(this.tipo==='corrida'&&a.modo==='manual'&&a.cmdo.ritmo===0)a.cmdo.ritmo=1;
    if(this.tipo==='corrida'&&this.estado==='corrida'&&!a.trilho)this._estrategia(a);
    const d=this.decisao;if(d&&a===d.a&&(this.t>d.ate||a.trilho||a.fora)){this.responde(d.rec,true)}
  }
  // na Simulação assistida a equipe também cuida de ritmo, energia e postura, menos do que a pessoa escolheu na mão (a.mando) ou numa decisão em andamento (a.tat)
  _decide(a){const o=a.cmdo,m=a.modo==='estr'?a.mando:null,T=a.tat?.pos;if(!m&&!T)return decidir(this,a);const q=a.querAtaque,g={};for(const k of['ritmo','energia','postura'])if(m&&k in m||T&&k in T)g[k]=o[k];decidir(this,a);Object.assign(o,g);if(m?.ataque)a.querAtaque=q}
  _estrategia(a){
    if(this.cat.semParada&&!this.choveu)return;const c=a.c,des=Math.max(...c.pneu.des),rest=this.voltas-a.dist/this.pista.L,volta=Math.floor(a.dist/this.pista.L)+1,w=this.clima.agua;if(a.pedido||rest<1.1||volta<2)return;
    const ideal=this.melhorPneu(clamp(w+this.clima.tendencia*.1,0,1)),gA=gripAgua(c.pneu.c,w)*PNEUS[c.pneu.c].grip,gI=gripAgua(ideal,w)*PNEUS[ideal].grip,molh=k=>k==='I'||k==='W';
    const cru=a===this.meu&&this.escolhe,humano=a===this.meu&&(a.modo!=='auto'||cru);
    if(molh(ideal)!==molh(c.pneu.c)&&gI-gA>.03||(c.pneu.c==='I'&&ideal==='W'&&gI-gA>.05)||(c.pneu.c==='W'&&ideal==='I'&&gI-gA>.03)){
      if(humano){const k=this.clima.previsao(this.t),ch=(k[0].p+k[1].p)/2,pp=clamp(molh(ideal)?ch:1-ch,.08,.94);this._pergunta(a,'clima',molh(ideal)?'A pista está molhando':'A pista está secando',`O pneu de ${PNEUS[ideal].nome.toLowerCase()} já rende mais que o pneu atual.`,[
        {t:`Parar e pôr ${PNEUS[ideal].nome}`,p:pp,est:1,g:`+${((gI-gA)*62).toFixed(1)} s por volta`,r:`perde ${this.previsao(a).perda.toFixed(0)} s, volta em ${this.previsao(a).pos}º`,f:()=>{a.pedido=ideal}},{t:'Esperar mais uma volta',p:1-pp,est:1,g:'não perde posição agora',r:'alto risco de erro',f:()=>{}}],0)}
      else if(this.rng.chance(.12+a.piloto.at.chuva*.002+Math.max(0,a.passo-this.comps.reduce((s,b)=>s+b.passo,0)/this.comps.length)*4))a.pedido=ideal;return}
    if(molh(c.pneu.c)){if(des>.85&&!humano)a.pedido=ideal;return}
    const pl=a.plano[0];let motivo=null;
    if((c.dano.frente>.3||c.dano.traseira>.45)&&(rest>2.5||c.danoTotal>.55))motivo='danos';else if(des>.8&&rest>Math.max(2.2,Math.min(4,this.voltas*.35)))motivo='pneus';else if(pl&&volta>=pl.volta)motivo='plano';
    else if(pl&&(this.neutra==='vsc'||this.neutra==='sc'&&!(a.cruc?.sc===this.nSC))&&pl.volta-volta<this.voltas*.3&&rest>3)motivo='sc';
    else if(this.regraTroca&&rest<3&&new Set(a.stints.map(s=>s.c)).size<2&&!this.choveu)motivo='regra';
    if(!motivo)return;const pn=pl&&motivo!=='danos'?pl.pneu:this.escolhePneu(a);
    if(humano&&(a.modo!=='auto'||motivo==='danos')){const p=this.previsao(a),pp=motivo==='danos'||motivo==='regra'?.95:clamp(.56+(des-.45)*1.05+(motivo==='plano'?.12:motivo==='sc'?.2:0)-Math.max(0,p.pos-a.pos-6)*.02,.3,.93),txt={danos:'O carro está danificado.',pneus:`Pneus com ${Math.round(des*100)}% de desgaste.`,plano:'Chegamos à volta planejada para a parada.',sc:'A corrida está neutralizada e a parada custa menos.',regra:'Falta usar o segundo composto obrigatório.'}[motivo];
      this._pergunta(a,'box','Parar ou ficar na pista?',txt,[{t:`Parar e pôr ${PNEUS[pn].nome}`,p:pp,est:1,g:`pneu novo, +${(.4+des*2.2).toFixed(1)} s por volta`,r:`perde ${p.perda.toFixed(0)} s, volta em ${p.pos}º`,f:()=>{a.pedido=pn;if(a.plano[0]===pl)a.plano.shift()}},{t:'Ficar mais 2 voltas',p:1-pp,est:1,g:'mantém a posição',r:`desgaste vai a ${Math.min(100,Math.round(des*100+200/this.vidaVoltas(c.pneu.c)))}%`,f:()=>{if(pl)pl.volta=volta+2;a.adia=this.t+this.vRef*2}}],0,motivo==='danos')}
    else{if(motivo==='sc'&&!this.rng.chance(.3))return;a.pedido=pn;if(a.plano[0]===pl)a.plano.shift()}
  }
  // a pessoa responde às decisões cruciais? Na simulação direta, não; ao pular voltas, sim: o pulo para na decisão
  get escolhe(){return this.decAuto===false&&(!this.simulando||!!this.pulando)}
  _pergunta(a,id,titulo,texto,opcoes,rec,cru){
    // no Manual nada de cartão na frente da pista: parada e chuva viram um aviso de rádio, e quem dirige pede o box se quiser
    if(a.modo==='manual'){a.perg=a.perg||{};if(this.t<(a.perg[id]||0)||this.simulando)return;a.perg[id]=this.t+this.vRef*2;if(id==='box'||id==='clima')this.dica(a,`${texto} ${opcoes[0].t.replace('Parar e pôr','Pneu')} pronto, peça o box quando quiser.`);if(id==='box'&&a.plano[0]&&a.dist/this.pista.L+1>=a.plano[0].volta)a.plano.shift();return}
    a.perg=a.perg||{};if(this.decisao||!UNICA.has(id)&&(this.t<(a.adia||0)||this.t<(a.perg[id]||0)))return;a.perg[id]=this.t+Math.max(35,this.vRef*(id==='box'||id==='clima'?1.1:.8));this.decisao={a,id,titulo,texto,opcoes,rec:rec??melhor(opcoes),ini:this.t,ate:this.t+(this.o.tempoDecisao||14),cru:(cru||CRU.has(id))};if(this.decAuto||a.modo==='auto'&&!(this.decisao.cru&&this.escolhe))return this.responde(this.decisao.rec,1);this.evento('decisao',{})}
  cruciais(a){if(this.tipo==='corrida'&&a===this.meu){if(a.fim||a.fora)fechaConta(this,a);cruciais(this,a)}}
  perguntasTaticas(a){this.cruciais(a);taticas(this,a)} // chamada pela interface a cada segundo para o meu carro
  responde(i,auto){const d=this.decisao;if(!d)return;this.decisao=null;const q=d.opcoes[i],ok=q.p==null||q.est?null:q.p>=1||this.rng.chance(q.p);q.f(ok);if(!['box','clima','alerta'].includes(d.id))this.tDec=this.t;
    (this.decs=this.decs||[]).push({id:d.a.id,k:d.id,t:q.t,p:q.p??null,ok,auto:!!auto,cru:!!d.cru});const pc=q.p!=null&&q.p<1?`, ${Math.round(q.p*100)}%`:'',fim=ok==null?'':ok?`. ${q.sim||'Deu certo.'}`:`. ${q.nao||'Não deu certo.'}`;
    this.decRes={t:q.t,p:q.p??null,ok,x:ok==null?'':ok?q.sim||'Deu certo.':q.nao||'Não deu certo.',auto:auto===1,ini:this.t};this.msg(`${auto===1?'Decisão automática':auto?'Sem resposta, a equipe decidiu':'Decisão'}: ${q.t}${pc}${fim}`,'radio',d.a.id)}
  // ---------------------------------------------------------------- fim
  acabou(){if(this.tipo==='corrida')return (this.bandeirada!=null||this.comps.every(a=>a.fora))&&this.comps.every(a=>a.fim||a.fora);if(this.tipo==='solo')return false;
    return this.t>this.duracao&&this.comps.every(a=>a.garagem||a.fora||(!a.naVolta&&a.lento!=='saida'))}
  resultado(){this._ordena();if(this.meu&&this.tipo==='corrida')fechaConta(this,this.meu,1);const pts=this.o.sprint?this.cat.pontosSprint:this.o.pontos||this.cat.pontos;
    return this.ordem.map((a,i)=>({pos:i+1,id:a.id,piloto:a.piloto,equipe:a.equipe,grid:a.grid,voltas:a.fim?a.fim.voltas:a.voltas,tempo:a.fim?a.fim.t-this.tVerde0()+a.punicao:null,gap:a.fim&&i?a.gapL:null,gapVoltas:a.gapVoltas||0,melhor:a.melhorV,setores:a.setMelhor,paradas:a.paradas,stints:a.stints,punicao:a.punicao,fora:a.fora&&!a.fim,motivo:a.motivo,fBat:a.fBat,lic:a.lic||0,pontos:this.tipo==='corrida'&&!(a.fora&&!a.fim)?pts[i]||0:0,ultrap:a.ultrap,erros:a.erros,jogador:a.jogador,vmax:a.vmax*3.6}))}
  aoVivo(){ // pontos se a corrida acabasse agora
    const pts=this.o.sprint?this.cat.pontosSprint:this.o.pontos||this.cat.pontos;return this.ordem.map((a,i)=>({id:a.id,pts:a.fora&&!a.fim?0:pts[i]||0}))}
}
