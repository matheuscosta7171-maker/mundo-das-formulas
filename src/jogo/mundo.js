// Mundo vivo: temporadas de todas as categorias, carreiras dos pilotos, mercado, notícias e história
import {arquiva,detalhe} from './arquivo.js';
import {Rng,clamp} from '../sim/util.js';
import {EQUIPES_F1,PILOTOS_F1,EQUIPES_REAIS,LIVRES_REAIS,CARROS_CAT,NOMES,CALENDARIOS,PATROCINADORES,PAISES} from '../dados/mundo.js';
import {fases} from './fase.js';
import {CATEGORIAS} from '../dados/categorias.js';
import {PISTAS} from '../dados/pistas.js';
import {homenageia,viraAntes,viraContratos,devolveTodos} from './vida.js';
import {viraEquipes} from './evolui.js';
export const CATS=['f1','f2','f3','f4','fe'];
const FAIXA={f1:[82,92],f2:[73,84],f3:[67,78],f4:[58,71],fe:[78,89]};
let R=new Rng(Date.now()%1e9);
export const sorte=()=>R;
export const nota=p=>Math.round(p.at.vel*.42+p.at.cons*.18+p.at.larg*.07+p.at.def*.09+p.at.pneus*.12+p.at.chuva*.12);
// até onde o piloto pode chegar. Depois dos 30 quem não é treinado pela pessoa não cresce mais, então o potencial é o nível de hoje
export const potencial=p=>{const n=nota(p);return p.idade>30&&!p.criado&&!p.treinado?n:Math.max(n,Math.round(p.pot||n))};
export const valor=p=>Math.max(.1,Math.pow(Math.max(0,nota(p)-60)/8,3.1)*(p.idade<24?1.25:p.idade>34?.75:1)*.45); // salário justo, em milhões por ano
export function sigla(nome,usadas){const s=nome.split(' ').pop().normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase();for(const t of[s.slice(0,3),s[0]+s[1]+s[3],s[0]+s[2]+s[3],nome[0]+s.slice(0,2),s[0]+s[2]+s[4]])if(t&&t.length===3&&!/undefined/.test(t)&&!usadas.has(t))return t;let i=0;while(usadas.has(s.slice(0,2)+(i%10)))i++;return s.slice(0,2)+i%10}
export function geraPiloto(m,cat,o={}){const pais=o.pais||R.um(Object.keys(NOMES)),[a,b]=NOMES[pais].map(s=>s.split(' '));let nome,t=0;do{nome=R.um(a)+' '+R.um(b)}while(Object.values(m.pilotos).some(p=>p.nome===nome)&&t++<30);const [lo,hi]=FAIXA[cat]||FAIXA.f4,v=()=>Math.round(clamp(R.faixa(lo,hi)+R.gauss()*3,40,96));
  const id='g'+(m.seq=(m.seq||0)+1),us=new Set(Object.values(m.pilotos).filter(p=>!p.apos).map(p=>p.sigla));const at={vel:v(),agr:R.int(45,92),cons:v()-3,larg:v(),def:v()-2,pneus:v()-4,chuva:R.int(lo-8,hi+4)};
  const idade=o.idade||{f1:R.int(21,34),f2:R.int(18,24),f3:R.int(17,21),f4:R.int(15,18),fe:R.int(22,36)}[cat]||17;const p={id,nome,sigla:sigla(nome,us),pais,numero:numeroLivre(m,cat),idade,at,pot:clamp(Math.round(nota({at})+R.faixa(3,cat==='f4'?30:cat==='f3'?23:cat==='f2'?15:6)),60,97),moral:70,conf:60,hist:[],st:novoSt()};m.pilotos[id]=p;return p}
