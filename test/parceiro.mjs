// Ao entrar numa equipe, a pessoa escolhe qual titular fica; o outro vai para a aba Livres
import * as M from '../src/jogo/mundo.js';import * as J from '../src/jogo/jogador.js';
let erros=0,n=0;const ruim=t=>{if(erros++<12)console.log('ERRO',t)};
const ve=(m,j,f,s,t)=>{n++;if(J.companheiro(m,j)?.id!==f.id)ruim(`${t}: companheiro ${J.companheiro(m,j)?.nome}, era para ser ${f.nome}`);if(!M.livres(m).some(q=>q.id===s.id))ruim(`${t}: ${s.nome} fora da aba Livres`);for(const c of M.CATS)if(M.participantes(m,c).length!==m.equipes[c].length*2)ruim(`${t}: grid ${c}`)};
const novo=(m,cat,eq,fica)=>{const j=J.criaJogador(m,{nome:'Teste Um',pais:'BR',idade:19,numero:27,cat,estilo:'veloz',equipe:eq,fica});M.preenche(m,{jogadorId:'eu',so:true});return j};
for(const cat of M.CATS){const N=M.novoMundo(3).equipes[cat].length;for(let e=0;e<N;e++)for(const i of[0,1]){const m=M.novoMundo(3),eq=m.equipes[cat][e].id,D=J.dupla(m,cat,eq);if(D.length!==2)ruim(`${cat} ${eq} tem ${D.length}`);const j=novo(m,cat,eq,D[i].id);ve(m,j,D[i],D[1-i],`criar ${cat} ${eq}`)}}
let per=0;for(let k=0;k<60;k++){const cat=['f1','f2','f3','fe'][k%4],m=M.novoMundo(k*13+5),j=novo(m,cat,m.equipes[cat][k%8].id),p=m.pilotos.eu;j.rep=85;while(m.temp[cat].etapa<m.temp[cat].cal.length){M.rapido(m,cat);M.avanca(m,cat)}p.ate=m.ano;const b=J.fimAno(m,j);M.fechaTemporada(m,{jogadorId:'eu'});
  for(const o of J.geraOfertas(m,j,b.pos).filter(o=>!o.atual)){const D=J.dupla(m,o.cat,o.eq);if(D.length!==2)continue;per++;const i=k%2;J.assina(m,j,o,D[i].id);M.preenche(m,{jogadorId:'eu',so:true});ve(m,j,D[i],D[1-i],`assinar ${o.cat}`);break}}
console.log({casos:n,contratos:per},'erros',erros);process.exit(erros?1:0);
