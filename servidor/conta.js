// uma por pessoa: aparelhos com login aberto e o progresso do jogo, com a versão anterior guardada
import {DurableObject} from 'cloudflare:workers';
import {novoId,resumo} from './comum.js';
const PED=1.5e6,ANO=365*864e5;
export class Conta extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.q=ctx.storage.sql;this.ha=this.q.exec("SELECT 1 FROM sqlite_master WHERE name = 'eu'").toArray().length>0}
  tab(){if(this.ha)return;this.ha=true;for(const s of['eu (k TEXT PRIMARY KEY, v TEXT) WITHOUT ROWID','sess (h TEXT PRIMARY KEY, em INTEGER) WITHOUT ROWID','partes (v TEXT, p INTEGER, b BLOB, PRIMARY KEY (v, p))'])this.q.exec('CREATE TABLE IF NOT EXISTS '+s)}
  le(k){const r=this.q.exec('SELECT v FROM eu WHERE k = ?',k).toArray()[0];return r?JSON.parse(r.v):null}
  poe(k,v){v==null?this.q.exec('DELETE FROM eu WHERE k = ?',k):this.q.exec('INSERT OR REPLACE INTO eu VALUES (?, ?)',k,JSON.stringify(v))}
  async entra(email){this.tab();const t=novoId(40),h=await resumo(t);this.poe('u',{email});this.q.exec('DELETE FROM sess WHERE em < ?',Date.now()-ANO);this.q.exec('INSERT INTO sess VALUES (?, ?)',h,Date.now());this.q.exec('DELETE FROM sess WHERE h NOT IN (SELECT h FROM sess ORDER BY em DESC LIMIT 30)');return t}
  async quem(t){if(!this.ha)return null;const h=await resumo(t),r=this.q.exec('SELECT em FROM sess WHERE h = ?',h).toArray()[0];return!r||r.em<Date.now()-ANO?null:this.le('u')}
  async sai(t){if(this.ha)this.q.exec('DELETE FROM sess WHERE h = ?',await resumo(t))}
  saiTudo(){if(this.ha)this.q.exec('DELETE FROM sess')}
  async apagaTudo(){await this.ctx.storage.deleteAll();this.ha=false}
  // fichas: {v, em, r (resumo para mostrar), n (pedaços), z (comprimido)}
  estado(){return{a:this.le('atual'),b:this.le('antes')}}
  guarda({base,r,z},b,reserva,troca){const a=this.le('atual');if(!reserva&&(a?.v||'')!==base)return{e:'conflito',a};
    const v=novoId(12),n=Math.max(1,Math.ceil(b.byteLength/PED)),f={v,em:Date.now(),r,n,z};
    this.ctx.storage.transactionSync(()=>{for(let p=0;p<n;p++)this.q.exec('INSERT INTO partes VALUES (?, ?, ?)',v,p,b.slice(p*PED,(p+1)*PED));if(reserva)this.poe('antes',f);else{
      // a versão anterior só é trocada uma vez por hora, para servir de volta se algo der errado
      const o=this.le('antes');if(a&&(troca||!o||a.em-o.em>36e5))this.poe('antes',a);this.poe('atual',f)}
      const fica=[this.le('atual')?.v||'',this.le('antes')?.v||''];this.q.exec('DELETE FROM partes WHERE v NOT IN (?, ?)',...fica)});
    return{ok:1,v,em:f.em}}
  pega(qual){const f=this.le(qual);if(!f)return null;const L=this.q.exec('SELECT b FROM partes WHERE v = ? ORDER BY p',f.v).toArray().map(x=>new Uint8Array(x.b)),o=new Uint8Array(L.reduce((s,x)=>s+x.length,0));let i=0;for(const x of L){o.set(x,i);i+=x.length}return{f,b:o.buffer}}
}
