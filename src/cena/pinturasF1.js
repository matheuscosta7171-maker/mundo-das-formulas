// Pinturas da Fórmula 1 de 2026, calculadas por pixel. Lembram as cores e os cortes de cada carro, sem marcas de patrocinadores.
import * as THREE from 'three';
const v=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
// id: [número do desenho, cor oficial, cor das letras na lateral, cor do número no bico]
export const PINTURAS={mercedes:[0,'#00c9b1','#dfe5e6','#e8ecec'],redbull:[1,'#1d2f6f','#ffffff','#ffffff'],ferrari:[2,'#d9001b','#ffffff','#ffffff'],mclaren:[3,'#ff8000','#ffffff','#111418'],racingbulls:[4,'#e9eefb','#1b2f9c','#1b2f9c'],alpine:[5,'#0a78d1','#ffffff','#ffffff'],haas:[6,'#d8dbde','#101214','#101214'],audi:[7,'#3a3f45','#121417','#121417'],williams:[8,'#1657d0','#ffffff','#ffffff'],aston:[9,'#00665e','#ffffff','#ffffff'],cadillac:[10,'#14161a','#ffffff','#101214']};
// peças: 0 célula e tampa do motor, 1 lateral, 2 placa da asa dianteira, 3 placa da asa traseira, 4 halo, 5 espelho, 6 plano da asa traseira, 7 flapes dianteiros
const T=(n,s)=>`${n?'else ':''}if(tm==${n}){${s}}`;
export const GLSL_F1=`
#define FX(k,d) do{float dd=d,ww=max(fwidth(dd),.0012);q=mix(q,k,smoothstep(-ww,ww,dd));}while(false)
vec3 pintaF1(int tm,int pe,vec3 o){float x=o.x,y=o.y,z=o.z,az=abs(o.z),e=0.;vec3 pr=${v('#0b0d10')},q=pr;bool corpo=pe==0,lat=pe==1;
// linha que separa o topo do bico das laterais
float ub=max(x-.75,-.6),bico=y-(.57-.10*ub-.045*ub*abs(ub));
${T(0,`vec3 te=${v('#00b8a5')},pa=${v('#a9b1b5')};q=${v('#0e1114')};if(corpo){float g=smoothstep(.75,2.3,x);if(x>.4)FX(mix(q,pa,g),bico+.02);FX(te,x>.3?.013-abs(bico):-1.);}
 if(lat){float l=.555-.30*pow(clamp((.42-x)/1.35,0.,1.),1.5);FX(te,.013-abs(y-l));float f=x+(y-.35)*1.5;for(int i=0;i<4;i++){float c0=-.42-float(i)*.16;FX(pa,min(min(.035+.012*float(i)-abs(f-c0),l-.03-y),y-.20-.02*float(i)));}}
 if(pe==2){FX(pa,.012-abs(y-.085));FX(te,.007-abs(y-.105));}if(pe==4||pe==5)q=${v('#15181b')};if(pe==6||pe==3)q=${v('#0e1114')};`)}
${T(1,`vec3 az1=${v('#0f1f6e')},am=${v('#ffb800')},ve=${v('#d3122a')};q=az1;if(corpo){float n=x-2.12-.55*(y-.25);FX(vec3(.85),n+.27+.35*az);FX(ve,n+.25+.35*az);FX(am,n);float t=y-.62-.06*sin(x*7.);if(x<-.3){FX(vec3(.85),min(t,x+1.36));FX(ve,min(t-.012,x+1.34));FX(am,min(t-.012,x+.68-.5*(y-.8)));}}
 if(lat){FX(pr,.20+.05*sin(x*2.3+1.)-y);}if(pe==2){FX(ve,.012-abs(y-.09));}if(pe==7)q=${v('#10131a')};if(pe==4)q=pr;if(pe==6)q=${v('#0f1218')};if(pe==5)q=ve;`)}
${T(2,`vec3 ro=${v('#d60018')},br=${v('#f3f1ec')};q=ro;if(corpo){if(x<1.2){float l=y-(x>.1?.585+.06*(x-.1):.585-.02*x);float k=min(l,x+1.02+1.1*(y-.7));FX(br,min(k,.95-x));}FX(pr,.012-abs(y-.17));}if(lat){FX(pr,.17+.03*sin(x*2.)-y);}
 if(pe==2||pe==3||pe==6||pe==7)q=${v('#101215')};if(pe==4)q=${v('#15171a')};`)}
${T(3,`vec3 pa=${v('#ff7a00')},an=${v('#16181c')};q=pa;if(corpo){if(x>.2)FX(an,-(bico+.10));else{float f=x+(y-.6)*.9;FX(an,min(-.05-f,f+.40));FX(an,min(-.74-f,f+1.16));FX(an,.60-y+.35*(x+.9)*0.);}}
 if(lat){float f=x-(y-.35)*1.4;q=an;FX(pa,min(min(.46-f,f+.05),y-.30));FX(pa,min(min(-.42-f,f+.86),y-.24));}if(pe==4)q=an;if(pe==6)q=an;if(pe==7)q=${v('#14161a')};if(pe==2)FX(an,.12-y);if(pe==3)FX(an,.62-y);`)}
${T(4,`vec3 br=${v('#eef1f7')},az1=${v('#2743c9')},am=${v('#ffb400')},ve=${v('#dd1e2f')};q=br;if(corpo){FX(az1,-(bico+.115));FX(pr,-(bico+.135));float n=x-2.05-.5*(y-.25);FX(ve,min(n+.30+.4*az,.55-n));FX(am,n);if(x<-.3){float t=y-.66-.05*sin(x*6.);FX(ve,min(t,x+1.25));FX(am,min(t,x+.72-.5*(y-.8)));FX(az1,.50-y);FX(pr,.47-y);}}
 if(lat){q=pr;vec2 p=vec2((x+.32)/.72,(y-.37+.10*(x+.3)*-1.)/.155);float d=1.-length(p);FX(az1,d+.10);FX(br,d);FX(br,min(y-.535,.6-abs(x)));}if(pe==2){FX(az1,.10-y);}if(pe==3)q=${v('#1b2a86')};if(pe==4||pe==6)q=${v('#101317')};if(pe==7)q=${v('#12151a')};`)}
${T(5,`vec3 az1=${v('#0a5fd0')},ro=${v('#ff5fae')};q=az1;if(corpo){if(x>.2){FX(pr,-(bico+.09));FX(ro,min(bico+.012,.055+.05*(2.8-x)-az));FX(az1,x-2.52);}else FX(ro,min(-.95-x+(y-.7)*.9,x+1.42));}
 if(lat){float f=x-(y-.3)*.9;FX(ro,min(-.62-f,f+1.12));FX(pr,.21+.05*sin(x*2.+.6)-y);}if(pe==4||pe==2||pe==3)q=ro;if(pe==2)FX(pr,.11-y);if(pe==3)FX(pr,.60-y);if(pe==6)q=${v('#0f1216')};if(pe==7)q=${v('#0d1015')};`)}
${T(6,`vec3 br=${v('#eceeee')},ve=${v('#e0101f')};q=br;if(corpo){FX(pr,-(bico+.13));if(x>.6)FX(ve,min(.02-abs(bico+.03),2.2-x));if(x<-.25){FX(ve,x+.62-.7*(y-.8));float f=x+(y-.7)*1.1;FX(pr,min(min(-.86-f,f+1.06),y-.56));FX(ve,min(min(-1.12-f,f+1.42),y-.5));FX(ve,.012-abs(y-.545+.05*(x+1.)));}}
 if(lat){FX(ve,min(.018-abs(y-.535-.12*(x-.1)),.2-x));FX(pr,.17+.05*sin(x*2.2+.4)-y);}if(pe==7)q=ve;if(pe==6)q=ve;if(pe==2){FX(ve,y-.19-.25*(x-2.4));FX(pr,.09-y);}if(pe==3)FX(pr,.60-y);`)}
${T(7,`vec3 pt=${v('#aeb3b7')},ve=${v('#ff3a12')};q=pt;if(corpo){if(x<-.2){FX(ve,min(x+.455,y-.72));float f=x+(y-.6)*.8;FX(ve,min(-.86-f,f+1.02));FX(pr,-1.02-f);}FX(pr,.19-y);}
 if(lat){float f=x-(y-.35)*1.2;FX(ve,min(-.52-f,f+.98));FX(pr,-.98-f);FX(ve,x-.425);FX(pr,.19+.05*sin(x*2.+.4)-y);}if(pe==3||pe==6)q=${v('#111316')};if(pe==2)q=${v('#141619')};if(pe==4)q=pt;`)}
${T(8,`vec3 az1=${v('#0f55e0')},ma=${v('#0a1746')},cl=${v('#27b4f2')},br=${v('#e8eef7')};q=az1;if(corpo){if(x>.2){FX(ma,-(bico+.06));FX(br,.010-abs(bico+.055));}else{q=mix(ma,az1,smoothstep(.45,.85,y));FX(pr,x+.60-.2*(y-.8));}}
 if(lat){float f=x-(y-.35)*1.1;q=az1;FX(cl,min(min(y-.46-.13*x,.555+.13*x-y),x+.95));FX(ma,.27-.10*x*0.-y);FX(br,min(min(-.74-f,f+1.12),.42-y));FX(ma,-1.12-f);}if(pe==2)q=ma;if(pe==3){q=br;FX(ma,y-.72);}if(pe==4)q=${v('#0a1130')};if(pe==6)q=${v('#0b1230')};if(pe==7)q=${v('#0c1024')};`)}
${T(9,`vec3 ve=${v('#00594f')},li=${v('#c8e000')};q=ve;if(corpo){FX(li,x>.75?.010-abs(bico+.12):-1.);if(x>.5)FX(pr,-(bico+.13));FX(li,min(x+.47,y-.70));FX(pr,.17-y);}if(lat){FX(li,min(min(.014-abs(y-.545-.16*(x+.3)),-.02-x),x+.80));FX(pr,.20+.05*sin(x*2.+.5)-y);}
 if(pe==4)q=${v('#00453d')};if(pe==6)q=${v('#0c1210')};if(pe==7)q=${v('#0e1413')};if(pe==2)FX(li,.008-abs(y-.10));if(pe==3)FX(pr,.60-y);`)}
${T(10,`vec3 br=${v('#e4e6e8')},pt=${v('#101215')};float ld=z<0.?1.:0.,rs=.05*sin(y*95.)+.03*sin(y*41.);q=pt;if(corpo){if(x>.4){q=ld>.5?br:pt;FX(br,x-2.15+rs);FX(pt,-(bico+.13));}else{q=ld>.5?br:pt;if(ld>.5)FX(pt,-1.05-x+rs);else FX(br,-1.0-x+rs);FX(pt,.50-y);}}
 if(lat){if(ld>.5){FX(br,min(min(.40-x,x+.95+rs),y-.27-.06*sin(x*2.)));}else{FX(br,min(-.62-x+rs,y-.20));}}if(pe==2){q=pt;FX(br,.016-abs(y-.10));}if(pe==3)q=br;if(pe==5)q=ld>.5?br:pt;if(pe==4)q=${v('#8d9196')};if(pe==6)q=pt;if(pe==7)q=${v('#17191d')};`)}
return q;}`;
