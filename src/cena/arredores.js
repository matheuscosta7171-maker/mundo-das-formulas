// O que fica em volta da pista num dia de corrida: fiscais, fotógrafos, público no barranco, pneus, placas de freada, caminhões, tendas e telão
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Rng} from '../sim/util.js';
import {tela2,tex} from './texturas.js';
import {pinta} from './gente.js';
import * as Re from './real.js';
const mod=(a,n)=>((a%n)+n)%n,cx=(l,h,p,x,y,z,c)=>pinta(new THREE.BoxGeometry(l,h,p).translate(x,y+h/2,z),c);
export class Arredores{
  constructor(D){this.D=D;this.P=D.P;this.r=new Rng(D.P.N+41);this.L=[]}
  // ponto atrás do muro, livre de arquibancada, boxes, água e de outro trecho da pista
  _vaga(i,l,f,raio=3){const D=this.D,P=this.P,n=mod(i,P.N),o=Math.abs((l<0?P.muroE:P.muroD)[n])+f;if(P._livre(n,l,o)<P.meia+f+raio||D.lug.noTunel(n))return null;const p=D.pt(n,l*o);if(D._emArq(p[0],p[2])||D.lug.ocupado(p[0],p[2],raio)||D._emPredio(p[0],p[2]))return null;const s=P.sRel(n*P.ds),B=P.box;if(l===B.lado&&s>B.ini-20&&s<B.fim+20)return null;return{x:p[0],z:p[2],y:D.altura(p[0],p[2]),g:-P.th[n],n,o}}
  _poe(p,g,v=0){for(const q of g)this.L.push(q.rotateY(p.g+v).translate(p.x,p.y,p.z))}
  monta(){const D=this.D,P=this.P,r=this.r,ds=P.ds,Q=D.o.qualidade,fis=[],gen=[],num=[];
    for(const c of P.curvas){const e=-c.lado,i=Math.round(c.s/ds);
      // posto de fiscais, com fotógrafos ao lado
      const p=this._vaga(i-Math.round(28/ds),e,3.2,2)||this._vaga(i-Math.round(28/ds),-e,3.2,2);if(p){this._poe(p,[cx(2.6,.5,2,0,-.35,0,'#8f9294'),cx(2.4,1.1,1.8,0,.15,0,'#e8641b'),cx(.1,1.3,.1,-1.1,1.2,-.8,'#e9e9e6'),cx(.1,1.3,.1,1.1,1.2,-.8,'#e9e9e6'),cx(.1,1.3,.1,-1.1,1.2,.8,'#e9e9e6'),cx(.1,1.3,.1,1.1,1.2,.8,'#e9e9e6'),cx(2.9,.12,2.3,0,2.5,0,'#f1f0ea')])}
      for(let k=0;k<5;k++){const f=this._vaga(i+r.int(-14,12),e,r.faixa(.9,1.8),.5);if(f)fis.push(f)}
      // barreira de pneus por fora da curva
      if(!P.rua&&r.chance(.8))this.pneus=[...(this.pneus||[]),[i-Math.round(6/ds),i+Math.round(44/ds),e]];
      // placas de 150, 100 e 50 metros, só antes das freadas de verdade
      if((c.raio??c.r??99)<140||Math.abs(P.k[mod(i,P.N)])>.009)[150,100,50].forEach((m,k)=>{const q=this._vaga(i-Math.round((m+25)/ds),e,.7,.4);if(q)num.push([q,k])})}
    // público em pé no barranco
    if(!P.rua){const n=[90,200,340][Q];let t=0;while(gen.length<n&&t++<n*4){const c=r.um(P.curvas),i=Math.round(c.s/ds)+r.int(-40,40),l=r.chance(.75)?-c.lado:c.lado,k=r.int(3,9),f=r.faixa(5,15);for(let j=0;j<k;j++){const q=this._vaga(i+r.int(-3,3),l,f+r.faixa(0,5),1);if(q)gen.push(q)}if(r.chance(.35)){const q=this._vaga(i,l,f+7,3);if(q)this._tenda(q,r.um(['#e9e7df','#c8322c','#2c5f9e','#e3b53a']),3)}}}
    // atrás dos boxes: caminhões e hospitalidade nas cores das equipes
    const B=P.box,eq=D.o.equipes||[];eq.forEach((e,k)=>{const s=P.vaga(k,eq.length),q=P.pos(s,B.lado*(B.garagem+25));if(D.lug.ocupado(q.x,q.z,6)||D.dist(q.x,q.z)<P.meia+12)return;const p={x:q.x,y:D.altura(q.x,q.z),z:q.z,g:-q.th};if(D.dist(q.x,q.z)>P.meia+16)k%3===2?this._tenda(p,e.cor,6):this._caminhao(p,e.cor,e.cor2||'#ffffff')});
    // telões
    let tl=0;for(const c of P.curvas){if(tl>=3||P.rua)break;const q=this._vaga(Math.round(c.s/ds)+4,c.lado,11,6);if(!q)continue;tl++;q.v=Math.atan2(-.8,-c.lado*.6);this._poe(q,[cx(.35,4,.35,-3.4,-1,0,'#5d6367'),cx(.35,4,.35,3.4,-1,0,'#5d6367'),cx(9.4,5.6,.6,0,3,0,'#16181b')],q.v);(this.telas=this.telas||[]).push([q,c.lado])}
    const g=D.grupo;if(this.L.length){const m=new THREE.Mesh(mergeGeometries(this.L),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=Q>0;m.receiveShadow=Q>0;g.add(m)}
    this._gente('fiscal',fis);this._gente('gente',gen);if(num.length)this._numeros(num);if(this.pneus)this._pneus();if(this.telas)this._telas()}
  _gente(tipo,L){if(!L.length)return;const m=Re.arvores(tipo,L.length,0),M=new THREE.Matrix4(),r=this.r;L.forEach((p,i)=>{const e=r.faixa(.9,1.03);M.makeScale(e,e,e).setPosition(p.x,p.y+.02,p.z);m.setMatrixAt(i,M);m.setColorAt(i,new THREE.Color().setHSL(0,0,r.faixa(.78,1)));this.D.somb.push([p.x,p.z,.9,1.2])});this.D.grupo.add(m)}
  _tenda(p,c,t){const L=[];for(const x of[-1,1])for(const z of[-1,1])L.push(cx(.08,2.3,.08,x*t*.48,0,z*t*.48,'#d9dcde'));L.push(pinta(new THREE.ConeGeometry(t*.72,t*.3,4).rotateY(Math.PI/4).translate(0,2.3+t*.15,0),c),cx(t,.3,t,0,2.05,0,c));if(t>4)L.push(cx(t*.9,1,.6,0,0,0,'#dfe1e0'));this._poe(p,L);this.D.somb.push([p.x,p.z,t*1.2,2.6])}
  _caminhao(p,a,b){const L=[cx(12.6,2.9,2.55,0,1.1,0,a),cx(12.64,.34,2.58,0,2.5,0,b),cx(12.2,.25,2.3,0,.85,0,'#17191c'),cx(2.1,2.5,2.45,8,.75,0,b),cx(.1,1,2.1,9.04,2,0,'#18242c'),cx(1.2,.85,2.47,8.2,2.05,0,'#18242c'),cx(2.3,.4,2.4,8,.4,0,'#17191c')];for(const x of[-5,-3.8,-2.6,6.2,8.4])for(const z of[-1.12,1.12])L.push(pinta(new THREE.CylinderGeometry(.5,.5,.32,12).rotateX(Math.PI/2).translate(x,.5,z),'#15161a'));this._poe(p,L,Math.PI/2);this.D.somb.push([p.x,p.z,7,3.6])}
  _numeros(N){const G=[],S=[];for(const[p,k]of N){for(const s of[-1]){const q=new THREE.PlaneGeometry(1,1),u=q.attributes.uv;for(let i=0;i<4;i++)u.setX(i,(k+u.getX(i))/3);G.push(q.rotateY(-Math.PI/2).translate(-.03,1.9,0).rotateY(p.g).translate(p.x,p.y,p.z))}S.push(cx(.06,1.5,.08,0,-.1,0,'#8b9094').rotateY(p.g).translate(p.x,p.y,p.z),cx(.04,1.02,1.02,.01,1.39,0,'#8b9094').rotateY(p.g).translate(p.x,p.y,p.z))}this.D.grupo.add(new THREE.Mesh(mergeGeometries(G),new THREE.MeshLambertMaterial({map:Re.numerosTex()})),new THREE.Mesh(mergeGeometries(S),new THREE.MeshLambertMaterial({vertexColors:true})))}
  _pneus(){const D=this.D,P=this.P,V=[],U=[],I=[];for(const[a,b,l]of this.pneus){const M=l<0?P.muroE:P.muroD;let ant=-1;for(let i=a;i<=b;i++){const n=mod(i,P.N),s=P.sRel(n*P.ds);if(l===P.box.lado&&s>P.box.ini-10&&s<P.box.fim+10){ant=-1;continue}const d=M[n]-l*.34,k=V.length/3,u=i*P.ds/2.5;for(const[q,h,v]of[[d,0,0],[d,1.02,1],[d+l*.34,1.06,.99]]){V.push(...D.pt(n,q,h));U.push(u,v)}if(ant>=0)I.push(ant,ant+1,k,ant+1,k+1,k,ant+1,ant+2,k+1,ant+2,k+2,k+1);ant=k}}
    if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:Re.pneusTex(),side:2}));m.receiveShadow=true;D.grupo.add(m)}
  // telão com a imagem da prova: pista, carros e placar, desenhados
  _telas(){const[c,x]=tela2(512,304);let q=x.createLinearGradient(0,0,0,150);q.addColorStop(0,'#6f9fd0');q.addColorStop(1,'#cfdde6');x.fillStyle=q;x.fillRect(0,0,512,304);x.fillStyle='#4d6a35';x.fillRect(0,120,512,184);x.fillStyle='#55585c';x.beginPath();x.moveTo(230,120);x.lineTo(282,120);x.lineTo(470,304);x.lineTo(20,304);x.fill();[['#c8322c',150,220,1.5],['#e07410',300,180,1],['#1f4fb0',262,146,.6]].forEach(([k,X,Y,e])=>{x.fillStyle='#101113';x.fillRect(X-44*e,Y-14*e,18*e,26*e);x.fillRect(X+26*e,Y-14*e,18*e,26*e);x.fillStyle=k;x.fillRect(X-36*e,Y-22*e,72*e,7*e);x.beginPath();x.moveTo(X-22*e,Y+8*e);x.lineTo(X-8*e,Y-26*e);x.lineTo(X+8*e,Y-26*e);x.lineTo(X+22*e,Y+8*e);x.fill()});x.fillStyle='rgba(12,20,24,.86)';x.fillRect(14,14,118,150);x.fillStyle='#fff';x.font='700 20px "Saira Condensed",sans-serif';for(let i=0;i<6;i++)x.fillText(`${i+1}   ${['#','#','#','#','#','#'][i].replace('#','▬▬▬▬')}`,24,38+i*23);
    const t=tex(c),G=this.telas.map(([p,l])=>new THREE.PlaneGeometry(8.8,5).translate(0,5.8,.33).rotateY(p.g+p.v).translate(p.x,p.y,p.z));this.D.grupo.add(new THREE.Mesh(mergeGeometries(G),new THREE.MeshBasicMaterial({map:t,side:2})))}
}
