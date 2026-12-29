// Cenas curtas de transmissão: apresentação do grid antes das luzes e pódio depois da corrida. Um toque ou uma tecla pula.
import {h} from './hud.js';
import {retrato} from './arte.js';
import {logo,marcaE as marca} from './logo.js';
export class CenasTV{
  constructor(app,raiz){this.app=app;this.r=raiz;this.on=null;raiz.addEventListener('pointerdown',e=>{e.preventDefault();this.pula()});addEventListener('keydown',e=>{if(!this.on||e.repeat)return;if(['Space','Enter','NumpadEnter','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();this.pula()}},true)}
  _abre(k){this.on=k;this.r.hidden=false;this.r.className=k;document.body.classList.add('cine')}
  _fecha(){this.on=null;this.r.hidden=true;this.r.innerHTML='';document.body.classList.remove('cine')}
  grid(S){const c=this.app.cena,L=S.ordem,me=S.meu,v=[];for(let i=0;i<Math.min(6,L.length);i+=2)v.push(L.slice(i,i+2));if(me&&me.pos>6){const i=(me.pos-1)&~1;v.push(L.slice(i,i+2))}c.abreGrid(me);c.cine.vis=v;c.cine.filas=v.length;this.f=-1;this._abre('grid')}
  podio(R,S,o,dest){const P=R.filter(r=>!r.fora&&r.pos<=3).sort((a,b)=>a.pos-b.pos);if(P.length<3)return dest();this.dest=dest;const A=P.map(r=>S.porId[r.id]);this.app.cena.abrePodio(A.map(a=>({cor:a.equipe.cor,cor2:a.equipe.cor2||'#ffffff',num:a.piloto.numero})),o);this.t=0;this._abre('podio');this.r.className='';
    this.r.innerHTML=`<div class="tvp">${A.map((a,i)=>`<section style="--e:${a.equipe.cor}"><em>${i+1}</em>${retrato(a.piloto,a.equipe.cor,a.equipe.cor2)}<div><b>${h(a.piloto.nome)}</b><span>${h(a.equipe.nome)}</span></div></section>`).join('')}</div><p>${this.app.toque?'Toque para ver o resultado':'Aperte Espaço para ver o resultado'}</p>`;this.app.som.palmas?.()}
  pula(){const k=this.on,d=this.dest;if(!k)return;this._fecha();this.dest=null;if(k==='grid')this.app.cena.fechaGrid();else{this.app.cena.fechaPodio();d&&d()}}
  // devolve true enquanto a corrida deve esperar
  passo(dt){if(!this.on)return false;const c=this.app.cena;if(this.on==='podio'){this.t+=dt;if(this.t>24)this.pula();return true}
    const K=c.cine;if(!K||K.t>K.filas*2.3){this.pula();return true}if(K.f!==this.f&&K.f!=null){this.f=K.f;const S=this.app.sessao,ev=this.app.ev;this.r.innerHTML=`<header>${logo(S.cat.id)||''}<b>${h(ev?.def?.nome||S.pista.nome||'')}</b><span>Grid de largada</span></header><div class="tvg">${K.vis[K.f].map(a=>`<section class="${a===S.meu?'eu':a.id===S.rivalId?'rv':''}" style="--e:${a.equipe.cor}"><em>${a.pos}</em>${retrato(a.piloto,a.equipe.cor,a.equipe.cor2)}<div><b>${h(a.piloto.nome)}</b><span>${marca(a.equipe)}${h(a.equipe.nome)}${a.id===S.rivalId?', seu rival':''}</span></div></section>`).join('')}</div><p>${this.app.toque?'Toque para pular':'Aperte Espaço para pular'}</p>`}return true}
}
