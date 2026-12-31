// Dois jogadores no mesmo aparelho: comandos, painéis e tela dividida
import {clamp,ang} from '../sim/util.js';
import {DO_CARRO} from '../cena/cena.js';
import {dirigirManual} from './entrada.js';
import {h} from './hud.js';
import {tempoStr} from '../sim/util.js';
export const COMANDOS=[['wasd','Teclado, W A S D'],['setas','Teclado, setas'],['gp0','Controle 1'],['gp1','Controle 2']];
const TEC={wasd:{ace:'KeyW',fre:'KeyS',esq:'KeyA',dir:'KeyD',boost:'Space',tras:'KeyV',cam:'KeyC',volta:'KeyR'},setas:{ace:'ArrowUp',fre:'ArrowDown',esq:'ArrowLeft',dir:'ArrowRight',boost:'Enter',tras:'KeyL',cam:'KeyK',volta:'KeyJ'}};
export const LISTA={wasd:[['W A S D','dirigir'],['Espaço','energia extra'],['C','câmera'],['V','olhar para trás'],['R','voltar à pista']],setas:[['Setas','dirigir'],['Enter','energia extra'],['K','câmera'],['L','olhar para trás'],['J','voltar à pista']],gp:[['Gatilhos','acelerar e frear'],['Direcional esquerdo','virar'],['Botão de baixo','energia extra'],['Botão de cima','câmera'],['L1','olhar para trás'],['Select','voltar à pista']]};
export const listaDe=c=>LISTA[c]||LISTA.gp;
const fmt=t=>t==null?'--':tempoStr(t);
export class Dois{
  constructor(app,raiz){this.app=app;this.r=raiz;this.on=false}
  abre(S,q){const app=this.app;this.on=true;this.S=S;this.q=q;this.t=0;this.J=q.j.map((j,i)=>({n:j.nome.trim()||`Jogador ${i+1}`,cmd:j.cmd,a:S.porId[q.ids[i]],u:0,ace:0,fre:0,gp:null,ant:[],msg:'',tm:0}));
    for(const j of this.J){j.a.modo='manual';j.a.mist=0}
    app.cena.divide(this.J.map(j=>j.a.id),q.div);this.r.hidden=false;this.r.className=q.div;document.body.classList.add('dois');
    this.r.innerHTML=this.J.map(j=>`<section style="--e:${j.a.equipe.cor}"><header><strong></strong><div><b>${h(j.n)}</b><span>${h(j.a.piloto.nome)}</span></div></header><dl><div><dt>Volta</dt><dd></dd></div><div><dt>Última</dt><dd></dd></div><div><dt>Melhor</dt><dd></dd></div></dl><p class="df"></p><p class="mg"></p><div class="vl"><i><u></u></i><b></b><span></span><em></em></div></section>`).join('');
    this.J.forEach((j,i)=>{const e=this.r.children[i],d=e.querySelectorAll('dd');j.e={pos:e.querySelector('strong'),v:d[0],u:d[1],m:d[2],df:e.querySelector('.df'),mg:e.querySelector('.mg'),rp:e.querySelector('.vl u'),ve:e.querySelector('.vl b'),ma:e.querySelector('.vl span'),bt:e.querySelector('.vl em')};this.fala(j,`Largue em ${j.a.pos}º`,5)})}
  fecha(){if(!this.on)return;this.on=false;this.r.hidden=true;this.r.innerHTML='';document.body.classList.remove('dois');this.app.cena.junta()}
  fala(j,t,s=2.6){j.msg=t;j.tm=s}
  de(a){return this.on?this.J.find(j=>j.a===a):null}
  tecla(c){for(const j of this.J){const T=TEC[j.cmd];if(!T)continue;if(c===T.cam)this.cam(j);else if(c===T.volta)this.volta(j)}}
  cam(j){const v=this.app.cena.div.v[this.J.indexOf(j)];v.modo=DO_CARRO[(DO_CARRO.indexOf(v.modo)+1)%DO_CARRO.length];v.corte=true}
  volta(j){const a=j.a,S=this.S;if(a.modo!=='manual'||a.trilho||a.fora||S.estado==='luzes')return;if(a.c.vx>14&&Math.abs(a.d)<S.pista.meia+2)return this.fala(j,'Só parado ou fora da pista');a.volInv=true;S.resgata(a);this.app.cena.div.v[this.J.indexOf(j)].corte=true}
  // controles: o primeiro ligado é o Controle 1, o segundo é o Controle 2
  gamepads(){const G=[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected);let menu=false;for(const j of this.J){if(!j.cmd.startsWith('gp'))continue;const g=j.gp=G[+j.cmd[2]]||null;if(!g){if(!j.sem){j.sem=1;this.fala(j,`Ligue o ${COMANDOS.find(c=>c[0]===j.cmd)[1]}`,6)}continue}j.sem=0;const b=g.buttons.map(x=>x.pressed),n=i=>b[i]&&!j.ant[i];if(n(3))this.cam(j);if(n(8))this.volta(j);if(n(9))menu=true;j.ant=b}if(menu)this.app.acao('menu')}
  le(j,dt,v){let alvo=0,ace=0,fre=0,an=false,ped=false,boost=false;const T=TEC[j.cmd],K=this.app.entrada.k,g=j.gp;
    if(T){alvo=(K.has(T.dir)?1:0)-(K.has(T.esq)?1:0);ace=K.has(T.ace)?1:0;fre=K.has(T.fre)?1:0;boost=K.has(T.boost)}
    else if(g){const x=g.axes[0]||0,z=.09;if(Math.abs(x)>z)alvo=Math.sign(x)*Math.pow((Math.abs(x)-z)/(1-z),1.5);an=true;ace=g.buttons[7]?.value||0;fre=g.buttons[6]?.value||0;ped=ace+fre>.02;boost=!!g.buttons[0]?.pressed}
    if(an)j.u+=(alvo-j.u)*Math.min(1,dt*14);else{const ret=alvo===0||Math.sign(alvo)!==Math.sign(j.u),r=(ret?5.5:2.6+1.4*clamp(1-v/70,0,1))*dt;j.u+=clamp(alvo-j.u,-r,r)}
    j.ace+=clamp(ace-j.ace,-dt*9,dt*6);j.fre+=clamp(fre-j.fre,-dt*12,dt*7);return{u:j.u,ace:j.ace,fre:j.fre,boost,ped}}
  dirige(j,S,dt){dirigirManual({entrada:{dirige:(d,v)=>this.le(j,d,v)},cfg:{...this.app.cfg,autoMarcha:true,tqAce:false}},S,j.a,dt)}
  eventos(e){const j=this.J.find(j=>j.a.id===e.id),k=this.J.find(j=>j.a.id===e.sobre);if(e.ev==='ultrap'){if(j)this.fala(j,k?`Você passou ${k.n}`:`${e.pos}º lugar`);if(k)this.fala(k,j?`${j.n} passou você`:`Caiu para ${k.a.pos}º`)}else if(e.ev==='largada')for(const q of this.J)this.fala(q,'Valendo!',1.6);else if(e.ev==='abandono'&&j)this.fala(j,'Fim de prova',99)}
  passo(dt,pausa){const S=this.S,c=this.app.cena,K=this.app.entrada.k;this.gamepads();
    this.J.forEach((j,i)=>{const T=TEC[j.cmd];c.div.v[i].tras=!!(T?K.has(T.tras):j.gp?.buttons[4]?.pressed)});
    if(pausa)return;for(const j of this.J){const a=j.a;j.tm-=dt;if(a.modo==='manual'&&(a.fim||a.fora)){this.app.solta(a);a.modo='estr';a.foiManual=true;if(a.fim)this.fala(j,`Terminou em ${a.pos}º`,99)}}
    if((this.t-=dt)>0)return;this.t=.08;const L=S.pista.L,p=(e,t)=>{if(e.textContent!==t)e.textContent=t};
    this.J.forEach((j,i)=>{const a=j.a,o=this.J[1-i].a,E=j.e,v=a.c;p(E.pos,a.fora&&!a.fim?'--':a.pos+'º');p(E.v,`${clamp(Math.floor(a.dist/L)+1,1,S.voltas)}/${S.voltas}`);p(E.u,fmt(a.ultima));p(E.m,fmt(a.melhorV));
      const d=o.dist-a.dist,seg=Math.abs(d)/Math.max(12,(a.c.vx+o.c.vx)/2);p(E.df,a.fora||o.fora||S.estado==='luzes'?'':`${this.J[1-i].n} ${d>0?'está':'vem'} ${Math.abs(d)>L?`${Math.floor(Math.abs(d)/L)} volta${Math.abs(d)>=2*L?'s':''}`:`${seg.toFixed(1).replace('.',',')} s`} ${d>0?'à frente':'atrás'}`);
      const cm=a.modo==='manual'&&v.vx>3&&Math.abs(a.d)<S.pista.meia+2&&Math.abs(ang(v.th-S.pista.dir(a.s)))>2;p(E.mg,cm?'Contramão':j.tm>0?j.msg:'');E.mg.classList.toggle('vm',cm);
      p(E.ve,String(Math.round(Math.abs(v.vx)*3.6)));p(E.ma,v.marcha<0?'R':String(v.marcha||'N'));E.rp.style.width=clamp(v.rpm/S.cat.rpm,0,1)*100+'%';p(E.bt,S.cat.ele?`Energia ${Math.round(clamp(v.bat/v.batMax,0,1)*100)}%`:'')})}
}
