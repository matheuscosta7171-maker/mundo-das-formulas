// Fim de semana de corrida: sequência de sessões, grid e resultados
import {CATEGORIAS} from '../dados/categorias.js';
import {Sessao} from '../sim/sessao.js';
import {Pista} from '../sim/pista.js';
import {clamp} from '../sim/util.js';
import {perfisDe} from '../sim/carro.js';
import {voltasDe,voltasReais} from './distancia.js';
import {fases} from './fase.js';
const cacheP=new Map();
export function pistaSim(def){const k=def.id+(def.rev||'');if(!cacheP.has(k)){if(cacheP.size>8)cacheP.delete(cacheP.keys().next().value);cacheP.set(k,new Pista(def))}return cacheP.get(k)}
export class Evento{
  constructor(o){ // {cat,def,voltas,parts,meuId,etapas,clima,hora,dif,regras,titulo,modo,pontos,aoFim,grid,extra}
    Object.assign(this,{clima:'dinamico',hora:null,dif:70,regras:{},modo:'estr',extra:{}},o);this.C=CATEGORIAS[o.cat];this.pista=pistaSim(o.def);this.i=0;this.res=[];this.grid=o.grid||null;
    let reta=0;for(const r of this.pista.reta)reta+=r;this.asaIdeal=clamp(Math.round(5+(.42-reta/this.pista.N)*13),2,9);this.acerto=o.acerto||{asaD:this.asaIdeal,asaT:this.asaIdeal,susp:5,freio:5,marchas:5}; // a equipe já entrega o carro com a asa certa para a pista
    if(o.frac)this.poeDist(o.frac);else this.voltasCurta=Math.max(3,Math.round(voltasReais(o.def,o.cat,true)*o.voltas/voltasReais(o.def,o.cat)));
    const E=[];for(const t of o.etapas){if(t==='treino'){const n=o.etapas.filter(x=>x==='treino').length,k=E.length+1;E.push({t:'treino',k:n>1?k:0,nome:n>1?`Treino livre ${k}`:'Treino livre'})}else if(t==='quali'){if(this.C.quali==='q123'&&o.parts.length>=16)E.push({t:'quali',q:1,nome:'Classificação Q1',corte:o.parts.length-Math.round((o.parts.length-10)/2)},{t:'quali',q:2,nome:'Classificação Q2',corte:10},{t:'quali',q:3,nome:'Classificação Q3',corte:0});else E.push({t:'quali',q:0,nome:'Classificação',corte:0})}else if(t==='curta')E.push({t:'curta',nome:'Corrida curta'});else E.push({t:'corrida',nome:this.C.corridas?.length===2?'Corrida principal':'Corrida'})}
    this.etapas=E;if(!['dois','guia','desafio'].includes(o.tipo))Object.assign(this,{fase:null},(f=>({fase:f.F,zebra:f.zebra,erra:f.erra}))(fases(o.parts,(this.semente||1)+(o.mundo||0))))}
  poeDist(f){this.frac=f;this.voltas=voltasDe(this.def,this.cat,f);this.voltasCurta=voltasDe(this.def,this.cat,f,true)}
  // força para montar o grid quando não há classificação, já com a fase do fim de semana
  forcaHoje(p){return(this.forca?.(p)??0)+(this.fase?.[p.piloto.id]||0)*450}
  // ordem real de largada: na corrida curta das categorias de base, os dez primeiros da classificação largam invertidos
  get inverte(){return this.atual?.t==='curta'&&this.C.id!=='f1'}
  largada(g=this.grid){return this.inverte?[...g.slice(0,10).reverse(),...g.slice(10)]:g}
  get atual(){return this.etapas[this.i]}
  cria(op={}){ // sessão da etapa atual
    const e=this.atual,C=this.C,P=this.pista;let L=this.parts.map(p=>({...p,fase:this.fase?.[p.piloto.id]||0,acerto:p.piloto.id===this.meuId||this.meusIds?.includes(p.piloto.id)?{...this.acerto}:{asaD:this.asaIdeal,asaT:this.asaIdeal}}));const corrida=e.t==='corrida'||e.t==='curta';
    if(e.q>1){const v=this.vivos;L=L.filter(p=>v.includes(p.piloto.id))}
    let g=this.grid;if(corrida){if(!g){g=[...L].sort((a,b)=>this.forcaHoje(b)-this.forcaHoje(a)).map(p=>p.piloto.id)}g=this.largada(g);L.forEach(p=>p.grid=g.indexOf(p.piloto.id)+1||g.length+1);L.sort((a,b)=>a.grid-b.grid)}
    for(const p of L){if(p.piloto.id===this.meuId||this.meusIds?.includes(p.piloto.id)){p.jogador=true;if(corrida&&op.pneu)p.pneu=op.pneu;if(this.extra.des&&corrida)p.des=this.extra.des}if(this.piaBox)p.equipe={...p.equipe,box:this.piaBox[p.equipe.id]??1}}
    const V=corrida?(e.t==='curta'?this.voltasCurta:this.voltas):0;const vr=perfisDe(P,C).tempo(.94);
    const mult=e.t==='treino'?4.5:{0:7.4,1:7.2,2:6.8,3:6.6}[e.q];
    const S=new Sessao({pista:P,cat:C,tipo:corrida?'corrida':e.t,voltas:V,duracao:corrida?0:mult*vr,participantes:L,dificuldade:this.dif,semente:(this.semente||1)*31+this.i*977+1,sprint:e.t==='curta',pontos:this.pontos,clima:{modo:this.clima},regras:{...this.regras,formacao:corrida&&this.regras.formacao},escDes:this.durab||1,semParadas:this.extra.semParadas,travaLargada:op.trava,tempoDecisao:op.tempoDecisao,ajudaAsa:false,habMao:!['dois','guia','desafio'].includes(this.tipo)});
    S.corte=e.corte||0;S.rotulo=e.t==='treino'?e.k?'TL'+e.k:'Treino':e.q?'Q'+e.q:'Classificação';const eu=this.meuId||this.meusIds?.find(i=>S.porId[i]);S.meu=eu?S.porId[eu]||null:null;const rv=S.porId[this.rivalId];if(rv&&S.meu){rv.rival=S.meu.id;S.meu.rival=rv.id;rv.fogo=this.tensao||0;S.rivalId=rv.id}return S}
  conclui(S){const e=this.atual,R=S.resultado();e.res=R;e.feito=true;e.voltas=S.voltas;
    if(e.t==='quali'){const ids=R.map(r=>r.id);if(e.q===0||e.q===3){this.grid=[...ids,...(this.elim||[])];this.pole=ids[0]}else{this.vivos=ids.slice(0,e.corte);this.elim=[...ids.slice(e.corte),...(this.elim||[])]}}
    const eu=S.porId[this.meuId||this.meusIds?.find(i=>S.porId[i])];if(eu&&(e.t==='treino'||e.t==='quali'))this.opiniao=opina(S,eu,this);if(eu&&e.t==='treino')this.vTreino=eu.histV.length;
    if(eu&&e.t==='quali')this.semT=eu.melhorV!=null?'':eu.fora?'o carro parou antes de fechar uma volta válida':eu.histV.length?eu.histV.length>1?`suas ${eu.histV.length} voltas foram anuladas por passar dos limites da pista`:'sua única volta foi anulada por passar dos limites da pista':'você não fechou nenhuma volta dentro do tempo';
    this.i++;return R}
  get fim(){return this.i>=this.etapas.length}
}
export function opina(S,a,ev){ // opinião do piloto a partir do comportamento medido na pista
  const o=[],g={},m=(ev.acerto.asaD+ev.acerto.asaT)/2,ac=ev.acerto,su=a.subN>40?a.sub/a.subN:0;ev.sug=null;if(a.subN<40)return['Preciso de mais voltas para opinar.'];
  if(su>.006){o.push('O carro sai de frente no meio da curva. Eu colocaria mais asa dianteira.');g.asaD=ac.asaD+1}else if(su<-.006){o.push('A traseira está solta. Mais asa traseira ajudaria.');g.asaT=ac.asaT+1}else o.push('O equilíbrio entre frente e traseira está bom.');
  const L=[...S.comps].filter(b=>b.vmax>0).sort((x,y)=>y.vmax-x.vmax),i=L.indexOf(a);if(i>L.length*.66){if(m>ev.asaIdeal){o.push('Estamos lentos na reta, e sobra asa. Eu tiraria um pouco.');if(!('asaD'in g))g.asaD=Math.max(ev.asaIdeal,ac.asaD-1);if(!('asaT'in g))g.asaT=Math.max(ev.asaIdeal,ac.asaT-1)}else o.push('Estamos lentos na reta, mas a asa já está certa para esta pista. O que falta é motor.')}else if(i<L.length*.2&&m<ev.asaIdeal){o.push('Na reta estamos rápidos, mas falta apoio nas curvas.');for(const k of['asaD','asaT'])if(!(k in g)&&ac[k]<ev.asaIdeal)g[k]=ac[k]+1}
  if(Math.abs(ac.susp-5)>2){o.push(`A suspensão está ${ac.susp>5?'dura':'mole'} demais e gasta mais os pneus.`);g.susp=5}if(Math.abs(ac.freio-5)>2){g.freio=5;o.push(ac.freio>5?'O freio está muito para a frente, as rodas dianteiras travam fácil.':'O freio está muito para trás, a traseira escapa na freada.')}for(const k in g){g[k]=clamp(g[k],1,10);if(g[k]===ac[k])delete g[k]}if(Object.keys(g).length)ev.sug=g;return o}
