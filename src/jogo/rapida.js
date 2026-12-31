// Fim de semana calculado na hora, para simular pelo calendário. Usa a força do carro, a nota do piloto, a fase do fim de semana e a sorte.
// O resultado tem o mesmo formato da corrida na pista, então campeonato, dinheiro, reputação e conquistas seguem o caminho de sempre.
import {nota,mediaEquipe,sorte} from './mundo.js';
import {tempoVolta} from './distancia.js';
const QUEBRA=['falha no motor','falha no câmbio','falha hidráulica','falha no sistema de energia'];
export function etapaRapida(ev,aoFim){const R=sorte(),C=ev.C,f1=ev.cat==='f1',lap=tempoVolta(ev.def,ev.cat);
  const Q=ev.parts.map(({piloto:p,equipe:e})=>({piloto:p,equipe:e,id:p.id,b:(f1?mediaEquipe(e)*1.1:(e.forca||0)*1.5)+nota(p)+(p.moral-70)*.04+(ev.fase?.[p.id]||0)*620}));
  const S={decs:[],choveu:false,porId:Object.fromEntries(Q.map(q=>[q.id,{obedeceu:0,toqRiv:0}]))};
  for(;ev.atual;ev.i++){const e=ev.atual;e.feito=true;if(e.t==='treino')continue;
    if(e.t==='quali'){if(e.q&&e.q<3)continue;ev.grid=Q.map(q=>[q.id,q.b+R.gauss()*(f1?4.2:4)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);ev.pole=ev.grid[0];continue}
    const curta=e.t==='curta',V=curta?ev.voltasCurta:ev.voltas,g=curta&&!f1?[...ev.grid.slice(0,10).reverse(),...ev.grid.slice(10)]:ev.grid,pts=curta?C.pontosSprint:ev.pontos||C.pontos,para=!curta&&C.obrigaTroca&&V>=8,n=Q.length;
    const L=Q.map(q=>{const i=g.indexOf(q.id),p=q.piloto;return{q,grid:i+1,s:q.b+R.gauss()*(f1?7:5.2)-i*(curta?.9:.3),fora:R.chance((.035+(100-p.at.cons)*.0009)*(curta?.5:1))}}).sort((a,b)=>a.fora-b.fora||b.s-a.s);
    let t=0;const T0=lap*1.035*V+(para?24:0)+R.faixa(2,14);
    const X=L.map((x,i)=>{if(i&&!x.fora)t+=.35+R.n()*1.1+Math.max(0,L[i-1].s-x.s)*V*.028;const vm=x.fora?R.int(0,V-1):V,vt=x.fora?0:Math.floor(t/(lap*1.05));const nP=para?R.chance(V>45?.35:.12)?2:1:0,sec=C.pneus.filter(k=>k!=='I'&&k!=='W'),st=[{c:R.um(sec),ini:0}],pa=[];
      for(let k=1;k<=nP;k++){const v=Math.round(V*k/(nP+1)+R.faixa(-2,2)),c=R.um(sec.filter(c=>c!==st.at(-1).c));if(v>=vm)break;pa.push({volta:v,tempo:C.troca+R.n()*.9,de:st.at(-1).c,para:c});st.push({c,ini:v})}
      return{pos:i+1,id:x.q.id,piloto:x.q.piloto,equipe:x.q.equipe,grid:x.grid,voltas:vm-vt,tempo:x.fora?null:T0+t,gap:!x.fora&&i?t:null,gapVoltas:vt,melhor:vm>1?lap*(1.012+i*.0007+R.n()*.006):null,setores:null,paradas:pa,stints:st,punicao:0,fora:x.fora,motivo:x.fora?R.chance(.55)?'batida':R.um(QUEBRA):null,lic:0,pontos:x.fora?0:pts[i]||0,ultrap:Math.max(0,x.grid-i-1),erros:0,vmax:0}});
    S.meu=S.porId[ev.meuId]?{id:ev.meuId,modo:'auto',c:{danoTotal:1}}:null;ev.res=X;e.res=X;aoFim(X,e,S)}
  return ev}