const novoSt=()=>({gp:0,vit:0,pol:0,pod:0,pts:0,vr:0,aba:0,tit:0});
function numeroLivre(m,cat){const u=new Set(Object.values(m.pilotos).filter(p=>p.cat===cat&&!p.apos).map(p=>p.numero));let n;do n=R.int(2,99);while(u.has(n));return n}
export function novoMundo(sem){R=new Rng(sem||Date.now()%1e9);const m={v:2,ano:2027,seq:0,pilotos:{},equipes:{},temp:{},noticias:[],campeoes:[],hall:[],rec:{},regras:{pontos:null,durab:1,teto:1,curtas:10,cur10:1,vr:0},semana:0};
  m.equipes.f1=EQUIPES_F1.map(e=>({...e}));for(const c in EQUIPES_REAIS)m.equipes[c]=EQUIPES_REAIS[c].map(([id,nome,cor,cor2,forca,,carro])=>({id:c+'_'+id,nome,cor,cor2,forca,carro:carro||CARROS_CAT[c]}));
  for(const p of PILOTOS_F1){m.pilotos[p.id]={...p,at:{...p.at},cat:'f1',pot:Math.max(nota(p)+(p.idade<24?R.int(5,10):p.idade<28?2:0),nota(p)),moral:70,conf:65,hist:[],st:novoSt()}}
  for(const c in EQUIPES_REAIS)for(const [t,,,,,P] of EQUIPES_REAIS[c])for(const [nome,sg,pais,numero,idade,n] of P){const v=(a=3)=>Math.round(clamp(n+R.gauss()*a,45,96)),id=c+'_'+sg.toLowerCase();const at={vel:v(1.5),agr:R.int(60,90),cons:v(),larg:v(),def:v(),pneus:v(),chuva:v(4)};m.pilotos[id]={id,nome,sigla:sg,pais,numero,idade,at,real:[0,0,0],pot:clamp(Math.round(nota({at})+(idade<22?R.faixa(5,15):idade<26?R.faixa(2,7):0)),60,96),moral:70,conf:60,cat:c,equipe:c+'_'+t,ate:2027+R.int(0,1),hist:[],st:novoSt()}}
  for(const c of['f2','f3','f4','fe'])for(const e of vagas(m,c)){const p=geraPiloto(m,c);p.cat=c;p.equipe=e.id;p.ate=m.ano+R.int(0,1)}
  for(const p of Object.values(m.pilotos)){p.salario=+valor(p).toFixed(2);if(p.cat!=='f1')continue;p.rival=R.um(PILOTOS_F1.filter(q=>q.id!==p.id&&q.equipe!==p.equipe)).id}
  for(let i=0;i<10;i++){const p=geraPiloto(m,R.um(['f2','f2','fe']));p.cat=null;p.equipe=null}
  poeLivres(m);novaTemp(m);noticia(m,'A temporada '+m.ano+' vai começar',`As cinco categorias abrem o calendário. ${m.pilotos.p_ant.nome} defende o título da Fórmula 1.`,'f1');return m}
// pilotos reais que ainda correm e estão sem contrato; entram também nos mundos já começados
export function poeLivres(m){if(!m||m.livR||(m.v||0)<2||!m.pilotos)return;m.livR=1;const P=Object.values(m.pilotos),nomes=new Set(P.map(p=>p.nome)),us=new Set(P.map(p=>p.sigla)),r=new Rng(m.sem||77);
  // livres inventados não ficam acima dos reais
  for(const p of P)if(p.id[0]==='g'&&!p.cat&&!p.equipe&&!p.apos&&!p.st.gp&&nota(p)>80){const d=nota(p)-80+r.int(0,4);for(const k of['vel','cons','larg','def','pneus','chuva'])p.at[k]=clamp(p.at[k]-d,40,96)}
  for(const [nome,sg,pais,numero,idade,n,real,txt] of LIVRES_REAIS){if(nomes.has(nome))continue;const v=(a=2)=>Math.round(clamp(n+r.gauss()*a,45,96)),at={vel:v(1),agr:r.int(60,88),cons:v(),larg:v(),def:v(),pneus:v(),chuva:v(3)},id='l_'+sg.toLowerCase(),i=idade+Math.max(0,m.ano-2027);
    m.pilotos[id]={id,nome,sigla:us.has(sg)?sigla(nome,us):sg,pais,numero,idade:i,at,real,pot:clamp(Math.round(nota({at})+(i<23?r.faixa(3,9):i<26?2:0)),60,95),moral:65,conf:60,cat:null,equipe:null,livreTxt:txt,salario:0,ate:m.ano-1,hist:[],st:novoSt()}}}
