// Decisões cruciais: poucas por corrida, com efeito de várias voltas. São os pontos em que se ganha ou se perde a prova.
// Aparecem também no Automático, e a corrida espera a resposta (quem segura o relógio é a interface).
// A chance mostrada é a do sorteio; o ganho em segundos por volta sai do próprio perfil de velocidade do carro.
import {clamp} from './util.js';
import {chancePassar,chanceSegurar} from './decisoes.js';
const des=a=>Math.max(...a.c.pneu.des),s1=x=>Math.max(0,x).toFixed(1).replace('.',',');
const gasta=(a,x)=>{const d=a.c.pneu.des;for(const i of[0,1])d[i]=clamp(d[i]+x,0,1)};
// fase: ritmo a mais (ou a menos) por um trecho longo. Fica separada do efeito curto das decisões comuns para uma não apagar a outra
export const poeFase=(S,a,g,dur,esp=0)=>{a.fase=g;a.faseIni=S.t+esp;a.faseAte=S.t+esp+dur};
export const faseDe=(S,a)=>a.fase&&S.t<a.faseAte&&S.t>=a.faseIni?a.fase:0;
const ganho=(S,a,g)=>{const b=clamp(a.c.gripGeral()*a.uso,.5,1.1),x=S.pf.tempo(b);return Math.abs(x-S.pf.tempo(b*(1+g)))};
const volt=n=>n<1.5?'por cerca de uma volta':`por ${Math.round(n)} voltas`;
// guarda a posição no momento da escolha; quando o trecho acaba, conta o que mudou
const marca=(S,a,dur)=>{fechaConta(S,a,1);a.conta={pos:a.pos,ate:S.t+dur,i:(S.decs||[]).length}};
export function fechaConta(S,a,ja){const k=a.conta;if(!k||!ja&&S.t<k.ate&&!a.fim&&!a.fora)return;a.conta=null;const d=S.decs?.[k.i];if(!d)return;d.de=k.pos;d.para=a.fora&&!a.fim?null:a.pos;
  if(d.para!=null&&!a.fim&&!ja)S.msg(d.para<d.de?`A decisão rendeu: de ${d.de}º para ${d.para}º lugar`:d.para>d.de?`A decisão custou caro: de ${d.de}º para ${d.para}º lugar`:`Você segue em ${d.para}º depois da decisão`,'radio',a.id)}
