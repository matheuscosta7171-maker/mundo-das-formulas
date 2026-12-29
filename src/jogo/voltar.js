// Voltar no tempo: guarda o estado da sessão a cada meio segundo e devolve tudo no lugar.
// Cada objeto é restaurado nele mesmo, então as referências do resto do jogo continuam valendo.
const FIXO=new Set(['pista','cat','pf','o','manual','piloto','equipe','perf','porId','vagas','setores','zonaAtq','regras']);
const PASSO=.5,MAX=24;
function tira(raiz){const visto=new Map(),fila=[raiz];while(fila.length){const o=fila.pop();if(visto.has(o))continue;
    if(ArrayBuffer.isView(o)){visto.set(o,o.slice());continue}if(o instanceof Set){visto.set(o,new Set(o));continue}if(o instanceof Map){visto.set(o,new Map(o));continue}
    if(Array.isArray(o)){visto.set(o,o.slice());for(const v of o)if(v&&typeof v==='object')fila.push(v);continue}
    const c={};for(const k of Object.keys(o)){if(FIXO.has(k)||o===raiz&&(k==='eventos'))continue;const v=o[k];c[k]=v;if(v&&typeof v==='object')fila.push(v)}visto.set(o,c)}return visto}
function poe(f){for(const[o,c]of f){if(ArrayBuffer.isView(o)){o.set(c);continue}if(o instanceof Set||o instanceof Map){o.clear();if(o instanceof Set)for(const v of c)o.add(v);else for(const[k,v]of c)o.set(k,v);continue}
    if(Array.isArray(o)){o.length=0;for(let i=0;i<c.length;i++)if(i in c)o[i]=c[i];o.length=c.length;continue}
    for(const k of Object.keys(o))if(!FIXO.has(k)&&!(k in c)&&k!=='eventos')delete o[k];for(const k in c)o[k]=c[k]}}
export class VoltarNoTempo{
  constructor(S){this.S=S;this.q=[];this.prox=S.t}
  passo(){const S=this.S;if(S.t<this.prox||S.estado!=='corrida')return;this.prox=S.t+PASSO;this.q.push({t:S.t,f:tira(S)});if(this.q.length>MAX)this.q.shift()}
  get tem(){return this.q.length>2}
  abre(){this.agora={t:this.S.t,f:tira(this.S)};this.i=Math.max(0,this.q.length-7);this.mostra()}
  move(d){this.i=Math.max(0,Math.min(this.q.length-1,this.i+d));this.mostra()}
  mostra(){this._poe(this.q[this.i])}
  get atras(){return this.agora.t-this.q[this.i].t}
  _poe(x){poe(x.f);this.S.eventos.length=0;for(const a of this.S.comps)a.salto=true}
  confirma(){this.mostra();this.q.length=this.i+1;this.prox=this.S.t+PASSO;this.agora=null}
  cancela(){this._poe(this.agora);this.agora=null}
}
