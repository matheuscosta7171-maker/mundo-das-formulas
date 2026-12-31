// Visão da pista inteira: cada piloto é a sua foto andando no traçado, com a sigla na cor da equipe
import {clamp} from '../sim/util.js';
import {retrato} from './arte.js';
import {contraste} from './logo.js';
export class Vista{
  constructor(app,c){this.app=app;this.c=c;this.g=c.getContext('2d');this.im={};this.p={};this.base=document.createElement('canvas');this.r=[0,0,1,1];
    c.addEventListener('click',e=>{let m=1e9,id;const R=this.raio*2.2;for(const a of this.L||[]){const q=this.p[a.id];if(!q)continue;const d=Math.hypot(q.x-e.clientX,q.y-e.clientY);if(d<m){m=d;id=a.id}}if(id&&m<R)app.focar(id)})}
  // foto da pessoa, foto livre ou ilustração, já recortada em círculo
  foto(a){const k=a.id+a.equipe.cor;let f=this.im[k];if(f)return f;f=this.im[k]={};const d=document.createElement('div');d.innerHTML=retrato(a.piloto,a.equipe.cor,a.equipe.cor2);const i=d.querySelector('img'),s=d.querySelector('svg'),im=new Image();
    im.onload=()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),w=im.naturalWidth||120,h=im.naturalHeight||130,e=Math.max(n/w,n/h);g.fillStyle='#e9e4d6';g.arc(n/2,n/2,n/2,0,7);g.fill();g.clip();g.drawImage(im,(n-w*e)/2,Math.min(0,(n-h*e)*.18),w*e,h*e);f.c=c};
    if(i)im.src=i.src;else if(s){s.setAttribute('xmlns','http://www.w3.org/2000/svg');s.setAttribute('width',240);s.setAttribute('height',260);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.outerHTML)}return f}
  some(){if(this.on){this.on=false;this.c.hidden=true;document.body.classList.remove('vmapa');this.app.cena.oculta=false}}
  passo(dt,on){if(!on)return this.some();const S=this.app.sessao;if(!this.on||this.S!==S){if(this.S!==S){this.im={};this.p={}}this.S=S;this.on=true;this.c.hidden=false;document.body.classList.add('vmapa');this.app.cena.oculta=true;this.ch='';this.tr=0}
    this.tr-=dt;if(this.tr<=0){this.tr=.5;this.area()}this.desenha(S,dt)}
  // a pista ocupa o maior espaço que os painéis abertos deixam livre
  area(){const W=innerWidth,H=innerHeight;let r=[8,8,W-8,H-8];const E=[...document.querySelectorAll('#barra>div,.painel.on,#tq button,#reab button,.oc-n:not([hidden])')].map(e=>{const b=e.getBoundingClientRect();return e.id==='pn-torre'&&this.app.hud.grande?this.app.ret?{width:0,height:0}:{left:b.left,top:b.top,bottom:b.bottom,right:b.left+(this.app.cel?158:Math.min(b.width,300)),width:158,height:b.height}:b}).filter(b=>b.width>4&&b.height>4).sort((a,b)=>b.width*b.height-a.width*a.height);
    for(const b of E){if(b.right<=r[0]||b.left>=r[2]||b.bottom<=r[1]||b.top>=r[3])continue;const O=[[b.right+6,r[1],r[2],r[3]],[r[0],b.bottom+6,r[2],r[3]],[r[0],r[1],b.left-6,r[3]],[r[0],r[1],r[2],b.top-6]].map(q=>({q,a:Math.max(0,q[2]-q[0])*Math.max(0,q[3]-q[1])})).sort((x,y)=>y.a-x.a)[0];if(O.a>W*H*.12)r=O.q}
    const d=Math.min(2,devicePixelRatio||1),ch=[W,H,d,...r.map(Math.round),this.S.pista.id].join();if(ch===this.ch)return;this.ch=ch;this.d=d;this.r=r;for(const c of[this.c,this.base]){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    const b=this.S.pista.bb,w=r[2]-r[0],h=r[3]-r[1],TW=b.x1-b.x0,TH=b.z1-b.z0;this.raio=clamp(Math.min(w,h)*.034,11,24);const m=this.raio*2.1,e1=Math.min((w-2*m)/TW,(h-2*m)/TH),e2=Math.min((w-2*m)/TH,(h-2*m)/TW);this.gira=e2>e1*1.12;this.e=this.gira?e2:e1;this.cx=(r[0]+r[2])/2;this.cy=(r[1]+r[3])/2;this.mx=(b.x0+b.x1)/2;this.mz=(b.z0+b.z1)/2;this.p={};this.est=null}
  xy(x,z){const a=(x-this.mx)*this.e,b=(z-this.mz)*this.e;return this.gira?[this.cx-b,this.cy+a]:[this.cx+a,this.cy+b]}
  fundo(S){const P=S.pista,est=[S.neutra,...S.amarelas.map(q=>q.k)].join();if(est===this.est)return;this.est=est;const g=this.base.getContext('2d');g.setTransform(this.d,0,0,this.d,0,0);g.fillStyle='#16201d';g.fillRect(0,0,innerWidth,innerHeight);g.lineJoin=g.lineCap='round';const l=clamp(this.raio*.72,9,18);
    const tr=(a,b)=>{g.beginPath();for(let i=a;i<=b;i+=3){const k=i%P.N;g[i===a?'moveTo':'lineTo'](...this.xy(P.x[k],P.z[k]))}g.stroke()};
    g.strokeStyle='#e9e4d6';g.lineWidth=l+5;tr(0,P.N+3);g.strokeStyle='#3a4441';g.lineWidth=l;tr(0,P.N+3);
    const li=[0,...S.setores.map(s=>Math.round(s/P.ds)),P.N];for(let k=0;k<3;k++){const v=S.neutra==='vermelha';if(!v&&!S.neutra&&!S.amarelas.some(q=>q.k===k))continue;g.strokeStyle=v?'#c8372c':'#d9a514';g.lineCap='butt';g.lineWidth=l;tr(li[k],li[k+1])}
    const q=this.xy(P.x[0],P.z[0]),n=this.xy(P.x[3],P.z[3]),t=Math.atan2(n[1]-q[1],n[0]-q[0]);g.save();g.translate(...q);g.rotate(t);const s=(l+8)/6;for(let i=0;i<6;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect((j-1)*s,-3*s+i*s,s,s)}g.restore();
    // seta do sentido da corrida
    const k=Math.round(70/P.ds)%P.N,u=this.xy(P.x[k],P.z[k]),v=this.xy(P.x[(k+3)%P.N],P.z[(k+3)%P.N]),o=Math.atan2(v[1]-u[1],v[0]-u[0]);g.save();g.translate(...u);g.rotate(o);g.strokeStyle='#ffd23b';g.lineWidth=2.5;g.lineCap='round';g.beginPath();g.moveTo(-4,-l*.28);g.lineTo(2,0);g.lineTo(-4,l*.28);g.stroke();g.restore()}
  // Fila ao longo da pista: cada foto fica o mais perto possível do seu carro, sempre na ordem da corrida.
  // No pelotão, uma vai para cada lado do traçado, e a fila abre só o quanto precisa para ninguém ficar em cima de ninguém.
  arruma(S,L,dt){const est=this.tipo(),P=S.pista,R=this.raio*(est==='cor'?.62:est==='sigla'?.86:1),C=P.L*this.e,n=L.length;if(!n)return;const mod=v=>((v%C)+C)%C;
    const V=L.map(a=>{let q=this.p[a.id];if(!q)q=this.p[a.id]={sh:0,la:0,lado:a.i%2?1:-1,novo:true};q.u=mod(a.s*this.e);[q.tx,q.ty]=this.xy(a.c.x,a.c.z);q.gd=a.id===this.app.cena.foco||a===S.meu||a.pos<=3;return q}).sort((a,b)=>a.u-b.u);
    // no bolo, só quem interessa mais fica em tamanho cheio; quem anda sozinho volta ao normal
    const kr=1-Math.exp(-dt*3),men=est==='foto'?Math.max(8.5,R*.76):R;V.forEach((q,i)=>{const p=V[(i+n-1)%n],x=V[(i+1)%n],so=n<9||mod(q.u-p.u)>R*4&&mod(x.u-q.u)>R*4,al=q.gd||so?R:men;q.r=q.r?q.r+(al-q.r)*kr:al});
    let c=0,m=-1;for(let i=0;i<n;i++){const v=mod(V[i].u-V[(i+n-1)%n].u)||(n===1?C:0);if(v>m){m=v;c=i}}const F=[...V.slice(c),...V.slice(0,c)],u0=F[0].u;
    const alt=R*1.95,per=R*3.1;let G=[0];for(let i=1;i<n;i++){const a=F[i-1],b=F[i];if(a.lado===b.lado&&mod(b.u-a.u)<per&&(b.tl||0)<=0){b.lado=-a.lado;b.tl=1.2}G.push(G[i-1]+(a.lado!==b.lado?alt:per)*(a.r+b.r)/(2*R))}for(const q of F)q.tl=(q.tl||0)-dt;
    const f=Math.min(1,(C-per)/Math.max(1,G[n-1]));G=G.map(v=>v*f);
    const B=[];F.forEach((q,i)=>{let b={s:mod(q.u-u0)-G[i],n:1};while(B.length&&B[B.length-1].s/B[B.length-1].n>b.s/b.n){const o=B.pop();b={s:b.s+o.s,n:b.n+o.n}}B.push(b)});
    let i=0;const k=1-Math.exp(-dt*7);for(const b of B)for(let j=0;j<b.n;j++,i++){const q=F[i],sh=b.s/b.n+G[i]-mod(q.u-u0),jt=i&&mod(q.u-F[i-1].u)<per||i<n-1&&mod(F[i+1].u-q.u)<per,la=jt?q.lado*R*1.02:0;if(q.novo){q.sh=sh;q.la=la;q.novo=false}else{q.sh+=(sh-q.sh)*k;q.la+=(la-q.la)*k}
      const p=P.pos((q.u+q.sh)/this.e,q.la/this.e);[q.x,q.y]=this.xy(p.x,p.z)}
    // trechos vizinhos do traçado podem se encostar: um último afastamento curto
    const r=this.r;let ap=0;for(let t=0;t<40;t++){let mex=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=V[i],b=V[j];let dx=b.x-a.x,dy=(b.y-a.y)*.82,d=Math.hypot(dx,dy);const D=(a.r+b.r)*1.07;if(d>=D)continue;if(d<.01){dx=.7;dy=.7;d=1}const f=(D-d)/d*.5;mex=Math.max(mex,D-d);a.x-=dx*f;b.x+=dx*f;a.y-=dy*f;b.y+=dy*f}
      for(const q of V){q.x=clamp(q.x,r[0]+R,r[2]-R);q.y=clamp(q.y,r[1]+R,r[3]-R*1.7)}ap=mex;if(mex<.4)break}
    // a posição final também anda macio, para as fotos não tremerem quando a fila se rearruma
    const m2=1-Math.exp(-dt*9);for(const q of V){if(q.fx==null){q.fx=q.x-q.tx;q.fy=q.y-q.ty}q.fx+=(q.x-q.tx-q.fx)*m2;q.fy+=(q.y-q.ty-q.fy)*m2;q.x=q.tx+q.fx;q.y=q.ty+q.fy}}
  tipo(){return this.app.cfg.mapa||'foto'}
  // sem foto: bolinha na cor da equipe, com ou sem a sigla embaixo
  bola(g,a,q,f,est,S){const n=est==='sigla',r=(n?q.r*.62:q.r*.86)*(f?1.25:1),y=n?q.y-q.r*.35:q.y;g.beginPath();g.arc(q.x,y,r,0,7);g.fillStyle=a.equipe.cor;g.fill();g.lineWidth=f||a===S.meu?3:1.5;g.strokeStyle=f?'#fff':a===S.meu?'#ffd23b':'rgba(255,255,255,.75)';g.stroke();
    if(n){const fs=Math.round(clamp(q.r*.86,11,18));g.font=`700 ${fs}px "Saira Condensed",sans-serif`;const w=g.measureText(a.piloto.sigla).width+7,z=y+r+fs*.52;g.fillStyle=a.equipe.cor;g.beginPath();g.roundRect(q.x-w/2,z-fs*.5,w,fs*1.08,3);g.fill();g.fillStyle=contraste(a.equipe.cor);g.fillText(a.piloto.sigla,q.x,z+fs*.08)}g.globalAlpha=1}
  desenha(S,dt){this.fundo(S);const g=this.g,R=this.raio,F=this.app.cena.foco;g.setTransform(1,0,0,1,0,0);g.drawImage(this.base,0,0);g.setTransform(this.d,0,0,this.d,0,0);
    const L=this.L=S.ordem.filter(a=>!a.recolhido&&!a.garagem);
    const est=this.tipo();if(est!==this.estA){this.estA=est;this.p={}}this.arruma(S,L,dt);
    // todo mundo tem um ponto no lugar exato da pista; quem está longe da foto ganha um fio até ela
    for(const a of L){const q=this.p[a.id],l=Math.hypot(q.x-q.tx,q.y-q.ty);g.strokeStyle=g.fillStyle=a.equipe.cor;if(l>(est==='cor'?R*.6:R*.9)){g.lineWidth=2;g.globalAlpha=.8;g.beginPath();g.moveTo(q.tx,q.ty);g.lineTo(q.x,q.y);g.stroke();g.globalAlpha=1}g.beginPath();g.arc(q.tx,q.ty,3.5,0,7);g.fill();g.lineWidth=1;g.strokeStyle='#fff';g.stroke()}
    if(S.neutra&&S.causa?.s!=null){const p=S.pista.pos(S.causa.s,0),[x,y]=this.xy(p.x,p.z);g.fillStyle='#ff5a45';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x,y-13);g.lineTo(x+13,y+9);g.lineTo(x-13,y+9);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.font='700 15px "Saira Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',x,y+2)}
    const O=[...L].reverse(),fi=O.findIndex(a=>a.id===F);if(fi>=0)O.push(O.splice(fi,1)[0]);g.textAlign='center';g.textBaseline='middle';
    for(const a of O){const q=this.p[a.id],f=a.id===F,ci=this.foto(a),rr=q.r*(f?1.16:1),fs=Math.round(clamp(q.r*.82,10,18));g.globalAlpha=a.fora&&!a.fim?.45:1;if(est!=='foto'){this.bola(g,a,q,f,est,S);continue}g.beginPath();g.arc(q.x,q.y,rr,0,7);g.fillStyle=a.equipe.cor;g.fill();if(ci.c)g.drawImage(ci.c,q.x-rr+2,q.y-rr+2,2*rr-4,2*rr-4);g.lineWidth=f?4:3;g.strokeStyle=a.equipe.cor;g.stroke();if(f||a===S.meu){g.beginPath();g.arc(q.x,q.y,rr+2.5,0,7);g.lineWidth=2;g.strokeStyle=f?'#fff':'#ffd23b';g.stroke()}
      g.font=`700 ${fs}px "Saira Condensed",sans-serif`;const w=g.measureText(a.piloto.sigla).width+8,y=q.y+rr*.98;g.fillStyle=a.equipe.cor;g.beginPath();g.roundRect(q.x-w/2,y-fs*.5,w,fs*1.12,3);g.fill();g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.55)';g.stroke();g.fillStyle=contraste(a.equipe.cor);g.fillText(a.piloto.sigla,q.x,y+fs*.09);
      if(S.tipo!=='solo'){const b=fs*.62,x=q.x-rr*.78,z=q.y-rr*.72;g.beginPath();g.arc(x,z,b,0,7);g.fillStyle='#0d1413';g.fill();g.fillStyle=a.pos===1?'#ffd23b':'#fff';g.font=`700 ${Math.round(fs*.8)}px "Saira Condensed",sans-serif`;g.fillText(a.pos,x,z+.5)}g.globalAlpha=1}
    if(S.sc){const[x,y]=this.xy(S.sc.x,S.sc.z);g.fillStyle='#ffb300';g.fillRect(x-14,y-9,28,18);g.fillStyle='#111';g.font='700 13px "Saira Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('SC',x,y+1)}}
}
