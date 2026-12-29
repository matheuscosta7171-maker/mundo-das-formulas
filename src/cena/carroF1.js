// Fórmula 1 de 2026: célula estreita, laterais altas com corte fundo, barbatana, assoalho plano e asas largas
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {casca,cx,tubo,placa,asa,cr} from './carroModerno.js';
import {PINTURAS} from './pinturasF1.js';
const C=h=>new THREE.Color(h),CARB='#121417',CARB2='#1d2024';
// desenho próprio da equipe só com a cor original: quem edita a cor recebe a pintura genérica
export const pinturaDe=eq=>{const p=PINTURAS[eq?.id];return p&&!eq.minha&&(eq.cor||'').toLowerCase()===p[1]?p:null};
const LAT=[[.60,.40,.585,.20,5,.585,0],[.55,.355,.60,.238,4.6,.592,.10],[.40,.30,.605,.262,4.2,.598,.34],[.10,.235,.598,.278,3.8,.60,.52],[-.25,.18,.565,.284,3.4,.592,.56],[-.60,.135,.500,.272,3.1,.555,.46],[-.95,.115,.405,.232,2.9,.48,.30],[-1.25,.105,.315,.18,2.7,.39,.12],[-1.46,.10,.255,.13,2.6,.32,0]];
const CEL=[[2.80,.135,.195,.085,3],[2.74,.118,.228,.118,3],[2.50,.12,.292,.142,3.2],[2.15,.148,.382,.160,3.6],[1.80,.185,.468,.178,3.8],[1.45,.20,.545,.200,4],[1.10,.18,.596,.232,4],[.75,.15,.632,.282,4],[.40,.13,.648,.325,4],[.05,.12,.655,.345,4],[-.30,.12,.665,.345,3.8],[-.46,.12,.665,.33,3.6]];
const TOP=[[-.34,.42,.72,.31,3.2],[-.42,.36,.90,.205,2.6],[-.49,.32,.985,.150,2.5],[-.62,.28,.995,.145,2.4],[-.85,.22,.955,.155,2.3],[-1.12,.18,.86,.165,2.3],[-1.40,.17,.71,.145,2.4],[-1.70,.19,.485,.105,2.5],[-1.98,.235,.395,.066,2.5]];
const em=(S,x)=>{let i=0;while(i<S.length-2&&x<S[i+1][0])i++;const A=S[Math.max(0,i-1)],B=S[i],D=S[i+1],E=S[Math.min(S.length-1,i+2)],t=Math.min(1,Math.max(0,(x-B[0])/(D[0]-B[0])));return B.map((_,j)=>cr(A[j]??0,B[j],D[j],E[j]??0,t))};
// ponto da superfície: z da lateral em (x, y) e y do topo da célula em (x, z)
export const zLateral=(x,y)=>{const[,b,t,w,e,z0,rc]=em(LAT,x),s=Math.max(-1,Math.min(1,(y-(b+t)/2)/((t-b)/2))),sz=Math.pow(Math.max(0,1-Math.abs(s)**e),1/e),r=1-rc*Math.max(0,-s*.9+.1);return z0+sz*w*r-w*(1-r)*.6};
export const yCelula=(x,z)=>{const[,b,t,w,e]=em(CEL,x);return(b+t)/2+Math.pow(Math.max(0,1-Math.abs(z/w)**e),1/e)*(t-b)/2};
export const zTampa=(x,y)=>{const[,b,t,w,e]=em(TOP,x);const s=(y-(b+t)/2)/((t-b)/2);return Math.pow(Math.max(0,1-Math.min(1,Math.abs(s))**e),1/e)*w};
export const ASA_T={x:-1.90,y:.905,w:.555};
export function geoF1(f,eq,fino){
  const a=C(eq.cor),b=C(eq.cor2),P=[],lf=f.lf,lr=f.lr,d=pinturaDe(eq),n1=fino?34:22,m1=fino?6:3;let h=7;for(const c of String(eq.id||eq.nome))h=h*31+c.charCodeAt(0)|0;h=(h>>>0)%4;
  const T=pe=>d?{p:100+d[0]*10+pe,a,b}:pe===0?{p:h+1,a,b}:pe===1?{p:h+5,a,b}:pe===2||pe===3?b:pe===4?CARB:a;
  P.push(casca(CEL,T(0),n1,m1),casca(TOP,T(0),n1,m1));
  // câmeras do bico e entrada de ar
  for(const s of[-1,1])P.push(casca([[2.36,.30,.335,.03,3,s*.185],[2.26,.295,.345,.04,3,s*.185],[2.14,.30,.34,.03,3,s*.185]],CARB,10,1));
  P.push(casca([[-.462,.795,.955,.088,2.6],[-.49,.79,.965,.094,2.6]],'#050607',20,1),cx(-.476,.875,0,.03,.165,.010,CARB2),cx(-.60,1.0,0,.05,.05,.03,CARB),casca([[-.50,1.022,1.052,.05,3],[-.56,1.012,1.062,.10,3],[-.66,1.02,1.055,.09,3]],'#d9f21a',12,1),tubo([[-.62,1.03,0],[-.66,1.15,0]],.004,CARB,1,4));
  // barbatana
  P.push(placa([[-.80,.92],[-1.0,.955],[-1.70,.83],[-1.86,.77],[-1.80,.50],[-1.3,.55]],0,.012,T(0)));
  for(const s of[-1,1]){
    P.push(casca(LAT.map(q=>[q[0],q[1],q[2],q[3],q[4],s*q[5],q[6]]),T(1),n1,m1));
    P.push(casca([[.612,.425,.565,.168,5,s*.588],[.585,.42,.57,.176,5,s*.588]],'#040506',20,1));P.push(cx(.602,.495,s*.47,.02,.13,.008,CARB2));
    for(let q=0;q<6;q++)P.push(cx(-.42-q*.085,.548-q*.0165,s*.44,.045,.010,.15,'#07080a',0,s*.35,-.2));
    // espelhos
    P.push(tubo([[.74,.62,s*.27],[.76,.70,s*.40],[.75,.725,s*.56]],.008,CARB,8,5),tubo([[.52,.60,s*.60],[.66,.67,s*.66],[.72,.70,s*.66]],.006,CARB,6,5),casca([[.785,.70,.765,.055,3.4,s*.63],[.74,.685,.78,.088,3.4,s*.63],[.700,.688,.777,.086,3.4,s*.63]],T(5),16,2),cx(.697,.732,s*.63,.006,.070,.15,'#a9bccb'));
    // assoalho, borda e placas atrás da roda dianteira
    P.push(placa([[1.05,.055],[.95,.085],[-lr+.40,.085],[-lr+.32,.055]],s*.42,.78,CARB));
    P.push(placa([[1.16,.075],[1.20,.20],[1.08,.40],[.80,.415],[.66,.27],[.40,.13],[.38,.075]],s*.79,.012,CARB,s*.10),placa([[1.18,.09],[1.21,.30],[1.05,.36],[1.02,.09]],s*.62,.010,CARB2,s*.10),placa([[1.10,.09],[1.13,.33],[.98,.38],[.94,.09]],s*.50,.010,CARB2,s*.10));
    P.push(cx(.78,.24,s*.80,.34,.012,.10,CARB2,s*.2),cx(-.30,.105,s*.81,1.35,.045,.010,CARB2,s*.3));for(let q=0;q<3;q++)P.push(placa([[-.72-q*.14,.085],[-.70-q*.14,.15],[-.86-q*.14,.15],[-.90-q*.14,.085]],s*(.78-q*.012),.008,CARB2,s*.2));
    // difusor
    P.push(placa([[-lr+.22,.06],[-lr+.02,.30],[-lr-.52,.36],[-lr-.52,.12]],s*.50,.014,CARB));
    // tambores de freio
    for(const[x,w]of[[lf,f.wf],[-lr,f.wr]]){const z=s*(f.bit-w-.03);P.push(casca([[x+.18,.20,.52,.03,3,z],[x,.12,.61,.042,3,z],[x-.18,.20,.52,.03,3,z]],CARB,14,2))}
    P.push(casca([[lf+.22,.30,.50,.035,3,s*(f.bit-f.wf-.075)],[lf+.10,.28,.52,.05,3,s*(f.bit-f.wf-.07)]],'#050607',10,1));
  }
  P.push(cx(-.15,.045,0,2.35,.03,1.1,CARB),cx(-lr-.16,.185,0,.76,.018,.98,CARB,0,0,-.35));for(const z of[-.34,-.17,0,.17,.34])P.push(placa([[-lr-.0,.07],[-lr-.0,.13],[-lr-.50,.31],[-lr-.50,.11]],z,.009,CARB2));
  P.push(casca([[-lr-.38,.23,.36,.07,3],[-lr-.55,.255,.385,.055,3]],CARB,12,1),tubo([[-1.90,.44,0],[-2.10,.45,0]],.045,'#5b5550',2,12));
  // cockpit e halo
  P.push(casca([[.56,.56,.662,.12,5],[.40,.52,.672,.205,5],[-.05,.5,.682,.235,5],[-.36,.5,.69,.20,5]],'#07080a',24,2));for(const s of[-1,1])P.push(casca([[.12,.62,.735,.04,3,s*.262],[-.12,.62,.785,.056,3,s*.256],[-.36,.62,.81,.062,3,s*.205]],d?T(0):a,14,3));
  
  P.push(tubo([[-.40,.765,-.30],[-.15,.85,-.325],[.15,.895,-.285],[.37,.905,-.16],[.445,.905,0],[.37,.905,.16],[.15,.895,.285],[-.15,.85,.325],[-.40,.765,.30]],.027,T(4),fino?48:26,fino?10:7),tubo([[.44,.90,0],[.54,.83,0],[.74,.625,0]],.018,CARB,8,7));
  // asa dianteira: plano principal que passa por baixo do bico e dois flapes por lado
  {const w=f.bit*1.0,X=2.80,ar=t=>Math.abs(t)**1.7;P.push(asa(w,t=>[X-.19*ar(t),.085+.030*Math.exp(-((t/.2)**2)),.27,.03],T(7)===a?C(CARB):CARB,fino?26:16,.026));
    for(const s of[-1,1]){const el=(o,y,co,an,cor,z0=.15)=>{const m=(w-z0)/2,g=asa(m,t=>{const q=(s>0?t+1:1-t)/2,Z=(z0+q*(w-z0))/w;return[X-o-.19*ar(Z),y+.045*(1-q)*(1-q),co*(.72+.28*q),an*(.8+.2*q)]},cor,fino?14:8,.018);g.translate(0,0,s*(z0+m));return g};
      P.push(el(.23,.125,.17,.26,T(7)),el(.37,.178,.15,.50,T(7),.19));
      P.push(placa([[X-.20,.05],[X-.215,.15],[X-.29,.225],[X-.42,.278],[X-.62,.292],[X-.69,.20],[X-.67,.05]],s*w,.013,T(2)),placa([[X-.22,.045],[X-.22,.058],[X-.72,.058],[X-.72,.045]],s*(w-.01),.15,CARB),placa([[X-.33,.13],[X-.36,.165],[X-.66,.20],[X-.66,.17]],s*(w+.02),.06,CARB));
      P.push(placa([[X-.10,.09],[X-.10,.17],[X-.30,.24],[X-.34,.10]],s*.085,.012,CARB))}}
  // asa traseira larga, sem a viga de baixo
  {const{x,y:H,w}=ASA_T;for(const s of[-1,1])P.push(placa([[x+.06,H-.02],[x+.10,H-.10],[x+.06,H-.25],[x-.02,H-.36],[x-.10,.36],[x-.22,.30],[x-.30,.36],[x-.33,H-.30],[x-.47,H-.22],[x-.49,H+.02],[x-.45,H+.055],[x+.0,H+.055]],s*w,.014,d?T(3):(X,Y)=>Y>H-.27?b:C(CARB)));
    P.push(asa(w,t=>[x+.03,H-.085-.035*(1-t*t),.25,.10],T(6),fino?18:12,.030));for(const s of[-1,1])P.push(tubo([[-1.74,.40,s*.055],[-1.93,.60,s*.06],[-2.02,H-.08,s*.06]],.013,CARB,8,5));P.push(cx(-2.22,.62,0,.03,.10,.0,CARB));for(const s of[-1,1])P.push(cx(x-.47,H-.09,s*w,.012,.20,.022,'#7a120c'))}
  // suspensão
  const zf=f.bit-f.wf*.75,zr=f.bit-f.wr*.75,B=(p,q,r=.012)=>P.push(tubo([p,q],r,CARB2,1,6));for(const s of[-1,1]){for(const[x,z,yi,yo,zi]of[[lf,zf,.45,.48,.165],[-lr,zr,.42,.47,.13]]){B([x+.32,yi,s*zi],[x+.04,yo,s*z],.014);B([x-.30,yi-.03,s*zi],[x-.04,yo-.01,s*z],.014);B([x+.30,.23,s*zi],[x+.04,.23,s*z],.013);B([x-.30,.21,s*zi],[x-.04,.23,s*z],.013);B(x>0?[x+.02,yi+.01,s*zi]:[x+.05,yi+.02,s*zi],[x,.24,s*z],.011);B([x-.14,.33,s*zi],[x-.13,.34,s*z],x<0?.02:.009)}}
  return mergeGeometries(P)}
