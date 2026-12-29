// Narração por texto, sempre sobre um fato que aconteceu na simulação
const um=L=>L[Math.floor(Math.random()*L.length)];
export function narra(S,e){const n=i=>S.porId[i]?.piloto.nome,s=i=>n(i)?.split(' ').pop();const f=(p,L)=>({p,txt:um(L),t0:performance.now()});const meu=i=>S.meu?.id===i,eq=i=>S.porId[i]?.equipe.nome;
  switch(e.ev){
    case'largada':return f(9,[S.reinicio?'Vale de novo! A corrida recomeça.':'Luzes apagadas, começa a corrida!',`Largaram! ${s(S.ordem[0].id)} sai na frente.`]);
    case'ultrap':if(e.pos===1)return f(8,[`${s(e.id)} assume a liderança! ${s(e.sobre)} cai para segundo.`,`Troca na ponta! ${s(e.id)} passa ${s(e.sobre)}.`]);if(e.pos<=3||meu(e.id)||meu(e.sobre))return f(6,[`${s(e.id)} ganha a posição de ${s(e.sobre)} e vai a ${e.pos}º.`,`Que manobra de ${s(e.id)}! Agora é o ${e.pos}º.`,`${s(e.sobre)} não segura, ${s(e.id)} passa.`]);return e.pos<=10&&Math.random()<.35?f(2,[`${s(e.id)} supera ${s(e.sobre)} pela ${e.pos}ª posição.`]):null;
    case'ultimaVolta':return e.id2&&e.dif<2.5?f(9,[`Última volta! ${s(e.id)} e ${s(e.id2)} separados por ${e.dif.toFixed(1).replace('.',',')} segundo${e.dif>=2?'s':''}!`]):f(7,[`Última volta, ${s(e.id)} na frente.`]);
    case'abandono':return f(8,[`Fim de prova para ${n(e.id)}: ${e.motivo}.`,`${s(e.id)} encosta o carro da ${eq(e.id)}. Motivo: ${e.motivo}.`]);
    case'batida':return e.f>5?f(6,[e.id2?`Toque entre ${s(e.id)} e ${s(e.id2)}!`:`${s(e.id)} vai ao muro!`]):null;
    case'melhorVolta':{if(S.tipo==='solo'||(S.tipo==='corrida'&&S.voltaLider<2))return null;const t=e.tempo,m=Math.floor(t/60),g=(t-m*60).toFixed(3).replace('.',',');return f(4,[`${s(e.id)} faz a melhor volta: ${m?m+' minuto'+(m>1?'s':'')+' e ':''}${g}.`])}
    case'parou':return S.porId[e.id].pos<=4||meu(e.id)?f(4,[`${s(e.id)} nos boxes da ${eq(e.id)}.`,`Parada de ${s(e.id)}.`]):null;
    case'sc':return f(9,[e.tipo==='sc'?'Safety car na pista. O pelotão se junta.':e.tipo==='vsc'?'Safety car virtual, todo mundo alivia.':'Bandeira vermelha! A corrida está parada.']);
    case'verde':return f(8,['Pista liberada, corrida valendo!']);
    case'erro':return S.porId[e.id].pos<=5?f(4,[`${s(e.id)} erra a freada.`,`${s(e.id)} trava os pneus e perde tempo.`]):null;
    case'bandeirada':return f(10,[`Vitória de ${n(e.id)}, da ${eq(e.id)}!`,`Bandeirada! ${n(e.id)} vence em ${S.pista.nome}!`])}
  return null}
