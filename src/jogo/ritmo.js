// Dificuldade que acompanha a pessoa: compara as voltas dela no Manual com as dos carros de força parecida
import {clamp} from '../sim/util.js';
const med=L=>{L=[...L].sort((a,b)=>a-b);return L.length?L[L.length>>1]:null};
const limpas=a=>a.histV.filter(v=>!v.box&&v.v>1&&!v.inv).map(v=>v.t);
export function ritmo(S,forca){const eu=S.meu,m=med(limpas(eu));if(m==null)return null;const L=S.comps.map(a=>({a,f:forca({piloto:a.piloto,equipe:a.equipe})})).sort((x,y)=>y.f-x.f),i=L.findIndex(x=>x.a===eu);
  const V=L.filter((x,j)=>x.a!==eu&&Math.abs(j-i)<=4).map(x=>med(limpas(x.a))).filter(x=>x!=null);if(V.length<2)return null;const r=V.reduce((s,x)=>s+x,0)/V.length;return(m-r)/r} // positivo: a pessoa está mais lenta
export function novaDif(dif,r,inteiro){let d=dif,falta=-r*100*(inteiro?1:.55),n=0;const passo=falta>0?5:-5;
  // cada 5 pontos valem perto de 0,14% da volta acima de 40 e de 0,37% abaixo
  while(n++<(inteiro?20:4)){const q=(d>40||d===40&&passo>0)?.14:.37;if(Math.abs(falta)<q*.75)break;const x=clamp(d+passo,0,100);if(x===d)break;d=x;falta-=Math.sign(falta)*q}return d}