const op=(S,a,o)=>({...o,f:k=>{marca(S,a,o.dur);o.f(k)}});
export function cruciais(S,a){
  if(S.tipo!=='corrida'||!a||a.fora||a.fim||a.modo==='manual')return;
  fechaConta(S,a);if(a.boteFim&&!S.neutra&&S.voltas-a.dist/S.pista.L<1.03){poeFase(S,a,a.boteFim,S.vRef*1.3);a.boteFim=0;S.msg('Última volta: é agora, tudo ou nada!','radio',a.id)}
  if(S.decisao||a.trilho||S.voltas<3)return;
  const at=a.piloto.at,feitas=a.cruc||(a.cruc={}),V=S.vRef;
  if(S.estado==='luzes'&&!S.reinicio){if(feitas.larg||S.luz>0)return;feitas.larg=1;
    const p=clamp(.45+(at.larg-75)*.009+(at.agr-60)*.002,.2,.72);
    return S._pergunta(a,'larg2','Como vai ser a largada?',`Você sai em ${a.grid}º. Muita posição se decide até a primeira curva.`,[
      op(S,a,{t:'Partir para cima',vale:1.5,p,dur:75,g:'reage antes, procura espaço e briga a primeira volta inteira',r:'se patinar, perde posições na hora',f:k=>{a.arranque=k?{r:-.16,t:.18,o:1.2,b:11,v:1}:{r:.25,t:-.1,o:-.5};poeFase(S,a,k?.06:-.015,k?80:25,5)},sim:'Reação perfeita. Você vem por dentro com tudo.',nao:'As rodas patinaram na saída.'}),
      op(S,a,{t:'Largada limpa',vale:1,p:clamp(.78+(at.larg-75)*.005,.6,.93),dur:75,g:'sai bem e foge de confusão',r:'dificilmente ganha muitas posições',f:k=>{a.arranque=k?{r:-.05,t:.04,o:.3,b:4}:{r:.12,t:-.04,o:0};if(k)poeFase(S,a,.009,60,10)},sim:'Saída limpa, sem susto.',nao:'Reagiu um pouco tarde.'}),
      op(S,a,{t:'Poupar o pneu desde já',vale:.95,p:clamp(.7+(at.pneus-75)*.007,.45,.9),dur:75,g:'pneu dura 15% mais na corrida toda',r:'sai mais devagar e pode cair no começo',f:k=>{a.arranque={r:.03,t:-.02,o:-.6};poeFase(S,a,-.006,50,10);if(k)a.c.escDes*=.85},sim:'Pneu na janela certa. Você vai ter mais borracha no fim.',nao:'O pelotão obrigou você a forçar do mesmo jeito.'})])}
  if(S.estado!=='corrida'||S.t-S.tVerde<25)return;
  const L=S.pista.L,x=a.dist/L/S.voltas,rest=S.voltas-a.dist/L,f=S.ordem[a.pos-2],b=S.ordem[a.pos],gf=a.gapF,gt=a.gapT,D=des(a),pl=a.plano[0],seco=S.clima.agua<.05;
  const lid=S.ordem[0],gl=lid!==a?S.intervalo(lid,a):null,pare=!S.cat.semParada&&!S.semTroca&&!S.o.semParadas;
  if(S.neutra){if(S.neutra!=='sc'||feitas.sc===S.nSC||!pare||!seco||a.pedido||rest<3||D<.22||!pl&&D<.45)return;feitas.sc=S.nSC;
    const q=S.previsao(a),pn=pl?pl.pneu:S.escolhePneu(a),p=clamp(.55+(D-.4)*.9+(pl?.12:0)-Math.max(0,q.pos-a.pos-5)*.03,.25,.92);
    return S._pergunta(a,'scbox','Safety car: parar agora?',`O pelotão vai se juntar. Pneus com ${Math.round(D*100)}% de desgaste e você em ${a.pos}º.`,[
      op(S,a,{t:'Entrar nos boxes já',p,est:1,dur:V*3,g:`a parada custa só ${Math.round(q.perda)} s, e você ataca de pneu novo`,r:`volta perto do ${q.pos}º lugar`,f:()=>{a.pedido=pn;if(pl)a.plano.shift()}}),
      op(S,a,{t:'Ficar e herdar posições',p:1-p,est:1,dur:V*3,g:'passa quem for para os boxes',r:'relarga de pneu velho, com gente de pneu novo atrás',f:()=>{a.ficaSC=S.nSC}})],p>=.5?0:1)}
  if(S.t-(S.tDec??-99)<12||faseDe(S,a)||a.pedido)return;
  const gr=(g,n)=>`cerca de ${s1(ganho(S,a,g))} s por volta mais rápido ${volt(n)}`,ataque=f&&!f.fora?chancePassar(a,f):.5,base=.47+(ataque-.44)*.3+(at.cons-78)*.005;
  // meio da prova: recuperação ou ponto de virada
  if(!feitas.virada&&S.voltas>=6&&x>.3&&x<.62&&rest>2.5){feitas.virada=1;
    const mal=a.pos-a.grid>=3,n=clamp(S.voltas*.16,1.3,8),p=clamp(base-(D-.4)*.25,.22,.74),O=[
      op(S,a,{t:mal?'Recuperar na marra':'Atacar agora com tudo',vale:1.45,p,dur:n*V,g:gr(.055,n),r:'se errar, gasta 8% de pneu e perde ritmo',f:k=>{poeFase(S,a,k?.055:-.022,k?n*V:n*V*.6);gasta(a,k?.02:.08)},sim:'Você achou um ritmo que ninguém acompanha.',nao:'O pneu superaqueceu e o carro escorrega.'})];
    if(pare&&seco&&pl&&rest>3.5&&pl.volta*L-a.dist>L*.8){const q=S.previsao(a),pp=clamp(.52+(D-.3)*.5-Math.max(0,q.pos-a.pos-6)*.025+(at.vel-78)*.005,.2,.78);
      O.push(op(S,a,{t:'Mudar a estratégia e parar já',vale:1.3,p:pp,dur:V*(n+2),g:`pneu novo e pista livre, ${gr(.045,n)}`,r:`volta em ${q.pos}º e pode ficar preso no tráfego`,f:k=>{a.pedido=pl.pneu;a.plano.shift();a.fxFase=k?[.045,n*V]:[-.02,V*1.2];a.fxN=a.paradas.length},sim:'Pista livre. Agora é voar com o pneu novo.',nao:'Você saiu dos boxes atrás de carros lentos.'}))}
    O.push(op(S,a,{t:'Guardar tudo para o fim',vale:1.05,p:clamp(.7+(at.pneus-75)*.007,.45,.9),dur:n*V,g:'poupa 6% de pneu e chega mais forte ao ataque final',r:`perde ${s1(ganho(S,a,-.01))} s por volta agora`,f:k=>{poeFase(S,a,-.01,n*V);if(k){gasta(a,-.06);a.reserva=1}},sim:'Você tem uma carta guardada para o final.',nao:'O ritmo caiu e o pneu não melhorou.'}));
    return S._pergunta(a,'virada',mal?'Hora da recuperação':'O ponto de virada da corrida',mal?`Você largou em ${a.grid}º e está em ${a.pos}º. Ainda dá tempo de reagir.`:`Metade da prova, você em ${a.pos}º${gf!=null&&f?`, a ${s1(gf)} s de ${f.piloto.nome}`:''}. O que fizer agora define o fim.`,O)}
  // final: vitória, pódio ou pontos
  if(!feitas.cartada&&rest>1.25&&(rest<=Math.max(2.2,S.voltas*.24))){feitas.cartada=1;const r=a.reserva?1:0,dur=rest*V*1.1;
    if(a.pos===1){const p=b&&!b.fora?clamp(chanceSegurar(a,b)+r*.1,.25,.85):.85;
      return S._pergunta(a,'cartada','A vitória está nas suas mãos',b&&gt!=null?`${b.piloto.nome} está a ${s1(gt)} s, e faltam ${Math.ceil(rest)} voltas.`:`Faltam ${Math.ceil(rest)} voltas.`,[
        op(S,a,{t:'Acelerar e fugir',vale:1.25,p:clamp(p*.9,.25,.8),dur,g:gr(.04,rest),r:'se errar, entrega a liderança na mão do rival',f:k=>{poeFase(S,a,k?.04:-.03,k?dur:V*1.1);gasta(a,k?.02:.07)},sim:'Ninguém acompanha. A diferença cresce.',nao:'Travou a roda e o rival encostou.'}),
        op(S,a,{t:'Controlar a diferença',vale:1.1,p:clamp(p*.8+.2,.45,.93),dur,g:'leva o pneu inteiro e responde quando for atacado',r:'deixa o rival sonhar até a última curva',f:k=>{poeFase(S,a,k?.016:-.014,k?dur:V);if(k)gasta(a,-.03)},sim:'Ritmo sob controle.',nao:'Você aliviou demais e ele chegou.'})])}
    const perto=gl!=null&&gl<rest*1.6+2,tit=a.pos<=4&&perto?'Dá para vencer':a.pos<=6&&a.pos>3?'O pódio está ao alcance':a.pos<=3?'Defender o pódio ou ir além?':'Última cartada',p=clamp(base+r*.16-(D-.5)*.25,.2,.82);
    const O=[op(S,a,{t:'Ataque total até a bandeirada',vale:1.5,p,dur,g:gr(.062,rest),r:'se errar, perde perto de 3 s e 8% de pneu',f:k=>{if(k)poeFase(S,a,.062,dur);else{poeFase(S,a,-.03,V*1.2);a.erro={ate:S.t+6,f:.8};gasta(a,.08)}},sim:'Sem freio até a bandeirada!',nao:'Passou do ponto e saiu largo.'}),
      op(S,a,{t:'Garantir a posição',vale:.95,p:clamp(.84-(gt!=null&&gt<1?.14:0),.6,.92),dur,g:'leva o carro inteiro e fecha a porta',r:'quem está à frente vai embora',f:k=>{poeFase(S,a,k?.008:-.01,k?dur:V)},sim:'Tudo sob controle até o fim.',nao:'Aliviou demais e chamou quem vinha atrás.'})];
    if(rest>=2)O.splice(1,0,op(S,a,{t:'Dar o bote na última volta',vale:1.35,p:clamp(p+.07,.2,.85),dur,g:`${s1(ganho(S,a,.09))} s mais rápido na última volta, quando ninguém espera`,r:'se não encaixar, acaba a corrida onde está',f:k=>{if(k)a.boteFim=.09;else poeFase(S,a,-.006,V)},sim:'Tudo guardado para a última volta.',nao:'A equipe avisa que não sobrou o suficiente.'}));
    return S._pergunta(a,'cartada',tit,`Você está em ${a.pos}º${f&&gf!=null?`, a ${s1(gf)} s de ${f.piloto.nome}`:''}, e faltam ${Math.ceil(rest)} voltas.${r?' Você guardou pneu para este momento.':''}`,O)}
}
