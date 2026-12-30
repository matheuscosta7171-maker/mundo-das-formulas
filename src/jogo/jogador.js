// Modo Jogador: contrato, metas, reputação, rivalidade, entrevistas e evolução
import {clamp} from '../sim/util.js';
import {nota,valor,sorte,equipeDe,pilotosDe,mediaEquipe,posEsperada,noticia,tabela,geraPiloto,sigla,dispensa,preenche} from './mundo.js';
import {deOlho,olha,aposCorridaO,forcaEq} from './olheiros.js';
import {soltaSubs} from './vida.js';
import {CATEGORIAS} from '../dados/categorias.js';
export const ESTILOS={veloz:['Veloz',{vel:5,cons:-3},'Rápido em uma volta, menos regular.'],regular:['Regular',{cons:6,agr:-8},'Erra pouco e cuida dos pneus.'],agressivo:['Agressivo',{agr:16,larg:4,pneus:-4},'Larga bem e ataca sempre.'],chuva:['Mestre da chuva',{chuva:12,vel:-1},'Cresce quando a pista molha.']};
// os dois titulares da equipe onde o jogador vai entrar: ele escolhe quem fica, e o outro vai para a aba Livres
export const dupla=(m,cat,eq)=>pilotosDe(m,cat).filter(p=>p.equipe===eq&&p.id!=='eu'&&!p.reserva&&!p.subDe).sort((a,b)=>nota(b)-nota(a));
function abreVaga(m,cat,eq,eu,fica){const D=dupla(m,cat,eq).filter(p=>p.id!==eu);if(D.length<2)return;const sai=D.find(p=>p.id!==(D.some(q=>q.id===fica)?fica:D[0].id));soltaSubs(m,sai);delete sai.lesao;delete sai.tl;delete sai.prox;dispensa(m,sai);return sai}
export function criaJogador(m,d){ // substitui um piloto da equipe escolhida
  const base={f4:63,f3:69,f2:75,fe:78,f1:79}[d.cat]||63,E=ESTILOS[d.estilo][1],at={vel:base+4,agr:62,cons:base,larg:base+2,def:base,pneus:base-1,chuva:base+1};for(const k in E)at[k]=clamp(at[k]+E[k],35,95);
  const us=new Set(Object.values(m.pilotos).map(p=>p.sigla)),id='eu';let eq=[...m.equipes[d.cat]].sort((a,b)=>a.forca-b.forca)[4];const escolhida=m.equipes[d.cat].find(e=>e.id===d.equipe);if(escolhida)eq=escolhida;abreVaga(m,d.cat,eq.id,id,d.fica);
  const nn=+d.numero||7,uu=new Set(pilotosDe(m,d.cat).map(q=>q.numero)),dn=pilotosDe(m,d.cat).find(q=>q.numero===nn);if(dn){let n;do n=sorte().int(2,99);while(uu.has(n));dn.numero=n}
  m.pilotos[id]={id,nome:d.nome,sigla:sigla(d.nome,us),pais:d.pais,numero:+d.numero||7,idade:Math.max(d.cat==='f1'||d.cat==='fe'?18:15,+d.idade),fotoId:d.fotoId,at,pot:96,moral:75,conf:60,cat:d.cat,equipe:eq.id,ate:m.ano+(d.cat==='f1'?1:0),salario:d.cat==='f1'?1.5:d.cat==='fe'?.8:.1,hist:[],st:{gp:0,vit:0,pol:0,pod:0,pts:0,vr:0,aba:0,tit:0},aparencia:d.aparencia,capacete:d.capacete,macacao:d.macacao,criado:true};
  const j=novo(m,id);j.criado=true;j.rep={f4:12,f3:18,f2:28,fe:35,f1:38}[d.cat]||12;return j}
