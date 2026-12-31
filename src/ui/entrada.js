// Teclado e gamepad, com teclas configuráveis
import {clamp,lerp,ang} from '../sim/util.js';
import {vizinhos} from '../sim/ia.js';
export const ACOES={acelera:['Acelerar',['KeyW','ArrowUp']],freia:['Frear e ré',['KeyS','ArrowDown']],esq:['Virar à esquerda',['KeyA','ArrowLeft']],dir:['Virar à direita',['KeyD','ArrowRight']],sobe:['Subir marcha',['KeyE']],desce:['Descer marcha',['KeyQ']],boost:['Energia extra',['Space']],asa:['Asa móvel na reta (se for manual)',['ShiftLeft','ShiftRight']],energia:['Trocar modo de energia',['KeyF']],box:['Pedir ou cancelar parada',['KeyB']],pneu:['Escolher próximo pneu',['KeyN']],ataque:['Modo de ataque (Fórmula E)',['KeyG']],modo:['Trocar modo de controle',['KeyM']],camera:['Próxima câmera',['KeyC']],tras:['Olhar para trás',['KeyV']],rebobina:['Voltar no tempo',['KeyT']],mfd:['Painel do carro no Manual',['Tab','KeyX']],radio:['Falar com o engenheiro',['KeyL']],volta:['Voltar à pista',['KeyR']],pausa:['Pausar',['KeyP']],layout:['Trocar painéis',['KeyH']],mais:['Acelerar o tempo',['Equal','NumpadAdd']],menos:['Reduzir o tempo',['Minus','NumpadSubtract']],menu:['Menu',['Escape']]};
export const nomeTecla=c=>({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Espaço',Escape:'Esc',Equal:'+',Minus:'-',NumpadAdd:'Num +',NumpadSubtract:'Num -',ShiftLeft:'Shift',ShiftRight:'Shift direito'}[c]||c.replace(/^Key|^Digit/,''));
export class Entrada{
  constructor(app){this.app=app;this.k=new Set();this.u=0;this.ace=0;this.fre=0;this.seg=0;this.lado=0;this.gp=null;this.gpAnt=[];
    addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.code!=='Escape')return;if(this.captura){e.preventDefault();this.captura(e.code);this.captura=null;return}
      if(app.emPista&&(e.code==='Space'||e.code==='Tab'&&!app.nomeTela||e.code.startsWith('Arrow')))e.preventDefault();if(e.repeat||e.ctrlKey&&!app.dois?.on||e.metaKey||e.altKey)return;if(app.dois?.on&&!app.nomeTela){if(e.code==='Escape')return app.acao('menu');if(app.pausa)return;e.preventDefault();this.k.add(e.code);return app.dois.tecla(e.code)}if(app.toqueBox(e.code)){e.preventDefault();return}if(app.vt&&app.teclaVt(e.code)){e.preventDefault();return}this.k.add(e.code);const a=this.acaoDe(e.code);if(a)app.acao(a);else if(app.emPista&&/^Digit[1-6]$/.test(e.code))app.camera(+e.code[5]-1)});
    addEventListener('keyup',e=>this.k.delete(e.code));addEventListener('blur',()=>this.k.clear())}
  teclas(a){return this.app.cfg.teclas?.[a]||ACOES[a][1]}
  acaoDe(c){for(const a in ACOES)if(this.teclas(a).includes(c))return a}
  ap(a){return this.teclas(a).some(c=>this.k.has(c))}
  leGamepad(){const g=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected);this.gp=g||null;if(!g)return;const b=g.buttons.map(x=>x.pressed),n=i=>b[i]&&!this.gpAnt[i];if(this.app.vt){for(const[i,c]of[[14,'ArrowLeft'],[15,'ArrowRight'],[0,'Enter'],[1,'Escape']])if(n(i))this.app.teclaVt(c);this.gpAnt=b;return}const M={10:'rebobina',0:'sobe',2:'desce',5:'sobe',4:'desce',3:this.app.cfg.asaMan?'asa':'modo',8:'camera',9:'pausa',12:'energia',13:'box',14:'pneu',15:this.app.sessao?.cat.ataquePot?'ataque':'mfd',11:'volta'};for(const i in M)if(n(+i)&&!((+i===0||+i===1)&&this.app.toqueBox('Space')))this.app.acao(M[i]);this.gpAnt=b}
  // lê os comandos do carro no modo manual
  dirige(dt,v){const g=this.gp;let alvo=(this.ap('dir')?1:0)-(this.ap('esq')?1:0),ace=this.ap('acelera')?1:0,fre=this.ap('freia')?1:0,an=false,ped=false,bo=this.ap('boost');
    if(g){const x=g.axes[0]||0,z=.09;if(Math.abs(x)>z){alvo=Math.sign(x)*Math.pow((Math.abs(x)-z)/(1-z),1.5);an=true}ace=Math.max(ace,g.buttons[7]?.value||0);fre=Math.max(fre,g.buttons[6]?.value||0);ped=(g.buttons[7]?.value||0)+(g.buttons[6]?.value||0)>.02;bo=bo||g.buttons[1]?.pressed}
    const q=this.app.tq?.le();let vb=1;if(q){vb=q.vb;if(q.u||q.an&&!alvo){alvo=q.u;an=q.an}ace=Math.max(ace,q.ace);fre=Math.max(fre,q.fre);bo=bo||q.boost}
    // seta ou tecla com ajuda: o toque curto corrige pouco, e segurar vira tudo
    if(!an&&alvo&&nivelDir(this.app.cfg)){this.seg=Math.sign(alvo)===this.lado?this.seg+dt:0;this.lado=Math.sign(alvo);alvo*=(.3+.7*clamp(this.seg/.55,0,1))}else if(!alvo)this.lado=0;
    if(an)this.u+=(alvo-this.u)*Math.min(1,dt*14);else{const ret=alvo===0||Math.sign(alvo)!==Math.sign(this.u);const r=(ret?5.5:2.6+1.4*clamp(1-v/70,0,1))*vb*dt;this.u+=clamp(alvo-this.u,-r,r)}
    this.ace+=clamp(ace-this.ace,-dt*9,dt*6);this.fre+=clamp(fre-this.fre,-dt*12,dt*7);return{u:this.u,ace:this.ace,fre:this.fre,boost:bo,ped}}
}
// quem só vira também não freia para o carro da frente nem no safety car: o freio automático cuida disso
function limite(S,a,v){const nt=S.neutra,fm=S.estado==='formacao';let m=fm?46:200;if(nt)m=Math.max(14,S.pf.v(a.s+v*.05+1,.95)*.6+4);
  for(const{b,g}of vizinhos(S,a)){if(g<1||g>90||b.trilho)continue;const u=Math.max(b.c.vx,0);if(nt||fm)m=Math.min(m,Math.max(0,u+(g-14)*.35));else if(Math.abs(b.d-a.d)<1.9&&v>u+1){const f=Math.max(0,g-6.5);m=Math.min(m,Math.sqrt(u*u+2*22*f)+1)}}return m}
