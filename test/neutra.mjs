// Acidentes, desistências e safety car. Uso: node test/neutra.mjs cat pista voltas sementes(1,2,3)
import * as M from '../src/jogo/mundo.js';import {Evento} from '../src/jogo/evento.js';import {forca} from '../src/jogo/forca.js';
const [cat='f1',p='it-1922',v='14',sem='1,2,3']=process.argv.slice(2);let nf=0,ns=0,nv=0,R=0,ruim=0;
for(const s of sem.split(',')){const m=M.novoMundo(77),P=M.participantes(m,cat),ev=new Evento({cat,def:M.acharPista(m,p),voltas:+v,parts:P,etapas:['corrida'],clima:'seco',dif:70,regras:{danos:1,falhas:1,sc:1,punicoes:1},forca,semente:+s}),S=ev.cria();S.simulando=true;let ini=0,volta0=0;const D=[];
  while(!S.acabou()&&S.t<4*S.durEst+900){S.tick();for(const e of S.eventos){if(e.ev==='abandono'){nf++;D.push(`V${S.voltaLider+1} ${S.porId[e.id].piloto.sigla} ${e.motivo}`)}if(e.ev==='sc'){e.tipo==='sc'?ns++:nv++;ini=S.t;volta0=S.voltaLider;D.push(`[${e.tipo}${e.id?' por '+S.porId[e.id].piloto.sigla:''}]`)}if(e.ev==='verde'){D.push(`[verde ${(S.t-ini).toFixed(0)}s, ${S.voltaLider-volta0} voltas]`);ini=0}}S.eventos.length=0}
  R++;if(!S.acabou())ruim++;console.log(cat,p,'semente',s,S.acabou()?'ok':'NÃO ACABOU',D.join('; ')||'limpa')}
console.log('por corrida: fora',(nf/R).toFixed(1),'safety car',(ns/R).toFixed(1),'virtual/vermelha',(nv/R).toFixed(1));process.exit(ruim?1:0);
