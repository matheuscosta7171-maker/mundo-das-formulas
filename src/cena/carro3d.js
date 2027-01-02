// Carros construídos por código: carenagem por seções, asas, halo, rodas e piloto
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {tela2,tex} from './texturas.js';
import {PNEUS} from '../dados/categorias.js';
import {geoModerno,materialPintura,asa,detalhe,nd} from './carroModerno.js';
import {geoF1,pinturaDe,zLateral,yCelula,zTampa,ASA_T} from './carroF1.js';
import {LOGOS_EQ} from '../dados/logosEquipes.js';
const C=h=>new THREE.Color(h);
function pinta(g,c){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,a=new Float32Array(p.count*3),t=new THREE.Color();for(let i=0;i<p.count;i++){typeof c==='function'?t.set(c(p.getX(i),p.getY(i),p.getZ(i))):t.set(c);a[i*3]=t.r;a[i*3+1]=t.g;a[i*3+2]=t.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');/* -1: cor do vértice, brilhante e sem desenho de pintura */const d=new Float32Array(p.count*4);for(let i=3;i<d.length;i+=4)d[i]=-1;g.setAttribute('pintura',new THREE.BufferAttribute(d,4));return g}
// seções: [x, yBase, yTopo, meiaLargura, expoente, z]
function casco(S,cor,n=18){n=nd(n,8);const pos=[],ix=[];S.forEach(([x,b,t,w,e=2.6,zc=0])=>{for(let k=0;k<n;k++){const a=k/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);const q=v=>Math.sign(v)*Math.pow(Math.abs(v),2/e);pos.push(x,(b+t)/2+q(s)*(t-b)/2,zc+q(c)*w)}});
  const m=S.length;for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c)}
  const c0=pos.length/3;for(const i of[0,m-1]){const[x,b,t,w,,zc=0]=S[i];pos.push(x,(b+t)/2,zc);const o=pos.length/3-1;for(let k=0;k<n;k++){const a=i*n+k,q=i*n+(k+1)%n;i?ix.push(a,q,o):ix.push(q,a,o)}}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  // confere orientação: normais para fora
  const N=g.attributes.normal,P=g.attributes.position;let s=0;const mid=S[S.length>>1];for(let k=0;k<n;k++){const i=(S.length>>1)*n+k;s+=N.getY(i)*(P.getY(i)-(mid[1]+mid[2])/2)+N.getZ(i)*(P.getZ(i)-(mid[5]||0))}if(s<0){const v=g.index.array;for(let i=0;i<v.length;i+=3){const t=v[i];v[i]=v[i+1];v[i+1]=t}g.computeVertexNormals()}
  return pinta(g,cor)}