// ajuda para virar: 0 desligada, 1 leve, 2 média, 3 forte
export const nivelDir=c=>c.ajudaDir?clamp(+c.dirAj||2,1,3):0;
// segue a curvatura da linha, alinha o carro com ela e segura na beirada; soltar o volante mantém o carro paralelo à pista
const AJ=[0,.35,.62,.9],AF=[1,.8,.6,.45],AL=[0,1.3,1.6,2.6]; // quanto da curva a ajuda faz, peso da mão da pessoa e força do alinhamento
function ajudaVirar(S,a,v,u,n){const P=S.pista,c=a.c;AV.on=false;AV.ay=0;AV.f=1;if(!n||v<9||a.trilho||Math.abs(a.d)>P.meia+3)return AV;
  const s=a.s+v*.12,lin=P.amostra(P.linha,s),th=P.dir(s)+Math.atan(P.amostra(P.dl,s)),bet=Math.atan2(c.vy,v),er=ang(c.th+bet-th);if(Math.abs(er)>1)return AV;
  const G=AJ[n],mao=1-Math.min(1,Math.abs(u))*.55,mx=c.ayMax(),e=a.d-lin;let ay=P.amostra(P.kl,s)*v*v*G-er*v*AL[n]*mao;
  if(!a.pedido&&n>1){if(n>2)ay-=clamp(e*.7,-2.4,2.4)*mao;const W=P.meia-1,x=a.d+Math.sin(ang(c.th+bet-P.dir(a.s)))*v*.55,q=x>W?x-W:x<-W?x+W:0;ay-=clamp(q*4.5,-.55*mx,.55*mx)*(n-1)*.5}
  AV.on=true;AV.f=AF[n];AV.ay=clamp(ay,-mx*1.02,mx*1.02);return AV}