// quem perde a vaga fica livre, com a última equipe anotada
export function dispensa(m,p){const e=equipeDe(m,p);if(e)p.saiu={ano:m.ano,cat:p.cat,eq:e.nome,cor:e.cor};delete p.livreTxt;delete p.vagaDe;p.cat=null;p.equipe=null}
export const livres=m=>Object.values(m.pilotos).filter(p=>!p.cat&&!p.equipe&&!p.apos&&!p.morto&&!p.fim&&!p.criado).sort((a,b)=>((b.saiu?.ano===m.ano)-(a.saiu?.ano===m.ano))||!!b.real-!!a.real||nota(b)-nota(a));
// vitórias e títulos na F1 somando a carreira real (até 2026) e o que aconteceu neste mundo
export function f1Total(m,p){const T=m.temp.f1,H=p.hist.filter(x=>x.cat==='f1');return{vit:(p.real?.[0]||0)+H.reduce((s,x)=>s+(x.vit||0),0)+(p.cat==='f1'?(T.pos[p.id]||[]).filter(x=>x===1).length:0),tit:(p.real?.[2]||0)+H.filter(x=>x.pos===1).length}}
export function novaTemp(m){for(const c of CATS){m.temp[c]={cal:(m.cal?.[c]||CALENDARIOS[c]).filter(id=>acharPista(m,id)),etapa:0,pts:{},eq:{},res:[],pos:{}}}}
export const acharPista=(m,id)=>PISTAS.find(p=>p.id===id)||(m?.pistasExtra||[]).find(p=>p.id===id);
export function noticia(m,t,x,cat,tipo='noticia'){m.noticias.unshift({ano:m.ano,etapa:(m.temp[cat||'f1']?.etapa||0),t,x,cat,tipo});if(m.noticias.length>90)m.noticias.length=90}
export const pilotosDe=(m,c)=>Object.values(m.pilotos).filter(p=>p.cat===c&&p.equipe&&!p.apos);
export const equipeDe=(m,p)=>p.equipe?m.equipes[p.cat]?.find(e=>e.id===p.equipe):null;
export function perfEquipe(e,cat){if(cat!=='f1')return{pot:1,df:1,mu:1+(e.forca||0)*.002,conf:1};return{pot:1+(e.motor-85)*.0016,df:1+(e.aero-85)*.0028,mu:1+(e.chassi-85)*.0005,conf:.55+e.conf*.0056}}
export const mediaEquipe=e=>Math.round(e.motor*.3+e.aero*.4+e.chassi*.2+e.conf*.1);
export function participantes(m,cat,fotoCap){const L=[];for(const e of m.equipes[cat])for(const p of Object.values(m.pilotos).filter(p=>p.cat===cat&&p.equipe===e.id&&!p.apos&&!p.lesao&&!p.reserva).slice(0,2))L.push({piloto:p,equipe:e,perf:perfEquipe(e,cat)});return L}
export function pontosDa(m,cat,curta){const C=CATEGORIAS[cat];if(curta)return C.pontosSprint;return m.pontos?.[cat]||(cat==='f1'&&m.regras.pontos)||C.pontos}
// ---- resultado de uma corrida entra no campeonato (vindo da pista 3D ou do cálculo rápido)
export function registra(m,cat,pistaId,res,o={}){ // res:[{id,fora,melhor}] em ordem
  const T=m.temp[cat],pts=pontosDa(m,cat,o.curta);const vr=res.filter(r=>r.melhor).sort((a,b)=>a.melhor-b.melhor)[0];
  res.forEach((r,i)=>{const p=m.pilotos[r.id];if(!p)return;let q=r.fora?0:(pts[i]||0);if(!o.curta&&m.regras.vr&&vr&&vr.id===r.id&&i<10)q+=1;T.pts[r.id]=(T.pts[r.id]||0)+q;if(p.equipe)T.eq[p.equipe]=(T.eq[p.equipe]||0)+q;p.st.pts+=q;if(o.curta)return;p.st.gp++;if(r.fora)p.st.aba++;else{if(i===0)p.st.vit++;if(i<3)p.st.pod++}if(vr&&vr.id===r.id)p.st.vr++;(T.pos[r.id]=T.pos[r.id]||[]).push(r.fora?0:i+1);
    const esp=posEsperada(m,p);p.moral=clamp(p.moral+(r.fora?-3:clamp((esp-i-1)*.8,-5,7)),20,100);p.conf=clamp(p.conf+(r.fora?-2:clamp((esp-i-1)*.6,-4,6)),20,100)});
  if(o.pole&&m.pilotos[o.pole]&&!o.curta){m.pilotos[o.pole].st.pol++;if(CATEGORIAS[cat].pontosPole){T.pts[o.pole]=(T.pts[o.pole]||0)+3}}
  T.res.push({p:pistaId,curta:!!o.curta,pole:o.pole,vr:vr?.id,vt:vr?.melhor,ord:res.map(r=>r.fora?'-'+r.id:r.id),...detalhe(res,o)});T.qe=T.qe||{};for(const r of res){const e=m.pilotos[r.id]?.equipe,v=T.qe[r.id];if(!e)continue;if(v&&v!==e)for(const c of T.res.slice(0,-1))if(!c.tr?.[r.id])(c.tr=c.tr||{})[r.id]=v;T.qe[r.id]=e} // quem troca de equipe no meio do ano mantém a antiga nas corridas já feitas
 
  if(!o.curta){T.etapa++;const w=m.pilotos[res[0].id],nm=acharPista(m,pistaId)?.nome||pistaId;if(cat==='f1'||o.principal||R.chance(.4))noticia(m,`${w.nome} vence em ${nm}`,frase(m,cat,res,T),cat);
    if(cat==='f1'){const top=Math.max(...m.equipes.f1.map(mediaEquipe)),i=res.slice(0,3).findIndex(r=>{const e=equipeDe(m,m.pilotos[r.id]);return e&&!r.fora&&mediaEquipe(e)<top-5});if(i>=0){const p=m.pilotos[res[i].id];noticia(m,i?`Zebra no pódio em ${nm}`:`Zebra vence em ${nm}`,`${p.nome} leva a ${equipeDe(m,p).nome} ao ${i+1}º lugar, à frente de carros bem mais fortes.`,cat)}}}}