const cx=(x,y,z,l,h,w,c,rx=0,ry=0,rz=0)=>{const g=new THREE.BoxGeometry(l,h,w);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return pinta(g,c)};
const tubo=(pts,r,c,seg=14)=>pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,6),c);
const barra=(a,b,r,c)=>tubo([a,b],r,c,1);
const FORMA={ // proporções por categoria
 f1:{esc:1,halo:1,asaD:1,asaT:1,lat:1,rf:.36,rr:.36,wf:.28,wr:.375,bit:.92,bic:2.78,cobre:0,mod:1,f1:1},
 f2:{esc:.98,halo:1,asaD:1,asaT:1,lat:1.02,rf:.36,rr:.36,wf:.30,wr:.38,bit:.88,bic:2.62,mod:1},
 f3:{esc:.92,halo:1,asaD:.94,asaT:.9,lat:.9,rf:.31,rr:.31,wf:.25,wr:.31,bit:.84,bic:2.5,mod:1},
 f4:{esc:.86,halo:1,asaD:.86,asaT:.8,lat:.72,rf:.29,rr:.29,wf:.21,wr:.26,bit:.78,bic:2.4,mod:1},
 fe:{esc:.94,halo:1,asaD:.7,asaT:0,lat:1.05,rf:.33,rr:.33,wf:.26,wr:.32,bit:.76,bic:2.75,cobre:1,flecha:1},
 anos60:{esc:.8,halo:0,asaD:0,asaT:0,lat:0,rf:.31,rr:.33,wf:.24,wr:.32,bit:.72,bic:2.2,charuto:1},
 anos80:{esc:.88,halo:0,asaD:1.05,asaT:1.08,lat:1.25,rf:.32,rr:.33,wf:.30,wr:.44,bit:.82,bic:2.35,quadrado:1},
 anos2000:{esc:.92,halo:0,asaD:.95,asaT:.86,lat:.86,rf:.33,rr:.33,wf:.30,wr:.36,bit:.72,bic:2.6,bicoAlto:1},
 futuro:{esc:1.02,halo:0,asaD:.95,asaT:.6,lat:1.15,rf:.36,rr:.36,wf:.30,wr:.36,bit:.80,bic:2.9,cobre:2,canopi:1}
};
export function dimensoes(cat){const f=FORMA[cat.id]||FORMA.f1,lf=cat.L*(1-cat.peso),lr=cat.L*cat.peso;return{...f,lf,lr}}
const cache=new Map();
export function geoCorpo(cat,c1,c2,nome){
  const f=dimensoes(cat);if(f.mod)return geoModerno(f,c1,c2,nome);const a=C(c1),b=C(c2),carb='#17191c',lf=f.lf,lr=f.lr,e=f.lat;const P=[];const escuro=C('#101214');
  const faixa=(x,y,z)=>{if(f.charuto)return Math.abs(z)<.09&&y>.3?b:a;const k=y-.34+.22*Math.sin((x+.6)*1.6);if(x<-.35&&k>.36)return b;if(x>lf-.2&&y>.2&&Math.abs(z)<.06)return b;return a};
  const lat=(x,y,z)=>{const k=(x+1.4)*.32+.16;return y<k?b:a};
  if(f.charuto){P.push(casco([[2.15,.30,.40,.10],[1.9,.22,.52,.24],[1.2,.18,.62,.33],[.4,.16,.70,.38],[-.3,.16,.74,.38],[-.9,.2,.68,.34],[-1.5,.26,.56,.24],[-1.75,.32,.46,.14]],faixa));P.push(cx(-1.15,.72,0,.9,.18,.42,'#b9bcc0'));for(const z of[-.16,.16])P.push(barra([-.9,.5,z*1.6],[-2.2,.42,z*1.8],.045,'#c8cacd'))}
  else{const bx=f.bic,yb=f.bicoAlto?.14:0,q=f.quadrado?4:2.7;
    P.push(casco([[bx,.17+yb,.27+yb,.09,q],[bx-.25,.16+yb,.32+yb,.14,q],[lf+.15,.17+yb,.43+yb*.6,.20,q],[lf-.35,.15,.53,.27,q],[1.0,.12,.60,.33,q],[.55,.10,.63,.38,q],[.2,.10,.62,.41,q],[-.42,.10,.64,.42,q]],faixa));
    if(f.canopi){P.push(casco([[1.05,.5,.6,.1],[.6,.5,.82,.26],[.1,.5,.97,.32],[-.5,.5,.95,.3],[-1,.45,.8,.2]],'#0d1a24'))}
    P.push(casco([[-.38,.30,.66,.40,q],[-.45,.30,f.quadrado?.78:.96,.30,2.3],[-.62,.24,f.quadrado?.8:.98,.27,2.2],[-1.0,.18,f.quadrado?.72:.86,.27,2.3],[-lr+.05,.18,.62,.22,2.4],[-lr-.45,.2,.44,.13,2.4]],faixa));
    if(!f.quadrado&&!f.canopi){P.push(casco([[-.37,.78,.93,.10,2.4],[-.42,.77,.94,.11,2.4]],escuro));P.push(cx(-1.2,.82,0,1.2,.26,.018,(x,y)=>b,0,0,.13));P.push(cx(-.55,1.06,0,.16,.05,.16,'#ffd23b'))}
    if(e>0)for(const s of[-1,1]){P.push(casco([[.48,.24,.56,.26*e,3,s*.62],[.3,.16,.58,.31*e,3,s*.62],[-.3,.12,.56,.33*e,3,s*.6],[-.9,.11,.46,.28*e,2.8,s*.52],[-lr+.15,.12,.32,.16,2.6,s*.38]],lat));P.push(casco([[.485,.28,.52,.21*e,3,s*.62],[.47,.27,.53,.22*e,3,s*.62]],escuro))}
    P.push(cx(-.15,.055,0,2.6,.03,1.36*Math.max(.8,e),carb));P.push(cx(-lr-.2,.16,0,.75,.05,1.0,carb,0,0,-.28));
    for(let k=-3;k<=3;k++)P.push(cx(-lr-.3,.17,k*.15,.5,.16,.012,carb));
    // bandeja e defletores
    for(const s of[-1,1]){P.push(cx(.95,.24,s*.56,.5,.3,.015,carb,0,s*.12));P.push(barra([.75,.62,s*.36],[.7,.72,s*.62],.012,carb));P.push(cx(.7,.75,s*.68,.05,.09,.18,x=>x<.68?'#b9cad6':a))}
  }
  // cockpit
  if(!f.canopi){P.push(casco([[.5,.55,f.charuto?.715:.632,.17,6],[.3,.5,f.charuto?.735:.645,.25,6],[-.2,.5,f.charuto?.76:.655,.26,6],[-.33,.5,.66,.2,6]],'#0b0c0e'))}
  if(f.halo){const h='#1b1d21';P.push(tubo([[-.3,.72,-.3],[.05,.86,-.29],[.35,.9,-.19],[.5,.9,0],[.35,.9,.19],[.05,.86,.29],[-.3,.72,.3]],.028,h,22));P.push(barra([.5,.89,0],[.72,.6,0],.022,h))}
  // asa dianteira
  if(f.asaD){const w=.95*f.asaD,x=f.bic-.02;P.push(cx(x,.12,0,.34,.02,w*2,(X,Y,Z)=>Math.abs(Z)>w*.55?b:a,0,0,.05));P.push(cx(x-.17,.16,0,.2,.016,w*1.96,a,0,0,.16));for(const s of[-1,1]){P.push(cx(x-.1,.19,s*w,.55,.22,.018,b));P.push(cx(x-.02,.17,s*.14,.2,.12,.02,carb))}}
  if(f.flecha)for(const s of[-1,1]){P.push(cx(f.bic-.5,.2,s*.5,1.1,.03,.35,b,0,s*.55))}
  // asa traseira
  if(f.asaT){const w=.5*(f.quadrado?1:.98)*f.asaT+(f.quadrado?.02:0),x=-lr-.55,h=f.quadrado?.92:.86*(.6+.4*f.asaT);for(const s of[-1,1]){P.push(cx(x,h-.16,s*w,.62,f.quadrado?.62:.5,.02,(X,Y)=>Y>h-.1?b:a))}P.push(cx(x+.05,h-.06,0,.30,.025,w*2,b,0,0,-.1));P.push(cx(x+.1,.5,0,.16,h-.52,.03,carb));P.push(cx(x+.02,.36,0,.2,.02,w*1.9,carb,0,0,-.15))}
  if(f.id==='fe'||f.flecha){for(const s of[-1,1])P.push(cx(-lr-.35,.5,s*.5,.75,.36,.03,b,0,s*.22,.2));P.push(cx(-lr-.4,.6,0,.3,.02,.95,a))}
  // suspensão
  const zf=f.bit-f.wf/2,zr=f.bit-f.wr/2;for(const s of[-1,1]){const c=f.charuto?'#c9ccd0':'#1d2024';for(const[x,z,y0]of[[lf,zf,.38],[-lr,zr,.34]]){P.push(barra([x+.32,y0,s*.2],[x,.43,s*z],.014,c));P.push(barra([x-.32,y0,s*.2],[x,.43,s*z],.014,c));P.push(barra([x+.3,.18,s*.16],[x,.22,s*z],.014,c));P.push(barra([x-.3,.18,s*.16],[x,.22,s*z],.014,c))}
    if(f.cobre){P.push(casco([[lf+.42,.2,.45,.12,3,s*f.bit],[lf+.1,.42,.76,.17,3,s*f.bit],[lf-.3,.42,.75,.17,3,s*f.bit],[lf-.6,.3,.5,.1,3,s*(f.bit-.04)]],b));if(f.cobre>1)P.push(casco([[-lr+.5,.3,.5,.12,3,s*f.bit],[-lr+.15,.44,.8,.2,3,s*f.bit],[-lr-.3,.44,.78,.2,3,s*f.bit],[-lr-.6,.4,.55,.12,3,s*f.bit]],b))}}
  const g=mergeGeometries(P);g.scale(1,1,1);return g}
