// Vida fora da pista no Modo Jogador: dinheiro, patrocínios, equipe pessoal, equipe técnica do time e evolução do carro
import {clamp} from '../sim/util.js';
import {sorte,nota,valor,equipeDe,mediaEquipe,posEsperada,noticia} from './mundo.js';
import {geraStaff,AREAS} from './carreira.js';
import {guarda,pecaDe} from './evolui.js';
import {PATROCINADORES,NOMES} from '../dados/mundo.js';
const r3=v=>Math.round(v*1000)/1000;
// quem trabalha para o piloto: [nome, o que faz]
export const AJUDA={treinador:['Treinador','Aumenta a experiência ganha em cada corrida'],assessor:['Assessoria de imprensa','Reputação sobe mais e patrocínios pagam melhor'],empresario:['Empresário','Consegue salários maiores nas propostas de contrato'],fisico:['Preparador físico','Recupera moral e confiança e encurta lesões']};
// a equipe técnica que cuida do carro do jogador
export const TECNICOS={chefe:['Chefe de equipe','Decide as prioridades do time'],diretor:['Diretor técnico','Cada melhoria do carro rende mais'],engenheiro:['Engenheiro de corrida','Fala com você no rádio'],aerod:['Engenheiro de aerodinâmica','Melhorias de aerodinâmica rendem mais'],motores:['Engenheiro de motores','Melhorias de motor rendem mais'],dados:['Analista de dados','Os treinos livres rendem mais'],mecanico:['Chefe de mecânicos','Paradas mais rápidas']};
const nome=()=>{const R=sorte(),p=R.um(Object.keys(NOMES)),[a,b]=NOMES[p].map(s=>s.split(' '));return[R.um(a)+' '+R.um(b),p]};
const pessoa=(cargo,n)=>{const[q,p]=nome();return{id:'h'+Math.floor(sorte().n()*1e9),cargo,nome:q,pais:p,nota:n,custo:r3(Math.pow(n/52,5.2)*.012)}};
export const din=v=>{const s=v<0?'-':'',a=Math.abs(v);return a>=.9995?`${s}${a.toFixed(a<10?2:1).replace('.',',')} mi`:`${s}${Math.round(a*1000)} mil`};
// completa saves antigos
export function arrumaJ(m,j){j.ajuda=j.ajuda||{};j.patro=j.patro||[];j.extrato=j.extrato||[];j.corridas=j.corridas||[];j.carro=j.carro||{pts:0,foco:'aero',feitas:[]};const p=m.pilotos[j.id];if(!j.candidatos)candidatos(j);if(!j.ofertasP)ofertasPatro(m,j);if(p?.equipe&&j.tecEq!==p.cat+p.equipe)equipeTecnica(m,j);return j}
export function lancaJ(j,t,v){j.dinheiro=r3(j.dinheiro+v);j.extrato.unshift([t,r3(v)]);if(j.extrato.length>40)j.extrato.length=40}
export function candidatos(j){const R=sorte(),b=38+j.rep*.45;j.candidatos=Object.keys(AJUDA).flatMap(k=>[0,1].map(i=>pessoa(k,clamp(Math.round(b+(i?14:-4)+R.gauss()*6),30,97))))}
export function contrataJ(j,id){const s=j.candidatos.find(x=>x.id===id);if(!s)return;if(j.dinheiro<s.custo*2)return`Você precisa de ${din(s.custo*2)} guardados, o custo de duas etapas.`;j.ajuda[s.cargo]=s;j.candidatos=j.candidatos.filter(x=>x!==s)}
export function dispensaJ(j,k){delete j.ajuda[k]}
// escala do mundo de cada categoria: um piloto da F4 não vale o mesmo que um da F1
const ESC={f4:.012,f3:.022,f2:.05,fe:.1,f1:.2};
export function ofertasPatro(m,j){const R=sorte(),p=m.pilotos[j.id],cat=p.cat||'f4',k=ESC[cat]*(.5+j.rep/55)*(1+((j.ajuda?.assessor?.nota||0)*.004)),e=clamp(Math.round(posEsperada(m,p)),1,18);const alvos=[Math.min(16,e+3),Math.max(2,e),Math.max(1,Math.round(e*.5))];
  j.ofertasP=R.embaralha(PATROCINADORES).filter(n=>!j.patro.some(q=>q.nome===n)).slice(0,3).map((nome,i)=>({nome,fixo:r3(k*[1,.75,.45][i]*R.faixa(.85,1.15)),bonus:r3(k*[.3,.9,2.4][i]),alvo:alvos[i],resta:R.int(4,9),falhas:0,txt:alvos[i]===1?'Bônus em cada vitória':`Bônus se você terminar entre os ${alvos[i]}`}))}
