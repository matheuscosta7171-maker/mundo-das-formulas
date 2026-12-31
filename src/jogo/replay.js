// Gravação da sessão inteira a 10 quadros por segundo e melhores momentos
import {ang,lerp} from '../sim/util.js';
export class Gravador{
  constructor(S){this.S=S;this.n=S.comps.length;this.q=[];this.t0=S.t;this.prox=S.t;this.marcos=[]}
  passo(){const S=this.S;while(S.t>=this.prox){if(this.q.length>72000)return;const f=new Float32Array(this.n*6);S.comps.forEach((a,i)=>{const c=a.c,k=i*6;f[k]=c.x;f[k+1]=c.z;f[k+2]=c.th;f[k+3]=c.vx;f[k+4]=c.delta;f[k+5]=(a.recolhido||a.garagem?0:1)+'SMHIW'.indexOf(c.pneu.c)*2+(c.asaAberta>.5?100:0)});this.q.push(f);this.prox+=.1}}
  volta(t){this.q.length=Math.max(1,Math.min(this.q.length,Math.floor((t-this.t0)/.1)+1));this.prox=this.t0+this.q.length*.1;this.marcos=this.marcos.filter(m=>m.t<=t)}
  marca(tipo,txt,id,peso=1){const t=this.S.t;const u=this.marcos[this.marcos.length-1];if(u&&t-u.t<4&&u.id===id)return;this.marcos.push({t,tipo,txt,id,peso});if(this.marcos.length>140){let m=0;for(let i=1;i<this.marcos.length;i++)if(this.marcos[i].peso<this.marcos[m].peso)m=i;this.marcos.splice(m,1)}}
  get dur(){return Math.max(0,(this.q.length-1)*.1)}
  poses(t){const u=Math.max(0,Math.min(this.q.length-1.001,(t)/.1)),i=Math.floor(u),f=u-i,A=this.q[i],B=this.q[i+1]||A,o=[];for(let k=0;k<this.n;k++){const j=k*6;const salto=Math.hypot(A[j]-B[j],A[j+1]-B[j+1])>25;const g=salto?0:f,fl=A[j+5];const v=fl%100;o.push({x:lerp(A[j],B[j],g),z:lerp(A[j+1],B[j+1],g),th:A[j+2]+ang(B[j+2]-A[j+2])*g,v:A[j+3],dl:A[j+4],vis:v%2>=1,pn:'SMHIW'[Math.floor(v/2)]||'M',asa:fl>=100?1:0})}return o}
}