let matCorpo,sombra;
// versão leve para os carros distantes: menos faces e sem as peças que não se enxergam
function leve(faz){detalhe(.34);const g=faz();detalhe(1);const p=g.attributes.position,q={};for(const k in g.attributes)q[k]=[g.attributes[k].array,g.attributes[k].itemSize,[]];const v=(i,j)=>Math.hypot(p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j));for(let i=0;i<p.count;i+=3)if(Math.max(v(i,i+1),v(i,i+2),v(i+1,i+2))>.10)for(const k in q){const[a,n,s]=q[k];for(let j=i*n;j<(i+3)*n;j++)s.push(a[j])}const r=new THREE.BufferGeometry();for(const k in q)r.setAttribute(k,new THREE.BufferAttribute(new Float32Array(q[k][2]),q[k][1]));return r}
export class Carro3D{
  static fino=true;
  constructor(comp,cat){
    const f=this.f=dimensoes(cat),eq=comp.equipe,k=cat.id+(Carro3D.fino?'':'-')+eq.cor+eq.cor2+(eq.id||'');if(!cache.has(k)){if(cache.size>40)cache.clear();const faz=()=>f.f1?geoF1(f,eq,Carro3D.fino):geoCorpo(cat,eq.cor,eq.cor2,eq.id||eq.nome);cache.set(k,[faz(),leve(faz)])}[this.gP,this.gL]=cache.get(k);
    matCorpo=matCorpo||materialPintura(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2,metalness:.12,envMapIntensity:1.55}));
    const g=this.g=new THREE.Group();const m=this.corpo=new THREE.Mesh(this.gP,matCorpo);m.castShadow=true;m.receiveShadow=false;g.add(m);g.userData.id=m.userData.id=comp.id;
    // aerofólios móveis
    if(f.f1){const w=ASA_T.w*.985,d=pinturaDe(eq),c=d?{p:100.3+d[0]*10+6,a:C(eq.cor),b:C(eq.cor2)}:eq.cor,G=[asa(w,()=>[0,0,.15,.42],c,8,.020),asa(w,()=>[-.135,.068,.12,.72],c,8,.016)];this.flapT=new THREE.Mesh(mergeGeometries(G),matCorpo);this.flapT.position.set(ASA_T.x-.20,ASA_T.y-.072,0);g.add(this.flapT)}
    else if(f.asaT){const w=f.mod?.515*f.asaT*(f.bit>.85?1.06:1):.5*.98*f.asaT,x=f.mod?-f.lr-.55:-f.lr-.55,h=f.mod?.86*(.62+.38*f.asaT)+.015:f.quadrado?.92:.86*(.6+.4*f.asaT);const a=new THREE.BoxGeometry(.2,.018,w*1.96);a.translate(-.1,0,0);this.flapT=new THREE.Mesh(pinta(a,eq.cor),matCorpo);this.flapT.position.set(x-.04,h+.0,0);this.flapT.rotation.z=-.75;g.add(this.flapT)}
    if(f.asaD&&!f.mod){const a=new THREE.BoxGeometry(.18,.014,.95*f.asaD*1.94);a.translate(-.09,0,0);this.flapD=new THREE.Mesh(pinta(a,eq.cor2),matCorpo);this.flapD.position.set(f.bic-.24,.19,0);this.flapD.rotation.z=-.42;g.add(this.flapD)}
    // piloto
    const cap=comp.piloto.capacete||{};const hc=C(cap.cor||eq.cor2),h2=C(cap.cor2||eq.cor);const e=new THREE.SphereGeometry(.142,18,14);const est=cap.estilo||comp.i%3;
    this.piloto=new THREE.Group();if(!f.canopi){const cb=new THREE.Mesh(pinta(e,(x,y,z)=>x>.07&&y>-.03&&y<.055?(cap.cor3?C(cap.cor3).multiplyScalar(.35):C('#0b0d10')):est===3?(y<-.02&&y>-.075?h2:hc):est===4?(x+z*.6>.03&&y>0?h2:hc):est===5?(y>.085||Math.abs(Math.sin(Math.atan2(z,x)*2.5))<.22&&y>.02?h2:hc):est===0?(Math.abs(z)<.035?h2:hc):est===1?(y>.07?h2:hc):(Math.abs(Math.sin(Math.atan2(z,x)*3))<.4&&y>0?h2:hc)),matCorpo);cb.position.set(.02,f.charuto?.93:.765,0);this.cap=cb;this.piloto.add(cb);const ob=new THREE.Mesh(pinta(new THREE.CapsuleGeometry(.13,.24,3,8).rotateX(Math.PI/2),comp.piloto.macacao||eq.cor),matCorpo);ob.position.set(-.02,f.charuto?.72:.56,0);this.piloto.add(ob)}g.add(this.piloto);
    // número e sigla
    const[c,x]=tela2(128,64);x.fillStyle=eq.cor;x.fillRect(0,0,128,64);x.fillStyle=C(eq.cor).getHSL({}).l>.6?'#111':'#fff';x.font='700 58px "Saira Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(comp.piloto.numero??'',64,36);const mt=new THREE.MeshStandardMaterial({map:tex(c),roughness:.4});
    if(f.f1)this._marcas(comp,eq,f,g);else if(f.mod)this._letras(comp,eq,f,g);else if(!f.charuto){const n=new THREE.Mesh(new THREE.PlaneGeometry(.34,.17),mt);n.rotation.set(-Math.PI/2,0,-Math.PI/2,'YXZ');n.rotation.order='XYZ';n.rotation.set(-Math.PI/2,0,-Math.PI/2);n.position.set(f.lf-.12,.51,0);const p2=new THREE.Group();n.position.set(0,0,0);p2.add(n);p2.position.set(f.lf-.18,f.bicoAlto?.52:.505,0);p2.rotation.z=-.16;g.add(p2);
      if(!f.quadrado&&!f.canopi)for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.42,.21),mt);q.position.set(-1.0,.82,s*.014);q.rotation.y=s>0?0:Math.PI;q.rotation.z=s*.13;g.add(q)}}
    this.luzMat=new THREE.MeshStandardMaterial({color:'#4a0c08',emissive:'#ff2010',emissiveIntensity:0});const lz=new THREE.Mesh(new THREE.BoxGeometry(.03,.1,.07),this.luzMat);lz.position.set(-f.lr-.62,.33,0);g.add(lz);
    if(!sombra){const[c,x]=tela2(128,64);const q=x.createRadialGradient(64,32,6,64,32,62);x.scale(1,1);q.addColorStop(0,'rgba(0,0,0,.85)');q.addColorStop(.55,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');x.setTransform(1,0,0,.5,0,16);x.fillStyle=q;x.fillRect(0,-64,128,192);sombra=new THREE.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,opacity:.62,polygonOffset:true,polygonOffsetFactor:-2})}
    const sb=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.9),sombra);sb.rotation.x=-Math.PI/2;sb.position.y=.03;sb.renderOrder=1;g.add(sb);
    this.rot=0;this.comp=comp;this.det=[this.piloto,...g.children.filter(c=>c.isMesh&&c.renderOrder===2)];this.longe=false}
  // d: tamanho aparente (distância x abertura da câmera). De longe entra a versão leve
  nivel(d){const l=d>(this.longe?19:22);if(l===this.longe)return;this.longe=l;this.corpo.geometry=l?this.gL:this.gP;for(const m of this.det)m.visible=!l}
  // número e nome da equipe em letras, numa textura só por carro
  _letras(comp,eq,f,g){const[c,x]=tela2(512,128),cla=C(eq.cor).getHSL({}).l>.5,tx=cla?'#0d0f12':'#ffffff';x.clearRect(0,0,512,128);x.textAlign='center';x.textBaseline='middle';x.fillStyle=tx;x.strokeStyle=cla?'rgba(255,255,255,.75)':'rgba(0,0,0,.65)';x.lineWidth=7;x.font='700 116px "Saira Condensed",sans-serif';x.strokeText(comp.piloto.numero??'',64,70);x.fillText(comp.piloto.numero??'',64,70);const n=String(eq.nome||'').toUpperCase();let t=78;do{x.font=`700 ${t}px "Saira Condensed",sans-serif`;t-=4}while(x.measureText(n).width>364&&t>24);x.lineWidth=5;x.strokeText(n,320,68);x.fillText(n,320,68);
    const mt=new THREE.MeshStandardMaterial({map:tex(c),transparent:true,alphaTest:.05,roughness:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide});const G=[];const pl=(w,h,u0,u1,m)=>{const q=new THREE.PlaneGeometry(w,h),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u0+(u1-u0)*u.getX(i));q.applyMatrix4(m);G.push(q)};const M=(px,py,pz,ex)=>new THREE.Matrix4().compose(new THREE.Vector3(px,py,pz),new THREE.Quaternion().setFromEuler(ex),new THREE.Vector3(1,1,1));
    const deitado=(x,y,z,inc)=>new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeRotationZ(inc)).multiply(new THREE.Matrix4().makeRotationY(-Math.PI/2)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2));pl(.27,.27,0,.25,deitado(f.lf-.02,.515,0,-.17));
    for(const s of[-1,1]){const E=(ix,iy)=>new THREE.Euler(ix,s>0?iy:Math.PI-iy,0,'YXZ');pl(.92,.225,.25,1,M(-.12,.45,s*(.60+.292*f.lat),E(-.10,-.02)));pl(.26,.26,0,.25,M(-1.12,.74,s*.018,E(0,0)));const w=.515*f.asaT*(f.bit>.85?1.06:1);pl(.36,.09,.25,1,M(-f.lr-.60,.86*(.62+.38*f.asaT)-.05,s*(w+.010),E(0,0)))}
    const q=new THREE.Mesh(mergeGeometries(G),mt);q.renderOrder=2;g.add(q)}
  // logo da equipe, número e bico, colados na curva da carroceria
  _marcas(comp,eq,f,g){const d=pinturaDe(eq),[c,x]=tela2(1024,256),cla=C(eq.cor).getHSL({}).l>.5,tx=d?d[2]:cla?'#0d0f12':'#ffffff',tn=d?d[3]:tx;x.clearRect(0,0,1024,256);x.textAlign='center';x.textBaseline='middle';x.font='italic 700 190px "Saira Condensed",sans-serif';x.fillStyle=tn;x.fillText(comp.piloto.numero??'',128,134);x.fillStyle=tx;x.fillText(comp.piloto.numero??'',384,134);
    const lg=!eq.minha&&Object.values(LOGOS_EQ).find(q=>eq.nome?.includes(q[0])),X=530,W=480;if(lg){const[a,b,w,h]=lg[1].split(' ').map(Number),k=Math.min(W/w,200/h);x.save();x.translate(X+W/2,128);x.scale(k,k);x.translate(-a-w/2,-b-h/2);x.beginPath();x.rect(a,b,w,h);x.clip();x.fill(new Path2D(lg[2]));x.restore()}else{const n=String(eq.nome||'').toUpperCase();let t=150;do{x.font=`italic 700 ${t}px "Saira Condensed",sans-serif`;t-=6}while(x.measureText(n).width>W&&t>40);x.fillText(n,X+W/2,132)}
    const mt=new THREE.MeshStandardMaterial({map:tex(c),transparent:true,alphaTest:.04,roughness:.3,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),G=[];
    const cola=(nx,ny,u0,u1,pos)=>{const q=new THREE.PlaneGeometry(1,1,nx,ny),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++){const a=u.getX(i),b=u.getY(i),v=pos(a,b);p.setXYZ(i,...v);u.setX(i,u0+(u1-u0)*a)}q.computeVertexNormals();G.push(q)};
    const L=.92,H=L*200/480*1.25;for(const s of[-1,1]){cola(18,8,.515,.99,(a,b)=>{const X=-.20+s*(a-.5)*L,Y=.405+.09*(X+.2)+(b-.5)*.25;return[X,Y,s*(zLateral(X,Y)+.006)]});cola(8,8,.25,.5,(a,b)=>{const X=-1.50+s*(a-.5)*.24,Y=.735+(b-.5)*.20;return[X,Y,s*(.0085+Math.max(0,zTampa(X,Y)))]})}
    cola(8,8,0,.25,(a,b)=>{const X=1.70+(b-.5)*.30,Z=(a-.5)*.25;return[X,yCelula(X,Z)+.005,Z]});
    const q=new THREE.Mesh(mergeGeometries(G),mt);q.renderOrder=2;g.add(q)}
  atualiza(c,dt,asa,chuva,t){if(this.flapT)this.flapT.rotation.z=this.f.f1?.34*asa:-.75+.62*asa;if(this.flapD)this.flapD.rotation.z=-.42+.3*asa;this.rot+=c.vx/this.f.rr*dt;
    const pis=(c.fluxo<-3e4&&c.vx>20)||chuva>.12;this.luzMat.emissiveIntensity=pis&&(t*4%1<.5)?5:c.cmd.fre>.05&&this.f.quadrado?0:.2;
    this.corpo.rotation.z=-c.ax*.00055;this.corpo.rotation.x=-c.ay*.0006;if(this.flapD)this.flapD.visible=c.dano.frente<.45;if(this.flapT)this.flapT.visible=c.dano.traseira<.6}
}
export class Rodas{ // todas as rodas em poucas chamadas de desenho
  constructor(n,cat){const f=this.f=dimensoes(cat);this.n=n;const faz=(r,w)=>{const h=w/2,P=[[.655,-h+.018,40],[.70,-h+.002,52],[.80,-h-.004,46],[.90,-h+.004,40],[.965,-h+.022,58],[.995,-h+.05,92],[1,-h*.5,104],[1,h*.5,104],[.995,h-.05,92],[.965,h-.022,58],[.90,h-.004,40],[.80,h+.004,46],[.70,h-.002,52],[.655,h-.018,40]],g=new THREE.LatheGeometry(P.map(([q,z])=>new THREE.Vector2(q*r,z)),28).rotateX(Math.PI/2),n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=P[i%P.length][2]/104;c.set([k*1.03,k,k*.96],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g},simples=(r,w)=>{const p=[pinta(new THREE.CylinderGeometry(r,r,w,12,1,true).rotateX(Math.PI/2),'#8b8b8b')];for(const s of[-1,1]){const d=(a,b,c,z)=>{const q=new THREE.RingGeometry(a,b,12,1);if(s<0)q.rotateY(Math.PI);p.push(pinta(q.translate(0,0,s*(w/2+z)),c))};d(r*.62,r,'#5a5a5a',0);d(0,r*.62,'#26282b',-.02)}return mergeGeometries(p)};
    const aroF1=(r,w)=>{const p=[];for(const s of[-1,1]){const z=s*(w/2-.012),po=(g,c)=>{if(s<0)g.rotateY(Math.PI);g.translate(0,0,z);p.push(pinta(g,c))};po(new THREE.CircleGeometry(r*.64,30).translate(0,0,-.05),'#08090b');po(new THREE.RingGeometry(r*.585,r*.665,34,1),'#3c4147');po(new THREE.RingGeometry(r*.645,r*.668,34,1).translate(0,0,.004),'#a9afb5');for(let k=0;k<10;k++)for(const d of[-.10,.10]){const g=new THREE.BoxGeometry(r*.50,r*.045,.02);g.translate(r*.34,0,-.02);g.rotateZ(k/10*Math.PI*2+d*.6);po(g,'#24282d')}po(new THREE.CylinderGeometry(r*.09,r*.12,.05,12).rotateX(Math.PI/2),'#1a1d21');po(new THREE.CylinderGeometry(r*.05,r*.05,.06,6).rotateX(Math.PI/2),'#c43a2e')}return mergeGeometries(p)};
    const aro=(r,w,charuto)=>{if(f.f1)return aroF1(r,w);const p=[];for(const s of[-1,1]){const a=new THREE.RingGeometry(r*.015,r*.66,charuto?32:40,5);if(s<0)a.rotateY(Math.PI);a.translate(0,0,s*(w/2-.02));p.push(pinta(a,(x,y)=>{const q=Math.atan2(y,x),R=Math.hypot(x,y)/r;return R<.10?C(charuto?'#c8a03a':'#c43a2e'):R>.58?C(charuto?'#d0d2d5':'#6b7077'):(Math.sin(q*(charuto?16:10))>.1?C(charuto?'#d0d2d5':'#30343a'):C('#0c0d0f'))}))}return mergeGeometries(p)};
    const anel=(r,w)=>f.f1?mergeGeometries([-1,1].flatMap(s=>[0,1].map(k=>{const a=new THREE.RingGeometry(r*.75,r*.815,20,1,k*Math.PI+.35,Math.PI-.95);if(s<0)a.rotateY(Math.PI);a.translate(0,0,s*(w/2+.004));return a}))):mergeGeometries([-1,1].map(s=>{const a=new THREE.RingGeometry(r*.74,r*.84,30,1);if(s<0)a.rotateY(Math.PI);a.translate(0,0,s*(w/2+.004));return a}));
    const bor=new THREE.MeshStandardMaterial({color:'#3a3a3b',vertexColors:true,roughness:.88}),met=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.5}),an=new THREE.MeshStandardMaterial({color:'#fff',roughness:.7});
    this.g=new THREE.Group();const I=(g,m,s)=>{const q=new THREE.InstancedMesh(g,m,n*2);q.count=0;q.frustumCulled=false;q.castShadow=!!s;this.g.add(q);return q};
    this.p=[[faz(f.rf,f.wf),aro(f.rf,f.wf,f.charuto),anel(f.rf,f.wf)],[faz(f.rr,f.wr),aro(f.rr,f.wr,f.charuto),anel(f.rr,f.wr)]].map(([a,b,c])=>[I(a,bor,1),I(b,met),I(c,an)]);this.pl=[[f.rf,f.wf],[f.rr,f.wr]].map(([r,w])=>[I(simples(r,w),bor),I(anel(r,w),an)]);this.semAnel=!!f.charuto;this.k=[0,0];
    this.M=new THREE.Matrix4();this.L=new THREE.Matrix4();this.R=new THREE.Matrix4();this.cores=[]}
  // as rodas de cada quadro entram em sequência; as de carros distantes usam uma roda simples
  poe(i,base,rot,dir,comp,tira,longe){const f=this.f,C0=this.corP=this.corP||{},c=C0[comp]=C0[comp]||C(this.semAnel?'#1a1b1d':PNEUS[comp].cor),L=longe?1:0,k=this.k[L];this.k[L]+=2;for(let e=0;e<2;e++){const r=e?f.rr:f.rf,x=e?-f.lr:f.lf,z=(f.bit-(e?f.wr:f.wf)/2+.04),G=L?this.pl[e]:this.p[e];for(let s=0;s<2;s++){this.L.makeRotationZ(-rot);if(!e){this.R.makeRotationY(-dir);this.L.premultiply(this.R)}const q=tira?.(e*2+s);this.L.setPosition(x,r+(q?.y||0),(s?1:-1)*(z+(q?.z||0)));this.M.multiplyMatrices(base,this.L);for(const m of G)m.setMatrixAt(k+s,this.M);G[G.length-1].setColorAt(k+s,c)}}}
  some(){}
  fim(){[this.p,this.pl].forEach((Q,L)=>{for(const G of Q)for(const m of G){m.count=this.k[L];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}});this.k=[0,0]}
}
export function carroSeguranca(){const g=new THREE.Group();const P=[casco([[2.2,.25,.5,.75,4],[1.9,.18,.66,.92,4],[.9,.18,.78,.96,4],[0,.18,.86,.96,4],[-1.5,.18,.9,.96,4],[-2.2,.25,.86,.88,4]],(x,y,z)=>y<.42?C('#d8432f'):C('#eceae4')),casco([[1.0,.75,.82,.7,4],[.35,.75,1.22,.68,4],[-.6,.75,1.3,.66,4],[-1.6,.8,.95,.6,4]],'#14191e'),cx(-.1,1.36,0,.25,.1,.9,'#ffb300')];
  for(const s of[-1,1])for(const x of[1.35,-1.3]){const r=new THREE.CylinderGeometry(.34,.34,.26,20).rotateX(Math.PI/2);r.translate(x,.34,s*.86);P.push(pinta(r,'#17181a'))}
  const m=new THREE.Mesh(mergeGeometries(P),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.1}));m.castShadow=true;g.add(m);const l=[-.3,.3].map(z=>{const q=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.35),new THREE.MeshStandardMaterial({color:'#ff9b00',emissive:'#ff9b00',emissiveIntensity:1}));q.position.set(-.1,1.42,z);g.add(q);return q});g.userData.l=l;return g}
