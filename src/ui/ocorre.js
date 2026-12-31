// O que aconteceu na pista: cartão de acidente ou desistência (quem, por quê, onde) e faixa fixa enquanto a prova está neutralizada
import {retrato} from './arte.js';import {h} from './hud.js';
const onde=l=>l==='reta'?'na reta':/^(curva|chicane|variante|parab)/i.test(l)?`na ${l}`:`na curva ${l}`;
export const tituloFora=m=>m==='batida'?'Acidente':m==='rodada'?'Rodou e parou':'Desistência';
export function textoFora(S,e){const a=S.porId[e.id],b=e.com&&S.porId[e.com],n=a.piloto.nome,l=onde(e.local||'reta');
  return e.motivo==='batida'?(b?`${n} se envolve em um toque com ${b.piloto.nome} e abandona ${l}`:`${n} bate ${l} e está fora`):e.motivo==='rodada'?`${n} perde o controle ${l} e não consegue voltar`:`${n} abandona ${l}: ${e.motivo}`}
const NOME={sc:'Safety car',vsc:'Safety car virtual',vermelha:'Bandeira vermelha'};
export class Ocorre{
  constructor(app,e){this.app=app;this.e=e;this.f=[];this.t=0;e.innerHTML='<div class="oc-c" hidden></div><div class="oc-n" hidden></div>';[this.c,this.n]=e.children;this.c.onclick=()=>{this.t=0}}
  limpa(){this.f=[];this.t=0;this.c.hidden=this.n.hidden=true;this.ch='';this.e.classList.remove('on')}
  poe(S,e){this.f.push({S,e});if(this.f.length>3)this.f.shift()}
  // depois de pular voltas: resumo de quem saiu nesse trecho
  resumo(S,L){if(L.length)this.f=[{S,L}]}
  mostra(q){const S=q.S;this.t=q.L?7:5.5;if(q.L){this.c.style.setProperty('--c','#d9a514');this.c.innerHTML=`<div><b>Fora da corrida nesse trecho</b><p>${q.L.slice(0,4).map(e=>`${h(S.porId[e.id].piloto.nome)}, volta ${e.volta}: ${h(e.motivo)}`).join('<br>')}${q.L.length>4?`<br>e mais ${q.L.length-4}`:''}</p></div>`}
    else{const a=S.porId[q.e.id];this.c.style.setProperty('--c',a.equipe.cor);this.c.innerHTML=`${retrato(a.piloto,a.equipe.cor,a.equipe.cor2)}<div><b>${tituloFora(q.e.motivo)}</b><p>${h(textoFora(S,q.e))}.</p><small>${h(a.equipe.nome)}, volta ${q.e.volta} de ${S.voltas}</small></div>`;this.app.som.bip(520,.12,.1)}this.c.hidden=false}
  passo(dt){const S=this.app.sessao;if(this.S!==S){this.S=S;this.limpa()}
    const esp=this.app.cel&&this.app.ret&&!document.querySelector('#dec').hidden;if(this.t>0&&!esp&&(this.t-=dt)<=0||this.t===0&&!this.c.hidden){this.t=0;this.c.hidden=true}if(this.t<=0&&this.f.length)this.mostra(this.f.shift());
    const c=S.neutra&&S.causa,k=!S.neutra?'':[S.neutra,S.sc?.saindo,S.voltaLider,c?.id].join();if(k!==this.ch){this.ch=k;this.n.hidden=!S.neutra;if(S.neutra){const a=c?.id&&S.porId[c.id],v=S.voltaLider-(c?.volta??S.voltaLider)+1;
      const p=c?.txt||(a?`${c.motivo==='batida'?'Acidente':c.motivo==='rodada'?'Rodada':'Carro parado'} de ${a.piloto.nome}, ${onde(c.local)}`:'');this.n.className='oc-n '+S.neutra;
      this.n.innerHTML=`<b>${NOME[S.neutra]}</b><span>${h(p)}</span><small>${S.neutra==='vermelha'?'Relargada em instantes':S.sc?.saindo?'Sai nesta volta. Prepare a relargada':'Proibido ultrapassar'}${S.neutra==='sc'&&v>1?`, ${v}ª volta`:''}</small>`}}
    this.e.classList.toggle('on',!this.c.hidden||!this.n.hidden)}
}
