// Evolução das equipes ao longo dos anos: cada uma vive um ciclo (crescendo, estável ou em queda) e desenvolve o carro peça por peça.
// As menores crescem com mais frequência e as grandes às vezes perdem o rumo, então a ordem de forças muda de verdade.
import {Rng,clamp} from '../sim/util.js';
import {sorte,mediaEquipe,noticia} from './mundo.js';
export const PECAS={motor:['Mapa de motor','Recuperação de energia','Escapamento','Turbo'],aero:['Asa dianteira','Assoalho','Laterais','Difusor','Asa traseira'],chassi:['Suspensão dianteira','Suspensão traseira','Freios','Distribuição de peso'],conf:['Câmbio','Sistema hidráulico','Arrefecimento','Parte elétrica']};
const K=['motor','aero','chassi','conf'],r1=v=>Math.round(v*10)/10;
const SOBE=['Novo investidor e fábrica ampliada','Túnel de vento novo','Contratação de um projetista de ponta','Acordo técnico para o motor','Reforma completa do departamento de aerodinâmica'],CAI=['Saída de engenheiros importantes','Corte no orçamento','Conceito do carro chegou ao limite','Mudança na direção da equipe'];
export const FASES={sobe:'Crescendo',firme:'Estável',cai:'Em queda'};
const pos=m=>[...m.equipes.f1].sort((a,b)=>mediaEquipe(b)-mediaEquipe(a));
function ciclo(m,e,t,cala){const R=sorte();e.ciclo={t,de:m.ano,ate:m.ano+(t==='sobe'?R.int(3,5):t==='cai'?R.int(1,3):R.int(1,2)),por:t==='sobe'?R.um(SOBE):t==='cai'?R.um(CAI):''};if(!cala&&t!=='firme')noticia(m,t==='sobe'?`${e.nome} começa um projeto para crescer`:`${e.nome} passa por um momento difícil`,`${e.ciclo.por}. ${t==='sobe'?'A meta é subir no grid ano após ano.':'O carro deve evoluir menos nas próximas temporadas.'}`,'f1','mercado')}
// sorteia o ciclo de quem terminou o anterior; pelo menos duas equipes da metade de baixo estão sempre crescendo
function ciclos(m,meu,cala){const R=sorte(),L=pos(m),n=L.length;L.forEach((e,i)=>{if(e.id===meu){delete e.ciclo;return}if(e.ciclo&&e.ciclo.ate>=m.ano)return;const f=i/(n-1),x=R.n(),s=.1+.42*f,c=.42-.36*f;ciclo(m,e,x<s?'sobe':x<s+c&&e.ciclo?.t!=='cai'&&(i>3||L.slice(0,4).filter(q=>q!==e&&q.ciclo?.t==='cai'&&q.ciclo.ate>=m.ano).length<2)?'cai':'firme',cala)});
  const B=L.slice(5).filter(e=>e.id!==meu);while(B.filter(e=>e.ciclo.t==='sobe').length<2){const X=B.filter(e=>e.ciclo.t!=='sobe');if(!X.length)break;ciclo(m,R.um(X),'sobe',cala)}}
const anota=m=>{m.nivel=m.nivel||[];const q=Object.fromEntries(m.equipes.f1.map(e=>[e.id,mediaEquipe(e)])),x=m.nivel.find(x=>x.ano===m.ano);if(!x)m.nivel.push({ano:m.ano,q});if(m.nivel.length>12)m.nivel.shift()};
function projeto(m,e){const R=sorte(),k=R.um(K.filter(k=>k!==e.dev?.k)),usa=(e.feitas||[]).slice(0,3).map(x=>x.n);e.dev={k,n:R.um(PECAS[k].filter(n=>!usa.includes(n))),pct:0}}
// completa mundos novos e saves antigos
export function arrumaE(m,meu){if(!m?.equipes?.f1)return m;if(!m.equipes.f1.some(e=>e.ciclo))ciclos(m,meu,true);if(!m.nivel?.some(x=>x.ano===m.ano))anota(m);for(const e of m.equipes.f1){e.feitas=e.feitas||[];if(e.id===meu){delete e.dev;delete e.ciclo}else{if(!e.ciclo)ciclo(m,e,'firme',true);if(!e.dev)projeto(m,e)}}return m}
export function guarda(m,e,k,n,g,tam){e.feitas=e.feitas||[];e.feitas.unshift({ano:m.ano,et:m.temp.f1.etapa,k,n,g,...(tam?{tam}:{})});if(e.feitas.length>30)e.feitas.length=30}
export const pecaDe=k=>sorte().um(PECAS[k]);
// a cada etapa da F1 os projetos avançam; quando um termina, a peça entra no carro
export function desenvolve(m,meu,etapas=1){arrumaE(m,meu);const R=sorte(),o=[];for(let i=0;i<etapas;i++)for(const e of m.equipes.f1){if(e.id===meu)continue;const t=e.ciclo.t;e.dev.pct+=t==='sobe'?R.faixa(16,30):t==='cai'?R.faixa(4,11):R.faixa(9,20);if(e.dev.pct<100)continue;const{k,n}=e.dev,g=r1(R.faixa(.4,1.1)*(t==='sobe'?1.25:1)),a=mediaEquipe(e);e[k]=clamp(r1(e[k]+g),60,98);guarda(m,e,k,n,g);o.push({e,k,n,g});projeto(m,e);if(mediaEquipe(e)>a&&R.chance(.35))noticia(m,`${e.nome} leva peça nova para a pista`,`${n}: o carro ganha ${String(g).replace('.',',')} em ${{motor:'motor',aero:'aerodinâmica',chassi:'chassi',conf:'confiabilidade'}[k]}.`,'f1')}return o}
// virada do ano: carros novos. Quem cresce dá um salto, quem cai fica para trás, e a média do grid continua a mesma
export function viraEquipes(m,meu){arrumaE(m,meu);const R=sorte(),L=m.equipes.f1.filter(e=>e.id!==meu),antes=pos(m).map(e=>e.id);
  for(const e of L){const t=e.ciclo.t,d=t==='sobe'?R.faixa(1.2,2.9):t==='cai'?-R.faixa(1,2.6):R.gauss()*.5;for(const k of K)e[k]+=d*(k==='conf'?.6:1)+R.gauss()*.9+(mediaEquipe(e)<74?.5:0)}
  for(const k of K){const md=L.reduce((s,e)=>s+e[k],0)/L.length,al={motor:88.5,aero:84,chassi:84.5,conf:83.5}[k];for(const e of L)e[k]=clamp(r1(e[k]+al-md),68,96)}
  for(const e of L)projeto(m,e);ciclos(m,meu);anota(m);
  const dep=pos(m);for(const[i,e]of dep.entries()){const s=antes.indexOf(e.id)-i;if(e.id!==meu&&s>=3){noticia(m,`${e.nome} é a surpresa da pré-temporada`,`O carro de ${m.ano} subiu ${s} posições na ordem de forças${e.ciclo.t==='sobe'?`. ${e.ciclo.por}`:''}.`,'f1','mercado');break}}
  // nas outras categorias os carros são quase iguais: a diferença é o trabalho da equipe
  for(const c of['f2','f3','f4','fe'])for(const e of m.equipes[c])e.forca=clamp(e.forca+R.gauss()*.45-e.forca*.06+(e.forca<-.5?.12:0),-1.5,Math.max(1.5,e.forca))}
export const ordemForca=pos;
