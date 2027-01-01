// Ajuda para escolher o acerto do carro. Os números saem das mesmas contas da física (src/sim/carro.js).
const ITENS=[
  ['asaD','Asa dianteira','Menos','Mais','Mais asa na frente faz o carro virar melhor. Com pouca, ele sai de frente.'],
  ['asaT','Asa traseira','Menos','Mais','Mais asa atrás segura a traseira. Com pouca, ela escapa.'],
  ['susp','Suspensão','Mole','Dura','No 5 os pneus duram mais. Cada ponto para longe dele gasta 1,2% a mais.'],
  ['freio','Balanço de freio','Atrás','Frente','Para a frente, as rodas dianteiras travam mais fácil. Para trás, a traseira pode escapar na freada.'],
  ['marchas','Marchas','Curtas','Longas','Curtas chegam ao limite do motor antes do fim da reta. Longas deixam sobra para andar mais.']];
const lim=v=>Math.max(1,Math.min(10,v)),pc=v=>`${v>0?'+':v<0?'−':''}${Math.abs(v).toFixed(1).replace('.',',')}%`;
export const acertoEquipe=ev=>({asaD:ev.asaIdeal,asaT:ev.asaIdeal,susp:5,freio:5,marchas:5});
const PRONTOS={reta:['Mais reta','Menos asa: anda mais na reta e segura menos na curva'],equipe:['Da equipe','Ponto de partida certo para esta pista'],curva:['Mais curva','Mais asa: segura mais na curva e anda menos na reta']};
const pronto=(ev,k)=>{const e=acertoEquipe(ev),i=ev.asaIdeal;return k==='reta'?{...e,asaD:lim(i-2),asaT:lim(i-2),marchas:6}:k==='curva'?{...e,asaD:lim(i+2),asaT:lim(i+2)}:e};
const igual=(a,b)=>ITENS.every(([k])=>a[k]===b[k]);
export const ajusta=(ev,m)=>{for(const k in m)ev.acerto[k]=lim(m[k])};
export const aplicaPronto=(ev,k)=>ajusta(ev,pronto(ev,k));
// o que este acerto muda em relação ao da equipe
function efeitos(ev){const a=ev.acerto,m=(a.asaD+a.asaT)/2,i=ev.asaIdeal,ap=((1+.022*(m-5))/(1+.022*(i-5))-1)*100,ar=((1+.016*(m-5))/(1+.016*(i-5))-1)*100,eq=a.asaD-a.asaT,de=Math.abs(a.susp-5)*1.2;
  const b=(n,t,p,c='')=>`<div class="aef ${c}"><span>${n}</span><i><u style="${c==='eq'?`left:${p}%`:`width:${p}%`}"></u></i><b>${t}</b></div>`;
  return b('Segura na curva',Math.abs(ap)<.05?'igual ao da equipe':pc(ap)+' de apoio',8+(m-1)/9*92)+b('Anda na reta',Math.abs(ar)<.05?'igual ao da equipe':pc(ar)+' de ar contra',100-(m-1)/9*92)+b('Equilíbrio',!eq?'neutro':eq>0?eq>2?'traseira solta':'vira mais fácil':eq<-2?'sai de frente':'traseira mais presa',50+eq/9*46,'eq')+b('Gasto dos pneus',de?pc(de):'o menor possível',30+de*12)}
const conselho=ev=>ev.asaIdeal<=4?'Aqui as retas mandam: pouca asa.':ev.asaIdeal>=7?'Aqui as curvas mandam: bastante asa.':'Esta pista mistura retas e curvas: asa no meio.';
const prontos=ev=>Object.entries(PRONTOS).map(([k,[n,d]])=>`<button data-a="acPronto" data-v="${k}" aria-pressed="${igual(ev.acerto,pronto(ev,k))}"><b>${n}</b><span>${d}</span></button>`).join('');
export function blocoAcerto(ev,h){const e=acertoEquipe(ev),s=ev.sug;
  return`<h2>Acerto do carro</h2><p class="ds">${conselho(ev)} Na dúvida, use o acerto da equipe.</p><div class="como" id="ac-pr">${prontos(ev)}</div><div id="ac-ef">${efeitos(ev)}</div>
  <h3>O que o piloto achou</h3>${ev.opiniao?`<blockquote>${ev.opiniao.map(h).join(' ')}</blockquote>${s?`<div class="lb"><button class="bt sec" data-a="acSug">Fazer o que ele pediu: ${ITENS.filter(([k])=>k in s).map(([k,n])=>`${n.toLowerCase()} ${s[k]}`).join(', ')}</button></div>`:''}`:'<p class="nt">Corra um treino ou a classificação para ouvir o piloto.</p>'}
  <h3>Ajuste fino</h3>${ITENS.map(([k,n,a,b,d])=>`<div class="ac6" data-k="${k}"><div class="t"><span>${n}</span><b>${ev.acerto[k]}</b><small>equipe: ${e[k]}</small></div><div class="r"><button data-a="acPasso" data-v="${k}:-1" aria-label="${n}, menos 1">−</button><label><input type="range" min="1" max="10" step="1" value="${ev.acerto[k]}" data-m="ev.acerto.${k}" aria-label="${n}"><i style="left:calc(8px + (100% - 16px)*${(e[k]-1)/9})"></i><small>${a}</small><small>${b}</small></label><button data-a="acPasso" data-v="${k}:1" aria-label="${n}, mais 1">+</button></div><p>${d}</p></div>`).join('')}`}
// atualiza só os números, sem refazer a tela, para o dedo não perder o controle
export function pintaAcerto(ev){const g=s=>document.getElementById(s);if(!g('ac-ef'))return;g('ac-ef').innerHTML=efeitos(ev);for(const b of g('ac-pr').children)b.setAttribute('aria-pressed',igual(ev.acerto,pronto(ev,b.dataset.v)));for(const l of document.querySelectorAll('.ac6')){const v=ev.acerto[l.dataset.k];l.querySelector('.t b').textContent=v;l.querySelector('input').value=v}}
