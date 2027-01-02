// Decisões durante a corrida. Cada opção traz a chance de dar certo, calculada com o ritmo, os pneus e os pilotos envolvidos.
// Opções com "est" são estimativas: quem decide se deu certo é a própria corrida. As outras são sorteadas exatamente com a chance mostrada.
import {clamp} from './util.js';
const des=a=>Math.max(...a.c.pneu.des),v1=x=>Math.max(0,x).toFixed(1).replace('.',',');
export const efeito=(S,a,g,dur)=>{a.ex=g;a.exAte=S.t+dur};
const gasta=(a,x)=>{const d=a.c.pneu.des;for(const i of[0,1])d[i]=clamp(d[i]+x,0,1)};
// muda a postura por um tempo e depois devolve o que a pessoa tinha escolhido
const postura=(S,a,o,dur)=>{if(!a.tat)a.tat={antes:{...a.cmdo}};Object.assign(a.cmdo,o);a.tat.pos={...o};a.tat.ate=S.t+dur};
export function volta(S,a){const T=a.tat;if(!T||S.t<T.ate)return;a.tat=null;for(const k in T.pos)if(a.cmdo[k]===T.pos[k])a.cmdo[k]=T.antes[k]}
export const chancePassar=(a,f)=>clamp(.44+(a.passo-f.passo)*6+(a.piloto.at.vel-f.piloto.at.def)*.005+(des(f)-des(a))*.35+(a.podeAsa?.08:0)-(a.c.danoTotal||0)*.4,.12,.88);
export const chanceSegurar=(a,b)=>clamp(.52+(a.passo-b.passo)*6+(a.piloto.at.def-b.piloto.at.vel)*.005+(des(b)-des(a))*.35-(b.podeAsa?.08:0),.12,.88);
export function taticas(S,a){
  volta(S,a);if(S.decisao||S.estado!=='corrida'||a.fora||a.trilho||a.fim||S.t-S.tVerde<20)return;const o=a.cmdo,at=a.piloto.at;
  if(S.neutra){a.viuNeutra=S.t;return}
  if(a.alerta&&o.ritmo>0&&!a.poupa)return S._pergunta(a,'alerta','Risco de quebra',`O sensor de ${ {motor:'motor',cambio:'câmbio',energia:'energia'}[a.alerta.k]} está fora do normal.`,[
    {t:'Poupar o carro',p:.95,est:1,g:'a peça volta ao normal',r:'perde perto de 1 s por volta',f:()=>{a.poupa=true;if(a.modo==='manual')efeito(S,a,-.014,S.durEst*.03+14);else postura(S,a,{ritmo:0},S.durEst*.03+16)}},
    {t:'Manter o ritmo',p:.38,est:1,g:'segura a posição',r:'o carro pode parar',f:()=>{a.firme=true}}],0);
  const gf=a.gapF,gt=a.gapT,f=S.ordem[a.pos-2],b=S.ordem[a.pos],rest=S.voltas-a.dist/S.pista.L,ch=p=>S.rng.chance(p);
  if(a.viuNeutra){const t=S.t-a.viuNeutra;a.viuNeutra=0;if(t<12&&f&&!f.fora&&rest>.6){const p=clamp(chancePassar(a,f)+.06,.15,.85);return S._pergunta(a,'relarg','Relargada',`${f.piloto.nome} está logo à frente e todos estão com os pneus frios.`,[
    {t:'Atacar no embalo',vale:1.5,p,g:'chega forte na primeira curva',r:'se errar, perde tempo e contato',f:k=>{if(k){postura(S,a,{postura:'atacar',ritmo:2},35);efeito(S,a,.035,32);efeito(S,f,-.02,12)}else efeito(S,a,-.03,9)},sim:'Relargada perfeita, você colou no carro da frente.',nao:'O pneu frio escorregou e você perdeu tração.'},
    {t:'Aquecer os pneus primeiro',p:clamp(.68+(at.pneus-75)*.006,.4,.9),g:'ritmo melhor na volta seguinte',r:'fica exposto por alguns segundos',f:k=>efeito(S,a,k?.012:-.01,k?45:10),sim:'Pneus na temperatura certa.',nao:'Os pneus demoraram a aquecer.'}])}}
  const comp=S.comps.find(b=>b!==a&&b.equipe.id===a.equipe.id&&!b.fora);
  if(comp&&comp.pos===a.pos+1&&gt!=null&&gt<1&&ch(.05))return S._pergunta(a,'ordem','Ordem da equipe',`${comp.piloto.nome} está mais rápido logo atrás. A equipe pede a troca de posições.`,[
    {t:'Deixar passar',vale:0.9,p:1,g:'a relação com a equipe melhora',r:'perde uma posição',f:()=>{a.cede=comp.id;a.obedeceu=1},sim:'A equipe agradece.'},
    {t:'Ignorar a ordem',p:clamp(.2+(a.passo-comp.passo)*5+(at.vel-comp.piloto.at.vel)*.01,.08,.6),g:'mantém a posição e a equipe releva',r:'a relação com a equipe cai',f:k=>{a.obedeceu=k?0:-1},sim:'A equipe entendeu a sua decisão.',nao:'A equipe não gostou.'}],0);
  if((S.t-(S.tDec??-99))<clamp(S.vRef*.3,18,45))return;
  const L=S.pista.L,vt=Math.floor(a.dist/L)+1,pl=a.plano[0],D=des(a);
  if(rest<1.6&&rest>.35&&f&&!f.fora&&gf!=null&&gf<2.5&&ch(.2)){const p=clamp(chancePassar(a,f)-Math.max(0,gf-1)*.12,.08,.85);return S._pergunta(a,'final','Tudo ou nada?',`Últimos metros de corrida e ${f.piloto.nome} está a ${v1(gf)} s.`,[
    {t:'Arriscar tudo',vale:1.7,p,g:'chance real de ganhar a posição',r:'um erro pode custar o lugar que você tem',f:k=>{if(k){postura(S,a,{postura:'atacar',ritmo:3,energia:2},90);efeito(S,a,.04,60);efeito(S,f,-.02,14)}else{efeito(S,a,-.04,11);gasta(a,.04)}},sim:'Você achou um ritmo que ninguém esperava.',nao:'Travou a roda e saiu largo.'},
    {t:'Garantir a posição',vale:0.8,p:clamp(.9-(gt!=null&&gt<1?.2:0),.6,.95),g:'leva o carro inteiro até o fim',r:'dá adeus ao lugar da frente',f:k=>efeito(S,a,k?.004:-.012,k?60:10),sim:'Controle total até a bandeirada.',nao:'Aliviou demais e chamou o carro de trás.'}])}
  if(pl&&!S.cat.semParada&&!a.pedido&&vt>=pl.volta-2&&vt<pl.volta&&gf!=null&&gf<3&&rest>3&&S.clima.agua<.05&&ch(.1)){const p=clamp(.5+(D-des(f))*.4+(a.passo-f.passo)*4-(S.previsao(a).pos-a.pos)*.02,.15,.82);return S._pergunta(a,'under','Antecipar a parada?',`Parar antes de ${f.piloto.nome} pode render a posição com o pneu novo.`,[
    {t:'Parar já, antes do rival',vale:1.35,p,g:'volta à pista mais rápido que os outros',r:'pode sair no meio do tráfego',f:k=>{a.pedido=pl.pneu;if(a.plano[0]===pl)a.plano.shift();a.fxBox=k?.03:-.008;a.fxN=a.paradas.length},sim:'Janela perfeita. O pneu novo vai render muito.',nao:'O tráfego vai atrapalhar a volta de saída.'},
    {t:'Manter o plano',vale:0.85,p:clamp(1-p*.7,.3,.85),g:'mais ritmo no fim da corrida',r:'o rival pode parar antes',f:k=>efeito(S,a,k?.01:-.008,k?50:20),sim:'Ritmo bom com o pneu usado.',nao:'O pneu velho já não responde.'}])}
  if(f&&gf!=null&&gf<1&&!f.trilho&&!f.fora&&ch(.05)){const p=chancePassar(a,f);return S._pergunta(a,'ataque','Como atacar?',`${f.piloto.nome} está a ${v1(gf)} s.`,[
    {t:'Atacar por dentro',vale:1.6,p,g:'freia mais tarde e tenta a posição',r:'gasta pneu e pode sair largo',f:k=>{gasta(a,.008);if(k){postura(S,a,{postura:'atacar',ritmo:2,energia:2},42);efeito(S,a,.032,40);efeito(S,f,-.022,13)}else efeito(S,a,-.028,8)},sim:'Freada perfeita. O caminho está aberto.',nao:'Passou do ponto e perdeu tempo.'},
    {t:'Atacar por fora',vale:1.7,p:clamp(p*.72,.08,.7),g:'se encaixar, abre vantagem',r:'mais risco de sair da pista',f:k=>{if(k){postura(S,a,{postura:'atacar',ritmo:2,energia:2},42);efeito(S,a,.042,44);efeito(S,f,-.03,13)}else efeito(S,a,-.038,10)},sim:'Que manobra! Você ganhou embalo por fora.',nao:'Faltou aderência do lado de fora.'},
    {t:'Poupar e esperar',vale:0.85,p:clamp(.7+(at.pneus-75)*.006,.45,.9),g:'pneu e energia para depois',r:'pode perder o contato',f:k=>{postura(S,a,{postura:'neutro',ritmo:1,energia:0},30);if(k)gasta(a,-.025);else efeito(S,a,-.01,12)},sim:'Pneus e energia recuperados.',nao:'O rival abriu um pouco.'}])}
  if(b&&gt!=null&&gt<.8&&!b.trilho&&!b.fora&&ch(.045)){const p=chanceSegurar(a,b);return S._pergunta(a,'defesa','Como defender?',`${b.piloto.nome} está a ${v1(gt)} s atrás.`,[
    {t:'Fechar por dentro',p,g:'tira o espaço na freada',r:'sai mais lento das curvas',f:k=>{postura(S,a,{postura:'defender',ritmo:2},38);if(k){efeito(S,a,.014,34);efeito(S,b,-.028,14)}else efeito(S,a,-.022,9)},sim:'Porta fechada. Ele teve de aliviar.',nao:'Você saiu lento da curva e ele chegou mais perto.'},
    {t:'Manter o traçado ideal',p:clamp(p*.88+.04,.12,.85),g:'usa o próprio ritmo para abrir',r:'fica exposto na reta',f:k=>efeito(S,a,k?.022:-.008,k?34:10),sim:'Ritmo forte, a diferença aumentou.',nao:'Ele ganhou vácuo na reta.'}])}
  if(D>.25&&D<.7&&rest>1.5&&(gf==null||gf>1.8)&&(gt==null||gt>1.5)&&ch(.03)){const q=(at.pneus-75)*.007;return S._pergunta(a,'ritmo','Qual ritmo agora?',`Pista livre e pneus com ${Math.round(D*100)}% de desgaste.`,[
    {t:'Acelerar e buscar o da frente',vale:1.25,p:clamp(.56+(at.cons-78)*.008-(D-.45)*.5,.2,.85),g:'anda mais rápido por um minuto',r:'se errar, gasta 5% a mais de pneu',f:k=>{if(k)efeito(S,a,.018,60);else gasta(a,.05)},sim:'Voltas rápidas em sequência.',nao:'O pneu superaqueceu.'},
    {t:'Economizar pneu',vale:0.85,p:clamp(.72+q,.45,.92),g:'recupera 4% de borracha',r:'perde um pouco de tempo',f:k=>{efeito(S,a,-.006,25);if(k)gasta(a,-.04)},sim:'O pneu respira e vai durar mais.',nao:'Não fez diferença no desgaste.'}])}
}
// a melhor opção para quem deixa as decisões no automático
export const melhor=O=>{let m=0;O.forEach((o,i)=>{const v=x=>(x.p??.5)*(x.vale??1);if(v(o)>v(O[m]))m=i});return m};
