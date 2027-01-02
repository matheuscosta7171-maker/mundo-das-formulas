// Monoposto moderno (F1, F2, F3 e F4): seções suavizadas, laterais escavadas, asas de vários elementos e pintura com bordas nítidas.
// Formas próprias, inspiradas nas regras de 2026. Não copia o carro nem a pintura exata de nenhuma equipe.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GLSL_F1} from './pinturasF1.js';
const C=h=>new THREE.Color(h);
const CARB='#15171a',CARB2='#22262b';
// c pode ser cor, função por face ou {p,a,b}: desenho de pintura calculado por pixel no material
export function cores(g,c){const pin=c.p?c:null;if(pin)c=pin.a;g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const p=g.attributes.position,a=new Float32Array(p.count*3),t=new THREE.Color();for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;t.set(typeof c==='function'?c(x,y,z):c);for(let k=0;k<3;k++){a[(i+k)*3]=t.r;a[(i+k)*3+1]=t.g;a[(i+k)*3+2]=t.b}}g.setAttribute('color',new THREE.BufferAttribute(a,3));const d=new Float32Array(p.count*4);if(pin)for(let i=0;i<p.count;i++)d.set([pin.b.r,pin.b.g,pin.b.b,pin.p],i*4);g.setAttribute('pintura',new THREE.BufferAttribute(d,4));return g}
// desenhos de pintura: valor positivo pinta com a segunda cor
export function materialPintura(m){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 pintura;varying vec4 vPin;varying vec3 vObj;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPin=pintura;vObj=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vPin;varying vec3 vObj;'+GLSL_F1).replace('#include <color_fragment>',`#include <color_fragment>
  if(vPin.w>99.5){int k=int(vPin.w+.5)-100;diffuseColor.rgb=pintaF1(k/10,k-(k/10)*10,vObj);}
  else if(vPin.w>.5){float x=vObj.x,y=vObj.y,az=abs(vObj.z),d=-1.;int k=int(vPin.w+.5);
    if(k==1)d=x>1.7?.045-az:min(y-(.47+.15*sin((x+.9)*1.35)),-.12-x);
    else if(k==2){float q=x+(y-.3)*1.7;d=max(min(q-.95,1.10-q),-1.05-q);}
    else if(k==3){float q=x-(y-.4)*1.2;d=max(max(x-1.95,-1.05-q),min(q-.80,.88-q));}
    else if(k==4)d=max(.27+.05*sin(x*2.)-y,min(-.6-x,.03-az));
    else if(k==5)d=.25+(x+1.4)*.07-y;
    else if(k==6)d=-.72-(x+(y-.3)*1.4);
    else if(k==7)d=-.55-(x-(y-.35)*1.3);
    else if(k==8)d=.29-y;
    float w=max(fwidth(d),.0015);diffuseColor.rgb=mix(diffuseColor.rgb,vPin.rgb,smoothstep(-w,w,d));float c=.165-y;w=max(fwidth(c),.0015);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.009,.011),smoothstep(-w,w,c));}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n  if(abs(vPin.w)<.5)roughnessFactor=max(roughnessFactor,.52);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n  if(abs(vPin.w)<.5)metalnessFactor=0.;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  if(vPin.w>-.5&&abs(fract(vPin.w)-.3)>.1)diffuseColor.rgb*=mix(.45,1.,smoothstep(.05,.42,vObj.y+.18*max(0.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz))));')};return m}
