// Jeito de correr de cada piloto da IA, tirado dos atributos dele em comparação com o resto do grid.
export const ESTILOS_IA={
  ataque:{n:'Ataca sempre',agr:.2,def:0,freia:1,res:1},
  firme:{n:'Defende firme',agr:-.04,def:.3,freia:.9,res:.8},
  frio:{n:'Cabeça fria',agr:0,def:.05,freia:.55,res:.3},
  pneus:{n:'Cuida dos pneus',agr:-.08,def:0,freia:.9,res:.9,des:.86,fim:.004},
  largada:{n:'Larga bem',agr:.12,def:0,freia:1,res:1},
  chuva:{n:'Forte na chuva',agr:.03,def:0,freia:.95,res:.9},
  pressao:{n:'Erra sob pressão',agr:.05,def:-.05,freia:1.1,res:4.5},
  completo:{n:'Completo',agr:.05,def:.05,freia:.85,res:.7}};
// distribui os estilos: cada um fica com quem mais se destaca naquilo, sem passar de quatro pilotos por estilo
export function daEstilos(C){const n=C.length;if(!n)return;const K={ataque:'agr',firme:'def',pneus:'pneus',largada:'larg',chuva:'chuva',frio:'cons'},md={},dp={};
  for(const k of['agr','def','pneus','larg','chuva','cons']){const v=C.map(a=>a.piloto.at[k]-(k==='agr'?0:a.piloto.at.vel));md[k]=v.reduce((s,x)=>s+x,0)/n;dp[k]=Math.sqrt(v.reduce((s,x)=>s+(x-md[k])**2,0)/n)||1}
  const z=(a,k)=>(a.piloto.at[k]-(k==='agr'?0:a.piloto.at.vel)-md[k])/dp[k],P=[];for(const a of C){a.estilo=null;for(const s in K)P.push([z(a,K[s]),a,s]);P.push([-z(a,'cons')*1.02,a,'pressao'])}
  P.sort((x,y)=>y[0]-x[0]||(x[1].id<y[1].id?-1:1));const q={},mx=Math.max(2,Math.ceil(n/6));for(const[v,a,s]of P)if(!a.estilo&&v>.35&&(q[s]||0)<mx){a.estilo=s;q[s]=(q[s]||0)+1}for(const a of C)a.est=ESTILOS_IA[a.estilo=a.estilo||'completo']}
