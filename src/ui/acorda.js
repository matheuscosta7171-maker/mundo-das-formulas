// Mantém a tela acesa durante a corrida: Wake Lock do navegador e, onde ele falta ou é recusado, um vídeo mínimo tocando escondido
import {media} from '../dados/nosleep.js';
let trava=null,pedindo=false,quer=false,sem=!('wakeLock' in navigator),vid=null,junto=true,vez=0;
function video(){if(!quer||document.hidden)return;if(!vid){vid=document.createElement('video');vid.setAttribute('playsinline','');vid.setAttribute('aria-hidden','true');vid.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none';
    for(const t of['webm','mp4']){const s=document.createElement('source');s.src=media[t];s.type='video/'+t;vid.append(s)}
    vid.addEventListener('loadedmetadata',()=>{if(vid.duration<=1)vid.loop=true;else vid.addEventListener('timeupdate',()=>{if(vid.currentTime>.5)vid.currentTime=Math.random()})});document.body.append(vid)}
  vid.muted=junto;if(vid.paused)vid.play().catch(()=>{})}
async function pede(){if(!quer||trava||pedindo||sem||document.hidden)return;pedindo=true;try{const t=await navigator.wakeLock.request('screen');trava=t;vez=0;t.addEventListener('release',()=>{if(trava===t)trava=null});if(!quer)solta()}catch{if(++vez>2)sem=true}pedindo=false}
function solta(){const t=trava;trava=null;t?.release().catch(()=>{});if(vid&&!vid.paused)vid.pause()}
// o vídeo escondido tem uma trilha de som vazia, que também cortaria a música de outro aplicativo
export function videoMudo(v){junto=!!v;if(vid)vid.muted=junto}
export const acesa=()=>!!trava||!!vid&&!vid.paused;
// chamada a cada segundo pelo jogo
export function telaAcesa(v){if(quer!==v){quer=v;if(!v)return solta()}if(v&&!trava)pede()}
// o iPhone só libera vídeo, e às vezes a própria trava, dentro de um toque
const toque=()=>{if(!quer||trava)return;sem?video():pede()};
for(const n of['touchend','click'])document.addEventListener(n,toque,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&quer)pede()});