export function assumePiloto(m,id){const j=novo(m,id),p=m.pilotos[id];j.rep=clamp((nota(p)-55)*2.2,15,95);return j}
function novo(m,id){const j={id,rep:20,xp:0,dinheiro:.2,rel:{equipe:60,companheiro:60,imprensa:50},ofertas:[],duelo:{eu:0,ele:0},metas:null,aviso:[]};escolheRival(m,j,id);defineMetas(m,j,id);return j}
export function companheiro(m,j){const p=m.pilotos[j.id];return pilotosDe(m,p.cat).find(q=>q.equipe===p.equipe&&q.id!==p.id&&!q.lesao&&!q.reserva)}
// ---- troca de companheiro: quem sai fica livre, quem entra corre na próxima etapa
export const titularC=(m,j)=>{const p=m.pilotos[j.id];return Object.values(m.pilotos).find(q=>q.orig?.cat===p.cat&&q.orig.equipe===p.equipe&&!q.apos)||pilotosDe(m,p.cat).find(q=>q.equipe===p.equipe&&q.id!==p.id&&!q.reserva&&!q.subDe)};
const IDMAX={f2:26,f3:22,f4:19},MIN={f1:73,fe:72,f2:64,f3:58,f4:0},SOBE={f1:'f2',fe:'f2',f2:'f3',f3:'f4'};
export function candidatos(m,j,g){const p=m.pilotos[j.id],c=p.cat,L=Object.values(m.pilotos).filter(q=>q.id!==p.id&&!q.apos&&!q.lesao&&!q.subDe&&!q.fim&&!q.morto&&!q.despedida&&!q.criado&&q.equipe!==p.equipe);
  const ok=q=>(c!=='f1'&&c!=='fe'||q.idade>=18)&&nota(q)>=MIN[c]&&(!IDMAX[c]||q.idade<=IDMAX[c]);
  return L.filter(q=>g==='livres'?!q.cat&&!q.equipe&&(q.saiu?.cat===c||ok(q)):g==='grid'?q.cat===c&&q.equipe:q.cat===SOBE[c]&&q.equipe&&ok(q)).sort((a,b)=>g==='livres'&&!!b.real-!!a.real||nota(b)-nota(a))}
export function trocaCompanheiro(m,j,id){const p=m.pilotos[j.id],c=p.cat,e=equipeDe(m,p),q=m.pilotos[id],sai=titularC(m,j);if(!q||!e||q.apos||q.lesao||q.subDe||q.id===p.id||q.equipe===p.equipe||sai?.orig)return null;
  const de=equipeDe(m,q),cde=q.cat;if(sai){soltaSubs(m,sai);delete sai.lesao;delete sai.tl;delete sai.prox;dispensa(m,sai);sai.moral=clamp(sai.moral-10,20,100)}
  delete q.reserva;delete q.vagaDe;delete q.prox;delete q.livreTxt;delete q.saiu;q.cat=c;q.equipe=e.id;q.ate=Math.max(q.ate||0,m.ano+1);q.salario=+valor(q).toFixed(2);q.moral=clamp(q.moral+6,0,100);
  const u=new Set(pilotosDe(m,c).filter(x=>x!==q).map(x=>x.numero));if(u.has(q.numero)){let n;do n=sorte().int(2,99);while(u.has(n));q.numero=n}
  j.rel.companheiro=50;j.duelo={eu:0,ele:0};noticia(m,`${q.nome} é o novo companheiro de ${p.nome}`,`${de?`Deixa a ${de.nome}, da ${CATEGORIAS[cde].nome},`:'Estava sem contrato'} e corre pela ${e.nome} já na próxima etapa.${sai?` ${sai.nome} fica livre no mercado.`:''}`,c,'mercado');
  preenche(m,{jogadorId:j.id,so:true});return{sai,entra:q}}
