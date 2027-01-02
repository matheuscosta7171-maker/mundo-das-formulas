// Som: gravações reais de motor, pneu e torcida, com uma camada gerada por código; vento, chuva, elétricos e avisos são só gerados
import {clamp} from '../sim/util.js';
import {SONS} from '../dados/sons.js';
import {DO_CARRO} from '../cena/cena.js';
export class Som{
  constructor(){this.on=false;this.vol=.6;this.junto=true}
  // chamado em todo toque e tecla: o iPhone só libera o som durante um toque, e suspende de novo quando o jogo sai da tela
  liga(){if(this.on){const A=this.A;if(A.state!=='running'){A.resume?.().catch(()=>{});clearTimeout(this.tr);this.tr=setTimeout(()=>{if(this.A===A&&A.state!=='running')this.morto=true},1500);if(this.morto){this.morto=false;try{A.close()}catch{}this.on=false;this.rPneu=this.rPovo=null}else return}else{this.morto=false;return}}
    this._silencioso();try{const A=this.A=new (window.AudioContext||window.webkitAudioContext)();this.on=true;const m=this.m=A.createGain();m.gain.value=this.vol;const cp=A.createDynamicsCompressor();m.connect(cp);cp.connect(A.destination);
    const n=A.sampleRate*2,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.rb=b;
    this.v=[0,1,2,3].map(()=>this._motor());const ru=(t,f,q)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;const F=A.createBiquadFilter();F.type=t;F.frequency.value=f;F.Q.value=q;const g=A.createGain();g.gain.value=0;s.connect(F);F.connect(g);g.connect(m);s.start();return{F,g}};
    this.vento=ru('bandpass',500,.4);this.pneu=ru('bandpass',1150,3.5);this.chuva=ru('highpass',2400,.2);this.povo=ru('bandpass',620,.8);this.zeb=ru('lowpass',160,1);this._grav()}catch(e){this.on=false}}
  // junto: a música de outro aplicativo continua tocando, e no iPhone o jogo obedece à chave de silencioso. Sem isso, o jogo toma o som do aparelho só para ele
  musica(v){v=!!v;if(this.junto===v)return;this.junto=v;if(v&&this.mudo){this.mudo.pause();this.mudo=null}if(this.on)this._silencioso()}
  _silencioso(){try{if(navigator.audioSession){navigator.audioSession.type=this.junto?'ambient':'playback';return}}catch{}
    if(this.junto||this.mudo||!(/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1))return;const n=8000,u=new Uint8Array(44+n),d=new DataView(u.buffer),t=(o,s)=>[...s].forEach((c,i)=>u[o+i]=c.charCodeAt(0));t(0,'RIFF');d.setUint32(4,36+n,true);t(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);t(36,'data');d.setUint32(40,n,true);u.fill(128,44);
    const a=this.mudo=document.createElement('audio');a.setAttribute('playsinline','');a.loop=true;a.src=URL.createObjectURL(new Blob([u],{type:'audio/wav'}));a.play().catch(()=>{this.mudo=null})}
  // decodifica as gravações; até ficarem prontas, ou se o navegador recusar, vale o som gerado
  async _grav(){this.G={};for(const k in SONS)try{const t=atob(SONS[k].b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);this.G[k]=await new Promise((ok,no)=>{const p=this.A.decodeAudioData(u.buffer,ok,no);p?.catch?.(no)})}catch{}
    for(const[k,n]of[['pneu','rPneu'],['povo','rPovo']])if(this.G[k]){const g=this.A.createGain();g.gain.value=0;g.connect(this.m);this[n]={g,s:this._laco(k,g)}}}
  // o arquivo tem 50 ms de sobra em cada ponta: o laço fica inteiro mesmo com o silêncio que o MP3 põe no começo
  _laco(k,d){const s=this.A.createBufferSource();s.buffer=this.G[k];s.loop=true;s.loopStart=.05;s.loopEnd=.05+SONS[k].L;s.connect(d);s.start(0,.05+Math.random()*SONS[k].L*.9);return s}
  _voz(v,k){if(v.rk===k||k&&!this.G?.[k])return;if(v.rs){try{v.rs.stop()}catch{}v.rs.disconnect();v.rs=null}v.rk=k;if(k)v.rs=this._laco(k,v.rg)}
  _motor(){const A=this.A,sh=A.createWaveShaper(),c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*2.4)}sh.curve=c;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2500;f.Q.value=.8;const g=A.createGain();g.gain.value=0;const pn=A.createStereoPanner();
    const o=[['sawtooth',.5,.5],['sawtooth',1,.42],['square',.25,.16],['triangle',2,.2]].map(([t,k,v])=>{const o=A.createOscillator(),q=A.createGain();o.type=t;q.gain.value=v;o.connect(q);q.connect(sh);o.start();return{o,q,k,v}});const rg=A.createGain();rg.gain.value=2.1;rg.connect(f);sh.connect(f);f.connect(g);g.connect(pn);pn.connect(this.m);return{o,f,g,pn,rg}}
  volume(v){this.vol=v;if(this.on)this.m.gain.value=v}
  cala(){if(!this.on)return;const t=this.A.currentTime;for(const v of this.v)v.g.gain.setTargetAtTime(0,t,.05);for(const k of['vento','pneu','chuva','povo','zeb','rPneu','rPovo'])this[k]?.g.gain.setTargetAtTime(0,t,.05)}
  passo(S,cena,foco,vel){if(!this.on||!S)return;if(this.A.state!=='running')this.A.resume?.().catch(()=>{});const t=this.A.currentTime,cam=cena.cam.position,dentro=cena.modo!=='perseg'&&DO_CARRO.includes(cena.modo),P=S.pista;
    const L=S.comps.filter(a=>!a.fora&&!a.garagem&&!a.recolhido).map(a=>({a,d:Math.hypot(a.c.x-cam.x,a.c.z-cam.z)+(Math.abs(P.y[a.idx]-cam.y))})).sort((p,q)=>p.d-q.d);const f=L.findIndex(q=>q.a===foco);if(f>0&&DO_CARRO.includes(cena.modo)){const x=L.splice(f,1)[0];L.unshift(x)}
    const cat=S.cat;for(let i=0;i<4;i++){const v=this.v[i],q=L[i];if(!q||q.d>420){v.g.gain.setTargetAtTime(0,t,.08);continue}const c=q.a.c,a=q.a;
      const vrel=(()=>{const co=Math.cos(c.th),si=Math.sin(c.th);const dx=c.x-cam.x,dz=c.z-cam.z,D=Math.max(4,q.d);if(DO_CARRO.includes(cena.modo)&&a===foco)return 0;return(c.vx*co*dx+c.vx*si*dz)/D-(DO_CARRO.includes(cena.modo)&&foco?foco.c.vx*(Math.cos(foco.c.th)*dx+Math.sin(foco.c.th)*dz)/D:0)})();const dop=clamp(340/(340+vrel),.72,1.4);
      let f0=cat.eletrico?180+c.vx*17:c.rpm/60*(cat.cil/2);f0*=dop;const ace=c.cmd.ace,rk=cat.eletrico?null:cat.cil>=8?'v10':'v6';this._voz(v,rk);const re=v.rs?.32:1;if(v.rs)v.rs.playbackRate.setTargetAtTime(clamp(f0/SONS[rk].f,.3,3.4),t,.025);for(const o of v.o){o.o.frequency.setTargetAtTime(f0*o.k,t,.025);o.q.gain.setTargetAtTime(cat.eletrico?(o.k===1?.22:o.k===2?.3:.02):o.v*re,t,.05)}
      v.f.frequency.setTargetAtTime((dentro&&a===foco?1500:2300)+ace*2600-q.d*4<300?300:(dentro&&a===foco?1500:2300)+ace*2600-q.d*4,t,.05);const g=(cat.eletrico?.36:.48)*(.45+.55*ace)/(1+(q.d/ (a===foco?26:20))**1.35)*(i?0.8:1);v.g.gain.setTargetAtTime(vel>2?g*.45:g,t,.04);
      const r=new Float32Array([0]);const e=cena.cam.matrixWorld.elements;const dx=c.x-cam.x,dz=c.z-cam.z;v.pn.pan.setTargetAtTime(clamp((dx*e[0]+dz*e[2])/Math.max(8,q.d),-1,1)*.8,t,.05)}
    const c=foco?.c,ab=c&&DO_CARRO.includes(cena.modo);this.vento.g.gain.setTargetAtTime(ab?Math.min(.16,(c.vx/90)**2*.14):.01,t,.1);this.vento.F.frequency.setTargetAtTime(ab?350+c.vx*9:300,t,.1);
    const d=c?Math.max(c.derrapa-.1,0)*1.8+c.trava*.5+c.patina*.35:0;const pn=ab&&S.clima.agua<.3?clamp(d,0,.13):0;this.pneu.g.gain.setTargetAtTime(this.rPneu?pn*.25:pn,t,.05);if(this.rPneu){this.rPneu.g.gain.setTargetAtTime(pn*1.5,t,.05);this.rPneu.s.playbackRate.setTargetAtTime(clamp(.82+(c?.vx||0)/260,.82,1.15),t,.1)};this.zeb.g.gain.setTargetAtTime(ab&&(foco.naZebra||Math.abs(foco.d)>P.meia+1)&&c.vx>10?.5:0,t,.03);
    this.chuva.g.gain.setTargetAtTime(S.clima.chuva*.1,t,.4);const pov=cena.pista?.trechosArq?.length?cena.pista.trechosArq.reduce((m,k)=>{const i=((k.a+k.b)>>1)%P.N,j=(i+P.N)%P.N;return Math.min(m,Math.hypot(P.x[j]-cam.x,P.z[j]-cam.z))},999):999;const pq=clamp(.05-pov*.0002,0,.05)*(this.fest>t?3:1);this.povo.g.gain.setTargetAtTime(this.rPovo?pq*.4:pq,t,.5);this.rPovo?.g.gain.setTargetAtTime(pq*1.7,t,.5)}
  bip(f=880,d=.12,v=.2){if(!this.on)return;const A=this.A,o=A.createOscillator(),g=A.createGain();o.frequency.value=f;g.gain.value=v;g.gain.setTargetAtTime(0,A.currentTime+d*.6,d*.2);o.connect(g);g.connect(this.m);o.start();o.stop(A.currentTime+d*2)}
  pancada(f){if(!this.on)return;const A=this.A,s=A.createBufferSource(),g=A.createGain(),q=A.createBiquadFilter();s.buffer=this.rb;q.type='lowpass';q.frequency.value=500+f*60;g.gain.value=clamp(f*.05,.05,.6);g.gain.setTargetAtTime(0,A.currentTime+.05,.09);s.connect(q);q.connect(g);g.connect(this.m);s.start(0,Math.random());s.stop(A.currentTime+.6)}
  // no pódio a corrida está parada, então a torcida entra direto
  festa(){if(!this.on)return;const t=this.A.currentTime;this.fest=t+8}
  podio(on){if(this.on&&this.rPovo)this.rPovo.g.gain.setTargetAtTime(on?.22:0,this.A.currentTime,on?.4:.8)}
  fala(txt){if(!('speechSynthesis' in window))return;const u=new SpeechSynthesisUtterance(txt);u.lang='pt-BR';u.rate=1.12;u.volume=Math.min(1,this.vol+.2);const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('pt'));if(v)u.voice=v;if(speechSynthesis.pending)speechSynthesis.cancel();speechSynthesis.speak(u)}
}