// nível de detalhe das peças: 1 de perto, menos para os carros distantes
let QD=1;export const detalhe=q=>QD=q;export const nd=(n,min=1)=>QD===1?n:Math.max(min,Math.round(n*QD));
export const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// seção: [x, yBase, yTopo, meiaLargura, expoente, z, recorte embaixo (0 a 1)]
export function casca(S,cor,n=26,m=4){n=nd(n,8);m=nd(m);S=S.map(s=>[s[0],s[1],s[2],s[3],s[4]??2.6,s[5]??0,s[6]??0]);const L=[];for(let i=0;i<S.length-1;i++){const A=S[Math.max(0,i-1)],B=S[i],D=S[i+1],E=S[Math.min(S.length-1,i+2)];for(let k=0;k<m;k++)L.push(B.map((_,j)=>cr(A[j],B[j],D[j],E[j],k/m)))}L.push(S[S.length-1]);
  const pos=[],ix=[];L.forEach(([x,b,t,w,e,z0,rc])=>{for(let k=0;k<n;k++){const a=k/n*Math.PI*2,q=v=>Math.sign(v)*Math.pow(Math.abs(v),2/e);const sy=q(Math.sin(a)),sz=q(Math.cos(a));const r=1-rc*Math.max(0,-sy*.9+.1);pos.push(x,(b+t)/2+sy*(t-b)/2,z0+sz*w*r-(z0?Math.sign(z0)*w*(1-r)*.6:0))}});
  const M=L.length;for(let i=0;i<M-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}for(const i of[0,M-1]){let y=0,z=0;for(let k=0;k<n;k++){y+=pos[(i*n+k)*3+1]/n;z+=pos[(i*n+k)*3+2]/n}pos.push(L[i][0],y,z);const o=pos.length/3-1;for(let k=0;k<n;k++){const a=i*n+k,q=i*n+(k+1)%n;i?ix.push(a,q,o):ix.push(q,a,o)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal,P=g.attributes.position;let s=0;const i=(M>>1)*n,c=L[M>>1];for(let k=0;k<n;k++)s+=N.getY(i+k)*(P.getY(i+k)-(c[1]+c[2])/2);if(s<0){const v=g.index.array;for(let i=0;i<v.length;i+=3){const t=v[i];v[i]=v[i+1];v[i+1]=t}g.computeVertexNormals()}return cores(g,cor)}
export const cx=(x,y,z,l,h,w,c,rx=0,ry=0,rz=0)=>{const g=new THREE.BoxGeometry(l,h,w);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return cores(g,c)};
export const tubo=(pts,r,c,seg=14,ra=7,ach=1)=>{seg=nd(seg);ra=nd(ra,3);const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,ra);return cores(g,c)};
// placa lateral recortada, desenhada no plano xy
export function placa(pts,z,esp,c,inc=0){const s=new THREE.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:esp,bevelEnabled:false});g.translate(0,0,z-esp/2);if(inc){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+inc*p.getY(i))}g.computeVertexNormals();return cores(g,c)}
// elemento de asa com perfil e curva ao longo da largura: f(t) devolve [x, y, corda, ângulo] para t de -1 a 1
export function asa(meia,f,c,n=18,esp=.022){n=nd(n,4);const pos=[],ix=[],k=8;for(let i=0;i<=n;i++){const t=i/n*2-1,[x,y,co,an]=f(t);for(let j=0;j<k;j++){const u=j<4?j/3:(7-j)/3,cima=j<4;const px=-u*co,py=(cima?1:-1)*esp*Math.sin(Math.PI*Math.min(1,u*.9+.08))*.5-.25*co*u*(1-u);pos.push(x+px*Math.cos(an)+py*Math.sin(an),y-px*Math.sin(an)+py*Math.cos(an),t*meia)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k;ix.push(a,a+k,b,b,a+k,b+k)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();let s=0;for(let i=0;i<g.attributes.normal.count;i++)if(i%k===1)s+=g.attributes.normal.getY(i);if(s<0){const v=ix;for(let i=0;i<v.length;i+=3)[v[i],v[i+1]]=[v[i+1],v[i]];g.setIndex(v);g.computeVertexNormals()}return cores(g,c)}
const sem=s=>{let v=7;for(const c of String(s))v=v*31+c.charCodeAt(0)|0;return v>>>0};
export function geoModerno(f,c1,c2,nome=''){
  const a=C(c1),b=C(c2),P=[],bx=f.bic,lf=f.lf,lr=f.lr,e=f.lat,k=f.esc,h=/ferrari/i.test(nome)?3:sem(nome)%4;const clara=a.getHSL({}).l>.55,preto=C(CARB);
  // quatro desenhos de pintura; a equipe sempre usa o mesmo
  const corpo={p:h+1,a,b},lateral={p:h+5,a,b};
  // nariz e célula
  P.push(casca([[bx-.02,.15,.225,.07,2.6],[bx-.12,.135,.27,.10,2.8],[bx-.45,.15,.36,.13,3],[lf+.12,.18,.46,.165,3],[lf-.3,.18,.545,.205,3.2],[1.05,.15,.605,.27,3.4],[.62,.13,.645,.335,3.4],[.25,.12,.64,.37,3.4],[-.1,.12,.65,.38,3.4],[-.44,.12,.66,.38,3.2]],corpo,28,4));
  // tomada de ar, tampa do motor e traseira afinada
  P.push(casca([[-.36,.4,.70,.33,3],[-.44,.34,.90,.23,2.4],[-.52,.3,.975,.185,2.3],[-.72,.26,.965,.185,2.2],[-1.0,.2,.87,.20,2.2],[-lr+.12,.17,.68,.17,2.3],[-lr-.25,.18,.50,.11,2.4],[-lr-.52,.22,.40,.07,2.4]],corpo,26,4));
  P.push(casca([[-.425,.795,.945,.085,2.4],[-.45,.79,.95,.09,2.4]],'#050607',18,1));P.push(cx(-.435,.87,0,.03,.15,.012,a));
  P.push(placa([[-.75,.93],[-1.5,.80],[-lr-.36,.74],[-lr-.30,.52],[-1.2,.6]],0,.014,h===3?a:b));
  P.push(cx(-.60,.985,0,.02,.07,.03,CARB));P.push(cx(-.58,1.025,0,.12,.04,.14,'#ffd23b'));
  // laterais: boca alta, corte por baixo e caída até o difusor
  for(const s of[-1,1]){P.push(casca([[.52,.36,.575,.235*e,4,s*.60,0],[.46,.33,.585,.262*e,4,s*.605,.12],[.2,.24,.585,.285*e,3.6,s*.605,.34],[-.2,.17,.565,.29*e,3.2,s*.595,.42],[-.65,.13,.50,.265*e,3,s*.55,.36],[-1.05,.11,.40,.215*e,2.8,s*.47,.22],[-lr+.12,.1,.29,.15*e,2.6,s*.37,.05]],lateral,26,4));
    P.push(casca([[.535,.385,.55,.195*e,4,s*.605],[.51,.38,.555,.2*e,4,s*.605]],'#050607',18,1));
    for(let q=0;q<4;q++)P.push(cx(-.55-q*.1,.525-q*.028,s*.50,.055,.012,.17*e,CARB,0,s*.3,-.16));
    // espelho com braço
    P.push(tubo([[.62,.63,s*.32],[.63,.70,s*.46],[.62,.715,s*.60]],.009,CARB,8,5));P.push(casca([[.655,.69,.75,.065,3,s*.63],[.60,.675,.765,.09,3,s*.63],[.575,.68,.76,.085,3,s*.63]],a,14,2));P.push(cx(.572,.72,s*.63,.006,.066,.14,'#9fb4c4'));
    // assoalho com borda recortada e defletores
    P.push(placa([[.86,.075],[.80,.10],[-lr+.38,.10],[-lr+.30,.075]],s*.40,.80*e,CARB));
    P.push(cx(-.15,.115,s*(.79*e),1.75,.05,.012,CARB2,s*.25));for(let q=0;q<3;q++)P.push(placa([[.98-q*.1,.09],[1.02-q*.1,.34],[.80-q*.1,.38],[.70-q*.1,.09]],s*(.47+q*.09),.010,q?CARB:b,s*.12));
    // tampas do difusor e duto de freio
    P.push(placa([[-lr+.25,.07],[-lr+.05,.30],[-lr-.55,.34],[-lr-.55,.13]],s*.47,.014,CARB));
    for(const[x,w]of[[lf,f.wf],[-lr,f.wr]]){const z=s*(f.bit-w-.035);P.push(casca([[x+.17,.22,.5,.03,3,z],[x,.13,.6,.04,3,z],[x-.17,.22,.5,.03,3,z]],CARB,12,2))}}
  P.push(cx(-.1,.055,0,2.1,.03,1.2,CARB));P.push(cx(-lr-.17,.17,0,.74,.02,.94,CARB,0,0,-.33));for(const z of[-.3,-.15,0,.15,.3])P.push(placa([[-lr-.0,.08],[-lr-.0,.14],[-lr-.52,.29],[-lr-.52,.10]],z,.01,CARB2));
  P.push(cx(-lr-.56,.33,0,.10,.13,.12,CARB));
  // cockpit: abertura, apoio de cabeça e halo
  P.push(casca([[.52,.58,.648,.15,5],[.36,.52,.662,.225,5],[-.1,.5,.672,.245,5],[-.34,.5,.68,.20,5]],'#08090b',22,2));for(const s of[-1,1])P.push(casca([[.05,.62,.735,.045,3,s*.245],[-.2,.62,.775,.055,3,s*.235],[-.38,.62,.79,.06,3,s*.19]],h===3?b:a,12,3));
  if(f.halo){const cH=f.bit>.85?(clara?b:a):CARB;P.push(tubo([[-.36,.76,-.29],[-.1,.845,-.315],[.2,.885,-.27],[.41,.895,-.13],[.46,.895,0],[.41,.895,.13],[.2,.885,.27],[-.1,.845,.315],[-.36,.76,.29]],.024,(x,y)=>y>.888||x>.3?C(cH):preto,40,8));P.push(tubo([[.455,.89,0],[.56,.80,0],[.72,.625,0]],.016,CARB,8,6));P.push(tubo([[.08,.68,-.3],[.0,.865,-.31]],.012,CARB,3,5),tubo([[.08,.68,.3],[.0,.865,.31]],.012,CARB,3,5))}
  // asa dianteira de três elementos
  if(f.asaD){const w=f.bit*1.04*f.asaD,X=bx+.02,ar=t=>Math.abs(t)**1.6;P.push(asa(w,t=>[X-.13*ar(t),.095+.035*(1-Math.min(1,Math.abs(t)*3.2)),.25,.02],(x,y,z)=>Math.abs(z)>w*.7?b:C(CARB)));
    for(const s of[-1,1]){const el=(o,y,co,an,cor)=>{const g=asa(w*.40,t=>{const q=(t+1)/2;return[X-o-.13*ar(.2+.8*(s>0?q:1-q)),y+.035*(1-(s>0?q:1-q))*0,co*(.75+.25*(s>0?q:1-q)),an]},cor,8,.016);g.translate(0,0,s*w*.59);return g};P.push(el(.21,.13,.17,.2,a));P.push(el(.34,.175,.14,.42,h===3?a:b));
      P.push(placa([[X-.16,.055],[X-.18,.13],[X-.30,.225],[X-.56,.255],[X-.62,.12],[X-.58,.055]],s*w,.014,h===3?b:a,0));P.push(placa([[X-.05,.12],[X-.05,.16],[X-.3,.21],[X-.32,.12]],s*.075,.012,CARB))}}
  // asa traseira: laterais curvas, plano principal e viga
  if(f.asaT){const w=.515*f.asaT*(f.bit>.85?1.06:1),x=-lr-.36,H=.86*(.62+.38*f.asaT);for(const s of[-1,1]){P.push(placa([[x+.04,H+.01],[x+.10,H-.10],[x-.02,H-.30],[x-.06,.30],[x-.24,.30],[x-.30,H-.34],[x-.46,H-.22],[x-.47,H+.055],[x-.10,H+.055]],s*w,.016,(X,Y)=>Y>H-.13?b:Y>H-.3?a:C(CARB)))}
    P.push(asa(w,t=>[x+.03,H-.045-.03*(1-t*t),.27,.12],(X,Y,Z)=>Math.abs(Z)>w*.86?b:a,14,.03));P.push(asa(w*.98,t=>[x+.02,.40+.03*(1-t*t),.16,.25],CARB,10,.018));for(const s of[-1,1])P.push(tubo([[-lr-.3,.40,s*.05],[x-.02,H-.35,s*.055],[x-.10,H-.06,s*.055]],.012,CARB,8,5))}
  // suspensão
  const zf=f.bit-f.wf*.75,zr=f.bit-f.wr*.75,B=(p,q,r=.012)=>P.push(tubo([p,q],r,CARB2,1,6));for(const s of[-1,1]){for(const[x,z,yi,yo,zi]of[[lf,zf,.44,.47,.16],[-lr,zr,.38,.45,.15]]){B([x+.30,yi,s*zi],[x+.03,yo,s*z]);B([x-.28,yi,s*zi],[x-.03,yo,s*z]);B([x+.28,.21,s*zi],[x+.03,.24,s*z]);B([x-.28,.21,s*zi],[x-.03,.24,s*z]);B([x+.05,yi+.02,s*zi],[x,.25,s*z],.010);B([x-.12,.30,s*zi],[x-.12,.32,s*z],x<0?.016:.009)}}
  return mergeGeometries(P)}
