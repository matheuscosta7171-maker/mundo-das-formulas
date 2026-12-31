// Termômetro de preparação: quanto o piloto está pronto para correr em cada degrau, da Fórmula 4 até a Fórmula 1
import {clamp} from '../sim/util.js';
import {nota,tabela,evolui} from './mundo.js';
import {desempenho} from './olheiros.js';
export const DEGRAUS=['f4','f3','f2','f1'];
// nota, fama (reputação somada à fase atual) e número de corridas que cada degrau pede
const PEDE={f4:[60,0,0],f3:[72,36,8],f2:[79,54,22],f1:[85,74,45]};
export const PESO={hab:45,fama:30,res:15,exp:10};
export const NOMES={hab:'Habilidade',fama:'Reputação',res:'Resultados',exp:'Experiência'};
export const DICA={hab:'Use a experiência das corridas em Evoluir atributos.',fama:'Chegue acima do esperado e cumpra as metas da equipe.',res:'Suba na classificação do campeonato.',exp:'Dispute mais corridas.'};
const onde=p=>p.cat||p.ultCat;
export const nivel=c=>c==='fe'?2:DEGRAUS.indexOf(c);
function parte(m,j,c){const p=m.pilotos[j.id],[n,f,g]=PEDE[c],at=onde(p),T=m.temp[at],d=Math.max(1,nivel(c)-nivel(at));let ps=T?.etapa?tabela(m,at).findIndex(x=>x.id===p.id)+1:p.hist[0]?.pos||0;
  const corr=Math.max((j.corridas||[]).filter(x=>!x.curta).length,p.st.gp)+(p.real?20:0);
  return{hab:clamp((nota(p)-(n-16))/16,0,1),fama:clamp(desempenho(m,j)/f,0,1),res:ps?clamp((21-ps)/18,0,1)/Math.sqrt(d):0,exp:clamp(corr/g,0,1)}}
export function preparo(m,j,c){const at=onde(m.pilotos[j.id]);if(nivel(c)<=nivel(at)&&!(at==='fe'&&c==='f1'))return{c,pct:100,estado:c===at?'agora':'feito'};
  const x=parte(m,j,c),pct=Math.min(99,Math.round(Object.keys(PESO).reduce((s,k)=>s+x[k]*PESO[k],0)));const falta=Object.keys(PESO).sort((a,b)=>(1-x[b])*PESO[b]-(1-x[a])*PESO[a])[0];
  return{c,pct,estado:'falta',x,falta}}
export const caminho=(m,j)=>DEGRAUS.map(c=>preparo(m,j,c));
export const proximo=(m,j)=>caminho(m,j).find(x=>x.estado==='falta');
export const palavra=v=>v>=100?'Pronto':v>=80?'Quase pronto':v>=55?'No caminho':v>=30?'Em formação':'Começando';
// no fim do ano, antes de virar a temporada: guarda o termômetro
export function guardaAno(m,j){const p=m.pilotos[j.id],q=proximo(m,j);const x={ano:m.ano,cat:onde(p),pos:tabela(m,p.cat).findIndex(x=>x.id===j.id)+1,eq:m.equipes[p.cat]?.find(e=>e.id===p.equipe)?.nome||'',nota:nota(p),para:q?.c,pct:q?.pct};(j.prep=j.prep||[]).unshift(x);if(j.prep.length>30)j.prep.length=30;return x}
// a pessoa amadurece a cada temporada: jovem cresce sempre, mais ainda quando cumpre as metas
export function cresce(m,j,metas){const p=m.pilotos[j.id],de=nota(p);if(p.idade<=30)evolui({...p,at:p.at,pot:Math.max(p.pot,de+3)},.35+metas*.2);const x=j.prep?.[0];if(x)x.cresceu=[de,nota(p)];return[de,nota(p)]}