function frase(m,cat,res,T){const n=id=>m.pilotos[id]?.nome,L=tabela(m,cat);const a=res.filter(r=>r.fora).length;return`${n(res[1].id)} e ${n(res[2].id)} completam o pódio da ${CATEGORIAS[cat].nome}. ${n(L[0].id)} lidera o campeonato com ${L[0].pts} pontos${a?`. ${a} ${a>1?'carros abandonaram':'carro abandonou'}`:''}.`}
export function tabela(m,cat){const T=m.temp[cat];return pilotosDe(m,cat).map(p=>({id:p.id,pts:T.pts[p.id]||0,v:(T.pos[p.id]||[]).filter(x=>x===1).length,b:Math.min(99,...(T.pos[p.id]||[]).filter(x=>x))})).sort((a,b)=>b.pts-a.pts||b.v-a.v||a.b-b.b)}
export function tabelaEq(m,cat){const T=m.temp[cat];return m.equipes[cat].map(e=>({id:e.id,e,pts:T.eq[e.id]||0})).sort((a,b)=>b.pts-a.pts)}
// nas categorias de base e na Fórmula E os carros são quase iguais: o melhor do papel é esperado perto do 5º lugar, não sempre em 1º
export function posEsperada(m,p){if(!p.equipe)return 12;const c=p.cat,f1=c==='f1',f=q=>f1?mediaEquipe(equipeDe(m,q))*.75+nota(q)*.4:(equipeDe(m,q)?.forca||0)*1.5+nota(q);const v=f(p),L=pilotosDe(m,c),r=L.filter(q=>f(q)>v).length+1;return f1?r:Math.max(1,Math.round(11.5+(r-11.5)*.62))}
export function rapido(m,cat){ // corrida das outras categorias, calculada por força e sorte (não é a simulação 3D)
  const T=m.temp[cat];if(T.etapa>=T.cal.length)return;const Q=participantes(m,cat),F=fases(Q,R.int(1,1e6)).F;const L=Q.map(({piloto:p,equipe:e})=>{const b=(cat==='f1'?mediaEquipe(e)*1.1:(e.forca||0)*1.5)+nota(p)+(p.moral-70)*.04+F[p.id]*620;return{id:p.id,s:b+R.gauss()*(cat==='f1'?4:5.2),q:b+R.gauss()*3,fora:R.chance(.05+(100-p.at.cons)*.0012)}});const pole=[...L].sort((a,b)=>b.q-a.q)[0].id;L.forEach(x=>{if(x.id===pole)x.s+=1.5});L.sort((a,b)=>a.fora-b.fora||b.s-a.s);const g=[...L].sort((a,b)=>(b.id===pole)-(a.id===pole)||b.q-a.q).map(x=>x.id);registra(m,cat,T.cal[T.etapa],L,{pole,grid:g})}
