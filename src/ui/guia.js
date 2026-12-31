// Corrida guiada: um instrutor acompanha as primeiras voltas e só passa adiante quando a pessoa faz o que foi pedido
import {h} from './hud.js';
import {nomeTecla} from './entrada.js';
const PASSOS=['largar','virar','frear','energia','boxPede','boxEntra','boxTroca','fim'],TIT={largar:'Largada',virar:'Volante',frear:'Frenagem',energia:'Energia extra',boxPede:'Pedir a parada',boxEntra:'Entrar nos boxes',boxTroca:'Troca de pneus',fim:'Até a bandeirada'};
export class Guia{
  constructor(app,raiz){this.app=app;this.r=raiz;this.S=null}
  get on(){return this.app.ev?.tipo==='guia'&&this.S===this.app.sessao}
  nova(S){this.S=this.app.ev?.tipo==='guia'?S:null;this.i=0;this.t=0;this.boas=0;this.freadas=0;this.zona=null;this.bo=0;this.html='';this.nota='';this.notaT=0;this.r.hidden=true;document.body.classList.toggle('guiando',!!this.S)}
  some(){document.body.classList.remove('guiando');this.r.hidden=true;this.html=''}
  tecla(a){const A=this.app;if(A.toque)return`<b>${{acelera:'Acelera',freia:'Freio',boost:'Extra',box:'Box'}[a]}</b>`;if(A.entrada.gp)return`<b>${{acelera:'RT',freia:'LT',boost:'B',box:'direcional para baixo'}[a]}</b>`;return`<kbd>${h(nomeTecla(A.entrada.teclas(a)[0]))}</kbd>`}
  diz(t){this.nota=t;this.notaT=2.6}
  // distância até o ponto de frear, ou 0 quando já é hora
  freia(S,a){const v=a.c.vx,g=a.c.gripGeral()*.93;let m=null;for(let d=8;d<v*3.2;d+=6){const u=S.pf.v(a.s+d,g);if(u<v-4){const x=d-(v*v-u*u)/(2*(16+v*.28))-v*.22;if(m==null||x<m)m=x}}return m}
  texto(S,a){const k=PASSOS[this.i],A=this.app,t=x=>this.tecla(x),P=S.pista;
    if(k==='largar'&&A.toque&&A.tq.soz())return S.estado==='luzes'?'Espere as cinco luzes vermelhas apagarem. O carro acelera sozinho.':'O carro acelera sozinho. Cuide da direção!';
    if(k==='largar')return S.estado==='luzes'?`Espere as cinco luzes vermelhas apagarem e então segure ${t('acelera')}.`:`Segure ${t('acelera')}!`;
    if(k==='virar')return`${A.toque?A.cfg.tqDir==='botoes'?'Use as setas da tela para virar.':A.cfg.tqDir==='volante'?'Segure o volante da tela e gire com o dedo.':A.cfg.tqDir==='lados'?'Segure o lado esquerdo ou o direito da tela para virar.':A.cfg.tqDir==='inclina'?'Gire o aparelho como um volante para virar.':'Encoste o dedo no lado esquerdo da tela e arraste para virar.':A.entrada.gp?'Vire com o analógico esquerdo.':`Vire com ${h(nomeTecla(A.entrada.teclas('esq')[0]))} e ${h(nomeTecla(A.entrada.teclas('dir')[0]))}, ou com as setas.`} Siga a faixa pintada no asfalto.`;
    if(k==='frear'){const m=this.freia(S,a);return m!=null&&m<=6&&a.c.vx>22?`<strong>Freie agora!</strong> Segure ${t('freia')} em linha reta e solte ao entrar na curva.`:`Quando a faixa ficar vermelha, solte o acelerador e segure ${t('freia')}. ${m!=null&&m<220&&a.c.vx>22?`Próxima freada em ${Math.round(m/10)*10} m.`:''}`}
    if(k==='energia')return`Na reta, segure ${t('boost')} para gastar a bateria e ganhar velocidade. Ela recarrega quando você freia.`;
    if(k==='boxPede')return`Hora de trocar os pneus. Aperte ${t('box')} para avisar a equipe.`;
    if(k==='boxEntra'){const d=(P.box.ini-P.sRel(a.s)+P.L)%P.L,l=(P.box.lado>0)?'direita':'esquerda';return d<700?`<strong>A entrada dos boxes está a ${Math.round(d/10)*10} m, à ${l}.</strong> Reduza e entre na faixa.`:d>P.L-(P.box.mIni-P.box.ini+P.L)%P.L-5?`<strong>Entre na faixa dos boxes, à ${l}!</strong>`:`Complete a volta. A entrada dos boxes fica à ${l}, antes da linha de chegada.`}
    if(k==='boxTroca')return a.trilho?.fase==='para'?`<strong>${A.toque?'Toque na tela':A.entrada.gp?'Aperte Espaço':'Aperte Espaço'} bem rápido</strong> para os mecânicos trocarem os pneus mais depressa.`:'O limitador de velocidade é automático. Prepare-se para a troca.';
    return`Muito bem! Agora é com você: ultrapasse quem conseguir até a bandeirada.`}
  feito(S,a,dt){const k=PASSOS[this.i],P=S.pista;
    if(k==='largar')return S.estado==='corrida'&&a.c.vx>25;
    if(k==='virar'){if(Math.abs(a.d)<P.meia+1&&a.c.vx>12)this.vd=(this.vd||0)+a.c.vx*dt;return this.vd>380}
    if(k==='frear')return this.boas>=3;
    if(k==='energia'){if(a.c.boost)this.bo+=dt;return this.bo>1.6}
    if(k==='boxPede')return!!a.pedido||!!a.trilho;
    if(k==='boxEntra'){if(!a.pedido&&!a.trilho){this.i--;return false}return!!a.trilho}
    if(k==='boxTroca')return!a.trilho&&a.paradas.length>0;
    return false}
  _freadas(S,a){const v0=S.pf.v(a.s,.95),v1=S.pf.v(a.s+a.c.vx*.9+8,.95);if(!this.zona&&v0-v1>9&&a.c.vx>25)this.zona={fre:0,fora:0};const z=this.zona;if(!z)return;z.fre=Math.max(z.fre,a.c.cmd.fre);if(Math.abs(a.d)>S.pista.meia+1.2)z.fora=1;
    if(v1-v0>2||a.trilho){this.zona=null;if(a.trilho)return;this.freadas++;if(z.fora)this.diz('Passou do ponto. Na próxima, freie um pouco antes.');else if(z.fre>.2){this.boas++;if(PASSOS[this.i]==='frear')this.diz(this.boas>=3?'Ótima freada!':`Boa freada! ${this.boas} de 3.`)}}}
  passo(dt){if(!this.on)return;const S=this.S,a=S.meu,A=this.app;if(!a||a.fora||a.fim||A.nomeTela||A.pausa||a.modo!=='manual'&&!a.trilho){if(!this.r.hidden)this.r.hidden=true;return}
    if(S.estado==='corrida')this._freadas(S,a);
    const k0=this.i,rest=S.voltas-a.voltas;if(this.feito(S,a,dt)){this.i++;A.som.bip(880,.1,.12);if(!this.notaT)this.diz('Isso!')}
    // a parada precisa caber na corrida: não deixa um passo travar os outros
    if(this.i<3&&a.voltas>=1&&PASSOS[this.i]!=='frear')this.i=2;if(this.i<4&&a.voltas>=2)this.i=4;if(rest<=1&&this.i>=4&&this.i<6&&!a.trilho)this.i=7;if(this.i!==k0)this.t=0;this.t+=dt;if(this.notaT>0){this.notaT-=dt;if(this.notaT<=0)this.nota=''}
    const k=PASSOS[this.i];if(k==='fim'&&this.t>9){this.r.hidden=true;return}
    const t=`<header>${PASSOS.map((_,i)=>`<i class="${i<this.i?'ok':i===this.i?'at':''}"></i>`).join('')}<b>${TIT[k]}</b></header><p>${this.texto(S,a)}</p>${this.nota?`<em>${this.nota}</em>`:''}`;if(t!==this.html){this.html=t;this.r.innerHTML=t}this.r.classList.toggle('lz',S.estado==='luzes');if(this.r.hidden)this.r.hidden=false}
  resumo(){return`<p>Você acertou ${this.boas} de ${this.freadas} freadas${this.bo>1.6?', usou a energia extra':''}${this.S?.meu?.paradas.length?' e fez a parada nos boxes':''}.</p>`}
}
export const telaGuia=A=>`<div class="guia0"><h1>Quer um instrutor na primeira corrida?</h1><p>São quatro voltas em Interlagos, com poucos carros e sem punições. Ele ensina a largar, frear, usar a energia extra e parar nos boxes. No fim, o jogo ajusta a dificuldade ao seu ritmo.</p><div class="lb"><button class="bt pri" data-a="guiaVai">Fazer a corrida guiada</button><button class="bt sec" data-a="guiaPula">${A.evPend?'Ir direto para a minha corrida':'Voltar'}</button></div></div>`;
