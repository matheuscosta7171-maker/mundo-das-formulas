// Mede toques, ultrapassagens e abandonos em várias pistas. Uso: node test/largada.mjs [cat=f1] [v=4] [seeds=2] [pistas=id,id]
import {execFile} from 'node:child_process';import {promisify} from 'node:util';import os from 'node:os';const ex=promisify(execFile);
const arg=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=')));const ps=(arg.pistas||'br-1940,it-1922,mc-1929,gb-1948,be-1925').split(','),ss=+(arg.seeds||2);
const J=[];for(const p of ps)for(let s=1;s<=ss;s++)J.push([p,s]);let T=[0,0,0,0,0,0],n=0;
const um=async([p,s])=>{const{stdout:o}=await ex('node',['test/corrida.mjs','cat='+(arg.cat||'f1'),'v='+(arg.v||4),'pista='+p,'seed='+s,'toq=1','quiet=1','falhas=0'],{maxBuffer:1e8});
  const t=[...o.matchAll(/^TOQ (\S+) (\S+) (\S+)/gm)],msg=+o.match(/toques (\d+)/)[1],ult=+o.match(/ultrap (\d+)/)[1],ab=(o.match(/abandonos (.*?) sc/)[1].match(/@/g)||[]).length,fora=+o.match(/5s\) (\d+)/)[1],mv=[...o.matchAll(/ mv (\S+)/g)][0]?.[1];
  const ini=t.filter(x=>+x[1]<45).length;console.log(p.padEnd(9),s,'toques',msg,'bruto',t.length,'início',ini,'fortes',t.filter(x=>+x[3]>6).length,'ultrap',ult,'aband',ab,'fora',fora,'mv',mv);[msg,ini,t.length-ini,ult,ab,fora].forEach((x,i)=>T[i]+=x);n++};
await Promise.all(Array.from({length:Math.max(1,os.cpus().length)},async()=>{while(J.length)await um(J.shift())}));
console.log('MÉDIA toques',(T[0]/n).toFixed(1),'início',(T[1]/n).toFixed(1),'depois',(T[2]/n).toFixed(1),'ultrap',(T[3]/n).toFixed(1),'aband',(T[4]/n).toFixed(1),'fora',(T[5]/n).toFixed(1));