export function volanteCockpit(){const g=new THREE.Group();const P=[cx(0,0,0,.03,.15,.27,'#1a1c1f'),cx(-.012,.02,0,.02,.075,.12,'#0a2c33')];for(const s of[-1,1]){P.push(casco([[-.02,-.1,.1,.03,3,s*.145],[.02,-.1,.1,.03,3,s*.145]],'#222428'));P.push(casco([[-.05,-.036,.036,.02,3,s*.15],[-.02,-.044,.044,.027,3,s*.15],[.026,-.034,.038,.022,3,s*.147]],'#2b3037'));for(let d=0;d<4;d++)P.push(cx(.03,-.03+d*.02,s*.135,.03,.015,.04,'#b9bec4'))}for(let k=0;k<6;k++)P.push(cx(-.018,-.045+.0*k,-.08+k*.032,.012,.016,.016,['#e23b2e','#ffd23b','#3a86ff','#44d17a','#f4f4f0','#ff7a14'][k]));const m=new THREE.Mesh(mergeGeometries(P),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));g.add(m);
  const[c,x]=tela2(128,72);const t=tex(c);const s=new THREE.Mesh(new THREE.PlaneGeometry(.115,.066),new THREE.MeshBasicMaterial({map:t}));s.rotation.y=-Math.PI/2;s.position.set(-.024,.022,0);g.add(s);g.userData={x,t};return g}
