// uma só: lista de contas (e-mail e senha embaralhada) e limite de tentativas
import {DurableObject} from 'cloudflare:workers';
import {scrypt,randomBytes,timingSafeEqual} from 'node:crypto';
import {novoId} from './comum.js';
const emb=(s,sal)=>new Promise((ok,no)=>scrypt(s.normalize('NFKC'),sal,32,{N:16384,r:8,p:5,maxmem:64e6},(e,k)=>e?no(e):ok(k.toString('hex'))));
const igual=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex')),limpa=c=>String(c).toLowerCase().replace(/[^a-z2-7]/g,''),sal=()=>randomBytes(16).toString('hex');
export class Central extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.q=ctx.storage.sql;this.T=new Map();this.q.exec('CREATE TABLE IF NOT EXISTS us (em TEXT PRIMARY KEY, id TEXT, sal TEXT, h TEXT, rs TEXT, rh TEXT, cri INTEGER) WITHOUT ROWID')}
  de(em){return this.q.exec('SELECT * FROM us WHERE em = ?',em).toArray()[0]}
  // tentativas dos últimos 15 minutos: 10 por e-mail e 40 por conexão
  pode(k,ip){const t=Date.now();if(this.T.size>5000)for(const[a,b]of this.T)if(b.t<t)this.T.delete(a);for(const[a,mx]of[[k,10],['ip:'+ip,40]]){if(a==='ip:')continue;let o=this.T.get(a);if(!o||o.t<t)this.T.set(a,o={n:0,t:t+9e5});if(++o.n>mx)return false}return true}
  novoCod(){const c=novoId(16);return[c.toUpperCase().replace(/(.{4})(?=.)/g,'$1-'),c]}
  async cria(em,sn,ip){if(!this.pode('c:'+ip,ip))return{e:'muitas'};if(this.de(em))return{e:'existe'};const[cod,c]=this.novoCod(),s=sal(),rs=sal(),h=await emb(sn,s),rh=await emb(c,rs);if(this.de(em))return{e:'existe'};const id=novoId(20);this.q.exec('INSERT INTO us VALUES (?, ?, ?, ?, ?, ?, ?)',em,id,s,h,rs,rh,Date.now());return{u:{id,email:em},cod}}
  // e-mail sem conta e senha errada recebem a mesma resposta e gastam o mesmo tempo
  async entra(em,sn,ip){if(!this.pode('e:'+em,ip))return{e:'muitas'};const u=this.de(em),h=await emb(sn,u?.sal||'0'.repeat(32));if(!u||!igual(h,u.h))return{e:'senha'};this.T.delete('e:'+em);return{u:{id:u.id,email:u.em}}}
  async codigo(id){const[cod,c]=this.novoCod(),rs=sal();this.q.exec('UPDATE us SET rs = ?, rh = ? WHERE id = ?',rs,await emb(c,rs),id);return cod}
  async recupera(em,cod,sn,ip){if(!this.pode('r:'+em,ip))return{e:'muitas'};const u=this.de(em),h=await emb(limpa(cod),u?.rs||'0'.repeat(32));if(!u||!igual(h,u.rh))return{e:'codigo'};const s=sal();this.q.exec('UPDATE us SET sal = ?, h = ? WHERE em = ?',s,await emb(sn,s),em);this.T.delete('e:'+em);return{u:{id:u.id,email:u.em},cod:await this.codigo(u.id)}}
  apaga(id){this.q.exec('DELETE FROM us WHERE id = ?',id)}
}