export const MAXP=3;
export function assinaPatro(m,j,i){if(j.patro.length>=MAXP)return'Você já tem três patrocinadores. Espere um contrato acabar.';const q=j.ofertasP.splice(i,1)[0];if(!q)return;j.patro.push(q);const luvas=r3(q.fixo);lancaJ(j,`Assinatura com ${q.nome}`,luvas);noticia(m,`${m.pilotos[j.id].nome} tem novo patrocinador`,`A ${q.nome} fecha por ${q.resta} etapas.`,m.pilotos[j.id].cat)}
export function equipeTecnica(m,j){const p=m.pilotos[j.id],e=equipeDe(m,p),R=sorte(),b=p.cat==='f1'?mediaEquipe(e)-10:{fe:74,f2:64,f3:58,f4:52}[p.cat]+(e.forca||0)*4;j.tecEq=p.cat+p.equipe;j.tec=Object.fromEntries(Object.keys(TECNICOS).map(k=>{const[q,pais]=nome();return[k,{nome:q,pais,nota:clamp(Math.round(b+R.gauss()*7),35,97)}]}));j.carro.pts=0}
export const CUSTO_M=100;
// quanto a próxima melhoria rende ao carro
export function ganhoM(m,j,f=j.carro.foco){const t=j.tec,p=m.pilotos[j.id],extra=f==='aero'?t.aerod.nota:f==='motor'?t.motores.nota:60;const k=(.55+t.diretor.nota/150)*(1+(extra-60)*.006);return p.cat==='f1'?Math.round(1.5*k*10)/10:Math.round(.5*k*100)/100}
// trabalho dos treinos livres vira pontos de desenvolvimento
export function aposTreino(m,j,voltas){const g=Math.round(Math.min(10,voltas*1.3)*(.7+(j.tec.dados.nota)/170));j.carro.pts+=g;const l=melhora(m,j);return{g,l}}
function melhora(m,j){const L=[],p=m.pilotos[j.id],e=equipeDe(m,p);while(j.carro.pts>=CUSTO_M){j.carro.pts-=CUSTO_M;const f=j.carro.foco,g=ganhoM(m,j);const n=pecaDe(f);if(p.cat==='f1')guarda(m,e,f,n,g,3);if(p.cat==='f1')e[f]=clamp(Math.round((e[f]+g)*10)/10,50,99);else e.forca=clamp(Math.round(((e.forca||0)+g)*100)/100,-3,4);j.carro.feitas.unshift({ano:m.ano,etapa:m.temp[p.cat].etapa,f,n,g,cat:p.cat});j.carro.tot=(j.carro.tot??j.carro.feitas.length-1)+1;j.carro.feitas.length=Math.min(12,j.carro.feitas.length);L.push(`${n}: +${String(g).replace('.',',')}`)}return L}
export function escolheFoco(j,f){if(AREAS[f])j.carro.foco=f}
// dia de testes pago pelo piloto, uma vez por etapa
export const custoTeste=(m,j)=>r3(ESC[m.pilotos[j.id].cat||'f4']*1.6);
export function teste(m,j){const p=m.pilotos[j.id],T=m.temp[p.cat],k=m.ano+'|'+p.cat+'|'+T.etapa,c=custoTeste(m,j);if(j.testeEm===k)return'Você já testou antes desta etapa.';if(j.dinheiro<c)return'Dinheiro insuficiente para um dia de testes.';j.testeEm=k;lancaJ(j,'Dia de testes',-c);j.xp+=30;j.carro.pts+=6;melhora(m,j)}
// contas e desenvolvimento depois de cada corrida
export function aposCorridaJ(m,j,R,ev,o){const p=m.pilotos[j.id],eu=R.find(r=>r.id===p.id),n=m.temp[p.cat].cal.length;if(!eu)return{linhas:[],melhorias:[],pts:0};const A=[],L=(t,v)=>{if(Math.abs(v)>=.0005){lancaJ(j,t,v);A.push([t,v])}};
  L('Salário',(p.salario||0)/n);if(eu.pontos)L('Prêmio por pontos',eu.pontos*ESC[p.cat]*.012);for(const q of j.patro){const b=!eu.fora&&eu.pos<=q.alvo;L(q.nome,q.fixo+(b?q.bonus:0));q.falhas=b?0:q.falhas+1;q.resta--}
  for(const q of j.patro.filter(q=>q.resta<=0)){if(sorte().chance(.35+j.rep*.006-(q.falhas>2?.4:0))){q.resta=sorte().int(4,8);q.fixo=r3(q.fixo*1.08);noticia(m,`${q.nome} renova com ${p.nome}`,`Mais ${q.resta} etapas de contrato.`,p.cat)}}j.patro=j.patro.filter(q=>q.resta>0);
  for(const k in j.ajuda)L(AJUDA[k][0],-j.ajuda[k].custo);if(j.dinheiro<0){const k=Object.keys(j.ajuda).sort((a,b)=>j.ajuda[b].custo-j.ajuda[a].custo)[0];if(k){A.push([`${AJUDA[k][0]} saiu por falta de pagamento`,0]);delete j.ajuda[k]}j.dinheiro=0}
  const t=j.ajuda.treinador;if(t){const x=Math.round(o.xp*t.nota*.005);j.xp+=x;o.linhas.push(['Treinador',x]);o.xp+=x}const as=j.ajuda.assessor;if(as){if(o.rep>0)j.rep=clamp(j.rep+o.rep*as.nota*.004,0,100);j.rel.imprensa=clamp(j.rel.imprensa+1.5,0,100)}const fi=j.ajuda.fisico;if(fi){p.moral=clamp(p.moral+fi.nota*.04,0,100);p.conf=clamp(p.conf+fi.nota*.03,0,100)}
  // o desempenho na pista paga o desenvolvimento do carro
  const dif=eu.fora?-4:posEsperada(m,p)-eu.pos;let g=eu.fora?6:16+clamp(dif*3.2,-10,26)+(eu.pos===1?12:eu.pos<=3?8:eu.pontos?4:0);g=Math.round(Math.max(4,g)*(.7+j.rel.equipe/200));j.carro.pts+=g;const M=melhora(m,j);if(M.length)noticia(m,`${equipeDe(m,p).nome} estreia novidades`,`O carro de ${p.nome} ganha melhorias: ${M.join(', ')}.`,p.cat);
  if(m.temp[p.cat].etapa%2===0){ofertasPatro(m,j);candidatos(j)}return{linhas:A,melhorias:M,pts:g}}
// histórico corrida a corrida
export function anota(m,j,R,ev,e){const eu=R.find(r=>r.id===j.id);if(!eu)return;const T=m.temp[ev.cat];j.corridas.unshift({ano:m.ano,et:T.etapa+1,cat:ev.cat,pista:ev.def.nome,curta:e.t==='curta'?1:0,eq:eu.equipe.nome,grid:eu.grid,pos:eu.fora?0:eu.pos,mot:eu.fora?eu.motivo:'',pts:eu.pontos||0,melhor:eu.melhor?Math.round(eu.melhor*1000)/1000:null,vr:eu.melhor&&eu.melhor===Math.min(...R.map(r=>r.melhor||1e9))?1:0});if(j.corridas.length>400)j.corridas.length=400}