function escolheRival(m,j,id){const p=m.pilotos[id],n=nota(p);const r=pilotosDe(m,p.cat).filter(q=>q.id!==id&&q.equipe!==p.equipe).sort((a,b)=>Math.abs(nota(a)-n)-Math.abs(nota(b)-n))[0];j.rival=r?.id;j.tensao=30;p.rival=j.rival;if(r)r.rival=id}
export function defineMetas(m,j){const p=m.pilotos[j.id],e=posEsperada(m,p);const alvo=clamp(Math.round(e*.9),1,18);j.metas=[{t:'camp',alvo,txt:`Terminar o campeonato em ${alvo}º ou melhor`},{t:'comp',txt:'Somar mais pontos que o companheiro de equipe'},{t:'podio',alvo:alvo<=6?4:1,txt:`Conquistar ${alvo<=6?'4 pódios':'1 pódio'}`}]}
export function metaOk(m,j,q){const p=m.pilotos[j.id],T=m.temp[p.cat];if(q.t==='camp')return tabela(m,p.cat).findIndex(x=>x.id===p.id)+1<=q.alvo&&T.etapa>0;if(q.t==='comp'){const c=companheiro(m,j);return(T.pts[p.id]||0)>(T.pts[c?.id]||0)}return(T.pos[p.id]||[]).filter(x=>x&&x<=3).length>=q.alvo}
export function aposCorrida(m,j,res){ // res: linhas do resultado da minha corrida
  const p=m.pilotos[j.id],eu=res.find(r=>r.id===p.id),c=companheiro(m,j),co=c&&res.find(r=>r.id===c.id),rv=res.find(r=>r.id===j.rival);if(!eu)return{};const esp=posEsperada(m,p),dif=eu.fora?-6:esp-eu.pos;const o={xp:0,rep:0,linhas:[]};
  const add=(t,x)=>{o.xp+=x;o.linhas.push([t,x])};add('Corrida disputada',20);if(!eu.fora){add(`${eu.pos}º lugar`,Math.max(4,46-eu.pos*2));if(eu.pos===1)add('Vitória',40);else if(eu.pos<=3)add('Pódio',20)}if(dif>0)add('Acima do esperado',dif*4);if(co&&!eu.fora&&(co.fora||eu.pos<co.pos)){add('Venceu o companheiro',12);j.duelo.eu++}else if(co&&!co.fora)j.duelo.ele++;if(rv&&!eu.fora&&(rv.fora||eu.pos<rv.pos)){add('Venceu o rival',12);j.tensao=clamp(j.tensao+6,0,100)}
  j.xp+=o.xp;o.rep=clamp(dif*(dif>0?.15:.35)+(eu.fora?-1:eu.pos===1?3:eu.pos<=3?1.8:eu.pos<=8?.6:-.6),-3,5);j.rep=clamp(j.rep+o.rep,0,100);j.rel.equipe=clamp(j.rel.equipe+clamp(dif*.8,-6,6)+(eu.obedeceu||0)*5,0,100);if(c)j.rel.companheiro=clamp(j.rel.companheiro+(eu.obedeceu>0?8:eu.obedeceu<0?-12:0)+(eu.toques?.includes?.(c.id)?-15:.5),0,100);
  o.olho=aposCorridaO(m,j,dif);j.entrevista=pergunta(m,j,eu,co,rv,dif);return o}
const NOMAT={vel:'Velocidade',cons:'Consistência',larg:'Largada',def:'Defesa',pneus:'Gestão de pneus',chuva:'Chuva',agr:'Agressividade'};export{NOMAT};
export const custoAt=v=>Math.round(14+Math.pow(Math.max(0,v-55),1.75)*.3);
export function treina(m,j,k){const p=m.pilotos[j.id],c=custoAt(p.at[k]);if(j.xp<c||p.at[k]>=99)return false;j.xp-=c;p.at[k]=Math.min(99,p.at[k]+1);return true}
function pergunta(m,j,eu,co,rv,dif){const R=sorte(),p=m.pilotos[j.id],riv=m.pilotos[j.rival],e=equipeDe(m,p);const Q=[];
  if(eu.fora)Q.push([`O abandono por ${eu.motivo} dói mais pelo ritmo que você tinha?`,[['A equipe vai resolver, confio neles.',{equipe:6}],['Isso não pode acontecer de novo.',{equipe:-6,rep:2}],['Corrida é assim, próxima.',{imprensa:3}]]]);
  else if(eu.pos===1)Q.push(['Vitória! A quem você dedica esse resultado?',[[`À ${e.nome}, o carro estava perfeito.`,{equipe:8}],['Ao trabalho que faço longe das câmeras.',{rep:3,equipe:-2}],['À torcida, que empurrou até o fim.',{imprensa:8}]]]);
  else if(dif<-3)Q.push(['Foi um resultado abaixo do esperado. O que faltou?',[['Faltou de mim. Vou trabalhar.',{equipe:5,moral:-2}],['O carro não ajudou em nada.',{equipe:-8,moral:3}],['Prefiro ver os dados antes.',{imprensa:-2}]]]);
  if(riv&&rv)Q.push([`${riv.nome} disse que você é previsível. Resposta?`,[['A resposta vem na pista.',{tensao:10,rep:2}],['Respeito muito o que ele faz.',{tensao:-12,imprensa:3}],['Previsível é ficar atrás de mim.',{tensao:22,imprensa:6,moral:4}]]]);
  if(co)Q.push(['Como está a relação com o companheiro de equipe?',[['Trabalhamos juntos pelo time.',{companheiro:8,equipe:4}],['Cada um no seu lado da garagem.',{companheiro:-6}],['Eu sou a referência aqui.',{companheiro:-14,rep:2}]]]);
  Q.push([`Qual é o objetivo realista com a ${e.nome}?`,[['Ganhar corridas o quanto antes.',{rep:3,equipe:-1}],['Evoluir etapa por etapa.',{equipe:5}],['Um passo de cada vez, sem promessas.',{imprensa:2}]]]);const[q,o]=R.um(Q);return{q,o}}
