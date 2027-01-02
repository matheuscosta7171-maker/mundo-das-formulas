// Toca em todos os botões das telas e mede quanto cada toque prende o jogo. Antes: npm run build
// node test/botoes.mjs de=jogador so=jogador [cpu=4] [min=120]   ou, dentro da corrida: parte=pista modo=auto,manual pausa=0,1 [ver=1]
import {createRequire} from 'module';import fs from 'fs';import http from 'http';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const o=Object.fromEntries(process.argv.slice(2).map(x=>x.split('=')));const cpu=+(o.cpu||4),min=+(o.min||120);
const srv=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';if(f.includes('..')||!fs.existsSync(f)){r.writeHead(404,{'content-type':'text/html'});return r.end('<p>')}r.writeHead(200,{'content-type':f.endsWith('html')?'text/html':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await c.newPage();const erros=[],res=[];p.on('console',m=>m.type()==='error'&&!/404|net::/.test(m.text())&&erros.push('console: '+m.text().slice(0,160)));p.on('pageerror',e=>erros.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.jogo?.nomeTela==='inicio');const cdp=await c.newCDPSession(p);
await p.evaluate(async()=>{const A=jogo;A.cfg.guia=true;
  window.LT=[];new PerformanceObserver(l=>{for(const e of l.getEntries())LT.push([e.startTime,e.duration])}).observe({entryTypes:['longtask']});

  // uma carreira de jogador na F1 e uma de equipe, com parte da temporada já corrida, para as telas terem conteúdo
  A.novo.nome='Teste Silva';A.novo.cat='f1';A.novo.equipe='';A.novo.fica='';A.tela('criar');
});
const clica=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true},s);
const pronto=()=>p.waitForFunction(()=>document.querySelector('#carga').hidden&&jogo.nomeTela,null,{timeout:180000});
if(!await clica('[data-a="criaJ"]'))throw Error('criaJ');
await p.waitForTimeout(300);console.log('tela',await p.evaluate(()=>jogo.nomeTela+' '+!!jogo.salvo.J+' '+document.querySelector('#avisos').textContent));
await p.evaluate(()=>{const A=jogo;A.tela('carreira')});await p.waitForTimeout(100);
await clica('[data-a="assumeC"]');await p.waitForTimeout(200);
const sim=async(k,n)=>{await p.evaluate(([k,n])=>{const e=document.createElement('button');e.dataset.a='simCal';e.dataset.v=k+'|'+(n-1);e.dataset.ok=1;document.body.append(e);e.click();e.remove()},[k,n]);await p.waitForTimeout(300);await pronto();await p.waitForTimeout(300)};
console.time('sim');await sim('J',+(o.n||8));await sim('C',+(o.n||8));console.timeEnd('sim');
const snap=await p.evaluate(()=>{window.SNAP=JSON.stringify({salvo:jogo.salvo,cfg:jogo.cfg});return SNAP.length});console.log('progresso',(snap/1024).toFixed(0)+' KB');
// um fim de semana com corrida feita, para as telas de etapa e de resultado
const aperta=(a,v='')=>p.evaluate(([a,v])=>{const e=document.createElement('button');e.dataset.a=a;e.dataset.v=v;e.dataset.ok=1;document.body.append(e);e.click();e.remove()},[a,v]);
if(o.parte!=='pista'){await p.evaluate(()=>jogo.tela('jogador'));await aperta('etapaJ');await p.waitForFunction(()=>jogo.nomeTela==='evento');await p.evaluate(()=>{const e=jogo.ev;while(e.atual.t!=='corrida')e.i++;e.voltas=3;jogo.cfg.cenas=false});await aperta('simular');await p.waitForFunction(()=>jogo.nomeTela==='resultado',null,{timeout:60000});await p.evaluate(()=>{window.RES={ev:jogo.ev,S:jogo.sessao,args:jogo.args}})}
await cdp.send('Emulation.setCPUThrottlingRate',{rate:o.parte==='pista'?1:cpu});
// telas de partida; as abas e telas internas entram sozinhas conforme aparecem
if(o.parte==='pista')await naPista();
const visto=new Set(),fila=o.parte==='pista'?[]:(o.de||'inicio,jogador,carreira,saves,mais,rapida,assistir,config,evento,resultado,recordes,desafios,momentos,relogio,editor,dois,camp').split(',').map(t=>({tela:t,args:t==='resultado'?'RES':{},cam:t}));
async function naPista(){for(const modo of(o.modo||'auto,estr,manual').split(',')){
  const entra=async()=>{await p.evaluate(m=>{const A=jogo;A.ev=null;A.vaiInicio();A.cfg.cenas=false;A.cfg.esc=[];A.rq.piloto=Object.values(A.salvo.base.pilotos).find(p=>p.cat==='f1'&&p.equipe).id;A.rq.voltas=40;A.rq.modo=m;A.tela('rapida')},modo);await p.waitForTimeout(100);await aperta('comecaRapida');await p.waitForFunction(()=>jogo.emPista&&document.querySelector('#carga').hidden,null,{timeout:90000});await p.evaluate(()=>{jogo.cena.r.render=()=>{}});await p.waitForTimeout(200)};await entra();console.log('na pista',modo);
  for(const pausa of(o.pausa||'0,1').split(',').map(Number)){const feitos=new Set();for(let volta=0;volta<3;volta++){ // de novo, para os botões que só aparecem depois de outro
    if(pausa)await p.evaluate(()=>jogo.abrePausa());const raiz=pausa?'#pausa,#ste':'#barra,#hud,#reab,#pil,#tq,#cq,#abv,#dec,#pit';
    const B=await p.evaluate(r=>[...document.querySelectorAll(r.split(',').map(x=>x+' button').join())].filter(e=>!e.disabled).map(e=>({k:e.outerHTML.replace(/aria-\w+="[^"]*"|class="[^"]*"|style="[^"]*"/g,'').slice(0,110),t:(e.title||e.textContent).trim().slice(0,30)})),raiz);
    for(const x of B){if(feitos.has(x.k)||/fullscreen|cheia/.test(x.k))continue;feitos.add(x.k);if(!await p.evaluate(()=>jogo.emPista))await entra();await p.evaluate(q=>{if(q&&document.querySelector('#pausa').hidden)jogo.abrePausa();if(!q&&!document.querySelector('#pausa').hidden)jogo.fechaPausa();if(!q&&jogo.pausa)jogo.pausa=false},pausa);const ne=erros.length;
      const r=await p.evaluate(async([x,raiz])=>{const e=[...document.querySelectorAll(raiz.split(',').map(x=>x+' button').join())].find(e=>!e.disabled&&e.outerHTML.replace(/aria-\w+="[^"]*"|class="[^"]*"|style="[^"]*"/g,'').slice(0,110)===x.k);if(!e)return null;const t0=performance.now();for(const t of['pointerdown','pointerup'])e.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,pointerType:'mouse'}));e.click();const s=performance.now()-t0;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));const q=performance.now()-t0;await new Promise(r=>setTimeout(r,130));return{s,q,lt:0,tela:jogo.nomeTela}},[x,raiz]);if(!r)continue;
      await p.waitForFunction(()=>document.querySelector('#carga').hidden,null,{timeout:120000}).catch(()=>erros.push('PRESO'));const v=await p.evaluate(async()=>{const S=jogo.sessao,t=S.t;if(!jogo.emPista||jogo.pausa||jogo.rep||jogo.nomeTela||jogo.ctv?.on)return'';await new Promise(r=>setTimeout(r,200));return S===jogo.sessao&&S.t===t&&!jogo.pausa&&jogo.emPista&&!S.decisao?.cru?'CORRIDA PAROU'+(jogo.cont>0?' CONT':'')+(S.decisao?' DEC':''):''});if(v)erros.push(v);
      if(o.ver)console.log(Date.now()%1e6,modo,pausa,x.t,r.s.toFixed(0),r.q.toFixed(0),erros.slice(ne)[0]||'');res.push({a:x.t,v:'',t:x.k.slice(0,60),...r,cob:'',pista:true,cam:modo+(pausa?'/pausa':'')+'',err:[...new Set(erros.slice(ne))].join(' ; ')});
      await p.evaluate(()=>{const A=jogo;if(A.rep)A.fechaReplay();if(A.emPista&&A.nomeTela)A.voltar();if(A.emPista&&A.nomeTela){A.escondeTela();A.pausa=false}for(const q of['#cq','#guia'])document.querySelector(q).hidden=true})}}}
  console.log('pista',modo,res.length)}}
const volta=e=>p.evaluate(e=>{const A=jogo,q=JSON.parse(SNAP);clearTimeout(A.ts);if(A.emPista||A.pausa||A.ev||!A.sessao?.ehDemo){document.querySelector('#pausa').hidden=true;A.ev=null;A.pausa=false;A.vaiInicio()}document.querySelector('#carga').hidden=true;Object.assign(A.salvo,q.salvo);for(const k in q.cfg)A.cfg[k]=q.cfg[k];A.evPend=null;document.getElementById('gpn')?.remove();A.args={};A.pilha=[];A.entM=e.entM;
  A.tela('inicio');if(e.tela==='evento'||e.tela==='resultado'){A.ctxM='J';A.ev=Object.assign(Object.create(Object.getPrototypeOf(RES.ev)),RES.ev,{i:e.tela==='evento'?0:RES.ev.i});if(e.tela==='resultado')A.sessao=RES.S}if(e.tela==='entrevista'){const s=A.salvo[e.entM||'J'];if(!(s.j||s.c).entrevista)return}A.tela(e.tela,{...(e.args==='RES'?RES.args:e.args)});},e);
while(fila.length){const t=fila.shift();if(o.so&&!o.so.split(",").some(s=>t.cam.startsWith(s)))continue;
  await volta(t);await p.waitForTimeout(150);
  const B=await p.evaluate(()=>{const m={};return[...document.querySelectorAll('#tela [data-a]')].filter(e=>!e.disabled&&e.tagName!=='SELECT').map((e,i)=>({i,a:e.dataset.a,v:e.dataset.v||'',t:e.textContent.trim().slice(0,28)})).filter(x=>{const k=x.a==='tela'||/^aba|Aba$/.test(x.a)?x.a+x.v:x.a;m[k]=(m[k]||0)+1;return m[k]<=(k===x.a?2:1)})});
  for(const x of B){if(['exporta','importa','foto','fotoNovo','nuvem'].includes(x.a))continue;const ch=x.a+'|'+x.v+'@'+t.cam;if(visto.has(ch))continue;visto.add(ch);
    await volta(t);await p.waitForTimeout(60);const ne=erros.length;
    const r=await p.evaluate(async x=>{const e=[...document.querySelectorAll('#tela [data-a]')].filter(e=>!e.disabled&&e.tagName!=='SELECT')[x.i];if(!e)return null;e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect(),al=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2),cob=!(al&&(e.contains(al)||al.contains(e)))?(al?.id||al?.className||'fora'):'';
      LT.length=0;const t0=performance.now();e.click();const s=performance.now()-t0;await new Promise(r=>requestAnimationFrame(()=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)}));const q1=performance.now()-t0;await new Promise(r=>setTimeout(r,380));
      const A=jogo;return{s,q:q1,lt:Math.max(0,...LT.map(l=>l[1])),cob,carga:!document.querySelector('#carga').hidden,pista:A.emPista,tela:A.nomeTela,args:(()=>{try{const a=JSON.stringify(A.args);return a.length<400?JSON.parse(a):null}catch{return null}})(),entM:A.entM}},x);
    if(!r)continue;if(r.carga||r.pista){await p.waitForFunction(()=>document.querySelector('#carga').hidden,null,{timeout:240000}).catch(()=>erros.push('PRESO em '+ch));const l=await p.evaluate(()=>Math.max(0,...LT.map(l=>l[1])));r.lt=Math.max(r.lt,l)}
    res.push({...x,...r,cam:t.cam,err:erros.slice(ne).join(' ; ')});
    if(r.tela&&r.args&&!r.pista){const k=r.tela+JSON.stringify(r.args);const gr=r.tela+Object.keys(r.args).sort().map(k=>k+(/aba|^v$/.test(k)?r.args[k]:'')).join();if(!visto.has('T'+gr)){visto.add('T'+gr);fila.push({tela:r.tela,args:r.args,entM:r.entM,cam:r.tela+(r.args.aba?'/'+r.args.aba:'')})}}}
  console.log('feito',t.cam,B.length)}
await b.close();srv.close();
res.sort((a,b)=>Math.max(b.s,b.q,b.lt)-Math.max(a.s,a.q,a.lt));
console.log(`\n${res.length} toques, processador ${o.parte==="pista"?1:cpu}x mais lento. Toque | até pintar | maior trava`);
for(const r of res)if(Math.max(r.s,r.q,r.lt)>=min||r.err||r.cob)console.log(`${r.s.toFixed(0).padStart(5)} ${r.q.toFixed(0).padStart(5)} ${r.lt.toFixed(0).padStart(5)}  ${r.cam} > ${r.a}|${r.v} "${r.t}" -> ${r.pista?'pista':r.tela}${r.cob?' COBERTO por '+r.cob:''}${r.err?' ERRO '+r.err:''}`);
console.log('erros',erros.length);
