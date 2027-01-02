// Simulação ao vivo: barra da volta em andamento, uma marca por volta e a classificação andando conforme a conta da corrida
import {h,pneuI} from './hud.js';
import {logo,marcaE} from './logo.js';
import {clamp,tempoStr as T} from '../sim/util.js';
const cria=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;p?.append(e);return e};
export class SimVivo{
  // ate: volta em que a simulação para. Sem ela, vai até a bandeirada
  constructor(A,S,e,ate){this.A=A;this.S=S;this.e=e;this.corr=S.tipo==='corrida'&&S.voltas>0;this.de=S.voltaLider;this.ate=ate||S.voltas;this.v=-1;this.ini=new Map(S.ordem.map((a,i)=>[a.id,i+1]));
    e.hidden=false;e.className='sv';e.innerHTML=`<div>${logo(S.cat.id)}<p></p><i class="bv"><u></u></i><div class="svt"></div><div class="sveu"></div></div><div class="svl"></div>`;this.t=e.querySelector('p');this.u=e.querySelector('.bv u');this.eu=e.querySelector('.sveu');const L=this.l=e.querySelector('.svl'),n=S.comps.length;this.ret=innerHeight>innerWidth;this.col=this.ret?n:Math.ceil(n/2);L.style.setProperty('--n',this.col);
    this.m=this.corr?Array.from({length:this.ate-this.de},()=>cria('b','',e.querySelector('.svt'))):[];
    this.L=new Map(S.ordem.map(a=>{const d=cria('div',a===S.meu?'meu':'',L);d.style.setProperty('--c',a.equipe.cor);d.innerHTML=`<span class="ps"></span>${marcaE(a.equipe)}<span class="si">${h(a.piloto.sigla)}</span><span class="dl"></span><span class="gp"></span><span class="pu"></span>`;return[a.id,{d,ps:d.querySelector('.ps'),dl:d.querySelector('.dl'),gp:d.querySelector('.gp'),pu:d.querySelector('.pu')}]}));this.passo()}
  texto(x,v){if(x.v!==v){x.v=v;x.textContent=v}}
  passo(){const S=this.S,l=S.ordem.find(a=>!a.fora)||S.ordem[0];
    if(this.corr){const v=S.voltaLider,fim=S.bandeirada!=null,f=fim?1:['luzes','formacao'].includes(S.estado)?0:clamp(l.dist/S.pista.L-v,0,1);this.u.style.width=f*100+'%';
      const k=fim?'f':v+S.estado;if(k!==this.k){this.k=k;this.t.innerHTML=fim?'Bandeirada<small>Os últimos carros estão chegando</small>':`Volta ${Math.min(v+1,S.voltas)} de ${S.voltas}<small>${this.ate<S.voltas?`Simulando até a volta ${this.ate}`:'Simulando até o fim'}</small>`;this.m.forEach((b,i)=>b.className=fim||i<v-this.de?'ok':i===v-this.de?'ag':'')}}
    else{const D=S.duracao;this.u.style.width=clamp(S.t/D,0,1)*100+'%';const r=Math.max(0,D-S.t);if(!this.k){this.k=1;this.t.innerHTML=`${h(S.rot||S.rotulo||'Treino')}<small></small>`;this.r=this.t.querySelector('small')}this.texto(this.r,r?`Faltam ${T(r).replace(/\.\d+$/,'')}`:'Terminando as últimas voltas')}
    S.ordem.forEach((a,i)=>{const q=this.L.get(a.id);if(!q)return;if(q.i!==i){q.i=i;q.d.style.transform=`translate(${i>=this.col?'calc(100% + .8rem)':'0'},${i%this.col*1.9}rem)`}this.texto(q.ps,i+1);
      const g=this.corr?this.ini.get(a.id)-i-1:0,fora=a.fora&&!a.fim;this.texto(q.dl,g?(g>0?'▲':'▼')+Math.abs(g):'');q.dl.className='dl '+(g>0?'up':'dw');q.d.classList.toggle('fora',!!fora);this.texto(q.gp,fora?'Fora':a.trilho&&this.corr&&a.trilho.fase!=='slot'?'Boxes':this.A.hud.gap(S,a,0));const c=a.c.pneu.c;if(q.c!==c){q.c=c;q.pu.innerHTML=pneuI(c)}});
    const e=S.meu;if(e){const i=S.ordem.indexOf(e)+1;this.texto(this.eu,e.fora&&!e.fim?`${e.piloto.nome} abandonou`:`${e.piloto.nome}: ${i}º lugar`)}}
  fecha(){this.e.className='';this.e.innerHTML=''}
}