export function responde(m,j,i){const e=j.entrevista;if(!e)return;const f=e.o[i][1],p=m.pilotos[j.id];for(const k in f){if(k==='rep')j.rep=clamp(j.rep+f[k],0,100);else if(k==='tensao')j.tensao=clamp(j.tensao+f[k],0,100);else if(k==='moral')p.moral=clamp(p.moral+f[k],0,100);else j.rel[k]=clamp(j.rel[k]+f[k],0,100)}j.entrevista=null;return f}
export function fimAno(m,j,antes){ // antes do fechaTemporada: avalia metas
  j.metas.forEach(q=>q.ok=metaOk(m,j,q));const n=j.metas.filter(q=>q.ok).length;j.rep=clamp(j.rep+[-6,0,5,10][n],0,100);const ps=tabela(m,m.pilotos[j.id].cat).findIndex(x=>x.id===j.id)+1;j.xp+=n*60;olha(m,j,{peso:.6,pos:ps});return{metas:j.metas.map(q=>({...q})),n,pos:tabela(m,m.pilotos[j.id].cat).findIndex(x=>x.id===j.id)+1}}
// propostas para o próximo ano. Com contrato em vigor, só quem quer muito o piloto paga a multa; sem contrato, todas as interessadas aparecem
export function geraOfertas(m,j,pos){
  const R=sorte(),p=m.pilotos[j.id],c=p.cat||p.ultCat,L=[],emp=1+(j.ajuda?.empresario?.nota||0)*.0035,atual=equipeDe(m,p),preso=!!atual&&p.ate>=m.ano;
  const of=(cat,e,papel,v=50,x={})=>L.push({cat,eq:e.id,nome:e.nome,ate:m.ano+(cat==='f1'||cat==='fe'?R.int(0,v>=75?2:1):R.int(0,1)),salario:+Math.max(.08,valor(p)*(cat==='f1'?1:.35)*R.faixa(.85,1.1)*(1+(v-50)*.006)*emp).toFixed(2),papel,v:Math.round(v),...x});
  if(preso)L.push({cat:c,eq:atual.id,nome:atual.nome,ate:p.ate,salario:p.salario,papel:'Contrato em vigor',atual:true});else if(atual&&(j.rel.equipe>35||pos<=8))of(c,atual,'Renovação',clamp(j.rel.equipe,30,95));
  const T=deOlho(m,j,preso?75:55),q={};for(const x of T){if((q[x.cat]=(q[x.cat]||0)+1)>(x.cat===c?3:x.cat==='fe'&&c!=='fe'?1:3))continue;of(x.cat,x.e,(x.cat===c?'Outra equipe':x.cat==='fe'||c==='fe'?'Mudança de categoria':'Promoção')+(preso?', paga a sua multa':''),x.v,{multa:preso})}
  // quem termina no pódio do campeonato na base sempre recebe um convite para subir
  const up={f4:'f3',f3:'f2'}[c];if(up&&pos<=3&&!L.some(o=>o.cat===up))for(const x of deOlho(m,j,0).filter(x=>x.cat===up).slice(0,2))of(up,x.e,'Promoção',x.v);
  if(!L.length)for(const e of[...m.equipes[c]].filter(e=>e.id!==atual?.id).sort((a,b)=>forcaEq(a,c)-forcaEq(b,c)).slice(0,2))of(c,e,'Última vaga',20);j.ofertas=L;return L}
export function assina(m,j,o,fica){const p=m.pilotos[j.id];if(!(o.atual))abreVaga(m,o.cat,o.eq,j.id,fica);
  p.cat=o.cat;p.equipe=o.eq;p.ate=o.ate;p.salario=o.salario;j.ofertas=[];j.duelo={eu:0,ele:0};if(!o.atual){j.forma=[];j.rel.equipe=60}j.olho=null;if([...pilotosDe(m,p.cat)].some(q=>q.id!==p.id&&q.numero===p.numero))pilotosDe(m,p.cat).find(q=>q.id!==p.id&&q.numero===p.numero).numero=sorte().int(100,199);if(!o.atual)noticia(m,`${p.nome} fecha com a ${o.nome}`,`O piloto corre na ${CATEGORIAS[o.cat].nome} em ${m.ano}.`,o.cat)}
export function novoAno(m,j){j.rel.companheiro=60;escolheRival(m,j,j.id);defineMetas(m,j)}
