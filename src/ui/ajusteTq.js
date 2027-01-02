// Controles de toque ao gosto da pessoa: sensibilidade, giro do aparelho, e lugar e tamanho de cada botão
import {clamp} from '../sim/util.js';
import {mudaAjuda} from './jeito.js';
const NOMES={vol:'Barra de arrastar',gira:'Volante',esq:'Seta da esquerda',dir:'Seta da direita',fre:'Freio',ace:'Acelera',boost:'Extra',box:'Box',pneu:'Pneu',ataque:'Ataque',asa:'Asa',desce:'Marcha menos',sobe:'Marcha mais'},BASE={tam:1,op:1,canhoto:false,pos:{}};
export const MODOS_DIR=[['botoes','Setas'],['volante','Volante'],['lados','Tocar nos lados'],['arrasta','Arrastar o dedo'],['inclina','Girar o aparelho']];
// três níveis: mudam as ajudas ao dirigir e o tamanho dos botões na tela. O câmbio fica automático; quem desmarca ganha botões de marcha na tela
const N=(d,o)=>({autoMarcha:true,abs:true,travaLargada:true,...o,dirig:d});
export const DIFS={facil:['Fácil',N('arcade',{tqAce:true,tc:true,ajudaDir:true,dirAj:3,ajudaFreio:true,linha:true,linhaC:false,asaMan:false,danos:.5,tqK:1.2}),'Acelera e freia sozinho, ajuda a virar, e os botões ficam maiores.'],medio:['Médio',N('inter',{tqAce:false,tc:true,ajudaDir:true,dirAj:2,ajudaFreio:false,linha:true,linhaC:false,asaMan:false,danos:1,tqK:1}),'Você acelera e freia. O carro ajuda nas curvas, não trava nem patina.'],dificil:['Difícil',N('sim',{tqAce:false,tc:false,ajudaDir:false,ajudaFreio:false,linha:false,linhaC:true,asaMan:true,danos:1.25,tqK:.9}),'Sem linha na pista, a traseira escapa, batidas pesam mais, e a asa é sua.']};
export const difDe=c=>Object.keys(DIFS).find(k=>['dirig','tqAce','tc','ajudaDir','ajudaFreio','linha'].every(x=>!!DIFS[k][1][x]===!!c[x]&&(x!=='dirig'||DIFS[k][1][x]===c[x]))&&(!c.ajudaDir||DIFS[k][1].dirAj===+c.dirAj));
const pct=v=>Math.round(v*100)+'%';
// bloco usado na pausa e em Configurações
export function blocoControles(A){const c=A.cfg,m=c.tqDir,k=m==='inclina'?'tqSenI':m==='botoes'||m==='lados'?'tqSenB':'tqSen',v=+c[k]||1;
  return`<div class="ctq"><b>Nível para dirigir</b><div class="sg">${Object.entries(DIFS).map(([i,d])=>`<button data-a="tqDif" data-v="${i}" aria-pressed="${i===difDe(c)}">${d[0]}</button>`).join('')}</div><p class="nt" data-nd>${DIFS[difDe(c)]?.[2]||'Ajudas escolhidas por você.'}</p><b>Como virar o carro</b><div class="sg">${MODOS_DIR.map(([i,n])=>`<button data-a="tqModo" data-v="${i}" aria-pressed="${i===m}">${n}</button>`).join('')}</div>
  <label><span>Sensibilidade <output>${pct(v)}</output></span><input type="range" min="0.4" max="2" step="0.05" value="${v}" data-tq="${k}" aria-label="Sensibilidade da direção"></label>
  ${m==='inclina'?`<label><span>Folga no centro <output>${(+c.tqFolga||0).toFixed(0)}°</output></span><input type="range" min="0" max="8" step="1" value="${+c.tqFolga||0}" data-tq="tqFolga" aria-label="Folga no centro"></label><div class="giro" aria-hidden="true"><i></i></div><div class="lb2"><button class="bt sec" data-a="tqCentro">Usar esta posição como centro</button></div><p class="nt">Segure o aparelho como um volante e gire. No iPhone, toque em Permitir quando ele pedir o sensor de movimento, e trave a rotação da tela para ela não virar junto.</p>`:''}
  ${m==='volante'?'<p class="nt">Segure o volante em qualquer ponto e gire com o dedo. Ao soltar, ele volta ao centro.</p>':''}
  ${m==='lados'?'<p class="nt">Segure o lado esquerdo da tela para virar à esquerda e o direito para virar à direita. O carro acelera sozinho. Para frear, segure os dois lados juntos ou use o botão Freio.</p>':''}
  <div class="lb2"><button class="bt sec" data-a="tqEdita">Mudar os botões de lugar e tamanho</button></div></div>`}
