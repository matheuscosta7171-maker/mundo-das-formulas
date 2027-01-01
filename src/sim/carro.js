// Modelo dinâmico do carro: bicicleta com transferência de peso, pressão aerodinâmica,
// pneus com ângulo de deriva, elipse de atrito, câmbio, bateria, combustível, temperatura e danos.
import {clamp,lerp,ang} from './util.js';
import {PNEUS} from '../dados/categorias.js';
const RHO=1.2,G=9.81,CP=1.5,BP=16.5;
const curvaPneu=a=>Math.sin(CP*Math.atan(BP*a));
// elipse de atrito: força longitudinal, lateral e quanto a roda trava ou patina (resultado em EL, sem criar objetos)
const EL=new Float64Array(3);
function elipse(M,Fy,Fl,assist){const a=Math.abs(Fl);if(assist){EL[0]=Math.sign(Fl)*Math.min(a,Math.sqrt(Math.max(M*M*.0225,M*M-Fy*Fy*.98))*.985);EL[1]=Fy;EL[2]=0}
  else if(a<=M*.97){EL[0]=Fl;EL[1]=Fy*Math.sqrt(Math.max(.05,1-(a/M)*(a/M)));EL[2]=0}else{EL[0]=Math.sign(Fl)*M*.84;EL[1]=Fy*.38;EL[2]=clamp((a/M-1)*2,.2,1)}}
