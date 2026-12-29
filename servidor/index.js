// Servidor do jogo: contas e progresso em /api/*. O jogo em si é servido direto pelo Cloudflare.
import {js,mesmaOrigem,cookie,cracha,LIMPA} from './comum.js';
export {Conta} from './conta.js';
export {Central} from './central.js';
const EM=/^[^\s@]{1,64}@[^\s@]{1,80}\.[^\s@]{2,20}$/,MAX=8e6;
const corpo=async r=>+r.headers.get('content-length')>5000?null:r.json().catch(()=>null),email=x=>String(x||'').trim().toLowerCase(),senhaOk=s=>typeof s==='string'&&s.length>=8&&s.length<=72;
const conta=(env,id)=>env.CONTA.get(env.CONTA.idFromName(id)),central=env=>env.CENTRAL.get(env.CENTRAL.idFromName('central'));
const quem=async(q,env)=>{const c=cracha(q);if(!c)return null;const s=conta(env,c.uid),u=await s.quem(c.t);return u?{...u,id:c.uid,s,t:c.t}:null};
const abre=async(env,u,mais={})=>js({u,...mais},200,{'set-cookie':cookie(u.id,await conta(env,u.id).entra(u.email))});
const com=f=>async(q,env,ip)=>{const u=await quem(q,env);return u?f(q,env,u,ip):js({e:'login'},401)};
const R={
  'GET eu':com((q,env,u)=>js({u:{id:u.id,email:u.email}})),
  'POST criar':async(q,env,ip)=>{const c=await corpo(q),em=email(c?.em);if(!EM.test(em)||!senhaOk(c.sn))return js({e:'dados'},400);const r=await central(env).cria(em,c.sn,ip);return r.e?js(r,r.e==='existe'?409:429):abre(env,r.u,{cod:r.cod})},
  'POST entrar':async(q,env,ip)=>{const c=await corpo(q),em=email(c?.em);if(!EM.test(em)||typeof c.sn!=='string'||!c.sn||c.sn.length>72)return js({e:'dados'},400);const r=await central(env).entra(em,c.sn,ip);return r.e?js(r,r.e==='muitas'?429:401):abre(env,r.u)},
  'POST recuperar':async(q,env,ip)=>{const c=await corpo(q),em=email(c?.em);if(!EM.test(em)||!senhaOk(c.sn)||typeof c.cod!=='string'||c.cod.length>40)return js({e:'dados'},400);const r=await central(env).recupera(em,c.cod,c.sn,ip);if(r.e)return js(r,r.e==='muitas'?429:401);await conta(env,r.u.id).saiTudo();return abre(env,r.u,{cod:r.cod})},
  'POST codigo':com(async(q,env,u)=>js({cod:await central(env).codigo(u.id)})),
  'POST sair':async(q,env)=>{const u=await quem(q,env);if(u)await u.s.sai(u.t);return js({ok:1},200,{'set-cookie':LIMPA})},
  // apagar a conta pede a senha de novo
  'POST apagar':com(async(q,env,u,ip)=>{const c=await corpo(q);if(typeof c?.sn!=='string'||c.sn.length>72)return js({e:'dados'},400);const r=await central(env).entra(u.email,c.sn,ip);if(r.e)return js(r,r.e==='muitas'?429:401);await central(env).apaga(u.id);await u.s.apagaTudo();return js({ok:1},200,{'set-cookie':LIMPA})}),
  'GET estado':com(async(q,env,u)=>js({...await u.s.estado(),u:{id:u.id,email:u.email}})),
  'GET save':com(async(q,env,u)=>{const r=await u.s.pega(new URL(q.url).searchParams.get('qual')==='antes'?'antes':'atual');return r?new Response(r.b,{headers:{'content-type':'application/octet-stream','cache-control':'private, no-store','x-ficha':encodeURIComponent(JSON.stringify(r.f))}}):js({e:'nao'},404)}),
  'PUT save':com(async(q,env,u)=>{const p=new URL(q.url).searchParams,base=p.get('base')||'',r=(()=>{try{return decodeURIComponent(q.headers.get('x-resumo')||'').slice(0,200)}catch{return''}})();if(!/^[a-z2-7]{0,12}$/.test(base))return js({e:'dados'},400);if(+q.headers.get('content-length')>MAX)return js({e:'tamanho'},413);const b=await q.arrayBuffer();if(!b.byteLength||b.byteLength>MAX)return js({e:'tamanho'},413);const o=await u.s.guarda({base,r,z:p.get('z')==='1'?1:0},b,p.get('reserva')==='1',p.get('troca')==='1');return js(o,o.e?409:200)})
};
export default{async fetch(q,env){const p=new URL(q.url).pathname;if(!p.startsWith('/api/'))return env.SITE.fetch(q);if(q.method!=='GET'&&!mesmaOrigem(q))return js({e:'origem'},403);
  try{const f=R[q.method+' '+p.slice(5)];return f?await f(q,env,q.headers.get('cf-connecting-ip')||''):js({e:'nao'},404)}catch(e){console.error(p,e?.message);return js({e:'servidor'},503)}}};