export function avanca(m,principal){ // demais categorias acompanham o calendário da principal
  const P=m.temp[principal],f=P.etapa/P.cal.length;for(const c of CATS){if(c===principal)continue;const T=m.temp[c];while(T.etapa<Math.round(f*T.cal.length))rapido(m,c)}
  m.semana++;if(R.chance(.55))boato(m)}
function boato(m){const F=pilotosDe(m,'f1'),p=R.um(F),e=R.um(m.equipes.f1.filter(e=>e.id!==p.equipe));const L=[[`${e.nome} sonda ${p.nome}`,`Fontes do paddock dizem que a ${e.nome} perguntou sobre a situação do contrato de ${p.nome}, válido até ${p.ate}.`],[`Clima tenso na ${equipeDe(m,p).nome}`,`${p.nome} teria pedido mais atenção no desenvolvimento do carro.`],[`${p.nome} elogia rivais`,`"A diferença está nos detalhes", disse depois da última etapa.`]];const f2=tabela(m,'f2')[0];if(f2)L.push([`${m.pilotos[f2.id].nome} chama atenção na Fórmula 2`,`O líder da categoria tem ${m.pilotos[f2.id].idade} anos e já interessa a equipes da Fórmula 1.`]);const[t,x]=R.um(L);noticia(m,t,x,'f1','boato')}
// ---- virada de temporada
export function fechaTemporada(m,ctx={}){ // ctx:{jogadorId, minhaEquipe}
  m.homNovas=[];  for(const c of CATS)while(m.temp[c].etapa<m.temp[c].cal.length)rapido(m,c);devolveTodos(m);
  const res={ano:m.ano,camp:{}},P=m.pilotos;
  for(const c of CATS){const L=tabela(m,c),E=tabelaEq(m,c);res.camp[c]={piloto:L[0].id,nome:P[L[0].id].nome,pe:equipeDe(m,P[L[0].id])?.nome,equipe:E[0].e.nome,eqId:E[0].id,pts:L[0].pts};P[L[0].id].st.tit++;L.forEach((q,i)=>{const p=P[q.id],ps=m.temp[c].pos[q.id]||[];p.hist.unshift({ano:m.ano,cat:c,eq:equipeDe(m,p)?.nome,pos:i+1,pts:q.pts,vit:ps.filter(x=>x===1).length});p.ult=i+1})}
  arquiva(m,ctx);
  m.campeoes.unshift({ano:m.ano,...Object.fromEntries(CATS.map(c=>[c,{p:res.camp[c].nome,pe:res.camp[c].pe,e:res.camp[c].equipe,pts:res.camp[c].pts}]))});
  m.premios=[['Piloto do ano',res.camp.f1.nome],['Novato do ano',(pilotosDe(m,'f1').filter(p=>p.hist.filter(h=>h.cat==='f1').length===1).sort((a,b)=>a.ult-b.ult)[0]||pilotosDe(m,'f1').sort((a,b)=>a.idade-b.idade)[0]).nome],['Maior evolução',Object.values(P).filter(p=>p.cat).sort((a,b)=>(b.pot-nota(b))-(a.pot-nota(a)))[0].nome],['Equipe do ano',res.camp.f1.equipe]];
  noticia(m,`${res.camp.f1.nome} é campeão mundial de ${m.ano}`,`A ${res.camp.f1.equipe} leva o título de equipes.`,'f1','premio');
  // idade, evolução e aposentadoria
  m.homNovas=viraAntes(m).map(x=>x.p.id);for(const p of Object.values(P))if(!p.apos&&(p.despedida||p.fim||p.morto)&&p.id!==ctx.jogadorId){aposenta(m,p);p.despedida=false;delete p.lesao}
  for(const p of Object.values(P)){if(p.apos)continue;p.idade++;if(p.id!==ctx.jogadorId)evolui(p);const lim=p.cat==='f1'||p.cat==='fe'?36:26;if(p.id!==ctx.jogadorId&&(p.idade>lim+5||(p.idade>lim&&R.chance(.12+.09*(p.idade-lim)))||(!p.cat&&p.saiu?.ano!==m.ano&&R.chance(p.real||p.hist.length?.18:.35)))&&!(p.decidiu===m.ano&&p.idade<=lim+5)&&!p.prox){if(p.cat==='f1'){const x=homenageia(m,p,'apos');if(x)m.homNovas.push(p.id)}aposenta(m,p)}}
  // contratos vencidos
  const min=ctx.minhaEquipe;for(const p of Object.values(P)){if(p.apos||!p.cat||p.id===ctx.jogadorId||p.prox||p.vagaDe)continue;if(p.ate<=m.ano){const e=equipeDe(m,p);const meu=p.cat==='f1'&&p.equipe===min;const ruim=p.ult>posEsperada(m,p)+3;const fica=p.cat==='f1'||p.cat==='fe'?R.chance(ruim?.35:.72):R.chance(p.ult<=5?.12:.6);if(!meu&&fica){p.ate=m.ano+R.int(1,3);p.salario=+valor(p).toFixed(2)}else{p.livre=p.cat;p.antiga=e?.nome;p.equipe=null;if(meu)noticia(m,`${p.nome} deixa a ${e.nome}`,'O contrato terminou sem renovação.','f1')}}}
  viraContratos(m,ctx);m.ano++;novaTemp(m);m.vis=null;m.luto=null;m.ultTroca=null;preenche(m,ctx);return res}
