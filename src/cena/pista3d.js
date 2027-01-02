// Constrói a pista e o cenário em 3D a partir da geometria da simulação
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {clamp,lerp,suave,Rng} from '../sim/util.js';
import * as T from './texturas.js';
import {PATROCINADORES} from '../dados/mundo.js';
import {Lugar} from './lugar.js';
import * as Re from './real.js';
import {Arredores} from './arredores.js';
const mod=(a,n)=>((a%n)+n)%n;
const difN=(a,n)=>{a=mod(a,n);return a>n/2?a-n:a};
const cor=h=>new THREE.Color(h);
class Fita{ // malha em faixa ao longo da pista: perfil de colunas (deslocamento, altura)
  constructor(){this.p=[];this.u=[];this.c=[];this.i=[];this.n=0}
  add(linhas,cols,fecha){ // linhas: [{pts:[[x,y,z,u,v,r,g,b]...]}]
    const b=this.n;for(const L of linhas)for(const q of L){this.p.push(q[0],q[1],q[2]);this.u.push(q[3],q[4]);this.c.push(q[5]??1,q[6]??1,q[7]??1);this.n++}
    const m=linhas.length;for(let a=0;a<m-1;a++)for(let k=0;k<cols-1;k++){const i=b+a*cols+k,j=i+cols;this.i.push(i,i+1,j,i+1,j+1,j)}
  }
  malha(mat,inv){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(inv){const v=this.i;for(let k=0;k<v.length;k+=3){const t=v[k];v[k]=v[k+1];v[k+1]=t}}g.setIndex(this.i);g.computeVertexNormals();return new THREE.Mesh(g,mat)}
}
export class Pista3D{
  constructor(P,o){ // o:{qualidade 0..2, noite, hora, equipes, zonaAtq}
    this.P=P;this.o=o;const g=this.grupo=new THREE.Group();this.r=new Rng(P.N*7+3);const Q=o.qualidade;this.tvs=[];this.luzes=[];this.somb=[];this.uniT={t:{value:0},ag:{value:.15}};this.lug=new Lugar(this);this.L=this.lug.L;
    this._asfalto();this._terreno();this._muros();this._boxes();this._pontes();this._portico();this._arquibancadas();this._cidade(Q);this._verde(Q);this._tvs();
    if(o.noite)this._postes();
    this.lug.monta();new Arredores(this).monta();if(this.somb.length&&!o.noite&&o.sol)g.add(Re.manchas(this.somb,o.sol,(x,z)=>this.altura(x,z)));
    g.traverse(m=>{if(m.isMesh){m.matrixAutoUpdate=false;m.updateMatrix()}});
  }
  // ponte onde o traçado passa por cima dele mesmo: laje, laterais e pilares, com vão livre sobre a pista de baixo
  _pontes(){const P=this.P,W=P.meia;if(!P.cruz.length)return;const f=new Fita(),fl=new Fita();for(const c of P.cruz){const R=Math.round(this.vao/P.ds)+4,livre=(i,d)=>{const q=this.pt(i,d);let m=1e9;for(let k=-60;k<=60;k++){const j=mod(c.a+k,P.N);m=Math.min(m,Math.hypot(P.x[j]-q[0],P.z[j]-q[2]))}return m>W+3.2};
      this._faixa(fl,c.b-R,c.b+R,i=>{const e=P.muroE[i]-1.5,d=P.muroD[i]+1.5;return[[d,-1.5,1,i/8],[e,-1.5,0,i/8]]});
      for(const l of[-1,1]){const M=l<0?P.muroE:P.muroD;this._faixa(fl,c.b-R,c.b+R,i=>[[M[i]+l*.36,1.05,0,i/8],[M[i]+l*1.5,-1.5,1,i/8]].sort((a,b)=>0));let a=null;for(let i=c.b-R;i<=c.b+R+1;i++){const on=i<=c.b+R&&livre(i,M[mod(i,P.N)]+l*1.45);if(on&&a==null)a=i;if(!on&&a!=null){if(i-1>a)this._faixa(f,a,i-1,ii=>[[M[ii]+l*1.45,-1.45,0,ii/6],[M[ii]+l*1.45,-14,2,ii/6]]);for(const e of[a,i-1])if(e>c.b-R&&e<c.b+R){const n=8,A=[],B=[];for(let k=0;k<=n;k++){const d=lerp(P.muroE[mod(e,P.N)]-1.45,P.muroD[mod(e,P.N)]+1.45,k/n);A.push([...this.pt(e,d,-1.45),k/2,0]);B.push([...this.pt(e,d,-14),k/2,2])}f.add([A,B],n+1)}a=null}}}}
    const m=new THREE.MeshStandardMaterial({color:'#a9adab',roughness:.9,side:2}),a=f.malha(m),b=fl.malha(new THREE.MeshStandardMaterial({color:'#c3c7c6',roughness:.8,side:2}));a.castShadow=b.castShadow=true;a.receiveShadow=b.receiveShadow=true;this.grupo.add(a,b)}
  pt(i,d,h=0){const P=this.P;i=mod(i,P.N);return[P.x[i]+P.nx[i]*d,P.y[i]+h,P.z[i]+P.nz[i]*d]}
  _faixa(f,i0,i1,cols,passo=1){const L=[];for(let i=i0;i<=i1;i+=passo){const v=cols(mod(i,this.P.N),i);L.push(v.map(([d,h,u,w,c])=>{const q=this.pt(i,d,h);return[...q,u,w,...(c||[1,1,1])]}))}if(L.length>1)f.add(L,L[0].length)}
  _asfalto(){
    const P=this.P,N=P.N,W=P.meia,ds=P.ds,g=this.grupo,noite=this.o.noite;
    const pf=P._pf?Object.values(P._pf)[0]:null;
    this.matAsf=Re.chao(new THREE.MeshStandardMaterial({map:Re.asfaltoTex('#636364'),vertexColors:true,roughness:.9,metalness:0}),{cor:'#636364',tam:3.1,marcas:true,v2:.55,v3:.7,perto:60});
    const f=new Fita(),C=14;
    this._faixa(f,0,N,i=>{const v=[];const l=P.linha[i];let fre=0;if(pf){const a=pf.t[14],q=a[i]-a[(i+4)%N];fre=clamp(q*.5,0,1)}
      for(let k=0;k<=C;k++){const d=lerp(-W,W,k/C),x=Math.abs(d-l);const e=Math.exp(-x*x/3.2);const b=1-.46*e-.2*fre*e+.02*Math.sin(i*.13+k)-.06*(Math.abs(d)>W*.9);v.push([d,0,k/C,i*ds/64,[b,b,b*1.01]])}return v});
    const m=f.malha(this.matAsf);m.receiveShadow=true;g.add(...Re.pedacos(m,14));
    // linhas brancas
    const fl=new Fita();for(const l of[-1,1])this._faixa(fl,0,N,i=>{const a=l*W-(l>0?.2:0),b=a+.2;return[[a,.02,0,0],[b,.02,1,0]]});
    const ml=fl.malha(new THREE.MeshStandardMaterial({color:'#e9e8e2',roughness:.7}));ml.receiveShadow=true;g.add(ml);
    // zebras
    const fz=new Fita();for(const l of[-1,1]){const Z=l<0?P.zebE:P.zebD;let a=-1;for(let i=0;i<=N;i++){const on=i<N&&Z[i];if(on&&a<0)a=i;if(!on&&a>=0){const A=a,B=i;this._faixa(fz,A,B,(ii,i)=>{const t=Math.min(1,(i-A)/3,(B-i)/3),w=1.35*t;const v=i*ds/4,o=[[l*W,.015,0,v],[l*(W+w*.55),.05*t,.5,v],[l*(W+w),.075*t,.9,v],[l*(W+w+.02),-.08,1,v]];return l<0?o.reverse():o});a=-1}}}
    if(fz.n){const mz=fz.malha(new THREE.MeshStandardMaterial({map:T.zebra(...(this.L.zeb||['#c8322c','#efece4'])),roughness:.75}));mz.receiveShadow=true;g.add(mz)}
    // áreas de escape: grama, brita ou asfalto pintado
    const gr=cor(P.rua?'#77787a':'#ffffff').toArray(),as=cor('#8d8f92').toArray(),br=cor('#cdb98e').toArray();
    const fe=new Fita(),fa=new Fita();
    for(const l of[-1,1]){const M=l<0?P.muroE:P.muroD;
      const larg=new Float32Array(N);for(let i=0;i<N;i++){let k=0;for(let j=-26;j<=10;j+=4)k=Math.max(k,-P.k[mod(i+j,N)]*l);larg[i]=clamp((k-.004)*900,0,9)}
      this._faixa(fe,0,N,i=>{const m=Math.abs(M[i]),v=[];const n=5;for(let k=0;k<=n;k++){const d=lerp(W,m+.9,k/n);v.push([l*d,-.035-(k?.02:0),d/6*l,i*ds/6])}v.push([l*(m+1.4),this.L.tunel?-10:this.L.agua?-5.5:-2.2,(m+3)/6,i*ds/6]);return l<0?v.reverse():v});
      if(!P.rua){this._faixa(fa,0,N,i=>{const m=Math.abs(M[i])-W-.4,b=Math.min(larg[i],m),v=[];for(let k=0;k<=3;k++){const d=W+b*k/3;v.push([l*d,b>.2?-.012:-.2,d/5,i*ds/5])}return l<0?v.reverse():v})}}
    this.matGrama=P.rua?Re.chao(new THREE.MeshLambertMaterial({map:Re.concretoTex('#77787a')}),{cor:'#77787a',tam:4}):this._matChao(true);
    const me=fe.malha(this.matGrama);me.receiveShadow=true;g.add(...Re.pedacos(me,14));
    if(!P.rua){const ma=fa.malha(new THREE.MeshLambertMaterial({map:this.L.escape?T.listras(this.L.escape,this.L.escape2):null}));if(!this.L.escape){const as=['be-1925','br-1940','at-1969','gb-1948'].includes(P.id),q=as?'#858588':'#b3a27e';ma.material.map=as?Re.asfaltoTex(q):Re.britaTex(q);Re.chao(ma.material,{cor:q,tam:as?3.1:2.2,v2:.6,v3:.8})}ma.receiveShadow=true;g.add(...Re.pedacos(ma,10))}
    // casas do grid e linha de chegada
    const fg=new Fita();for(let k=1;k<=22;k++){const s=-(6+(k-1)*8)+2.6,d=(k%2?1:-1)*W*.5;const q=(a,b,c,e)=>{const P1=this.P.pos(s+a,d+b),P2=this.P.pos(s+a,d+c),P3=this.P.pos(s+e,d+b),P4=this.P.pos(s+e,d+c),y=.024;fg.add([[[P1.x,P1.y+y,P1.z,0,0],[P2.x,P2.y+y,P2.z,1,0]],[[P3.x,P3.y+y,P3.z,0,1],[P4.x,P4.y+y,P4.z,1,1]]],2)};q(0,-1.2,1.2,.16);q(-1.2,-1.2,-1.05,.1);q(-1.2,1.05,1.2,.1)}
    g.add(fg.malha(new THREE.MeshStandardMaterial({color:'#eceae4',roughness:.7,side:2})));
    const[c,x]=T.tela2(128,16);for(let a=0;a<16;a++)for(let b=0;b<2;b++){x.fillStyle=(a+b)%2?'#111':'#f4f4f0';x.fillRect(a*8,b*8,8,8)}
    const fc=new Fita();{const a=P.pos(-.5,-W),b=P.pos(-.5,W),a2=P.pos(.5,-W),b2=P.pos(.5,W);fc.add([[[a.x,a.y+.026,a.z,0,0],[b.x,b.y+.026,b.z,1,0]],[[a2.x,a2.y+.026,a2.z,0,1],[b2.x,b2.y+.026,b2.z,1,1]]],2)}
    g.add(fc.malha(new THREE.MeshStandardMaterial({map:T.tex(c),roughness:.7,side:2})));
    if(this.o.zonaAtq){const z=this.o.zonaAtq,fq=new Fita();const i0=P.i(z.s);this._faixa(fq,i0-9,i0+9,i=>[[z.d-.75,.022,0,0],[z.d+.75,.022,1,0]]);g.add(fq.malha(new THREE.MeshStandardMaterial({color:'#7b5cff',emissive:'#4a2dff',emissiveIntensity:.6,roughness:.6})))}
  }
  // grama ou areia, com manchas secas e faixas de corte perto da pista
  _matChao(corte){const c=cor(this._corGrama()),h=c.getHSL({}),areia=h.h<.135&&h.s>.12;if(!areia)c.offsetHSL(-.03,-.13,.005);const k='#'+c.getHexString(),s=areia?c.clone().offsetHSL(0,-.05,.05):c.clone().lerp(cor('#8a7d4c'),.6);return Re.chao(new THREE.MeshLambertMaterial({map:areia?Re.britaTex(k):Re.gramaTex(k)}),{cor:k,tam:areia?5:2.8,corte:corte&&!areia,seco:'#'+s.getHexString(),v2:.9,v3:.9,perto:55})}
  _corGrama(){if(this.L.grama)return cor(this.L.grama).offsetHSL(0,-.07,-.015);const t=this.P.def.temp,id=this.P.def.iso;if(['BH','SA','AE','QA'].includes(id))return'#c6a878';if(['US','MX','ES','AU','ZA'].includes(id))return'#7d8a4a';return t>25?'#64803f':'#55773c'}
  _terreno(){
    const P=this.P,bb=P.bb,mg=330,x0=bb.x0-mg,x1=bb.x1+mg,z0=bb.z0-mg,z1=bb.z1+mg;const cel=Math.max(7.5,Math.sqrt((x1-x0)*(z1-z0)/(this.o.qualidade?46000:22000)));
    const nx=this.tnx=Math.ceil((x1-x0)/cel)+1,nz=this.tnz=Math.ceil((z1-z0)/cel)+1;this.tc=cel;this.tx0=x0;this.tz0=z0;const H=this.alt=new Float32Array(nx*nz),D=this.distP=new Float32Array(nx*nz);
    this.vao=42;const S=[];for(let i=0;i<P.N;i+=4)S.push(i);const alto=S.map(i=>P.cruz.some(c=>Math.abs(difN(i-c.b,P.N))*P.ds<this.vao)),m=S.length,sx=S.map(i=>P.x[i]),sz=S.map(i=>P.z[i]),sy=S.map(i=>P.y[i]);
    const r=this.r,f=[[.006,r.faixa(0,6),r.faixa(0,6),1],[.013,r.faixa(0,6),r.faixa(0,6),.5]],amp=P.rua?1:9+(P.def.relevo||P.def.elev?10:0);
    const pertoQ=(P.meia+6+cel*1.3)**2;
    for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const x=x0+a*cel,z=z0+b*cel;let w=0,h=0,lo=1e9,mn=1e12,mi=0,mt=1e12;for(let k=0;k<m;k++){const dx=x-sx[k],dz=z-sz[k],q=dx*dx+dz*dz+4;if(alto[k]){if(q<mt)mt=q;continue}const u=1/(q*q);w+=u;h+=u*sy[k];if(q<pertoQ&&sy[k]<lo)lo=sy[k];if(q<mn){mn=q;mi=k}}
      const d=Math.sqrt(mn),id=b*nx+a;D[id]=Math.sqrt(Math.min(mn,mt));let y=h/w;y=lerp(sy[mi],y,suave(10,34,d));if(lo<y)y=lo;let n=0;for(const[k,p,q,g]of f)n+=(Math.sin(x*k+p)*Math.cos(z*k*1.1+q)+.35)*g;
      y+=-.75*(1-suave(26,44,d))+n*amp*suave(50,300,d);H[id]=this.lug.relevo(x,z,y,D[id]);if(!this.lug.agua.length||!this.lug.molhado(x,z,30))this.minH=Math.min(this.minH??1e9,H[id])}
    // perto do muro o chão fica abaixo da faixa de escape
    const g=new THREE.BufferGeometry(),p=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2);for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const i=b*nx+a;p[i*3]=x0+a*cel;p[i*3+1]=H[i];p[i*3+2]=z0+b*cel;uv[i*2]=p[i*3]/14;uv[i*2+1]=p[i*3+2]/14}
    const ix=[];for(let b=0;b<nz-1;b++)for(let a=0;a<nx-1;a++){const i=b*nx+a;ix.push(i,i+nx,i+1,i+1,i+nx,i+nx+1)}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    this.matTerreno=P.rua&&!this.L.parque?Re.chao(new THREE.MeshLambertMaterial({map:Re.concretoTex('#7c7d78')}),{cor:'#7c7d78',tam:5}):this._matChao();
    const t=new THREE.Mesh(g,this.matTerreno);t.receiveShadow=true;this.grupo.add(t);
    const longe=new THREE.Mesh(new THREE.CircleGeometry(6000,40),this.matTerreno);longe.rotation.x=-Math.PI/2;longe.position.set((bb.x0+bb.x1)/2,this.minH-3,(bb.z0+bb.z1)/2);this.grupo.add(longe);this.longeY=longe.position.y;
  }
  altura(x,z){const a=clamp((x-this.tx0)/this.tc,0,this.tnx-1.001),b=clamp((z-this.tz0)/this.tc,0,this.tnz-1.001),i=a|0,j=b|0,u=a-i,v=b-j,H=this.alt,n=this.tnx;return(H[j*n+i]*(1-u)+H[j*n+i+1]*u)*(1-v)+(H[(j+1)*n+i]*(1-u)+H[(j+1)*n+i+1]*u)*v}
  dist(x,z){const i=clamp(Math.round((x-this.tx0)/this.tc),0,this.tnx-1),j=clamp(Math.round((z-this.tz0)/this.tc),0,this.tnz-1);return this.distP[j*this.tnx+i]}
  _muros(){
    const P=this.P,N=P.N,ds=P.ds,B=P.box;const f=new Fita(),fp=new Fita(),fc=new Fita();const rua=P.rua;
    for(const l of[-1,1]){const M=l<0?P.muroE:P.muroD;const livre=i=>{const r=P.sRel(i*ds);return!(l===B.lado&&r>B.mIni-20&&r<B.mFim+15)};let a=-1;
      for(let i=0;i<=N;i++){const on=i<N&&livre(i);if(on&&a<0)a=i;if((!on||i-a>=400)&&a>=0){const A=a,Bf=i;
        this._faixa(f,A,Bf,(ii,i)=>{const m=M[ii],u=i*ds/4;const v=[[m,-.3,u,-.1],[m,1.05,u,1],[m+l*.35,1.05,u,1],[m+l*.35,-.4,u,0]];return l>0?v:v.reverse()});
        a=on?i:-1}}
      // placas de publicidade em trechos retos e curvas
      let i=40;while(i<N-60){const L=Math.round(this.r.faixa(28,52)),ok=[0,L>>1,L].every(k=>livre(mod(i+k,N)));if(ok&&this.r.chance(rua?.75:.5)){const u0=this.r.n();this._faixa(fp,i,i+L,(ii,q)=>{const m=M[ii]-l*.05,u=(l>0?-1:1)*(q-i)*ds/72+u0;const v=[[m,.08,u,0],[m,.98,u,1]];return l>0?v:v.reverse()})}i+=L+Math.round(this.r.faixa(6,40))}
      if(rua)this._faixa(fc,0,N,ii=>{const m=M[ii]+l*.2;const v=[[m,1,ii*ds/2,0],[m,3.6,ii*ds/2,1.3],[m-l*.5,4.1,ii*ds/2,1.6]];return l>0?v:v.reverse()},2);
    }
    const m=f.malha(new THREE.MeshStandardMaterial({map:rua?Re.muroTex():Re.guardaTex(),roughness:rua?.9:.55,metalness:rua?0:.3,side:2}));m.castShadow=this.o.qualidade>1;this.grupo.add(m);
    const cs=[['#0f3d3e','#f5efdc'],['#f2c14e','#1c1c1c'],['#d8432f','#fff'],['#f5f3ec','#1b3a6b'],['#1b3a6b','#fff'],['#1f9d61','#fff'],['#22262b','#f2c14e']];
    this.matPlacas=new THREE.MeshStandardMaterial({map:T.placas(PATROCINADORES.slice(0,8),cs),roughness:.5,side:2});if(this.o.noite){this.matPlacas.emissive.set('#ffffff');this.matPlacas.emissiveMap=this.matPlacas.map;this.matPlacas.emissiveIntensity=.5}this.grupo.add(fp.malha(this.matPlacas));
    {const[c,x]=T.tela2(64,64);x.clearRect(0,0,64,64);x.strokeStyle='rgba(205,210,214,.75)';x.lineWidth=1.4;for(let k=0;k<=64;k+=8){x.beginPath();x.moveTo(k,0);x.lineTo(k,64);x.moveTo(0,k);x.lineTo(64,k);x.stroke()}x.fillStyle='#8f969b';x.fillRect(0,0,3,64);this.matTela=new THREE.MeshLambertMaterial({map:T.tex(c),transparent:true,depthWrite:false,side:2});if(rua)this.grupo.add(fc.malha(this.matTela))}
  }
  _boxes(){
    const P=this.P,B=P.box,l=B.lado,ds=P.ds,W=P.meia,i0=Math.round(B.mIni/ds),i1=Math.round(B.mFim/ds),g=this.grupo;
    const fa=new Fita();const e0=Math.round(B.ini/ds),e1=Math.round(B.fim/ds);
    this._faixa(fa,e0-6,e1+6,(ii,i)=>{const s=i*ds,c=P.dBox(s)*l,t=Math.min(suave(B.ini,B.mIni,s),1-suave(B.mFim,B.fim,s));const a=Math.max(W-.05,lerp(W-.05,B.muro,t)),b=Math.max(a+.02,lerp(c+2.4,B.garagem+.4,suave(.5,1,t)));const v=[];for(let k=0;k<=3;k++){const d=lerp(a,b,k/3);v.push([l*d,-.005,2+d/7,s/7,[1.12,1.12,1.14]])}return l>0?v:v.reverse()});
    const m=fa.malha(this.matAsf);m.receiveShadow=true;g.add(m);
    const fl=new Fita();for(const d of[B.faixa-2,B.faixa+2])this._faixa(fl,i0,i1,()=>l>0?[[l*d,.012,0,0],[l*(d+.14),.012,1,0]]:[[l*(d+.14),.012,0,0],[l*d,.012,1,0]]);
    g.add(fl.malha(new THREE.MeshStandardMaterial({color:'#e9e8e2',roughness:.7})));
    const fm=new Fita();this._faixa(fm,i0,i1,(ii,i)=>{const u=i*ds/4,v=[[l*B.muro,-.2,u,0],[l*B.muro,1.05,u,1],[l*(B.muro+.4),1.05,u,1],[l*(B.muro+.4),-.2,u,0]];return l>0?v:v.reverse()});
    const mm=fm.malha(new THREE.MeshStandardMaterial({map:Re.muroTex('#d2d2ce'),roughness:.9,side:2}));mm.castShadow=true;g.add(mm);
    // prédio dos boxes
    const G=B.garagem+.6,fb=new Fita(),fv=new Fita(),h1=4.2,h2=8.4;
    this._faixa(fb,i0-4,i1+4,(ii,i)=>{const u=i*ds/6,v=[[l*G,-.2,u,.02],[l*G,h1,u,.94],[l*(G-1.6),h1+.05,u,.97],[l*(G-1.6),h1+.35,u,.99],[l*(G+.6),h1+.35,u,.99]];return l>0?v:v.reverse()},2);
    this._faixa(fb,i0-4,i1+4,()=>{const v=[[l*(G-.8),h2,0,.97],[l*(G-.8),h2+.5,0,.98],[l*(G+13),h2+.5,0,.99],[l*(G+13),-1.5,.5,.97]];return l>0?v:v.reverse()},2);
    this._faixa(fv,i0-4,i1+4,(ii,i)=>{const v=[[l*(G+.6),h1+.3,i*ds/3,0],[l*(G+.6),h2,i*ds/3,1]];return l>0?v:v.reverse()},2);
    const mb=fb.malha(new THREE.MeshStandardMaterial({map:Re.boxTex(),roughness:.8,side:2}));mb.castShadow=true;g.add(mb);
    const[c,x]=T.tela2(64,64);x.fillStyle=this.o.noite?'#ffe9bf':'#33505f';x.fillRect(0,0,64,64);x.fillStyle='#d5d6d3';x.fillRect(0,0,4,64);x.fillRect(0,0,64,5);
    g.add(fv.malha(new THREE.MeshStandardMaterial({map:T.tex(c),roughness:.2,metalness:.3,side:2,emissive:this.o.noite?'#ffdf9e':'#000',emissiveIntensity:.5})));
    for(const s of[i0-4,i1+4]){const a=this.pt(s,l*G,-.5),b=this.pt(s,l*(G+13),-.5);const q=new THREE.PlaneGeometry(13,9.4);const e=new THREE.Mesh(q,new THREE.MeshStandardMaterial({color:'#d9d7cf',side:2}));e.position.set((a[0]+b[0])/2,a[1]+4.7,(a[2]+b[2])/2);e.rotation.y=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);g.add(e)}
    const eq=this.o.equipes||[];eq.forEach((e,k)=>{const s=P.vaga(k,eq.length),q=P.pos(s,l*(G-.04));const comp=Math.min(11,(B.vFim-B.vIni)/eq.length-1);const d=new THREE.Mesh(new THREE.PlaneGeometry(comp,3.7),new THREE.MeshStandardMaterial({map:T.garagem(e.cor,e.nome),roughness:.7,side:2,emissive:'#fff',emissiveMap:null,emissiveIntensity:this.o.noite?.08:0}));d.position.set(q.x,q.y+1.95,q.z);d.rotation.y=-q.th+(l>0?Math.PI:0);g.add(d);
      const mk=P.pos(s,l*B.vaga);const r=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.6),new THREE.MeshStandardMaterial({color:e.cor,roughness:.8,transparent:true,opacity:.55,depthWrite:false}));r.rotation.set(-Math.PI/2,0,-mk.th,'YXZ');r.rotation.order='YXZ';r.rotation.y=-mk.th;r.rotation.x=-Math.PI/2;r.rotation.z=0;r.position.set(mk.x,mk.y+.01,mk.z);g.add(r)});
  }
  _portico(){
    const P=this.P,g=this.grupo,q=P.pos(9,0),W=P.meia;const G=new THREE.Group();G.position.set(q.x,q.y,q.z);G.rotation.y=-q.th;
    const mt=new THREE.MeshStandardMaterial({color:'#23272b',roughness:.5,metalness:.4});const e=P.box.lado;const zE=-(e<0?P.box.muro+.2:Math.abs(P.muroE[P.i(9)])-.2),zD=(e>0?P.box.muro+.2:P.muroD[P.i(9)]-.2);
    for(const z of[zE,zD]){const p=new THREE.Mesh(new THREE.BoxGeometry(.4,7.2,.4),mt);p.position.set(0,3.6,z);p.castShadow=true;G.add(p)}
    const v=new THREE.Mesh(new THREE.BoxGeometry(.7,1.1,zD-zE),mt);v.position.set(0,7,(zD+zE)/2);v.castShadow=true;G.add(v);
    const[c,x]=T.tela2(1024,64);x.fillStyle='#0f3d3e';x.fillRect(0,0,1024,64);x.fillStyle='#f5efdc';x.font='700 42px "Saira Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('MUNDO DAS FÓRMULAS   '+P.nome.toUpperCase(),512,34);
    for(const s of[-1,1]){const pl=new THREE.Mesh(new THREE.PlaneGeometry(zD-zE-1,.95),new THREE.MeshStandardMaterial({map:T.tex(c),roughness:.6,emissive:'#fff',emissiveIntensity:.05}));pl.rotation.y=s*Math.PI/2;pl.position.set(s*.37,7,(zD+zE)/2);G.add(pl)}
    this.semaforo=[];for(let k=0;k<5;k++){const cx=new THREE.Mesh(new THREE.BoxGeometry(.3,.95,.62),mt);cx.position.set(-.25,5.9,(k-2)*.95);G.add(cx);const mats=new THREE.MeshStandardMaterial({color:'#2a0a08',emissive:'#ff1a0a',emissiveIntensity:0,roughness:.4});for(const y of[.22,-.22]){const d=new THREE.Mesh(new THREE.CircleGeometry(.17,16),mats);d.rotation.y=-Math.PI/2;d.position.set(-.41,5.9+y,(k-2)*.95);G.add(d)}this.semaforo.push(mats)}
    g.add(G);
  }
  acendeLuzes(n){this.semaforo.forEach((m,i)=>m.emissiveIntensity=i<n?4:0)}
  _cabe(i,l,ini,fim){for(const o of[ini,(ini+fim)/2,fim])if(this.P._livre(i,l,o)<this.P.meia+9)return false;return true}
  _arquibancadas(){
    const P=this.P,N=P.N,ds=P.ds,B=P.box,g=this.grupo,f=new Fita(),fr=new Fita(),fs=new Fita(),ft=new Fita(),fg=new Fita(),fp=new Fita(),pinta=cor((this.L.zeb||['#c8322c'])[0]).toArray();this.trechosArq=[];
    const faz=(a,b,l,h)=>{const M=l<0?P.muroE:P.muroD;for(let i=a;i<=b;i+=6)if(!this._cabe(mod(i,N),l,Math.abs(M[mod(i,N)])+4,Math.abs(M[mod(i,N)])+h*1.7+5))return false;
      for(let i=a;i<=b;i+=6){if(this.lug.L.tunel&&mod(i,N)*ds>this.L.tunel[0]-30&&mod(i,N)*ds<this.L.tunel[1]+20)return false;const q=this.pt(i,l*(Math.abs(M[mod(i,N)])+4+h*.8));if(this.lug.marcos.some(m=>m.t!=='folha'&&m.t!=='asa'&&Math.hypot(m.x-q[0],m.z-q[2])<m.R*.9+h*.8))return false}
      const o=ii=>Math.abs(M[ii])+4;const w=h*1.7;
      // degraus de concreto com uma fileira de gente em cada um; o fundo fica na sombra da cobertura
      const nf=Math.round(h/.5),fl=this.r.int(0,999);for(let k=0;k<nf;k++){const luz=h>7?lerp(1.06,.62,k/nf):1,d0=w*k/nf,d1=w*(k+1)/nf,y0=1.2+h*k/nf,y1=1.2+h*(k+1)/nf,c=[.50*luz,.51*luz,.53*luz],cb=pinta.map(v=>(v*.55+.07)*luz),de=this.r.int(0,19)/20;
        this._faixa(f,a,b,ii=>[[l*(o(ii)+d0),y0,0,0,c],[l*(o(ii)+d1),y0,0,0,c]],4);this._faixa(f,a,b,ii=>[[l*(o(ii)+d1),y0,0,0,cb],[l*(o(ii)+d1),y1,0,0,cb]],4);
        this._faixa(ft,a,b,(ii,i)=>{const u=i*ds/Re.PASSO+de,q=[luz,i*ds,fl+k];return[[l*(o(ii)+d0+.45),y0-.3,u,0,q],[l*(o(ii)+d0+.45),y0+1.12,u,1,q]]},4)}
      this._faixa(fp,a,b,(ii,i)=>{const d=l*(o(ii)-.05),u=(l>0?-1:1)*(i-a)*ds/72;return[[d,.2,u,0],[d,1.3,u,1]]},2);if(!P.rua)this._faixa(fg,a,b,(ii,i)=>{const d=M[ii]+l*.3;return[[d,1,i*ds/2,0],[d,3.7,i*ds/2,1.3]]},2);
      this._faixa(fs,a,b,ii=>{const v=[[l*o(ii),-1.5,0,0],[l*o(ii),1.4,0,1]];return l>0?v:v.reverse()},2);
      this._faixa(fs,a,b,ii=>{const v=[[l*(o(ii)+w),1.2+h,0,1],[l*(o(ii)+w),-4,0,0]];return l>0?v:v.reverse()},2);
      for(const e of[a,b]){const t=[[o(mod(e,N)),-3],[o(mod(e,N)),1.4],[o(mod(e,N))+w,1.2+h],[o(mod(e,N))+w,-3]].map(([d,y])=>[...this.pt(e,l*d,y),0,0]);fs.add([[t[0],t[3]],[t[1],t[2]]],2)}
      if(h>7)this._faixa(fr,a,b,ii=>{const v=[[l*(o(ii)+w*.25),h+5.2,0,0],[l*(o(ii)+w+.5),h+4.2,1,0]];return l>0?v:v.reverse()},2);if(h>7){this._faixa(fr,a,b,ii=>{const d=l*(o(ii)+w*.25);return[[d,h+4.5,0,0,pinta],[d,h+5.3,1,0,pinta]]},2);for(let i=a;i<=b;i+=8){const ii=mod(i,N),q=[o(ii)+w*.25,o(ii)+w+.4],A=this.pt(ii,l*q[0],h+4.6),B2=this.pt(ii,l*q[1],h+3.6),C2=this.pt(ii,l*q[0],h+5.1),D2=this.pt(ii,l*q[1],h+4.15),k=[.35,.36,.38];fr.add([[[...A,0,0,...k],[...C2,0,0,...k]],[[...B2,0,0,...k],[...D2,0,0,...k]]],2)}}
      if(h>7)for(let i=a;i<=b;i+=8){const ii=mod(i,N);(this.pilares=this.pilares||[]).push([this.pt(ii,l*(o(ii)+w*.92),0),h+4.6])}this.trechosArq.push({a,b,l,o:o(mod((a+b)>>1,N)),h});return true};
    const l=-B.lado;let p=Math.round(-300/ds);while(p<Math.round(190/ds)){faz(p,p+Math.round(74/ds),l,9)||faz(p,p+Math.round(74/ds),l,4.5);p+=Math.round(82/ds)}
    for(const c of P.curvas){const r=P.sRel(c.s);if(r>-330&&r<230)continue;const e=-c.lado,i=Math.round(c.s/ds);for(const q of[-20,18]){if(this.r.chance(P.rua?.5:.62))faz(i+q-16,i+q+16,e,this.r.chance(.5)?7.5:5)}}
    for(const[a,b,l,h]of this.L.arq||[])faz(Math.round(a/ds),Math.round(b/ds),l,h);
    if(!f.n)return;this.matPublico=new THREE.MeshLambertMaterial({vertexColors:true,side:2});for(const q of Re.pedacos(ft.malha(Re.materialTorcida(this.L.torcida,this.uniT)),Math.min(12,this.trechosArq.length)))g.add(q);if(fg.n)g.add(fg.malha(this.matTela));if(this.matPlacas)g.add(fp.malha(this.matPlacas));
    const m=f.malha(this.matPublico);m.receiveShadow=true;g.add(m);const s=fs.malha(new THREE.MeshStandardMaterial({color:'#a9aaa6',roughness:.9,side:2}));g.add(s);
    if(this.pilares){const G=new THREE.CylinderGeometry(.16,.16,1,6);G.translate(0,.5,0);const I=new THREE.InstancedMesh(G,new THREE.MeshStandardMaterial({color:'#8d9296',roughness:.6}),this.pilares.length),M=new THREE.Matrix4();this.pilares.forEach(([q,h],i)=>{M.makeScale(1,h,1);M.setPosition(q[0],q[1],q[2]);I.setMatrixAt(i,M)});I.frustumCulled=false;g.add(I)}
    if(fr.n){const t=fr.malha(new THREE.MeshStandardMaterial({color:'#dcdad4',vertexColors:true,roughness:.6,side:2}));t.castShadow=true;g.add(t)}
  }
  _emArq(x,z){for(const t of this.trechosArq){for(let i=t.a;i<=t.b;i+=8){const q=this.pt(i,t.l*(t.o+t.h*.8));if(Math.hypot(q[0]-x,q[2]-z)<t.h*1.1+9)return true}}return false}
  _verde(Q){
    const P=this.P,r=this.r,bb=P.bb,L=this.L,lug=this.lug,n=[620,1500,2600][Q]*(P.rua?.3:.6)*(L.dens||1),tot=L.arv.reduce((a,b)=>a+b[1],0);
    const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();const focos=Array.from({length:30},()=>[r.faixa(bb.x0-240,bb.x1+240),r.faixa(bb.z0-240,bb.z1+240)]);
    for(const[tipo,peso]of L.arv){const N=Math.ceil(n*peso/tot),m=Re.arvores(tipo,N,Q);let k=0,t=0;
      while(k<N&&t++<N*14){let x,z;if(tipo==='palma'&&r.chance(.45)||P.rua&&r.chance(.3)){const i=r.int(0,P.N/6-1)*6,l=r.chance(.5)?1:-1,d=Math.abs((l<0?P.muroE:P.muroD)[i])+r.faixa(4,9);if(P._livre(i,l,d)<P.meia+8)continue;const p=this.pt(i,l*d);x=p[0];z=p[2];if(lug.noTunel(i))continue}else if(r.chance(.5)){const i=r.int(0,P.N-1),l=r.chance(.5)?1:-1,m=Math.abs((l<0?P.muroE:P.muroD)[i]),d=m+5+r.n()*r.n()*75,p=this.pt(i,l*d);x=p[0];z=p[2];if(lug.noTunel(i)||P._livre(i,l,d)<P.meia+15||this.dist(x,z)<m+1)continue}else{const c=r.um(focos);x=r.chance(.7)?c[0]+r.gauss()*70:r.faixa(bb.x0-300,bb.x1+300);z=r.chance(.7)?c[1]+r.gauss()*70:r.faixa(bb.z0-300,bb.z1+300);if(x<this.tx0+9||z<this.tz0+9||x>this.tx0+(this.tnx-2)*this.tc||z>this.tz0+(this.tnz-2)*this.tc||this.dist(x,z)<(P.rua?24:33))continue}
        if(this._emArq(x,z)||this._perdaBox(x,z)||lug.ocupado(x,z,2)||this._emPredio(x,z))continue;const s=r.faixa(.9,1.9)*(tipo==='pinheiro'?1.25:1);e.set(0,r.faixa(0,6),0);q.setFromEuler(e);M.compose(new THREE.Vector3(x,this.altura(x,z)-.25,z),q,new THREE.Vector3(s,s*r.faixa(.85,1.2),s));m.setMatrixAt(k,M);m.setColorAt(k,new THREE.Color().setHSL(r.faixa(.08,.2),.25,r.faixa(.72,.95)));this.somb.push([x,z,s*(tipo==='cipreste'||tipo==='palma'?2.6:5),s*6]);k++}
      m.count=k;m.castShadow=Q>1;m.frustumCulled=false;this.grupo.add(m)}
  }
  _emPredio(x,z){for(const p of this.predios)if(Math.abs(p[0]-x)<p[2]&&Math.abs(p[1]-z)<p[2])return true;return false}
  _perdaBox(x,z){const P=this.P,B=P.box;for(let s=B.mIni-15;s<B.mFim+15;s+=14){const q=P.pos(s,B.lado*(B.garagem+8));if(Math.hypot(q.x-x,q.z-z)<17)return true}return false}
  _cidade(Q){
    const P=this.P,r=this.r,lug=this.lug,pr=this.L.pred,noite=this.o.noite,q0=[.45,.75,1][Q];this.predios=[];if(!pr&&!P.rua)return;const C0=pr?.c||['#cfc8ba','#b9b4ab','#a7adb3','#d8cdb8','#8f979e','#c2a890','#e2ddd0'],[h0,h1]=pr?.h||[12,46];
    const A=[],bb=P.bb,cx=(bb.x0+bb.x1)/2,cz=(bb.z0+bb.z1)/2,R=Math.max(bb.x1-bb.x0,bb.z1-bb.z0)/2;
    const pode=(x,z,w)=>this.dist(x,z)>=P.meia+w*.75+6&&!this._emArq(x,z)&&!this._perdaBox(x,z)&&!lug.ocupado(x,z,w*.75)&&!this.predios.some(p=>Math.abs(p[0]-x)<(p[2]+w)*.55&&Math.abs(p[1]-z)<(p[2]+w)*.55);
    const poe=(x,z,w,h,g,p,longe)=>{const y=longe?this.longeY-2:Math.min(this.altura(x-w/2,z),this.altura(x+w/2,z),this.altura(x,z-w/2),this.altura(x,z+w/2))-1,yt=longe?y:Math.max(this.altura(x,z),y);A.push([x,y,z,w,h+yt-y,g,p,!longe&&pr?.t]);if(!longe)this.predios.push([x,z,w])};
    if(P.rua||pr?.n){const N=Math.round(170*(pr?.n??1)*q0);let k=0,t=0;while(k<N&&t++<N*14){const i=r.int(0,P.N-1),l=r.chance(.5)?1:-1,w=r.faixa(12,22),o=Math.abs((l<0?P.muroE:P.muroD)[i])+w*.6+r.faixa(5,48);if(P._livre(i,l,o)<P.meia+w*.75+6||lug.noTunel(i)&&l>0&&o<40)continue;const p=this.pt(i,l*o);if(!pode(p[0],p[2],w))continue;poe(p[0],p[2],w,r.faixa(h0,h1),-P.th[i],w*r.faixa(.75,1.1));k++}}
    {const N=Math.round((pr?.fundo||0)*q0);let k=0,t=0;while(k<N&&t++<N*14){const x=r.faixa(this.tx0+25,this.tx0+(this.tnx-4)*this.tc),z=r.faixa(this.tz0+25,this.tz0+(this.tnz-4)*this.tc),w=r.faixa(11,20);if(this.dist(x,z)<55||!pode(x,z,w))continue;const alto=pr.torres&&r.chance(pr.torres);poe(x,z,w,alto?r.faixa(50,95):r.faixa(h0,h1),pr.t?Math.round(r.faixa(0,8))*.4:r.faixa(0,3),w*r.faixa(.8,1.2));k++}}
    for(const[a0,a1,N,b0,b1]of pr?.longe||(pr?[]:[[0,360,150,25,130]])){for(let k=0;k<N*q0;k++){const a=r.faixa(a0,a1)*Math.PI/180,d=R+r.faixa(480,1500),w=r.faixa(18,42),x=cx+Math.sin(a)*d,z=cz-Math.cos(a)*d;if(lug.ocupado(x,z,20))continue;poe(x,z,w,r.faixa(b0,b1)*(r.chance(.2)?1.35:.85),r.faixa(0,3),w,1)}}
    if(!A.length)return;const geo=new THREE.BoxGeometry(1,1,1);geo.translate(0,.5,0);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),V=(a,b,c)=>new THREE.Vector3(a,b,c);
    for(let v=0;v<3;v++){const B=A.filter((p,i)=>(p[4]>58?1:i%3===1?2:i%3)===v);if(!B.length)continue;const mt=Re.materialPredio(v,noite);if(noite){mt.emissive.set('#ffffff');mt.emissiveIntensity=.9;mt.emissiveMap=T.janelas(9+v*3);mt.color.set('#4a5058')}
      const m=new THREE.InstancedMesh(geo,mt,B.length);B.forEach((p,k)=>{q.setFromEuler(e.set(0,p[5],0));M.compose(V(p[0],p[1],p[2]),q,V(p[3],p[4],p[6]));m.setMatrixAt(k,M);m.setColorAt(k,cor(r.um(C0)).multiplyScalar(r.faixa(.8,1)))});m.frustumCulled=false;m.castShadow=Q>1;m.receiveShadow=Q>1;this.grupo.add(m)}
    const te=A.filter(p=>p[7]&&p[4]<48);if(te.length){const g=new THREE.ConeGeometry(.7071,1,4).rotateY(Math.PI/4).translate(0,.5,0),m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:pr.t,roughness:.9,flatShading:true}),te.length);te.forEach((p,k)=>{q.setFromEuler(e.set(0,p[5],0));M.compose(V(p[0],p[1]+p[4],p[2]),q,V(p[3]+1.6,Math.min(4.2,p[3]*.22),p[6]+1.6));m.setMatrixAt(k,M);m.setColorAt(k,cor('#ffffff').multiplyScalar(r.faixa(.8,1.1)))});m.frustumCulled=false;m.castShadow=Q>1;this.grupo.add(m)}
  }
  _postes(){const P=this.P,g=[];const p=[];for(let i=0;i<P.N;i+=Math.round(46/P.ds)){const l=(i/23|0)%2?1:-1,m=(l<0?P.muroE:P.muroD)[i]+l*1.4;const r=P.sRel(i*P.ds);if(l===P.box.lado&&r>P.box.ini&&r<P.box.fim)continue;p.push([...this.pt(i,m,0),P.th[i],l])}
    const h=new THREE.CylinderGeometry(.12,.18,13,5);h.translate(0,6.5,0);const c=new THREE.BoxGeometry(.5,.25,2.4);const a=new THREE.InstancedMesh(h,new THREE.MeshStandardMaterial({color:'#8c9196'}),p.length),b=new THREE.InstancedMesh(c,new THREE.MeshBasicMaterial({color:'#fff6df'}),p.length);const M=new THREE.Matrix4(),q=new THREE.Quaternion();p.forEach((v,k)=>{q.setFromEuler(new THREE.Euler(0,-v[3],0));M.compose(new THREE.Vector3(v[0],v[1],v[2]),q,new THREE.Vector3(1,1,1));a.setMatrixAt(k,M);M.compose(new THREE.Vector3(v[0],v[1]+13,v[2]),q,new THREE.Vector3(1,1,1));b.setMatrixAt(k,M)});a.frustumCulled=b.frustumCulled=false;this.grupo.add(a,b)}
  _tvs(){ // câmeras de TV à beira da pista, uma a cada trecho, do lado com melhor visão
    const P=this.P,N=P.N,ds=P.ds;const pts=[];let s=60;while(s<P.L-60){const c=P.curvas.find(c=>c.s>s&&c.s<s+230);const sc=c?c.s:s+170;let l=c?-c.lado:(this.r.chance(.5)?1:-1);const r=P.sRel(sc);if(r>P.box.ini-30&&r<P.box.fim+30)l=-P.box.lado;const i=P.i(sc),m=Math.abs((l<0?P.muroE:P.muroD)[i]);const arq=this.trechosArq.some(t=>t.l===l&&mod(i-t.a,N)<=t.b-t.a+8);const q=this.pt(i,l*(m+(arq?2:2.6)),0);const h=(arq?6:this.r.um([6.5,8,10.5]));if(this.lug.noTunel(i)||this.L.tunel&&sc>this.L.tunel[0]-10&&sc<this.L.tunel[1]+10){const p=this.pt(i,-(Math.abs(P.muroE[i])-.7),4.2);pts.push({s:sc,x:p[0],y:p[1],z:p[2]})}else pts.push({s:sc,x:q[0],y:q[1]+h,z:q[2]});s=sc+110}
    this.tvs=pts}
  molhar(a){ // asfalto escurece e brilha com água
    this.matAsf.roughness=lerp(.93,.24,Math.min(1,a*1.5));this.matAsf.color.setScalar(lerp(1,.55,Math.min(1,a*1.8)));this.matAsf.envMapIntensity=lerp(.4,1,a);this.matGrama.color.setScalar(lerp(1,.75,a))}
  descarta(){this.grupo.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)for(const m of[].concat(o.material)){m.map?.dispose();m.dispose()}})}
}
