export const js=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'private, no-store',...h}});
export const mesmaOrigem=r=>{try{return new URL(r.headers.get('origin')).host===new URL(r.url).host}catch{return false}};
export const novoId=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'abcdefghijklmnopqrstuvwxyz234567'[x&31]).join('');
// o crachá é "conta.segredo"; o servidor guarda só o resumo do segredo
export const cookie=(id,t)=>`mdf=${id}.${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`;
export const LIMPA='mdf=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
export const cracha=r=>{const m=/(?:^|;\s*)mdf=([a-z2-7]{20})\.([a-z2-7]{40})(?:;|$)/.exec(r.headers.get('cookie')||'');return m&&{uid:m[1],t:m[2]}};
export const resumo=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