export function aposenta(m,p){p.apos=m.ano;const f1=p.hist.filter(h=>h.cat==='f1').length;p.cat=null;p.equipe=null;if(p.st.tit>0||p.st.vit>=5||f1>=10){m.hall.unshift({nome:p.nome,ano:m.ano,gp:p.st.gp,vit:p.st.vit,tit:p.st.tit,pod:p.st.pod});if(p.morto||p.fim)return;noticia(m,`${p.nome} se despede das pistas`,`São ${p.st.vit} vitórias e ${p.st.tit} títulos na carreira.`,'f1')}}
export function evolui(p,k=1){const n=nota(p),g=p.idade<=20?R.faixa(1.5,5):p.idade<=24?R.faixa(.8,3.2):p.idade<=30?R.faixa(-.3,1):p.idade<=34?R.faixa(-1.4,.3):R.faixa(-3.4,-.6);const d=(g>0?Math.min(g,Math.max(0,p.pot-n)*.6+.1):g)*k;for(const a of['vel','cons','larg','def','pneus','chuva'])p.at[a]=clamp(Math.round((p.at[a]+d*R.faixa(.5,1.5))*10)/10,35,99)}
export function vagas(m,cat){return m.equipes[cat].flatMap(e=>{const n=Object.values(m.pilotos).filter(p=>(p.orig?p.orig.cat===cat&&p.orig.equipe===e.id:p.cat===cat&&p.equipe===e.id&&!p.reserva&&!p.subDe)&&!p.apos).length;return Array(Math.max(0,2-n)).fill(e)})}
export function preenche(m,ctx={}){ // equipes completam os lugares vagos: melhores livres, promoções e novatos
  const P=m.pilotos;for(const c of['f1','fe','f2','f3','f4']){let V=vagas(m,c);if(c==='f1')V.sort((a,b)=>mediaEquipe(b)-mediaEquipe(a));for(const e of V){if(c==='f1'&&e.id===ctx.minhaEquipe)continue;const de={f1:['f2','fe'],fe:['f2'],f2:['f3'],f3:['f4'],f4:[]}[c];
        const L=Object.values(P).filter(p=>!p.apos&&p.id!==ctx.jogadorId&&!p.academiaDe&&!p.orig&&!p.subDe&&!(ctx.so&&(p.lesao||p.reserva))&&!(ctx.so&&p.saiu?.ano===m.ano)&&((!p.equipe&&(!p.cat||p.livre||p.cat===c))||(de.includes(p.cat)&&p.equipe&&(p.ult||99)<=(c==='f1'?4:8)&&nota(p)>=FAIXA[c][0]-3))&&(c==='f1'?nota(p)>=77:c==='fe'?nota(p)>=74:p.idade<=(c==='f2'?26:c==='f3'?22:19)));
        L.sort((a,b)=>(nota(b)+(b.pot-nota(b))*.35+(b.antiga===e.nome?-6:0))-(nota(a)+(a.pot-nota(a))*.35+(a.antiga===e.nome?-6:0)));const p=L.length?L[Math.min(L.length-1,R.int(0,Math.min(2,L.length-1)))]:geraPiloto(m,c);const era=p.cat;p.cat=c;p.equipe=e.id;p.livre=null;p.ate=m.ano+R.int(0,2);p.salario=+valor(p).toFixed(2);if([...pilotosDe(m,c)].some(q=>q!==p&&q.numero===p.numero))p.numero=numeroLivre(m,c);if(c==='f1')noticia(m,`${p.nome} assina com a ${e.nome}`,era&&era!=='f1'?`Promovido da ${CATEGORIAS[era].nome} aos ${p.idade} anos.`:`Contrato até ${p.ate}.`,'f1')}}
  for(const p of Object.values(P))if(!p.equipe&&p.cat&&!p.apos&&p.id!==ctx.jogadorId){p.saiu={ano:m.ano,cat:p.cat,eq:p.antiga||p.hist[0]?.eq||''};p.cat=null;p.livre=null}
  if(ctx.so)return; // só completa vagas, no meio da temporada
  const liv=Object.values(P).filter(p=>!p.cat&&!p.apos);while(liv.length>26){const p=liv.sort((a,b)=>(a.saiu?.ano===m.ano)-(b.saiu?.ano===m.ano)||nota(a)-nota(b)).shift();if(!p.real&&p.st.gp<1&&!p.hist.length)delete P[p.id];else aposenta(m,p)}
  // enxuga aposentados sem história
  for(const p of Object.values(P))if(p.apos&&p.apos<m.ano-1&&!p.st.tit&&p.st.vit<5&&p.id!==ctx.jogadorId&&p.id[0]==='g')delete P[p.id];
  viraEquipes(m,ctx.minhaEquipe)}
