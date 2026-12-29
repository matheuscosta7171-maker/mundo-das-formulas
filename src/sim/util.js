// Utilidades matemáticas e gerador aleatório com semente
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const suave=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const TAU=Math.PI*2;
export const ang=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
export class Rng{
  constructor(s=1){this.s=(s>>>0)||1}
  n(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  faixa(a,b){return a+(b-a)*this.n()}
  int(a,b){return Math.floor(this.faixa(a,b+1))}
  gauss(){return Math.sqrt(-2*Math.log(1-this.n()))*Math.cos(TAU*this.n())}
  um(v){return v[Math.floor(this.n()*v.length)]}
  chance(p){return this.n()<p}
  embaralha(v){v=[...v];for(let i=v.length-1;i>0;i--){const j=Math.floor(this.n()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v}
}
export function tempoStr(t,sinal){
  if(t==null||!isFinite(t))return '--';
  const neg=t<0;t=Math.abs(t);let ms=Math.round(t*1000);const m=Math.floor(ms/60000);ms-=m*60000;const s=Math.floor(ms/1000);ms-=s*1000;
  return (neg?'-':sinal?'+':'')+(m?m+':'+String(s).padStart(2,'0'):s)+'.'+String(ms).padStart(3,'0');
}
