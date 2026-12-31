// Calendário da temporada por mês e dia, com o fim de semana de cada corrida marcado
import * as M from '../jogo/mundo.js';
import {CATEGORIAS} from '../dados/categorias.js';
import {datas,MESES,diaMes,DIA} from '../jogo/datas.js';
import {tracado} from './arte.js';
import {marcaE} from './logo.js';
import {fotoH} from './telasH.js';
import {temporada} from '../jogo/arquivo.js';
import {h} from './hud.js';
import {seg} from './telas.js';
export const vistaCal=A=>({mes:A.cfg.calV!=='lista',bot:seg('calV',[['mes','Por mês'],['lista','Em lista']],A.cfg.calV||'mes')});
const cap=s=>s[0].toUpperCase()+s.slice(1),SEM=[['D','domingo'],['S','segunda'],['T','terça'],['Q','quarta'],['Q','quinta'],['S','sexta'],['S','sábado']];
// uma linha por corrida: as já feitas vêm do resultado, as que faltam vêm do calendário
function eventos(m,cat,ano){const at=ano===m.ano,X=temporada(m,cat,ano)?.r||[],L=[];
  if(!at&&X[0]?.dia){X.forEach((r,i)=>{const[d,q]=r.dia.split('/');L.push({t:Date.UTC(ano,q-1,+d),d:M.acharPista(m,r.pista),nome:r.nome,r,i,of:true})})}
  else{const T=m.temp[cat],ids=at?T.cal:X.filter(r=>!r.curta).map(r=>r.pista),D=datas(ids,cat,ano);let c=-1,cu=null;const feito=[];X.forEach((r,i)=>{if(r.curta)cu=i;else{feito[++c]={i,r,cu};cu=null}});
    ids.forEach((id,k)=>{const f=feito[k];L.push({t:D.t[k],of:D.of[k],d:M.acharPista(m,id),r:f?.r,i:f?.i,cu:f?.cu,curta:at&&!f&&M.ehCurta(m,cat,k),prox:at&&k===T.etapa})})}
  return L.map((e,k)=>({...e,n:k+1}))}
export function calMes(A,m,cat,ano){const L=eventos(m,cat,ano);if(!L.length)return'<p class="nt">Nenhuma corrida nesta temporada.</p>';const px=L.find(e=>e.prox),chave=t=>{const d=new Date(t);return d.getUTCFullYear()*12+d.getUTCMonth()},ks=[];for(let k=chave(L[0].t);k<=chave(L.at(-1).t);k++)ks.push(k);
  const eu=A.euId(),lk=(e,x,c='')=>e.r?`<button class="${c}" data-a="etapaH" data-v="${cat}|${ano}|${e.i}">${x}</button>`:`<div class="${c}">${x}</div>`;
  const mes=k=>{const a=k/12|0,q=k%12,p=new Date(Date.UTC(a,q,1)).getUTCDay(),n=new Date(Date.UTC(a,q+1,0)).getUTCDate(),E=L.filter(e=>chave(e.t)===k),dia=[];
    for(let d=1;d<=n;d++){const t=Date.UTC(a,q,d),c=L.find(e=>e.t===t),f=!c&&L.find(e=>t<e.t&&t>=e.t-2*DIA),cl=c?.r||f?.r?'ok':c?.prox||f?.prox?'at':'';dia.push(c?`<b class="gp ${cl}" title="${h(c.d?.nome||c.nome||'')}">${d}</b>`:`<i class="${f?'fs '+cl:''}">${d}</i>`)}
    return`<section class="mes${E.length?'':' vz'}${E.some(e=>e.prox)?' ag':''}"><h3>${cap(MESES[q])}${a!==ano||ks[0]/12|0!==ks.at(-1)/12|0?` <small>${a}</small>`:''}</h3><div class="dias" aria-hidden="true">${SEM.map(([s])=>`<em>${s}</em>`).join('')}${'<i></i>'.repeat(p)}${dia.join('')}</div>${E.map(e=>{const w=e.r?.ord[0],mi=e.r?.ord.findIndex(o=>o.id&&o.id===eu),d=new Date(e.t);return lk(e,`<time>${d.getUTCDate()}<small>${SEM[d.getUTCDay()][1].slice(0,3)}</small></time>${w&&!w.fora?fotoH(m,w,w.eq):e.d?tracado(e.d):'<i></i>'}<span><b>${h(e.nome||e.d?.nome||'')}</b><small>${w&&!w.fora?`${marcaE(w.eq)}${h(w.n)} venceu${mi>0?`, você em ${mi+1}º`:''}`:e.prox?'Próxima corrida':(e.d?.pais||'')+(e.curta?', com corrida curta':'')}</small></span>`,`ev${e.prox?' at':''}`)}).join('')||'<p>Sem corrida</p>'}</section>`};
  const res=L.filter(e=>e.r).length,nof=L.some(e=>!e.of);
  return`${px?`<div class="pxc">${tracado(px.d)}<div><small>Próxima corrida, etapa ${px.n} de ${L.length}</small><b>${h(px.d.nome)}</b><span>${SEM[new Date(px.t).getUTCDay()][1]}, ${diaMes(px.t)}${px.curta?', com corrida curta':''}</span></div><p><b>${L.length-res}</b> ${L.length-res===1?'corrida':'corridas'} até o fim</p></div>`:''}<p class="lgd"><span><i class="ok"></i>Já aconteceu</span>${px?'<span><i class="at"></i>Próxima</span><span><i></i>Vai acontecer</span>':''}<span>Faixa clara: treinos e classificação</span></p><div class="meses">${ks.map(mes).join('')}</div><p class="nt">${res?'Toque em uma corrida que já aconteceu para ver a largada, a chegada e o pódio. ':''}${nof?ano===2027?cat==='f4'?'As datas da Fórmula 4 são do jogo.':'Datas oficiais de 2027 onde existem; as outras são do jogo.':'Datas do jogo, na mesma semana do calendário real de 2027.':ano===2027?`Datas oficiais da ${CATEGORIAS[cat].nome} para 2027.`:''}</p>`}