export const derivaPara=x=>{x=clamp(x,-.985,.985);return Math.tan(Math.asin(x)/CP)/BP};
export const gripAgua=(c,w)=>{ // fator de aderência do composto conforme a água na pista (0 a 1)
  if(c==='I')return w<.12?lerp(.93,1,w/.12):w<.5?lerp(1,.93,(w-.12)/.38):lerp(.93,.72,(w-.5)/.5);
  if(c==='W')return w<.3?lerp(.88,.99,w/.3):lerp(.99,.88,(w-.3)/.7);
  return w<.06?1-w*.8:w<.4?lerp(.952,.62,(w-.06)/.34):lerp(.62,.42,(w-.4)/.6);
};
export class Carro{
  constructor(cat,perf={}){
    this.cat=cat;this.perf=Object.assign({pot:1,df:1,arr:1,mu:1,conf:1},perf);
    this.acerto={asaD:5,asaT:5,susp:5,freio:5,marchas:5};
    this.x=0;this.z=0;this.th=0;this.vx=0;this.vy=0;this.r=0;this.ax=0;this.ay=0;
    this.marcha=1;this.rpm=4000;this.tMarcha=0;this.autoMarcha=true;this.abs=true;this.tc=true;this.est=0;
    this.cmd={dir:0,ace:0,fre:0};this.delta=0;this.boost=0;this.asaAberta=0;
    this.comb=20;this.bat=cat.bateria||0;this.batMax=cat.bateria||0;this.energia=1;this.fluxo=0;this.ataque=0;
    this.pneu={c:'M',idade:0,des:[0,0],t:[85,85],voltaIni:0};this.escDes=1;
    this.dano={frente:0,traseira:0,lado:0};this.falha={motor:0,cambio:0,energia:0};
    this.usoF=0;this.usoR=0;this.derrapa=0;this.trava=0;this.patina=0;this.sup=[0,0];this.gSup=1;
    this.lf=cat.L*(1-cat.peso);this.lr=cat.L*cat.peso;this.Iz=cat.massa*1.35;this.arSujo=0;this.vacuo=0;this.bote=0;this.incl=0;this.agua=0;this.borracha=0;this.tar=25;
  }
  get v(){return Math.hypot(this.vx,this.vy)}
  get massa(){return this.cat.massa+this.comb}
  get danoTotal(){return clamp(this.dano.frente*.5+this.dano.traseira*.5+this.dano.lado*.4,0,1)}
  gripPneu(e){const p=this.pneu,c=PNEUS[p.c],w=p.des[e],dt=(p.t[e]-c.topt)/42;
    return c.grip*gripAgua(p.c,this.agua)*(1-.055*w-(w>.72?(w-.72)*.42:0))*(1-Math.min(.1,dt*dt*.07))*(1+.022*this.borracha)*(1+(this.ex||0))}
  // aderência relativa usada pela IA para escolher velocidades
  gripGeral(){const g=Math.min(this.gripPneu(0),this.gripPneu(1));const df=this.fatorDf();
    return g*this.perf.mu*(1+.72*(df-1))*Math.pow((this.cat.massa+15)/this.massa,.5)}
  fatorDf(){const a=this.acerto;return this.perf.df*(1-.28*this.dano.frente-.32*this.dano.traseira-.12*this.dano.lado)*(1-.13*this.arSujo)*(1+.022*((a.asaD+a.asaT)/2-5))}
  fatorArrasto(){const a=this.acerto;return this.perf.arr*(1-.36*this.vacuo)*(1-this.bote)*(1+.016*((a.asaD+a.asaT)/2-5))*(1+.12*this.dano.traseira)}
  potencia(){const c=this.cat;let p=c.ice*this.perf.pot*(1-.55*this.falha.motor)*(1+this.bote);let el=0;
    if(c.eletrico)el=(c.ele*(1+this.bote)+(this.ataque>0?c.ataquePot||0:0))*this.perf.pot*(1-.6*this.falha.energia)*(this.bat>0?1:.12)*(this.bote?1:this.limPot||1);
    else if(c.ele&&this.bat>2e4){const f=[.13,.42,1][this.energia];const corte=this.boost?1:clamp((98-this.vx)/18,.15,1);el=c.ele*(this.boost?1:f*corte)*(1-.7*this.falha.energia)}
    return{ice:p,el}}
  passo(dt,sup){ // sup: {e,d} aderência sob rodas esquerdas e direitas, {re,rd} resistência
    const c=this.cat;const v0=Math.abs(this.vx);const n=v0<14?4:v0<34?2:1;const h=dt/n;
    this.dc=h>.005?h*120:1;this.d9=this.dc===1?.9:.9**this.dc;for(let i=0;i<n;i++)this._sub(h,sup);
    this._lento(dt);
  }
  _sub(dt,sup){
    const c=this.cat,m=this.massa,cmd=this.cmd,vx=this.vx,v=Math.max(Math.abs(vx),3);
    const passoDir=(5.2-Math.min(2.4,v*.03))*dt;this.delta+=clamp(cmd.dir-this.delta,-passoDir,passoDir);
    const d=this.delta,q=.5*RHO*vx*vx,ab=this.asaAberta;
    const ajA=(this.acerto.asaD-this.acerto.asaT)*.006;
    const df=q*lerp(c.cla,c.claR,ab)*this.fatorDf(),arr=q*lerp(c.cda,c.cdaR,ab)*this.fatorArrasto()*Math.sign(vx||1);
    const W=m*G+df,tr=m*this.ax*c.h/c.L;
    const bal=clamp(c.peso-.004+ajA,.38,.54);
    let Fzf=Math.max(200,m*G*c.peso+df*bal-tr),Fzr=Math.max(200,m*G*(1-c.peso)+df*(1-bal)+tr);
    const gs=(sup.e+sup.d)/2,kay=1-.0011*Math.abs(this.ay);
    const muf=c.mu*(1-.05*clamp(Fzf/(m*G*c.peso)-1,-.6,2.6))*kay*this.gripPneu(0)*this.perf.mu*gs,mur=c.mu*(1-.05*clamp(Fzr/(m*G*(1-c.peso))-1,-.6,2.6))*kay*this.gripPneu(1)*this.perf.mu*gs*1.045;
    const Mf=muf*Fzf,Mr=mur*Fzr;this.Mf=Mf;this.Mr=Mr;
    const af=d-Math.atan2(this.vy+this.lf*this.r,v)*Math.sign(vx||1),ar=-Math.atan2(this.vy-this.lr*this.r,v)*Math.sign(vx||1);
    // câmbio e motor
    if(this.tMarcha>0)this.tMarcha-=dt;
    const topo=c.marchas[Math.max(0,this.marcha-1)]*(1+.012*(this.acerto.marchas-5))/3.6;
    let rpm=Math.max(c.rpm*.32,Math.abs(vx)/topo*c.rpm);
    if(this.autoMarcha&&this.tMarcha<=0&&this.marcha>0){
      if(rpm>c.rpm*.985&&this.marcha<c.marchas.length)this.troca(1);
      else if(this.marcha>1){const tb=c.marchas[this.marcha-2]*(1+.012*(this.acerto.marchas-5))/3.6;if(Math.abs(vx)/tb<.86)this.troca(-1)}}
    let Fx=0,fr=0;const pot=this.potencia();let usoIce=0,usoEl=0;this.trava*=this.d9;this.patina*=this.d9;
    if(cmd.ace>0&&this.marcha!==0&&this.tMarcha<=0){
      const rr=rpm/c.rpm;let f=rr>1.03?0:rr<.8?.55+.5625*(rr-.0)*.8:1;if(c.eletrico)f=1;f=clamp(f,.4,1);
      const P=(pot.ice*f+pot.el)*cmd.ace;Fx=Math.min(P/Math.max(vx,6),m*(c.tracaoTotal?17:15));
      if(this.marcha<0)Fx=-Math.min(Fx,m*3);usoIce=pot.ice*f*cmd.ace;usoEl=pot.el*cmd.ace*(P>0?Math.min(1,Fx*Math.max(vx,1)/P):0)}
    let Fbf=0,Fbr=0;
    if(cmd.fre>0){const bi=clamp(Fzf/W+(this.acerto.freio-5)*.006,.4,.72);const B=c.freio*cmd.fre;Fbf=B*bi;Fbr=B*(1-bi)}
    else if(cmd.ace<.05&&vx>8)Fbr+=m*(c.eletrico?1.6:.7);
    // forças laterais e elipse de atrito
    let Fyf=Mf*curvaPneu(af),Fyr=Mr*curvaPneu(ar);
    let Fxr=c.tracaoTotal?Fx*.62:Fx,Fxf=c.tracaoTotal?Fx*.38:0;
    const ass=cmd.fre>0?this.abs:this.tc,sg=Math.sign(vx||1);elipse(Mf,Fyf,Fxf-Fbf*sg,ass);Fxf=EL[0];Fyf=EL[1];const e1=EL[2];elipse(Mr,Fyr,Fxr-Fbr*sg,ass);Fxr=EL[0];Fyr=EL[1];const e2=EL[2];
    if(cmd.fre>0)this.trava=Math.max(this.trava,e1,e2);else if(cmd.ace>0)this.patina=Math.max(this.patina,e2);
    // bateria
    let el=0;if(c.ele){if(cmd.fre>0&&vx>9){const PB=Math.min(c.regen,-(Fxr+(c.eletrico?Fxf:0))*vx*(c.eletrico?.95:.8));el=-Math.max(0,PB)*.92}
      else if(cmd.ace<.05&&vx>12)el=-Math.min(c.regen*.3,m*(c.eletrico?1.5:.6)*vx)*.9;
      else if(!c.eletrico&&cmd.ace<.85&&vx>15)el=-90e3*(1-cmd.ace);
      else if(!c.eletrico&&this.energia===0&&vx>58&&!this.boost)el=-70e3;
      if(cmd.ace>0&&el>=0)el=usoEl/.95;this.bat=clamp(this.bat-el*dt,0,this.batMax);this.fluxo+=(el-this.fluxo)*.05*this.dc}
    this.comb=Math.max(0,this.comb-c.consumo*(this.motorUso=usoIce/Math.max(1,pot.ice)||0)*dt*(c.ice&&this.comb>0?1:0));
    if(c.ice&&this.comb<=0){Fxr*=cmd.ace>0?.2:1}
    const roda=m*G*.012+(sup.re+sup.rd)/2*m*Math.min(1,v/6),peso=-m*G*this.incl;
    const Ftot=Fxr+Fxf*Math.cos(d)-Fyf*Math.sin(d)-arr-(Math.abs(vx)>.3?roda*Math.sign(vx):0)+(Math.abs(vx)>.3||cmd.ace>0?peso:0);
    const ax=Ftot/m,ay=(Fyf*Math.cos(d)+Fyr)/m;
    let nvx=vx+(ax+this.vy*this.r)*dt;if(cmd.fre>0&&vx>=0&&nvx<0&&this.marcha>=0)nvx=0;
    this.vx=nvx;this.vy+=(ay-vx*this.r)*dt;
    let Mz=this.lf*Fyf*Math.cos(d)-this.lr*Fyr;if(this.est)Mz-=this.est*this.Iz*(this.r-(this.rAlvo||0))*3;
    this.r+=Mz/this.Iz*dt;
    this.ax+=(ax-this.ax)*Math.min(1,dt*14);this.ay+=(ay-this.ay)*Math.min(1,dt*14);
    // baixa velocidade: mistura com modelo cinemático
    const w=clamp((Math.abs(this.vx)-2)/5,0,1);if(w<1){const rk=this.vx*Math.tan(d)/c.L,vk=rk*this.lr,b=1-(1-w)*Math.min(1,dt*25);this.r=lerp(rk,this.r,b);this.vy=lerp(vk,this.vy,b)}
    this.th+=this.r*dt;const co=Math.cos(this.th),si=Math.sin(this.th);
    this.x+=(this.vx*co-this.vy*si)*dt;this.z+=(this.vx*si+this.vy*co)*dt;
    this.rpm+=(Math.min(c.rpm*1.02,this.tMarcha>0?rpm*.93:rpm)-this.rpm)*Math.min(1,dt*30);
    this.usoF=Math.hypot(Fxf,Fyf)/Mf;this.usoR=Math.hypot(Fxr,Fyr)/Mr;this.af=af;this.ar=ar;this.derrapa=Math.max(Math.abs(af),Math.abs(ar))*(Math.abs(vx)>6?1:0);
  }
  _lento(dt){ // desgaste e temperatura dos pneus
    const p=this.pneu,c=PNEUS[p.c],v=Math.abs(this.vx),seco=c.agua>.2&&this.agua<c.agua*.35?2.4:1;
    const sus=1+Math.abs(this.acerto.susp-5)*.012;
    for(let e=0;e<2;e++){const u=e?this.usoR:this.usoF,desl=e?Math.abs(this.ar||0):Math.abs(this.af||0);
      const cal=u*u*v*(.4+desl*6)*(1+(this.trava+this.patina)*1.5)*(e?.82:1.02);
      p.des[e]=Math.min(1,p.des[e]+cal*dt/(c.vida*1080)*this.escDes*seco*sus*(1+Math.max(0,p.t[e]-c.topt-12)*.03)*(this.cuidado||1)*(e?1.04:1));
      p.t[e]+=(cal*1.05*seco**.5-(p.t[e]-this.tar)*(.105+v*.0014+this.agua*.12))*dt*.55}
  }
  troca(q){if(this.tMarcha>0)return;const n=this.marcha+q;if(n<-1||n>this.cat.marchas.length)return;
    if(q<0&&n>0&&this.vx*3.6>this.cat.marchas[n-1]*1.06)return;if(n<0&&this.vx>2)return;this.marcha=n;this.tMarcha=this.cat.eletrico?0:.045;this.trocou=1}
  // ângulo do volante para uma aceleração lateral desejada (inverte o modelo dos pneus)
  volantePara(ay){const v=Math.max(this.vx,4),m=this.massa,Mf=this.Mf||m*8,Mr=this.Mr||m*8;
    const F=m*ay,ac=Math.atan(this.cat.L*ay/(v*v)),x=ac+derivaPara(F*this.lr/this.cat.L/Mf)-derivaPara(clamp(F*this.lf/this.cat.L/Mr,-.86,.86)),s=Math.sign(ay);return x*s<ac*s*.75?ac*.75:x}
  ayMax(){const m=this.massa;return Math.min((this.Mf||m*8)*this.cat.L/this.lr,(this.Mr||m*8)*this.cat.L/this.lf)/m}
}
// Tabela de velocidades-limite para vários níveis de aderência
export class Perfis{
  constructor(pista,cat){
    this.p=pista;this.min=.36;this.passo=.04;this.n=20;this.t=[];const N=pista.N,ds=pista.ds,m=cat.massa+15,KD=.5*RHO;
    const esc=pista.esc,pot=cat.ice+(cat.eletrico?cat.ele:cat.ele*.55);
    for(let q=0;q<this.n;q++){const g=this.min+q*this.passo,mu=cat.mu*g*.93,v=new Float32Array(N);
      for(let i=0;i<N;i++){const k=Math.abs(pista.kl[i]);let x=30;// itera por causa da sensibilidade à carga
        let vv=120;for(let it=0;it<5;it++){const car=(G+KD*cat.cla*vv*vv/m)/G;const mm=mu*(1-.05*clamp(car-1,-.6,2.6))*(1-.0011*Math.min(50,vv*vv*k));const den=m*k-mm*KD*cat.cla;vv=den<=1e-6?130:Math.min(130,Math.sqrt(mm*m*G/den))}
        v[i]=vv}
      const lim=(i,x)=>{const D=KD*cat.cla*x*x;return mu*(m*G+D)*(1-.05*Math.min(2.6,D/(m*G)))/m};
      for(let pass=0;pass<2;pass++){
        for(let j=N*2-1;j>=0;j--){const i=j%N,b=(i+1)%N,x=v[b],al=x*x*Math.abs(pista.kl[b]),gl=lim(b,x),a=Math.min(cat.freio/m,Math.sqrt(Math.max(gl*gl*.02,gl*gl-al*al))*.93)+KD*cat.cda*x*x/m+G*pista.incl[b];
          v[i]=Math.min(v[i],Math.sqrt(x*x+2*Math.max(1,a)*ds*esc[i]))}
        for(let j=0;j<N*2;j++){const i=j%N,b=(i+1)%N,x=Math.max(v[i],5),al=x*x*Math.abs(pista.kl[i]),gl=lim(i,x),tra=Math.sqrt(Math.max(gl*gl*.02,gl*gl-al*al))*(cat.tracaoTotal?.95:.66);
          const cd=pista.reta[i]&&cat.aeroAtiva?cat.cdaR:cat.cda;const a=Math.min(tra,pot/(m*x))-KD*cd*x*x/m-.12-G*pista.incl[i];v[b]=Math.min(v[b],Math.sqrt(Math.max(9,x*x+2*a*ds*esc[i])))}
      }
      this.t.push(v)}
  }
  v(s,g){const N=this.p.N;let u=s/this.p.ds;if(u<0||u>=N){u=(u%N+N)%N;if(u>=N)u=0}const i=u|0,j=i+1<N?i+1:0,f=u-i;const q=clamp((g-this.min)/this.passo,0,this.n-1.001),a=Math.floor(q),t=q-a,A=this.t[a],B=this.t[a+1];
    return(A[i]+(A[j]-A[i])*f)*(1-t)+(B[i]+(B[j]-B[i])*f)*t}
  tempo(g){let t=0;const N=this.p.N;for(let i=0;i<N;i++)t+=this.p.ds*this.p.esc[i]/this.v(i*this.p.ds,g);return t}
}

export function perfisDe(P,cat){P._pf=P._pf||{};P.perf=P.perf||((S,c)=>perfisDe(P,c));return P._pf[cat.id]||(P._pf[cat.id]=new Perfis(P,cat))}
