// Celular e tablet: a página não dá zoom, não recarrega ao puxar e não sai do jogo com o gesto de voltar
const VP='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover',nao={passive:false};
// existe, entre o alvo e a página, algo que ainda role nesse sentido?
export function rola(e,dx,dy){const hz=Math.abs(dx)>Math.abs(dy);for(;e&&e!==document.body&&e.nodeType===1;e=e.parentElement){const s=getComputedStyle(e),o=hz?s.overflowX:s.overflowY;if(!/auto|scroll/.test(o))continue;
  const max=hz?e.scrollWidth-e.clientWidth:e.scrollHeight-e.clientHeight,p=hz?e.scrollLeft:e.scrollTop,d=hz?dx:dy;if(max>1&&(d>0?p>0:p<max-1))return true}return false}
export function trava(app){
  const d=document,para=e=>{if(e.cancelable)e.preventDefault()};let x=0,y=0,livre=null;
  for(const n of['gesturestart','gesturechange','gestureend'])d.addEventListener(n,para,nao);
  d.addEventListener('touchstart',e=>{if(e.touches.length>1)return;x=e.touches[0].clientX;y=e.touches[0].clientY;livre=null},{passive:true,capture:true});
  d.addEventListener('touchmove',e=>{if(e.touches.length>1)return para(e);const t=e.target;if(t.type==='range')return;const a=e.touches[0].clientX-x,b=e.touches[0].clientY-y;if(!a&&!b)return;livre??=rola(t,a,b);if(!livre)para(e)},{passive:false,capture:true});
  // se mesmo assim o navegador abrir com zoom, volta ao tamanho normal
  const v=window.visualViewport,m=d.querySelector('meta[name=viewport]');let tz=0;v?.addEventListener('resize',()=>{if(!app.toque||v.scale<1.02)return;clearTimeout(tz);tz=setTimeout(()=>{m.content=VP+',minimum-scale=1.001';requestAnimationFrame(()=>m.content=VP)},150)});
  // recarregar ou fechar no meio de uma sessão: o navegador pergunta antes (o Safari do iPhone não mostra essa pergunta)
  addEventListener('beforeunload',e=>{if(app.emPista&&!app.trava&&app.ev){e.preventDefault();e.returnValue=''}});
  // gesto ou botão de voltar: um passo extra no histórico, posto só depois de um toque
  const arma=()=>{if(app.toque&&!history.state?.mf)try{history.pushState({mf:1},'')}catch{}};d.addEventListener('click',arma,true);d.addEventListener('touchend',arma,{passive:true,capture:true});
  addEventListener('popstate',()=>{if(!app.toque||history.state?.mf)return;if(app.emPista){arma();if(!app.pausa)app.abrePausa();return}
    if(app.nomeTela==='inicio')return app.aviso('Volte mais uma vez para sair do jogo.');arma();[...d.querySelectorAll('#tela .cab .ac button')].find(b=>/^(Voltar|Menu)$/.test(b.textContent.trim()))?.click()});
}