const AV={on:false,ay:0,f:1};
// Transforma os comandos do jogador em volante, com três níveis de dirigibilidade
export function dirigirManual(app,S,a,dt){
  const c=a.c,v=Math.max(c.vx,0),E=app.entrada.dirige(dt,v),cfg=app.cfg,P=S.pista,dg=cfg.dirig;
  // largada automática: segura o acelerador depois das luzes, até a pessoa pisar em um pedal ou passarem 4 segundos
  if(cfg.largAuto&&S.tipo==='corrida'&&S.estado==='corrida'&&S.t-S.tVerde<4&&!a.pisou&&!a.trilho&&a.dist<250){if(E.fre>.1||E.ace>.9&&S.t-S.tVerde>.6)a.pisou=true;else E.ace=1}
  // acelerar sozinho vale com teclado, controle e toque: quem pisa no freio manda, e na largada livre o carro espera as luzes
  const soz=!!cfg.tqAce||!!app.toque&&cfg.tqDir==='lados';if(soz)E.ace=S.estado==='luzes'&&!cfg.travaLargada||E.fre>.1?0:1;
  c.autoMarcha=cfg.autoMarcha;c.abs=cfg.abs||dg==='arcade';c.tc=cfg.tc||dg==='arcade';let u=E.u;
  const lim=v<5?.42:Math.min(.42,Math.atan(S.cat.L*c.ayMax()/(v*v))+.085);
  const aj=ajudaVirar(S,a,v,u,nivelDir(cfg)),F=aj.f,topo=dg==='arcade'?1.1:1.02;if(aj.on)u=clamp(u*F+aj.ay/(c.ayMax()*topo),-1,1); // a ajuda acompanha a curva, e a pessoa corrige por cima
  const ayA=u*c.ayMax()*topo;const dA=v>8?c.volantePara(ayA):u*.42;const dS=u*lim*(dg==='sim'?1.02:1.12);
  let d=aj.on?dA*.85+dS*.15:dg==='arcade'?dA*.75+dS*.25:dg==='inter'?dA*.6+dS*.4:dS;const vel=S.cat.margem<.92;c.est=dg==='arcade'?(vel?1.8:1):dg==='inter'?(vel?1.2:.55):vel?1.2:.5;c.rAlvo=v>6?ayA/v:0;
  if(v>8)d-=(dg==='sim'?.03:.05)*(c.r-c.rAlvo); // o volante se alinha sozinho quando a traseira escapa
  c.cmd.dir=clamp(d,-.43,.43);let ace=E.ace,fre=E.fre;
  if(cfg.ajudaFreio&&!a.trilho){const vr=Math.min(S.pf.v(a.s+v*.08,c.gripGeral()*[.95,.92,.87,.85][nivelDir(cfg)]),soz?limite(S,a,v):999);if(v>vr*1.02){fre=Math.max(fre,clamp((v-vr)*.12,0,1));ace=0}}
  if(!E.ped&&v>4&&c.Mf){const m=c.massa; // tecla não tem meio pedal: sem ABS e sem controle de tração, o pé dosa sozinho perto do limite, mas ainda trava e patina em curva
    if(!c.abs&&fre>0){const g=Math.max(.45,1-.6*Math.pow(Math.min(1,Math.abs(c.ay)/c.ayMax()),2));fre=Math.min(fre,(c.Mf+c.Mr)*.88*g/S.cat.freio)}
    if(!c.tc&&ace>0){const pt=c.potencia(),F=Math.min((pt.ice+pt.el)/Math.max(v,6),m*(S.cat.tracaoTotal?17:15)),u2=Math.min(.94,Math.abs(c.ay)/c.ayMax()),L=(S.cat.tracaoTotal?c.Mf+c.Mr:c.Mr)*.82*Math.sqrt(1-u2*u2);if(F>L)ace=Math.min(ace,Math.max(.12,L/F))}}
  if(c.marcha>=1&&c.vx<1.2&&E.fre>.5&&E.ace<.1&&S.estado!=='luzes'){c.marcha=-1;c.tMarcha=.1}
  if(c.marcha===-1){const t=ace;ace=E.fre;fre=t;if(E.ace>.3&&c.vx>-1.5){c.marcha=1;c.tMarcha=0}}
  c.cmd.ace=ace;c.cmd.fre=fre;c.boost=E.boost&&c.bat>3e4&&c.vx>15?1:0;
  if(S.estado==='luzes'&&cfg.travaLargada){c.cmd.fre=1;c.cmd.ace=ace;c.vx=0;c.rpm+=((.35+.55*E.ace)*S.cat.rpm-c.rpm)*.1}
  if(a.fim&&S.estado==='final'){c.cmd.ace=Math.min(c.cmd.ace,.4)}
}
