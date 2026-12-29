// Geometria da pista: eixo reamostrado, relevo, limites, boxes, traçado ideal e projeção (s,d).
// Plano x (leste) / z (sul). Ângulo cresce para a direita. d>0 = direita do eixo.
import {clamp,lerp,ang,suave,Rng,TAU} from './util.js';
const mod=(a,n)=>((a%n)+n)%n;
function suavizaCirc(v,sigma,n=3){ // média móvel repetida ~ gaussiana
  const N=v.length,r=Math.max(1,Math.round(sigma));let a=Float64Array.from(v);
  for(let k=0;k<n;k++){const b=new Float64Array(N);let s=0;for(let i=-r;i<=r;i++)s+=a[mod(i,N)];for(let i=0;i<N;i++){b[i]=s/(2*r+1);s+=a[mod(i+r+1,N)]-a[mod(i-r,N)]}a=b}
  return a;
}
// trechos em que a linha ideal guarda distância da borda: [de, até, folga em metros]
const FOLGA={'jp-1962':[[2490,2665,2.6]]};
export class Pista{
  constructor(def){
    this.def=def;this.id=def.id;this.nome=def.nome;this.rua=!!def.rua;
    const P=[];for(let i=0;i<def.pontos.length;i+=2)P.push([def.pontos[i]/10,def.pontos[i+1]/10]);
    // Catmull-Rom centrípeta densa
    const n=P.length,D=[];
    for(let i=0;i<n;i++){
      const p0=P[mod(i-1,n)],p1=P[i],p2=P[(i+1)%n],p3=P[(i+2)%n];
      const d=(a,b)=>Math.max(1e-3,Math.pow(Math.hypot(a[0]-b[0],a[1]-b[1]),.5));
      const t0=0,t1=t0+d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3);
      const m=Math.max(2,Math.ceil(Math.hypot(p1[0]-p2[0],p1[1]-p2[1])/1.5));
      for(let j=0;j<m;j++){const t=lerp(t1,t2,j/m),q=[0,0];
        for(let c=0;c<2;c++){const A1=(t1-t)/(t1-t0)*p0[c]+(t-t0)/(t1-t0)*p1[c],A2=(t2-t)/(t2-t1)*p1[c]+(t-t1)/(t2-t1)*p2[c],A3=(t3-t)/(t3-t2)*p2[c]+(t-t2)/(t3-t2)*p3[c];
          const B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2,B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;q[c]=(t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2}
        D.push(q)}
    }
    const reamostra=(Q,ds)=>{const m=Q.length,ac=[0];for(let i=0;i<m;i++){const a=Q[i],b=Q[(i+1)%m];ac.push(ac[i]+Math.hypot(a[0]-b[0],a[1]-b[1]))}
      const L=ac[m],N=Math.round(L/ds),X=new Float64Array(N),Z=new Float64Array(N);let k=0;
      for(let i=0;i<N;i++){const s=i*L/N;while(ac[k+1]<s)k++;const t=(s-ac[k])/Math.max(1e-9,ac[k+1]-ac[k]),a=Q[k],b=Q[(k+1)%m];X[i]=lerp(a[0],b[0],t);Z[i]=lerp(a[1],b[1],t)}return{X,Z,L,N}};
    let R=reamostra(D,2);
    let X=suavizaCirc(R.X,3),Z=suavizaCirc(R.Z,3);
    R=reamostra([...X].map((x,i)=>[x,Z[i]]),2);
    const esc=(def.comprimento||R.L)/R.L;X=R.X;Z=R.Z;const N=this.N=R.N;
    for(let i=0;i<N;i++){X[i]*=esc;Z[i]*=esc}
    this.L=R.L*esc;this.ds=this.L/N;this.x=X;this.z=Z;
    // direção e curvatura
    const T=this.th=new Float64Array(N),K=new Float64Array(N);
    for(let i=0;i<N;i++)T[i]=Math.atan2(Z[(i+1)%N]-Z[mod(i-1,N)],X[(i+1)%N]-X[mod(i-1,N)]);
    for(let i=0;i<N;i++)K[i]=ang(T[(i+1)%N]-T[mod(i-1,N)])/(2*this.ds);
    this.k=suavizaCirc(K,2,2);
    this.nx=T.map(t=>-Math.sin(t));this.nz=T.map(t=>Math.cos(t));
    this.meia=(def.largura||13)/2;
    this._relevo(def);this._cruzamentos();this._limites();this._box(def);this._zebras();
    this.linha=this._tracado(this.meia-1.05+(this.rua?-.25:.25));
    this._geoLinha();this._curvas(def);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]);z0=Math.min(z0,Z[i]);z1=Math.max(z1,Z[i])}
    this.bb={x0,x1,z0,z1};
  }
  i(s){return mod(Math.round(s/this.ds),this.N)}
  amostra(v,s){const u=mod(s/this.ds,this.N),a=Math.floor(u)%this.N,t=u-Math.floor(u);return v[a]+(v[(a+1)%this.N]-v[a])*t}
  dir(s){const u=mod(s/this.ds,this.N),a=Math.floor(u)%this.N,t=u-Math.floor(u);return this.th[a]+ang(this.th[(a+1)%this.N]-this.th[a])*t}
  pos(s,d=0){const t=this.dir(s);return{x:this.amostra(this.x,s)-Math.sin(t)*d,z:this.amostra(this.z,s)+Math.cos(t)*d,y:this.amostra(this.y,s),th:t}}
  _relevo(def){
    const N=this.N,y=new Float64Array(N);
    if(def.elev){const e=def.elev.map(([s,h])=>[s/(def.comprimento)*this.L,h]);e.push([this.L+e[0][0],e[0][1]]);
      for(let i=0;i<N;i++){let s=i*this.ds,k=0;while(k<e.length-2&&e[k+1][0]<s)k++;y[i]=lerp(e[k][1],e[k+1][1],clamp((s-e[k][0])/(e[k+1][0]-e[k][0]),0,1))}
    }else if(def.relevo){let h=0;for(const c of def.id||'x')h=h*31+c.charCodeAt(0)|0;const r=new Rng(h);
      const f=[1,2,3,4].map(k=>[k,r.faixa(0,TAU),1/Math.pow(k,1.2)]);let a=1e9,b=-1e9;
      for(let i=0;i<N;i++){for(const[k,p,g]of f)y[i]+=Math.sin(TAU*k*i/N+p)*g;a=Math.min(a,y[i]);b=Math.max(b,y[i])}
      const y0=y[0];for(let i=0;i<N;i++)y[i]=(y[i]-y0)/(b-a)*def.relevo}
    this.y=suavizaCirc(y,22,3);this.incl=new Float64Array(N);
    for(let i=0;i<N;i++)this.incl[i]=(this.y[(i+1)%N]-this.y[mod(i-1,N)])/(2*this.ds);
  }
  _cruzamentos(){ // onde o traçado passa por cima dele mesmo (Suzuka): {a: índice de baixo, b: índice de cima}
    const N=this.N,X=this.x,Z=this.z,G=new Map();this.cruz=[];const c=40;for(let i=0;i<N;i++){const k=Math.floor(X[i]/c)+'|'+Math.floor(Z[i]/c);(G.get(k)||G.set(k,[]).get(k)).push(i)}
    for(const L of G.values())for(let p=0;p<L.length;p++)for(let q=p+1;q<L.length;q++){const i=L[p],j=L[q],g=Math.min(j-i,N-j+i);if(g<120)continue;const a=(i+1)%N,b=(j+1)%N,s=(A,B,C)=>(X[B]-X[A])*(Z[C]-Z[A])-(Z[B]-Z[A])*(X[C]-X[A]);if(s(i,a,j)*s(i,a,b)<=0&&s(j,b,i)*s(j,b,a)<=0)this.cruz.push(this.y[i]<this.y[j]?{a:i,b:j}:{a:j,b:i})}}
  _livre(i,lado,off){ // distância mínima do ponto lateral a outros trechos
    const N=this.N,px=this.x[i]+this.nx[i]*lado*off,pz=this.z[i]+this.nz[i]*lado*off;let m=1e9;const loc=Math.round((off*2.2+30)/this.ds);
    for(let j=0;j<N;j+=4){const k=Math.min(mod(j-i,N),mod(i-j,N));if(k<loc)continue;const dx=this.x[j]-px,dz=this.z[j]-pz,q=dx*dx+dz*dz;if(q<m)m=q}
    return Math.sqrt(m);
  }
  _limites(){ // muros à esquerda (negativo) e direita
    const N=this.N,W=this.meia;this.muroE=new Float64Array(N);this.muroD=new Float64Array(N);
    for(const lado of[-1,1]){const v=new Float64Array(N);
      for(let i=0;i<N;i+=4){
        const kk=this.k[i]*lado; // >0: lado interno da curva
        let kp=0;for(let j=-20;j<=20;j+=5){const q=-this.k[mod(i+j,N)]*lado;if(q>kp)kp=q}
        let des=this.rua?W+1.6+Math.min(4,kp*220):W+6+Math.min(13,kp*1100);
        if(kk>0.002)des=Math.min(des,Math.max(W+1.2,.72/kk));
        while(des>W+1.4&&this._livre(i,lado,des)<W+2.5+(des-W)*.6)des-=1;
        for(let j=0;j<4;j++)v[(i+j)%N]=des}
      let m=Float64Array.from(v);const r=6;for(let i=0;i<N;i++){let q=1e9;for(let j=-r;j<=r;j++)q=Math.min(q,v[mod(i+j,N)]);m[i]=q}
      m=suavizaCirc(m,3,2);const dst=lado<0?this.muroE:this.muroD;for(let i=0;i<N;i++)dst[i]=m[i]*lado}
  }
  _box(def){
    const N=this.N,lim=.006;let a=0,b=0;
    while(a<Math.min(360,this.L*.12)&&Math.abs(this.k[this.i(-a)])<lim)a+=this.ds;
    while(b<Math.min(240,this.L*.08)&&Math.abs(this.k[this.i(b)])<lim)b+=this.ds;
    a=Math.max(a,150);b=Math.max(b-10,70);
    // lado com mais espaço
    const folga=l=>{let m=1e9;for(let s=-a;s<b;s+=12)for(const o of[24,34])m=Math.min(m,this._livre(this.i(s),l,o));return m};
    const lado=def.ladoBox||(def.id==='br-1940'?-1:(folga(1)>=folga(-1)?1:-1));
    const W=this.meia,B=this.box={lado,ini:-a,fim:b,faixa:W+7.5,muro:W+3,vaga:W+11.6,garagem:W+14.5,limite:80/3.6};
    B.comp=a+b;B.mIni=-a+55;B.mFim=b-50;B.vIni=B.mIni+12;B.vFim=B.mFim-8;
    if(B.mFim-B.mIni<60){B.mIni=-a+35;B.mFim=b-30;B.vIni=B.mIni+6;B.vFim=B.mFim-4}
    const m=lado<0?this.muroE:this.muroD;
    for(let s=-a-20;s<b+20;s+=this.ds){const i=this.i(s),t=Math.min(suave(-a-20,-a+30,s),1-suave(b-25,b+20,s));m[i]=lerp(m[i],lado*(B.garagem-.6),t)}
  }
  sRel(s){s=mod(s,this.L);return s>this.L/2?s-this.L:s} // posição relativa à linha de chegada
  noBox(s){const r=this.sRel(s);return r>this.box.ini&&r<this.box.fim}
  dBox(s){ // deslocamento lateral da faixa dos boxes
    const B=this.box,r=this.sRel(s),t=Math.min(suave(B.ini,B.mIni,r),1-suave(B.mFim,B.fim,r));
    return lerp(this.amostra(this.linha,s)*.5+B.lado*this.meia*.35,B.lado*B.faixa,t);
  }
  vaga(k,n){const B=this.box;return lerp(B.vIni,B.vFim,(n-1-k+.5)/n)}
  _zebras(){ // intensidade de zebra em cada lado
    const N=this.N;this.zebE=new Uint8Array(N);this.zebD=new Uint8Array(N);
    for(let i=0;i<N;i++){const k=this.k[i];if(Math.abs(k)>.0055){const r=Math.round(9);for(let j=-r;j<=r;j++)(k>0?this.zebD:this.zebE)[mod(i+j,N)]=1;}
      if(Math.abs(k)>.004&&Math.abs(this.k[mod(i+12,N)])<.004){for(let j=0;j<26;j++)(k>0?this.zebE:this.zebD)[mod(i+j,N)]=1}}
    if(this.box){for(let i=0;i<N;i++){const r=this.sRel(i*this.ds);if(r>this.box.ini-5&&r<this.box.fim+5)(this.box.lado<0?this.zebE:this.zebD)[i]=0}}
  }
  _tracado(w0){ // mínimo de curvatura por refinamento progressivo (suaviza a curvatura entre vizinhos)
    const N=this.N,d=new Float64Array(N),px=new Float64Array(N),pz=new Float64Array(N);
    const lim=new Float64Array(N).fill(w0);for(const[a,b,m]of FOLGA[this.id]||[])for(let i=Math.floor(a/this.ds);i<b/this.ds;i++)lim[i%N]=w0-m;
    const put=i=>{px[i]=this.x[i]+this.nx[i]*d[i];pz[i]=this.z[i]+this.nz[i]*d[i]};for(let i=0;i<N;i++)put(i);
    const curv=(a,b,c)=>{const x1=px[b]-px[a],z1=pz[b]-pz[a],x2=px[c]-px[b],z2=pz[c]-pz[b],x3=px[c]-px[a],z3=pz[c]-pz[a];const q=Math.sqrt((x1*x1+z1*z1)*(x2*x2+z2*z2)*(x3*x3+z3*z3));return q<1e-9?0:2*(x1*z2-z1*x2)/q};
    const ajusta=(a,i,b,kAlvo)=>{const o=d[i];
      const tx=px[b]-px[a],tz=pz[b]-pz[a],den=tx*this.nz[i]-tz*this.nx[i];if(Math.abs(den)<1e-6)return;
      const d0=-(tx*(this.z[i]-pz[a])-tz*(this.x[i]-px[a]))/den; // ponto sobre a corda
      d[i]=d0;put(i);const h=.05;d[i]=d0+h;put(i);const dk=curv(a,i,b);d[i]=o;
      if(Math.abs(dk)>1e-9){const w=lim[i];d[i]=clamp(d0+h*kAlvo/dk,-w,w)}put(i)};
    for(let passo=64;passo>=1;passo>>=1){const it=Math.round(60*Math.sqrt(passo));const idx=[];for(let i=0;i<N-passo/2;i+=passo)idx.push(i);const M=idx.length;
      for(let q=0;q<it;q++)for(let j=0;j<M;j++){const p2=idx[mod(j-2,M)],p1=idx[mod(j-1,M)],i=idx[j],n1=idx[(j+1)%M],n2=idx[(j+2)%M];
        const k1=curv(p2,p1,i),k2=curv(i,n1,n2),l1=Math.hypot(px[i]-px[p1],pz[i]-pz[p1]),l2=Math.hypot(px[i]-px[n1],pz[i]-pz[n1]);ajusta(p1,i,n1,(k1*l2+k2*l1)/(l1+l2))}
      if(passo>1)for(let j=0;j<M;j++){const a=idx[j],b=j+1<M?idx[j+1]:N+idx[0];for(let i=a+1;i<b;i++){d[i%N]=lerp(d[a],d[b%N],(i-a)/(b-a));put(i%N)}}
    }
    return suavizaCirc(d,2,2);
  }
  _geoLinha(){
    const N=this.N,l=this.linha;this.lx=new Float64Array(N);this.lz=new Float64Array(N);
    for(let i=0;i<N;i++){this.lx[i]=this.x[i]+this.nx[i]*l[i];this.lz[i]=this.z[i]+this.nz[i]*l[i]}
    const K=new Float64Array(N);this.dl=new Float64Array(N);this.esc=new Float64Array(N);
    for(let i=0;i<N;i++){const a=mod(i-2,N),b=(i+2)%N;const t1=Math.atan2(this.lz[i]-this.lz[a],this.lx[i]-this.lx[a]),t2=Math.atan2(this.lz[b]-this.lz[i],this.lx[b]-this.lx[i]);
      const c=(Math.hypot(this.lz[i]-this.lz[a],this.lx[i]-this.lx[a])+Math.hypot(this.lz[b]-this.lz[i],this.lx[b]-this.lx[i]))/2;K[i]=ang(t2-t1)/c;
      this.dl[i]=(l[(i+1)%N]-l[mod(i-1,N)])/(2*this.ds);this.esc[i]=c/(2*this.ds)}
    this.kl=suavizaCirc(K,2,2);
    // zonas de aerodinâmica ativa: retas longas do traçado
    this.reta=new Uint8Array(N);let run=0;for(let q=0;q<2*N;q++){const i=q%N;if(Math.abs(this.kl[i])<.0022)run++;else{if(run*this.ds>230)for(let j=run;j>20;j--)this.reta[mod(q-j,N)]=1;run=0}}
  }
  _curvas(def){
    const N=this.N;this.curvas=[];let i0=0;while(i0<N&&Math.abs(this.k[i0])>.004)i0++;
    let c=null;for(let q=0;q<=N;q++){const i=(i0+q)%N,k=this.k[i];if(Math.abs(k)>.0045&&q<N){if(c&&Math.sign(c.k)===Math.sign(k)){c.f=i0+q;if(Math.abs(k)>Math.abs(c.k)){c.k=k;c.s=i*this.ds}}else{if(c)this.curvas.push(c);c={a:i0+q,f:i0+q,k,s:i*this.ds}}}
      else if(c&&((i0+q)-c.f)*this.ds>14){this.curvas.push(c);c=null}}
    if(c)this.curvas.push(c);
    this.curvas=this.curvas.filter(c=>(c.f-c.a)*this.ds>10).sort((a,b)=>a.s-b.s);
    this.curvas.forEach((c,i)=>{c.nome='Curva '+(i+1);c.lado=c.k>0?1:-1});
    if(def.curvas)for(const c of this.curvas){let m=1e9,n=null;for(const[s,nm]of def.curvas){const q=Math.abs(this.sRel(c.s-s/def.comprimento*this.L));if(q<m){m=q;n=nm}}if(m<170)c.nome=n}
  }
  local(s){let m=1e9,n='';for(const c of this.curvas){const q=Math.abs(this.sRel(c.s-s));if(q<m){m=q;n=c.nome}}return m<160?n:'reta'}
  proxCurva(s){let m=1e9,r=null;for(const c of this.curvas){const q=mod(c.s-s,this.L);if(q<m){m=q;r=c}}return r}
  projeta(x,z,ref){ // ref = índice anterior (busca local) ou undefined (global)
    const N=this.N;let b=0,m=1e18;
    if(ref===undefined){for(let i=0;i<N;i++){const dx=x-this.x[i],dz=z-this.z[i],q=dx*dx+dz*dz;if(q<m){m=q;b=i}}}
    else{b=ref;const dx=x-this.x[b],dz=z-this.z[b];m=dx*dx+dz*dz;for(const p of[1,-1]){let j=b;for(let k=0;k<14;k++){j=j+p;if(j<0)j+=N;else if(j>=N)j-=N;const ax=x-this.x[j],az=z-this.z[j],q=ax*ax+az*az;if(q<m){m=q;b=j}else if(q>m+400)break}}}
    const t=this.th[b],dx=x-this.x[b],dz=z-this.z[b],lon=dx*Math.cos(t)+dz*Math.sin(t),d=-dx*Math.sin(t)+dz*Math.cos(t);
    return{i:b,s:mod(b*this.ds+lon/Math.max(.3,1-this.k[b]*d),this.L),d};
  }
}
