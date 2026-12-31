// Fim de semana calculado pelo calendário: padrão das equipes e formato. Uso: node test/rapida.mjs [n]
import assert from 'node:assert';import * as M from '../src/jogo/mundo.js';import {Evento} from '../src/jogo/evento.js';import {etapaRapida} from '../src/jogo/rapida.js';import {forca} from '../src/jogo/forca.js';
const n=+process.argv[2]||200,FT=['mercedes','redbull','mclaren','ferrari'],m=M.novoMundo(5);
assert.deepEqual([...M.curtasF1(m)].map(i=>m.temp.f1.cal[i]).sort(),[...M.CURTAS27].sort());m.regras.curtas=13;assert.equal(M.curtasF1(m).size,13);m.regras.curtas=10;
for(const cat of M.CATS){let q8=0,c8=0,pz=0,vz=0,fora=0,mud=0,k=0;const cal=m.temp[cat].cal;
  for(let s=0;s<n;s++){const cu=M.ehCurta(m,cat,s%cal.length),ev=new Evento({cat,def:M.acharPista(m,cal[s%cal.length]),frac:1,parts:M.participantes(m,cat),etapas:['quali',...(cu?['curta']:[]),'corrida'],semente:s*31+7,pontos:M.pontosDa(m,cat),forca}),v=[];
    etapaRapida(ev,(R,e)=>v.push([R,e.t]));assert.equal(v.length,cu?2:1);for(const[R]of v){assert.equal(new Set(R.map(r=>r.grid)).size,R.length);R.forEach((r,i)=>{assert.equal(r.pos,i+1);if(i&&!r.fora)assert(r.gap>(R[i-1].gap||0))})}
    const R=v.at(-1)[0];k++;fora+=R.filter(r=>r.fora).length;mud+=R.reduce((a,r)=>a+Math.abs(r.grid-r.pos),0)/R.length;if(cat==='f1'){const f=r=>FT.includes(r.equipe.id);q8+=ev.grid.slice(0,8).filter(id=>f(R.find(r=>r.id===id))).length;c8+=R.slice(0,8).filter(f).length;const z=R.slice(0,3).filter(r=>!f(r));pz+=!!z.length;vz+=!f(R[0])}}
  console.log(cat,'fora',(fora/k).toFixed(1),'grid x fim',(mud/k).toFixed(1),cat==='f1'?`fortes entre os 8: grid ${(q8/k).toFixed(1)} corrida ${(c8/k).toFixed(1)}; pódio com zebra ${(100*pz/k).toFixed(0)}%, vitória ${(100*vz/k).toFixed(0)}%`:'')}