export const PROPOSTAS=[
 {id:'pontos12',n:'Pontos até o 12º lugar',d:'Mais equipes do meio e do fim do grid passam a pontuar.',pro:e=>mediaEquipe(e)<83,f:m=>{m.regras.pontos=[25,18,15,12,10,8,6,5,4,3,2,1]}},
 {id:'pontos10',n:'Voltar à pontuação até o 10º',d:'Recupera a tabela tradicional de pontos.',pro:e=>mediaEquipe(e)>=83,f:m=>{m.regras.pontos=null},se:m=>!!m.regras.pontos},
 {id:'vr',n:'Ponto para a volta mais rápida',d:'Um ponto extra para quem fizer a melhor volta e terminar entre os dez.',pro:e=>mediaEquipe(e)>85,f:m=>{m.regras.vr=1},se:m=>!m.regras.vr},
 {id:'durab',n:'Pneus mais duráveis',d:'O desgaste cai 20%. Favorece carros com muita pressão aerodinâmica.',pro:e=>e.aero>=86,f:m=>{m.regras.durab=.8},se:m=>m.regras.durab===1},
 {id:'frageis',n:'Pneus mais frágeis',d:'O desgaste sobe 20% e abre espaço para estratégia.',pro:e=>e.aero<86,f:m=>{m.regras.durab=1.2},se:m=>m.regras.durab<=1},
 {id:'teto',n:'Teto de gastos 10% menor',d:'Limita o desenvolvimento das equipes ricas.',pro:e=>mediaEquipe(e)<84,f:m=>{m.regras.teto*=.9},se:m=>m.regras.teto>.8},
 {id:'tetoM',n:'Teto de gastos 10% maior',d:'Libera investimento em fábrica e em desenvolvimento.',pro:e=>mediaEquipe(e)>=84,f:m=>{m.regras.teto*=1.1},se:m=>m.regras.teto<1.2},
 {id:'curtas',n:'Mais fins de semana com corrida curta',d:'O calendário passa a ter três corridas curtas a mais.',pro:e=>e.chassi>=82,f:m=>{m.regras.curtas=Math.min(13,(m.regras.curtas||10)+3)},se:m=>(m.regras.curtas||10)<13}
];
export function pauta(m){return R.embaralha(PROPOSTAS.filter(p=>!p.se||p.se(m))).slice(0,2).map(p=>p.id)}
export function vota(m,id,meu,minhaEq){const p=PROPOSTAS.find(p=>p.id===id);let s=0,n=0;const v=m.equipes.f1.map(e=>{const f=e.id===minhaEq?meu:(p.pro(e)?R.chance(.85):R.chance(.2));f?s++:n++;return[e.id,f]});const ok=s>n;if(ok)p.f(m);noticia(m,`${p.n}: ${ok?'aprovado':'rejeitado'}`,`A votação terminou em ${s} a ${n}.`,'f1');return{ok,s,n,v}}
// as 10 pistas com corrida curta na F1 de 2027; em outro calendário, ou com mais corridas curtas aprovadas, as que faltam se espalham
export const CURTAS27=['bh-2002','au-1953','jp-1962','ca-1978','mc-1929','gb-1948','it-1922','br-1940','qa-2004','ae-2009'];
export function curtasF1(m){const cal=m.temp.f1.cal,q=Math.min(m.regras.curtas||10,cal.length),L=new Set();CURTAS27.forEach(id=>{const i=cal.indexOf(id);if(i>=0&&L.size<q)L.add(i)});const R=cal.map((_,i)=>i).filter(i=>!L.has(i)),f=q-L.size;for(let k=0;k<f;k++)L.add(R[Math.floor((k+.5)*R.length/f)]);return L}
export const ehCurta=(m,cat,et)=>cat==='f1'?curtasF1(m).has(et):!!CATEGORIAS[cat].corridas?.includes('curta');
// mundos de antes: 6 corridas curtas viram as 10 oficiais, e quem já tinha aprovado mais fica com mais
export function dezCurtas(m){const r=m?.regras;if(!r||r.cur10)return;r.cur10=1;r.curtas=(r.curtas||6)<=6?10:13}
