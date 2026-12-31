// Dia de cada corrida. 2027 usa as datas oficiais divulgadas pela FIA; os outros anos repetem a mesma semana do ano
const F1={'bh-2002':'03-14','sa-2021':'03-21','au-1953':'04-04','jp-1962':'04-11','cn-2004':'04-18','us-2022':'05-02','ca-1978':'05-23','mc-1929':'06-06','pt-2008':'06-20','gb-1948':'07-04','at-1969':'07-11','be-1925':'07-25','hu-1986':'08-01','it-1922':'09-05','es-2026':'09-12','az-2016':'09-26','tr-2005':'10-03','sg-2008':'10-10','us-2012':'10-24','mx-1962':'10-31','br-1940':'11-07','us-2023':'11-20','qa-2004':'12-05','ae-2009':'12-12'};
const FE={'sa-2021':'-12-19','mx-1962':'01-16','us-2012':'02-06','us-2022':'02-20','br-1940':'03-13','mc-1929':'05-02','nl-1948':'06-19','cn-2004':'07-11'};
const D=864e5,S7=7*D,BASE=2027,utc=(a,t)=>t[0]==='-'?Date.UTC(a-1,+t.slice(1,3)-1,+t.slice(4)):Date.UTC(a,+t.slice(0,2)-1,+t.slice(3));
const noAno=(t,ano)=>{const b=utc(BASE,t),alvo=utc(ano,t);return b+Math.round((alvo-b)/S7)*S7};
const dom=t=>{t=Math.round(t/D)*D;const d=new Date(t).getUTCDay();return t+(d>3?7-d:-d)*D};
// devolve um instante (UTC, meia-noite) por corrida, sempre em ordem; oficial[i] diz se a data é a divulgada
export function datas(ids,cat,ano){const tab=cat==='fe'?FE:cat==='f4'?{}:F1,n=ids.length,q=ids.map(id=>tab[id]?noAno(tab[id],ano):null),mel=[],ant=[];let fim=-1;
  // maior sequência que já está em ordem; quem ficou fora dela (calendário editado) entra no meio das vizinhas
  for(let i=0;i<n;i++){if(q[i]==null)continue;mel[i]=1;ant[i]=-1;for(let j=0;j<i;j++)if(q[j]!=null&&q[j]<q[i]&&(q[i]-q[j])>=(i-j)*5*D&&mel[j]+1>mel[i]){mel[i]=mel[j]+1;ant[i]=j}if(fim<0||mel[i]>mel[fim])fim=i}
  const t=Array(n).fill(null);for(let i=fim;i>=0;i=ant[i])t[i]=q[i];const of=t.map(x=>x!=null&&ano===BASE);
  const ini=Date.UTC(ano,cat==='fe'?0:2,cat==='fe'?10:14),ult=Date.UTC(ano,10,28);
  for(let i=0;i<n;i++){if(t[i]!=null)continue;let j=i;while(j<n&&t[j]==null)j++;const k=j-i,a=i?t[i-1]:j<n?Math.min(ini,t[j]-k*S7)-S7:ini-S7,b=j<n?t[j]:Math.max(ult,a+(k+1)*S7);for(let x=0;x<k;x++)t[i+x]=dom(a+(b-a)*(x+1)/(j<n?k+1:k));i=j}
  for(let i=1;i<n;i++)if(t[i]<=t[i-1])t[i]=t[i-1]+S7;
  return{t,of}}
export const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
export const diaMes=t=>{const d=new Date(t);return`${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`};
export const DIA=D;
