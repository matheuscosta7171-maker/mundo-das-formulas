// Piloto da IA: segue o traçado com realimentação, escolhe velocidade pelo limite de aderência,
// ultrapassa, defende, cede passagem, erra e obedece à direção de prova.
import {clamp,lerp,ang,suave} from './util.js';
export const RITMO=[{n:'Poupar',g:.962,c:.74},{n:'Normal',g:.982,c:1},{n:'Forte',g:1,c:1.2},{n:'Máximo',g:1.013,c:1.5}];
const LARG=2.6,CV=.6;
export function vizinhos(S,a){ // carros próximos à frente e atrás, por distância na pista
  const L=S.pista.L,v=a.viz,R=a.vizR||(a.vizR=[]);v.length=0;const C=S.comps;
  for(let i=0;i<C.length;i++){const b=C[i];if(b===a||b.fora||b.garagem)continue;let g=b.s-a.s;if(g>L/2)g-=L;else if(g<-L/2)g+=L;if(g>-70&&g<140){b._g=g;let o=R[v.length];if(!o)o=R[v.length]={b,g};o.b=b;o.g=g;v.push(o);
    }}
  for(let i=1;i<v.length;i++){const o=v[i];let j=i-1;while(j>=0&&v[j].g>o.g){v[j+1]=v[j];j--}v[j+1]=o}return v;
}
function faixaSg(P,s,v,W,x){if(x===0)return 0;let mx=1e9,mn=-1e9;for(let k=0;k<6;k++){const l=P.amostra(P.linha,s+v*k*.24);if(W-l<mx)mx=W-l;if(-W-l>mn)mn=-W-l}if(mx<0)mx=0;if(mn>0)mn=0;return x>mx?mx:x<mn?mn:x}
const agrDe=a=>a.piloto.at.agr/100+(a.ousa||0)*.15;
export function pilotar(S,a,dt){
  const P=S.pista,c=a.c,cat=S.cat,v=Math.max(c.vx,.5),m=c.massa,at=a.piloto.at,L=P.L;
  const lin=P.amostra(P.linha,a.s),W=P.meia-(P.rua?1.35:1.0),sx=P.sRel(a.s);
  vizinhos(S,a);const dq=b=>lin+(b.d-P.amostra(P.linha,b.s)); // posição lateral do outro carro trazida para o meu ponto da pista
  const sc=S.neutra; // corrida neutralizada
  a.reboque=0;let pref=null,fator=1,vmax=200,lo=-W,hi=W,livre=true;
  const kFrente=Math.abs(P.amostra(P.kl,a.s+v*.7)),reta=kFrente<.0035;
  // curva fechada logo adiante: freando e virando ao mesmo tempo sobra menos freio, então o carro guarda mais distância
  const kTrava=clamp((Math.max(kFrente,Math.abs(P.amostra(P.kl,a.s+v*.35)),Math.abs(P.amostra(P.kl,a.s+v*1.1)))-.008)/.022,0,1);
  const freia=clamp((v-P.perf(S,cat).v(a.s+v*1.5,1)*1.04)/(v*.16),0,1); // zona de freada chegando
  // --- vizinhança
  let alvo=null,atras=null,lento_=0;
  for(const{b,g}of a.viz){
    if(b.trilho&&!a.trilho)continue;
    if(g>0&&b.lento&&a.naVolta&&S.tipo!=='corrida')continue; // quem está em volta lenta sai da frente de quem está em volta rápida
    if(g>0&&(!alvo||g<alvo.g))alvo={b,g};
    if(g<=0)atras={b,g};
    if(b.c.vx<a.c.vx*.45&&g>8&&g<130&&S.estado!=='formacao'&&S.t-S.tVerde>6){ // obstáculo lento
      if(Math.abs(b.d-(lin+a.sg))<2.6){pref=b.d>0?b.d-3.2:b.d+3.2;if(Math.abs(b.d)<W+1)vmax=Math.min(vmax,12+g*.55)}
      continue}
    const lado=Math.abs(g)<6.8+Math.max(0,(b.c.vx-c.vx)*Math.sign(-g)*.18);
    if(lado){const bd=dq(b),dif=Math.abs(g)<3.5?b.d-a.d:bd-a.d;if(Math.abs(dif)>1.2){const f=LARG+(kFrente>.01?.3:0),x=(Math.abs(g)<3.5?b.d:bd);if(dif>0)hi=Math.min(hi,x-f);else lo=Math.max(lo,x+f);livre=false;lento_=Math.max(lento_,b.passo-a.passo);if(g>1.2&&kFrente>.004){const p=Math.abs(dif);if(p<2.5)fator*=.9;else if(p<3.4)fator*=.965}}}
  }
  const cedeAzul=atras&&S.tipo==='corrida'&&!sc&&atras.b.dist-a.dist>L*.5&&-atras.g<45&&!atras.b.lento;
  const lentoVolta=a.lento&&!sc; // volta de saída ou de retorno
  if(cedeAzul||(lentoVolta&&atras&&-atras.g<220&&!atras.b.lento)){a.azul=1;if(reta||lentoVolta){pref=lin>0?-W*.75:W*.75;fator*=lentoVolta?.6:.93}else fator*=lentoVolta?.85:.985}else a.azul=0;
  // --- velocidade de referência
  const ex=(S.estado==='corrida'||S.estado==='final')&&S.t-S.tVerde<11&&S.tipo==='corrida';if(S.estado==='corrida'&&S.tipo==='corrida'&&S.t-S.tVerde<28)fator*=(.915+.085*suave(12,28,S.t-S.tVerde))*(1+(a.ousa||0)*.012*(1-suave(30,75,S.t-S.tVerde)));
  let g=c.gripGeral()*a.uso*(1+(a.gasFim||0)+(a.busca||0)+(S.tipo==='corrida'?a.junta||0:0))*RITMO[a.cmdo.ritmo].g*(a.humor+(S.tipo==='corrida'&&a.frio&&a.dist<L*3?a.frio*(1-suave(L*1.2,L*3,a.dist)):0))*(1-S.incertezaAgua*(1-at.chuva/100)*.09);
  if(a.erro&&S.t<a.erro.ate)g*=a.erro.f;
  if(c.falha.cambio>0)g*=1-.05*c.falha.cambio;
  // --- ultrapassagem
  if(alvo&&!sc&&S.estado!=='formacao'&&!a.azul&&!S.amarelaEm(a.s)){
    const B=alvo.b,gt=alvo.g/v,agr=at.agr/100+a.est.agr+(a.gasFim?.18:0)+(c.ex>.02?.35:0)+(a.troco>S.t&&a.trocoEm===B.id?.3:0)+(a.cmdo.postura==='atacar'?.35:a.cmdo.postura==='defender'?-.15:0)+(a.rival===B.id?.12+(a.fogo||0)*.3:0)+clamp((a.passo-B.passo)*18,-.2,.95)+(S.t-S.tVerde<150&&S.voltaLider<2?.3+(a.ousa||0)*.1:0);
    const rel=c.vx-B.c.vx,ordem=S.ordemEquipe(a,B);
    if(!ordem&&(gt<.55+agr*.35+clamp((a.passo-B.passo)*12,0,.35)||(rel>4&&gt<1.3))&&alvo.g<60&&B.fora!==true){
      if(!a.man||a.man.b!==B){const pc=P.proxCurva(a.s+20),din=pc?pc.lado:1,dc=pc?((pc.s-a.s+L)%L):999;
        const cabe=l=>l>0?W-B.d>LARG-.1:B.d+W>LARG-.1;let l=din;
        if(B.defende&&cabe(-din))l=-din;if(!cabe(l))l=-l;
        const vale=dc<420||reta;if(cabe(l)&&vale&&S.rng.n()<(.012+agr*.05)*(rel>1.5?2.2:1)*(gt<.5?1.6:1)*(reta?1.35:.3))a.man={b:B,l,t:S.t}}
    }
    if(a.man){const M=a.man,g2=M.b._g;if(M.b.fora||S.t-M.t>9||g2>45||g2<-9||(g2>6.5&&kFrente>.008&&S.t-M.t>.6))a.man=null;else if(M.b===B||Math.abs(g2)<9){
      // na reta, primeiro fica no vácuo e pega embalo; só sai para o lado quando já dá para emparelhar ou quando a freada chega
      const pc=P.proxCurva(a.s),dc=pc?(pc.s-a.s+L)%L:999;if(!M.sai&&(!reta||g2<9.5+Math.max(0,rel)*1.5||dc<v*1.9&&g2<20)){M.sai=true;M.t=S.t;if(pc&&dc<v*5&&!B.defende&&(pc.lado>0?W-B.d:B.d+W)>LARG-.1)M.l=pc.lado}
      if(M.sai&&reta&&g2>26&&dc>v*3)M.sai=false;if(!M.sai){M.t=S.t;a.reboque=1}
      pref=dq(M.b)+(M.sai?M.l*(LARG+.25):0);if(Math.abs(pref)>W)pref=Math.sign(pref)*W}}
  }else if(a.man&&(a.man.b._g<-9||sc))a.man=null;
  // freada: quem mergulha por dentro freia mais tarde; quem ficou por fora, com o outro já ao lado, cede a curva
  {const pc=P.proxCurva(a.s),dc=pc?(pc.s-a.s+L)%L:999,lap1=S.voltaLider<1?1:0;if(pc&&!sc&&S.estado==='corrida'&&dc<150){
    if(a.man&&a.man.l===pc.lado&&a.man.b._g<13&&a.man.b._g>-5){if(Math.abs(dq(a.man.b)-a.d)>2.1)g*=1.03+clamp(agrDe(a),0,1.3)*.025+lap1*.015}
    else for(const{b,g:q}of a.viz)if(q>-4.5&&q<5&&b.man?.b===a&&b.man.l===pc.lado&&(dq(b)-a.d)*pc.lado>1.4){fator*=.955;break}}}
  if(a.cede){const b=S.porId[a.cede];if(!b||b.fora||b.trilho||b.dist>a.dist+1||S.t-(a.cedeT??(a.cedeT=S.t))>70)a.cede=a.cedeT=null;else if(reta&&b._g>-60&&b._g<0){pref=lin>0?-W*.7:W*.7;fator*=.84}} // ordem de equipe: deixa passar
  // --- defesa
  a.defende=false;
  if(pref===null&&atras&&!sc&&S.estado==='corrida'&&!cedeAzul&&S.t-S.tVerde>8){const gt=-atras.g/v,pc=P.proxCurva(a.s),dc=pc?((pc.s-a.s+L)%L):999;
    const q=at.def/100*.5+a.est.def+(a.gasFim?.06:0)+(a.fogo&&a.rival===atras.b.id?a.fogo*.3:0)+(a.cmdo.postura==='defender'?.6:a.cmdo.postura==='atacar'?-.3:0)-clamp((atras.b.passo-a.passo)*8,0,.35); // não gasta corrida segurando quem é bem mais rápido
    if(gt<.5&&reta&&dc<330&&dc>70&&atras.g<-5.5&&(q>.62||a.defT===pc.s)&&!S.ordemEquipe(atras.b,a)){pref=pc.lado*W*.42;a.defende=true;a.defT=pc.s}}
  // atacado na reta por um carro bem mais rápido: segura a própria linha e perde menos tempo brigando
  if(atras&&!sc&&S.estado==='corrida'&&S.t-S.tVerde>20&&atras.b.man?.b===a&&atras.b.passo-a.passo>.012&&-atras.g<16)fator*=1-Math.min(.075,(atras.b.passo-a.passo)*(reta?3:1.8));
  // --- boxes: caminho de entrada e saída
  const B=P.box;let noAcesso=false;
  if(a.pedido&&S.podeBox(a)&&sx>B.ini-90&&sx<B.mIni+10){pref=P.dBox(a.s);noAcesso=sx>B.ini;if(noAcesso){lo=-99;hi=99}
    const d=B.mIni-sx;vmax=Math.min(vmax,Math.sqrt(B.limite*B.limite+2*12*Math.max(0,d-10)))}
  else if(a.saindoBox){if(sx>B.fim+10||sx<B.mFim-20)a.saindoBox=false;else{pref=P.dBox(a.s);lo=-99;hi=99;noAcesso=true}}
  // --- modo de ataque (Fórmula E): passar pela zona externa
  if(a.querAtaque&&S.zonaAtq){const q=S.zonaAtq,dz=((q.s-a.s+L*1.5)%L)-L/2;if(dz>-14&&dz<120){pref=q.d;if(dz<70)fator*=.95}}
  // --- largada: mantém a coluna
  // e procura espaço ao lado de quem largou pior logo adiante
  if(ex){const te=S.t-S.tVerde;const vai=a.vai>S.t; // largada ousada que deu certo: procura outro espaço a cada carro que alcança
    if(alvo&&te>(vai?.3:.7)&&te<9&&alvo.g<(vai?20:9)+v*.5&&alvo.g>4&&Math.abs(alvo.b.d-(vai?a.exd??a.d:a.d))<2.3&&c.vx-alvo.b.c.vx>(vai?-1:.5)&&(a.exd==null||vai&&a.exb!==alvo.b.id)){a.exb=alvo.b.id;
      const cabe=l=>{const x=alvo.b.d+l*2.9;if(Math.abs(x)>W)return-1;let q=99;for(const{b,g}of a.viz)if(b!==alvo.b&&g>-9&&g<alvo.g+9)q=Math.min(q,Math.abs(b.d-x));return q},e=cabe(-1),d=cabe(1),l=Math.abs(e-d)<.4?(a.d<alvo.b.d?-1:1):e>d?-1:1;if(Math.max(e,d)>(vai?1.9:2.3))a.exd=alvo.b.d+l*2.9}
    pref=lerp(a.exd??a.d,lin,suave(a.exd!=null?6:3,a.exd!=null?13:11,te))}
  // quem saiu da pista ou rodou espera na beirada até os outros passarem
  if(S.estado==='corrida'&&!sc&&S.t-S.tVerde>14&&!noAcesso&&v<19&&v<.6*S.pf.v(a.s,.95)&&Math.abs(a.d-lin)>2){let vem=false;for(const{b,g}of a.viz)if(g<-5&&g>-70&&b.c.vx>v+7&&!b.trilho)vem=true;if(vem){pref=(Math.sign(a.d)||1)*(W-.2);vmax=Math.min(vmax,Math.abs(a.d)>W+1?5:14);a.espera=1}else a.espera=0}else a.espera=0;
  const aperto=noAcesso&&a.pedido&&sx<B.mIni?clamp(Math.abs(a.d-B.lado*B.faixa)/Math.max(6,B.mIni-12-sx)*1.45,.075,.36):.075; // entrada de box curta pede mais volante
  // --- alvo lateral
  let T=pref===null?lin:pref;T=clamp(T,Math.min(lo,hi),Math.max(lo,hi));if(lo>hi){T=(lo+hi)/2;fator*=.97}
  if(!noAcesso)T=clamp(T,-W-.3,W+.3);
  const linF=P.amostra(P.linha,a.s+v*.45),sAlvo=T===lin?0:noAcesso?T-lin:faixaSg(P,a.s,v,W,T-(livre?linF:lin)),bote=a.man&&a.man.sai&&reta,w0=noAcesso?1.7+aperto*2.3:!livre?2.6:bote?1.9:1.15,amax=Math.min(noAcesso?7+aperto*13:!livre?8:bote?6:3.6,1+v*.25);
  let acS=clamp(w0*w0*(sAlvo-a.sg)-2*w0*a.sv,-amax,amax);
  const vlim=Math.max(.4,v*(noAcesso?aperto:.075));a.sv=clamp(a.sv+acS*dt,-vlim,vlim);a.sg+=a.sv*dt;if(!noAcesso){const q=faixaSg(P,a.s,v*.35,W+.3,a.sg);if(q!==a.sg){a.sg+=(q-a.sg)*Math.min(1,dt*6);if(a.sv*(q-a.sg)<0)a.sv*=1-dt*8}}
  const desvio=Math.abs(a.sg);if(desvio>.6)fator*=1-Math.min(.11,desvio*.019)*clamp(kFrente*130,0,1);
  if(!livre&&kFrente>.005)fator*=lento_>.006?.972-Math.min(.03,(lento_-.006)*1.6):.98; // lado a lado na curva: quem tem menos carro cede mais
  // --- velocidade
  let vr=P.perf(S,cat).v(a.s+v*.05+1,g)*fator,vr2=P.perf(S,cat).v(a.s+v*.05+1+v*.12,g)*fator;
  // embalo: quem vem do vácuo, com botão de ultrapassagem ou modo de ataque anda na reta acima da velocidade normal e mantém o pé embaixo até a freada
  a.embalo=Math.max(c.vacuo,(a.embalo||0)-dt*.22,a.cmdo.energia===2&&a.podeAsa&&cat.ultrapassagem?.5:0,c.bote?.5:0,c.ataque>0?.5:0);
  if(S.tipo==='corrida'&&!sc&&!S.amarelaEm(a.s)&&a.embalo>.08&&reta&&!a.azul&&!a.cede&&(!a.liftar||c.bote)&&v>25&&v<vr*1.1&&P.perf(S,cat).v(a.s+v*.95,g)*fator>vr*.995){vr=Math.max(vr,v+3);vr2=Math.max(vr2,vr)}
  if(S.estado==='formacao')vmax=Math.min(vmax,46);
  if(sc){const f=S.neutra==='vsc'?.62:.6;vr*=1;vmax=Math.min(vmax,Math.max(14,vr*f+4),S.neutra==='vermelha'?34:62);if(S.sc&&S.neutra==='sc'&&!S.sc.puxa)vmax=Math.min(vmax,72)}
  if(lentoVolta)vmax=Math.min(vmax,Math.max(17,vr*(a.lento==='final'?.72:.84)));
  // fim da volta de saída: abre espaço para o carro da frente, senão a volta rápida inteira é no ar sujo dele
  if(a.lento==='saida'&&S.tipo!=='corrida'&&S.duracao-S.t>14){const falta=L-(a.s%L);if(falta<L*.3){for(const b of S.comps){if(b===a||b.fora||b.garagem||b.trilho||b.lento==='retorno')continue;let q=b.s-a.s;if(q<0)q+=L;const alvoG=b.naVolta?360:210;if(q>0&&q<alvoG){vmax=Math.min(vmax,Math.max(13,b.naVolta?20:Math.min(26,b.c.vx-(alvoG-q)*.05)))}}}}
  if(S.estado==='final'&&a.fim)vmax=Math.min(vmax,Math.max(16,vr*.7));
  if(S.amarelaEm(a.s))vr*=.93;
  if(a.paraEm!=null){const d=a.paraEm-a.dist;vmax=Math.min(vmax,d<=.1?0:Math.sqrt(2*5*Math.max(0,d)))}
  // --- seguir o carro da frente
  if(alvo||S.scAlvo){
    let gg=1e9,vb=0,larg=0;if(alvo){gg=alvo.g;vb=alvo.b.c.vx;larg=Math.abs(alvo.b.d-a.d)}
    const fila=sc||S.estado==='formacao';
    if(fila){if(S.scAlvo){let q=S.scAlvo.s-a.s;q=((q+L*1.5)%L)-L/2;if(q>0&&q<gg){gg=q;vb=S.scAlvo.v;larg=0}}
      if(gg<200&&S.neutra!=='vermelha'){const alvoG=9+v*(S.estado==='formacao'?.28:.3);vmax=Math.min(vmax,Math.max(0,vb+clamp((gg-alvoG)*.55,-12,24)))}}
    else for(const{b,g:q}of a.viz){if(q<=0||q>90||(b.trilho&&!a.trilho))continue;const lw=Math.abs(b.d-a.d),pl=Math.abs(dq(b)-lin-a.sg);if((q<4?lw:Math.min(lw+.3,pl))>2.2){if(q>1.2&&q<8&&lw<2.75&&kFrente>.004)vmax=Math.min(vmax,Math.max(2,b.c.vx-.8));continue}
      const ini=S.tipo==='corrida'?1-suave(16,32,S.t-S.tVerde):0,cv=S.tipo==='corrida'?Math.max(kTrava*.6,freia)*(1-.35*ini)*(a.man&&!ini?lw>1.3?CV:.9:1):0,fg=q-5.7-(.5+v*.03)-ini*(1.6+v*.085)*.4-cv*(.9+v*.035);const lim=b.c.vx+clamp(b.c.ax*(.09+.1*ini),-3-4*ini,0)+(fg>0?Math.min(fg*(1.7-.28*ini),Math.sqrt((12-2.8*ini)*(1-.62*cv)*fg)):fg*(2.6-1*ini));vmax=Math.min(vmax,Math.max(2,lim))}
  }
  const vAlvo=Math.min(vr,vmax);
  const aRef=vAlvo===vr?(vr2-vr)/.12:0;let acc=clamp(aRef,-60,20)+(vAlvo-v)*(vAlvo<v?5:3.2);
  // --- direção
  const u=a.s+v*.075,kk=P.amostra(P.kl,u)*1/(1),thL=P.dir(a.s)+Math.atan(P.amostra(P.dl,a.s))+Math.atan2(a.sv,v);
  const curso=c.th+Math.atan2(c.vy,Math.max(v,4)),e=a.d-(lin+a.sg),eps=ang(curso-thL),ev=v*Math.sin(eps);
  const ord=clamp(.55+v*.035,0,1)*2.7;let ay=kk*v*v+acS-ord*ord*e-2*.95*ord*ev;
  const am=c.ayMax()*.985;ay=clamp(ay,-am,am);
  if(v<9){const kc=clamp(kk-(.05*e+.5*eps),-.17,.17);c.cmd.dir=clamp(Math.atan(cat.L*kc),-.44,.44)}
  else{const kc=ay/(v*v);c.cmd.dir=clamp(c.volantePara(ay)-.09*(c.r-kc*v)*clamp(v/30,.3,1),-.4,.4)}
  // --- acelerador e freio
  const pot=c.potencia(),q=.6*v*v,arr=q*cat.cda*c.fatorArrasto(),Fmot=(pot.ice+pot.el)/Math.max(v,6);
  const F=m*acc+arr+m*.12+m*9.81*c.incl;
  let ace=0,fre=0;if(F>0){ace=clamp(F/Math.max(500,Fmot),0,1);if(acc>1.2)ace=Math.max(ace,.35)}else{const f0=cat.eletrico?m*1.5:m*.7;if(-F>f0*.6)fre=clamp(-F/(cat.freio*(c.dano.frente>.6?.9:1)),0,1)}
  const escapa=Math.abs(kk)>.003?-e*Math.sign(kk):0;if(escapa>.3&&v>9){const q=escapa-.3;ace*=clamp(1-q*.75,0,1);if(q>1.3&&fre===0&&v*v*Math.abs(kk)>am*.8)fre=Math.min(.35,(q-1.3)*.25)} // abrindo a curva: alivia para voltar ao traçado
  if(a.liftar&&!c.bote&&ace>.5&&vr2<vr*.999&&acc<4)ace=0;
  // derrapagem ou rodada
  const beta=Math.atan2(c.vy,Math.max(v,2)),erroTh=ang(c.th-P.dir(a.s));
  const solta=v>9?clamp((Math.abs(beta)-.055)/.11,0,1):0;if(solta>0){fre*=1-.7*solta;ace*=1-.45*solta} // traseira começando a sair: alivia o freio e corrige antes de rodar
  if(Math.abs(beta)>.35&&v>6){ace=Math.min(ace,.1);if(Math.abs(erroTh)>1.2)fre=1}
  c.cmd.ace=ace;c.cmd.fre=fre;c.autoMarcha=true;c.abs=c.tc=true;c.est=(cat.margem<.92?1.8:.6)+solta*(1.5+at.cons*.02);c.rAlvo=kk*v;
  // preso ou virado ao contrário
  if(S.estado==='corrida'||S.estado==='livre'||S.estado==='final'){
    if(a.re>0){a.re-=dt;c.marcha=-1;c.cmd.ace=.6;c.cmd.fre=0;c.cmd.dir=clamp(ang(c.th-P.dir(a.s))*1.2,-.42,.42);if(a.re<=0){c.marcha=1;c.vx=0}}
    else{if(c.marcha<1)c.marcha=1;
      if(Math.abs(erroTh)>1.15&&v<10){c.cmd.dir=-Math.sign(erroTh)*.42;c.cmd.ace=c.vx<5?.5:0;c.cmd.fre=0}
      if(Math.abs(c.vx)<1&&vAlvo>3&&a.paraEm==null){a.preso=(a.preso||0)+dt;if(a.preso>1.8){a.preso=0;a.nRe=(a.nRe||0)+1;a.re=1.5;if(a.nRe>4){a.nRe=0;S.resgata(a)}}}else if(v>14){a.preso=0;a.nRe=0}else if(a.preso)a.preso=Math.max(0,a.preso-dt*.3)}
  }
  // asa móvel, energia
  gerirAsa(S,a);
}
export function gerirAsa(S,a){
  const c=a.c,cat=S.cat,P=S.pista,i=P.i(a.s);
  let quer=0;if(c.cmd.ace>.9&&c.vx>38&&P.reta[i]&&P.reta[P.i(a.s+c.vx*.25)]&&S.clima.agua<.35&&!S.neutra){
    if(cat.aeroAtiva)quer=1;else if(cat.drs&&a.podeAsa)quer=1}
  if(c.cmd.fre>0||c.cmd.ace<.3||Math.abs(P.amostra(P.kl,a.s+c.vx*.12))*c.vx*c.vx>9||Math.abs(c.ay)>11){quer=0;if(c.cmd.fre>0)a.asaPed=false}
  a.asaDisp=!!quer;if(S.asaManual&&a.modo==='manual'&&!a.asaPed)quer=0;
  c.asaAberta=clamp(c.asaAberta+(quer?.06:-.16),0,1);
}
// bote: no começo de cada reta, quem está colado decide se gasta o que guardou (motor, energia, pneu) para tentar a passagem.
// A chance cresce com o ritmo, a agressividade, o pneu mais novo e a vontade de dar o troco; segurar posição (Defender, Poupar) quase não dá bote.
export function tentaBote(S,a){
  const c=a.c,P=S.pista,L=P.L,gf=a.gapF;if(gf==null||gf>.95||S.t<(a.boteAte||0)||S.t-S.tVerde<14||a.fim||a.azul||a.cede||a.pedido||a.liftar&&!S.cat.eletrico||c.vx<22||Math.abs(P.amostra(P.kl,a.s+c.vx*.7))>.0035)return;
  const pc=P.proxCurva(a.s),dc=pc?(pc.s-a.s+L)%L:L;if(!pc||a.boteC===pc.s||dc<c.vx*3.2||S.amarelaEm(a.s))return;a.boteC=pc.s;
  const b=S.ordem[a.pos-2];if(!b||b.fora||b.trilho||S.ordemEquipe(a,b))return;const o=a.cmdo,des=x=>Math.max(...x.c.pneu.des);
  let q=.26+(a.passo-b.passo)*22+(a.piloto.at.agr-b.piloto.at.def)*.005+a.est.agr*.5+(des(b)-des(a))*.5+(a.troco>S.t&&a.trocoEm===b.id?.22:0)+(a.gasFim?.12:0)+(c.ex>.02?.3:0)+(a.rival===b.id?.1:0)+(o.postura==='atacar'?.08:o.postura==='defender'?-.3:0)+(o.ritmo===0?-.3:o.ritmo===3?.06:0);
  if(b.boteAte>S.t)q*=.5; // o da frente também está no bote: pouco adianta
  if(S.rng.n()<clamp(q,.02,.8)){a.boteAte=S.t+Math.min(9,dc/Math.max(c.vx,30)+1);a.botes=(a.botes||0)+1}
}
export function decidir(S,a){ // decisões de ritmo no modo automático, 1 vez por segundo
  const c=a.c,o=a.cmdo,cat=S.cat,gf=a.gapF,gt=a.gapT,rest=S.voltas?S.voltas-a.voltas:99,des=Math.max(...c.pneu.des);
  // quem tem um carro logo à frente aperta para alcançar; quem está sozinho administra. Assim os grupos se formam de novo durante a prova
  {const x=S.tipo!=='corrida'||S.neutra||S.t-S.tVerde<20?0:gf!=null&&gf>.7?.0045+a.piloto.at.agr*.00004+clamp((gf-2)*.0012,0,.01):a.pos===1&&gt!=null&&gt>1.5?-.004-clamp((gt-1.5)*.0012,0,.009):0;a.busca=(a.busca||0)+(x-(a.busca||0))*.2}
  if(S.tipo!=='corrida'){o.ritmo=a.lento?0:3;o.energia=a.lento?0:2;return}
  // reta final: quem tem alguém ao alcance vai buscar, e quem poupou pneu tem um pouco mais
  a.gasFim=S.voltas>3&&rest<=Math.max(2,S.voltas*.12)&&!S.neutra&&(gf!=null&&gf<3.5||gt!=null&&gt<2)?.0025+(a.est.fim||0):0;
  const perto=gf!=null&&gf<1.1,pressao=gt!=null&&gt<.9;
  let r=a.estilo==='pneus'&&rest>S.voltas*.6&&!perto?0:1;if(rest<=2)r=2;if(a.gasFim)r=Math.max(r,2);if(perto&&a.piloto.at.agr>55)r=2;if(rest<=1&&(perto||pressao))r=3;
  if(des>.72&&rest>2)r=Math.min(r,1);if(des>.62&&a.piloto.at.pneus>75&&!perto)r=0;
  if(S.t-S.tVerde<40&&a.piloto.at.agr>70)r=2;
  if(a.alerta&&a.modo!=='estr'&&!a.firme&&S.rng.n()<.6)r=0;if(S.neutra)r=0;
  o.ritmo=r;o.postura=pressao&&!perto?'defender':perto?'atacar':'neutro';
  if(cat.ele&&!cat.eletrico){const b=c.bat/c.batMax;o.energia=S.neutra?0:b<.14?0:(perto||pressao||rest<=1)&&b>.25?2:b>.6?2:b<.32?(o.energia===0?0:1):o.energia===0&&b<.5?0:1}
  if(cat.ataquePot&&a.ataques>0&&!a.querAtaque&&S.voltaLider>1&&S.rng.n()<.012+(rest<S.voltas*.35?.03:0))a.querAtaque=true;
}
