// Texturas desenhadas por código em canvas
import * as THREE from 'three';
import {Rng} from '../sim/util.js';
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,rx=1,ry=1,o={})=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=o.an??8;if(o.nearest){t.magFilter=THREE.NearestFilter}return t};
export function ruido(base,varia,n=256,escala=1,seed=3){const[c,g]=tela(n,n),r=new Rng(seed);const im=g.createImageData(n,n);
  const col=new THREE.Color(base),R=col.r*255,G=col.g*255,B=col.b*255;const cs=new THREE.Color(base).convertLinearToSRGB();
  const v=[];const m=n>>3;for(let i=0;i<m*m;i++)v.push(r.n());
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fx=x/8,fy=y/8,a=fx|0,b=fy|0,tx=fx-a,ty=fy-b,q=(i,j)=>v[(j%m)*m+(i%m)];const s=(q(a,b)*(1-tx)+q(a+1,b)*tx)*(1-ty)+(q(a,b+1)*(1-tx)+q(a+1,b+1)*tx)*ty;
    const k=1+varia*((s-.5)*escala+(r.n()-.5));const i=(y*n+x)*4;im.data[i]=Math.min(255,cs.r*255*k);im.data[i+1]=Math.min(255,cs.g*255*k);im.data[i+2]=Math.min(255,cs.b*255*k);im.data[i+3]=255}
  g.putImageData(im,0,0);return tex(c)}
export function zebra(c1,c2){const[c,g]=tela(8,64);g.fillStyle=c1;g.fillRect(0,0,8,32);g.fillStyle=c2;g.fillRect(0,32,8,32);return tex(c,1,1,{an:4})}
export function placas(nomes,cores){const[c,g]=tela(2048,64);const n=nomes.length,w=2048/n;nomes.forEach((s,i)=>{const[a,b]=cores[i%cores.length];g.fillStyle=a;g.fillRect(i*w,0,w,64);g.fillStyle=b;g.font='700 34px "Saira Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s.toUpperCase(),i*w+w/2,34,w-24)});return tex(c)}
export function plateia(seed=5,vazio=.12,cor){const[c,g]=tela(512,256),r=new Rng(seed);g.fillStyle='#4b5157';g.fillRect(0,0,512,256);const P=['#e8e4d8','#d23b34','#f0c53a','#2f6fd0','#2f9a5a','#1f2328','#e98a3a','#9fc4e8','#c9c4bb','#b52f5a'];if(cor)P.push(cor,cor,cor,cor,cor,cor,cor,cor,cor);
  for(let y=0;y<16;y++){g.fillStyle='#3a3f45';g.fillRect(0,y*16+13,512,3);for(let x=0;x<64;x++){if(r.chance(vazio))continue;const X=x*8+r.faixa(-1,1),Y=y*16+r.faixa(0,2);g.fillStyle=r.um(P);g.fillRect(X,Y+5,6,9);g.fillStyle=r.um(['#c99873','#8d5a3b','#e0b796','#5f3b27']);g.fillRect(X+1.5,Y,3.4,5)}}
  return tex(c)}
export function predio(seed,noite){const[c,g]=tela(256,256),r=new Rng(seed);g.fillStyle='#fff';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=0;x<12;x++){const a=noite&&r.chance(.45);g.fillStyle=a?r.um(['#ffe2a0','#fff3cf','#ffd27a']):noite?'#10151c':r.um(['#5a6d7c','#6a7f90','#4a5a68']);g.fillRect(x*21.3+4,y*16+4,14,9)}return tex(c)}
export function janelas(seed){const[c,g]=tela(256,256),r=new Rng(seed);g.fillStyle='#07090d';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=0;x<12;x++){if(!r.chance(.42))continue;g.fillStyle=r.um(['#ffe2a0','#fff3cf','#ffd27a','#cfe4ff']);g.fillRect(x*21.3+4,y*16+4,14,9)}return tex(c)}
export function garagem(cor,nome,num){const[c,g]=tela(256,128);g.fillStyle='#1a1d20';g.fillRect(0,0,256,128);const gr=g.createLinearGradient(0,30,0,128);gr.addColorStop(0,'#f3f1ea');gr.addColorStop(1,'#a9adb0');g.fillStyle=gr;g.fillRect(14,34,228,94);g.fillStyle='#2a2e33';for(let i=0;i<5;i++)g.fillRect(28+i*44,70,30,58);g.fillStyle=cor;g.fillRect(0,0,256,30);g.fillStyle=new THREE.Color(cor).getHSL({}).l>.55?'#111':'#fff';g.font='700 22px "Saira Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(nome.toUpperCase(),128,16,240);return tex(c)}
export function tela2(w,h){return tela(w,h)}
export {tex};
export function fumaca(){const[c,g]=tela(64,64);const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.5,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t}

export function listras(a,b){const[c,g]=tela(256,256);const P=b?[a[0],a[1],b[0],b[1]]:[a[0],a[0],a[1],a[1]];P.forEach((q,i)=>{g.fillStyle=q;g.fillRect(i*64,0,64,256)});const r=new Rng(4);for(let i=0;i<5000;i++){g.fillStyle=r.chance(.5)?'rgba(0,0,0,.06)':'rgba(255,255,255,.06)';g.fillRect(r.n()*256,r.n()*256,3,3)}return tex(c)}