export class AjusteTq{
  constructor(app,tq){this.A=app;this.tq=tq;this.ch='';const e=this.e=document.createElement('div');e.id='edt';e.hidden=true;document.body.append(e);
    // sliders dos blocos, na pausa e nas configurações
    addEventListener('input',ev=>{const t=ev.target,k=t.dataset?.tq;if(!k)return;if(t.type==='checkbox')return;app.cfg[k]=+t.value;if(k==='vol')app.som.volume(+t.value);t.closest('label').querySelector('output').textContent=k==='tqFolga'?t.value+'°':pct(+t.value)});
    addEventListener('change',ev=>{const t=ev.target,k=t.dataset?.tq;if(!k)return;t.type==='checkbox'?mudaAjuda(app,k,t.checked):app.salvaCfg()});
    tq.r.addEventListener('pointerdown',ev=>this.pega(ev),true);for(const n of['pointermove','pointerup','pointercancel'])tq.r.addEventListener(n,ev=>this.move(ev),true);tq.r.addEventListener('click',ev=>{if(this.on){ev.stopPropagation();ev.preventDefault()}},true);
    e.addEventListener('click',ev=>{const k=ev.target.closest('[data-e]')?.dataset.e;if(k==='ok')this.fecha();else if(k==='zera'){app.cfg.tqBot[this.ori()]={...BASE,pos:{}};this.sel=null;this.aplica(true);this.pinta()}else if(k==='can'){const L=this.lay();L.canhoto=!L.canhoto;L.pos={};this.aplica(true);this.pinta()}});
    e.addEventListener('input',ev=>{const k=ev.target.dataset.s,L=this.lay(),v=+ev.target.value;if(k==='tam'){if(this.sel){const q=L.pos[this.sel]=L.pos[this.sel]||{};q.t=v}else L.tam=v}else if(k==='op')L.op=v;ev.target.closest('label').querySelector('output').textContent=pct(v);this.aplica(true)})}
  ori(){return this.A.ret?'ret':'deit'}
  lay(){const c=this.A.cfg;c.tqBot=c.tqBot||{};const o=this.ori();return c.tqBot[o]=c.tqBot[o]||{...BASE,pos:{}}}
  abre(){this.on=true;this.sel=null;document.body.classList.add('edtq');this.ch='';this.tq.mostraTudo();this.aplica(true);this.pinta();this.e.hidden=false}
  fecha(){this.on=false;document.body.classList.remove('edtq');this.e.hidden=true;this.marca(null);this.A.salvaCfg();this.tq.t=0;this.ch='';this.volta?.();this.volta=null}
  marca(k){this.sel=k;for(const n in NOMES)this.tq.e[n]?.classList.toggle('sel',n===k)}
  pinta(){const L=this.lay(),s=this.sel,t=s?L.pos[s]?.t??L.tam:L.tam;this.e.innerHTML=`<b>${s?NOMES[s]:'Arraste cada botão para onde quiser'}</b><label><span>Tamanho ${s?'deste botão':'de todos'} <output>${pct(t)}</output></span><input type="range" data-s="tam" min="0.6" max="1.8" step="0.05" value="${t}" aria-label="Tamanho"></label><label><span>Visibilidade <output>${pct(L.op)}</output></span><input type="range" data-s="op" min="0.25" max="1" step="0.05" value="${L.op}" aria-label="Visibilidade"></label><div><button class="bt sec" data-e="can" aria-pressed="${!!L.canhoto}">${L.canhoto?'Volante para a esquerda':'Volante para a direita'}</button><button class="bt sec" data-e="zera">Voltar ao original</button><button class="bt pri" data-e="ok">Pronto</button></div>`}
  acha(ev){const t=ev.target,b=t.closest('[data-q],[data-k]');const k=b?b.dataset.q||b.dataset.k:t.closest('.q-vol')?'vol':null;return NOMES[k]?k:null}
  // o volante é a barra visível; a área de toque em volta anda junto
  alvo(k){return k==='vol'?this.tq.e.barra:this.tq.e[k]}
  pega(ev){if(!this.on)return;ev.stopPropagation();ev.preventDefault();const k=this.acha(ev);this.marca(k);this.pinta();if(!k)return;const r=this.alvo(k).getBoundingClientRect();this.arr={k,id:ev.pointerId,dx:ev.clientX-(r.left+r.width/2),dy:ev.clientY-(r.top+r.height/2),w:r.width,h:r.height};this.tq.r.setPointerCapture?.(ev.pointerId)}
  move(ev){if(!this.on)return;ev.stopPropagation();const m=this.arr;if(!m||m.id!==ev.pointerId)return;if(ev.type!=='pointermove'){this.arr=null;this.A.salvaCfg();return}const L=this.lay(),q=L.pos[m.k]=L.pos[m.k]||{};q.x=clamp((ev.clientX-m.dx),m.w/2+4,innerWidth-m.w/2-4)/innerWidth;q.y=clamp((ev.clientY-m.dy),m.h/2+4,innerHeight-m.h/2-4)/innerHeight;this.aplica(true)}
  // põe cada botão no lugar escolhido, a partir da posição natural dele na tela
  aplica(ja){const L=this.lay(),E=this.tq.e,vis=Object.keys(NOMES).filter(k=>E[k]&&!E[k].hidden),ch=[innerWidth,innerHeight,this.A.cfg.tqDir,this.A.cfg.tqAce,this.A.cfg.tqK,this.A.cfg.tqLimpo,vis.join()].join('|');if(!ja&&ch===this.ch)return;this.ch=ch;this.tq.r.classList.toggle('canhoto',!!L.canhoto);this.tq.r.style.setProperty('--op',L.op);
    for(const k in NOMES){const s=E[k]?.style;if(s){s.translate='';s.scale=''}}
    const N={};for(const k of vis){const r=this.alvo(k).getBoundingClientRect();N[k]={x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}}
    for(const k of vis){const q=L.pos[k]||{},t=q.t??L.tam,n=N[k];if(!n.w)continue;const w=n.w*t/2+4,h=n.h*t/2+4,mx=Math.min(w,innerWidth/2),my=Math.min(h,innerHeight/2);const x=clamp(q.x!=null?q.x*innerWidth:n.x,mx,innerWidth-mx),y=clamp(q.y!=null?q.y*innerHeight:n.y,my,innerHeight-my);E[k].style.translate=`${(x-n.x).toFixed(1)}px ${(y-n.y).toFixed(1)}px`;if(k==='vol')E.barra.style.scale=t;else E[k].style.scale=t}}
}
