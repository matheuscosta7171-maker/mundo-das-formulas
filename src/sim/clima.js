// Clima dinâmico: chuva por blocos no tempo, água acumulada, secagem e emborrachamento.
import {clamp,lerp,suave} from './util.js';
export class Clima{
  constructor(r,o){this.temp=o.temp+r.faixa(-3,3);this.dur=Math.max(120,o.dur||600);this.esc=clamp(5400/this.dur,1,14);this.agua=o.agua??0;this.chuva=0;this.borracha=.25;this.tendencia=0;this.vento=r.faixa(0,6);this.dirVento=r.faixa(0,6.28);
    this.blocos=[];const m=o.modo||'dinamico';
    if(m==='chuva'){this.blocos.push({a:-99,b:1e9,i:r.faixa(.5,.8)});this.agua=.55}
    else if(m==='instavel'&&this.dur<1800){const t=this.dur*r.faixa(.2,.45);this.blocos.push({a:t,b:t+this.dur*r.faixa(.3,.6),i:r.faixa(.4,.9)})} // corrida curta: uma chuva só
    else if(m==='instavel'){let t=this.dur*r.faixa(.12,.3);while(t<this.dur){const d=this.dur*r.faixa(.15,.3);this.blocos.push({a:t,b:t+d,i:r.faixa(.35,.95)});t+=d+this.dur*r.faixa(.15,.3)}}
    else if(m==='dinamico'){if(r.chance(o.prob)){const a=this.dur*r.faixa(-.1,.75);this.blocos.push({a,b:a+this.dur*r.faixa(.12,.4),i:r.faixa(.25,.95)});if(a<=0)this.agua=.35}}
    this.ruido=Array.from({length:12},()=>r.faixa(-.12,.12));this.chuva=this.chuvaEm(0)}
  chuvaEm(t){let c=0;const r=this.dur*.03+4;for(const b of this.blocos)c=Math.max(c,b.i*suave(b.a-r,b.a+r,t)*(1-suave(b.b-r,b.b+r,t)));return c}
  passo(dt,t,S){this.chuva=this.chuvaEm(t);const alvo=this.chuva>.02?clamp(this.chuva*1.1,0,1):0;const k=this.esc/260;
    if(alvo>this.agua)this.agua+=(alvo-this.agua)*dt*k*1.5;else this.agua=Math.max(0,this.agua-dt*k*.33*(1+(this.temp-20)*.02));
    this.tendencia=clamp((this.chuvaEm(t+this.dur*.05)*1.1-this.agua)*1,-1,1);
    this.borracha=clamp(this.borracha+(this.chuva>.1?-dt*k*.8:dt*this.esc/5400*.8),0,1)}
  previsao(t){return[1,2,3,4,5].map(k=>{const f=t+this.dur*k*.06;return{t:this.dur*k*.06,p:clamp(this.chuvaEm(f)*1.25+(this.chuvaEm(f)>.05?.15:0)+this.ruido[k]*(k*.35),0,1)}})}
  get nome(){return this.chuva>.6?'Chuva forte':this.chuva>.25?'Chuva':this.chuva>.05?'Garoa':this.agua>.12?'Pista úmida':'Seco'}
}
