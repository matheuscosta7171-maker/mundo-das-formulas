// No Manual nenhuma decisão vira cartão: parada e chuva chegam como aviso de rádio. Uso: node test/radio.mjs
const M=await import('../src/jogo/mundo.js'),{Evento}=await import('../src/jogo/evento.js'),{pilotar}=await import('../src/sim/ia.js'),m=M.novoMundo(777);let erros=0;
for(const clima of['seco','instavel']){const P=M.participantes(m,'f1'),ev=new Evento({cat:'f1',def:M.acharPista(null,'br-1940'),voltas:9,parts:P,etapas:['corrida'],clima,dif:70,regras:{danos:1,falhas:1,sc:1,punicoes:1},semente:5});ev.meuId=P[6].piloto.id;const S=ev.cria(),a=S.meu;a.modo='manual';S.manual=(a,dt)=>pilotar(S,a,dt);S.decAuto=false;let k=0,n=0;const D=[];
  while(!S.acabou()&&k++<120*1500){S.tick();if(k%120===0)S.perguntasTaticas(a);if(S.decisao){n++;S.decisao=null}for(const e of S.eventos)if(e.ev==='dica')D.push(`v${a.voltas+1} ${e.txt}`);S.eventos.length=0}
  console.log(clima,'cartões',n,'avisos',D);if(n||!D.length||D.some(t=>/undefined|NaN/.test(t)))erros++}
console.log('erros',erros);process.exit(erros?1:0);
