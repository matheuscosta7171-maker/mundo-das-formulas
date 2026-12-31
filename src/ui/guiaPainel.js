// Guia do painel: cada item com o recorte dele na tela e o que ele diz. Abre por cima de qualquer tela
import FOTO from '../dados/painelFoto.js';
import {nomeTecla} from './entrada.js';
const cr=(c,t)=>`<i class="gc" style="--c:${c}"></i>${t}`;
// [recorte, nome, texto, comando do teclado]
const G=[['No alto da tela',[
  ['pos','Posição e volta','O número grande é o seu lugar na corrida. Ao lado, a volta em que você está e o total. No treino e na classificação, aparece o tempo que falta.'],
  ['viz','Carros por perto','Quem está logo à frente e logo atrás. O sinal de menos mostra os segundos até quem está à frente, e o de mais, a sua vantagem para quem vem atrás. A bolinha é o pneu de cada um.'],
  ['tp','Seus tempos','O tempo desta volta e, embaixo, a diferença para a sua melhor volta: verde é mais rápido, vermelho é mais lento. As três barras são os setores: roxo é o melhor de todos, verde é o seu melhor, amarelo é mais lento.'],
  ['retro','Retrovisor','Mostra quem vem atrás. Dá para tirar em Jeito de dirigir.']]],
 ['Mostrador',[
  ['dial','Velocidade e marcha','O número grande é a marcha, e embaixo está a velocidade em km/h. Um número amarelo com seta para baixo é a marcha certa para a próxima curva.'],
  ['dial','Luzes em volta','Mostram o giro do motor. Quando ficam roxas, é hora de subir a marcha. Com câmbio automático, o carro troca sozinho.'],
  ['dial','Arcos verde e vermelho','O verde enche conforme você acelera, e o vermelho, conforme freia.'],
  ['pil','RETA e EXTRA','RETA acende quando a asa pode abrir e fica cheia com ela aberta. Em carros mais antigos aparece ASA. EXTRA acende quando há bateria para gastar. Na Fórmula E aparece ATAQUE.'],
  ['bat','Barra de energia','A carga da bateria. Verde está recarregando, roxa está gastando com o Extra.']]],
 ['Pneus e carro',[
  ['pneus','Desgaste',`${cr('#21d07a','novo')} ${cr('#ffd23b','gasto')} ${cr('#ff9b2f','perto do fim')} ${cr('#ff2d2d','troque')}. A porcentagem é o quanto já gastou o pior pneu.`],
  ['pneus','Temperatura',`O contorno dos pneus: ${cr('#4f9dff','frio, segura menos')} ${cr('#ff2d2d','quente demais, gasta mais')}. Branco está na faixa certa.`],
  ['pneus','Letra do pneu','S é macio, M é médio e H é duro. Na chuva, I é intermediário e W é de chuva forte.'],
  ['pneus','Desenho do carro','A asa da frente, o meio e a traseira mudam de cor quando há dano: amarelo, laranja e vermelho.']]],
 ['Mapa e avisos na pista',[
  ['mapa','Mapa','A seta amarela é você, e cada bolinha é um carro, na cor da equipe. O risco vermelho é a linha de chegada. O traço fica amarelo com perigo na pista e vermelho com bandeira vermelha. O quadrado laranja é o safety car.'],
  ['linha','Linha no asfalto',`${cr('#21d07a','acelere')} ${cr('#ffd23b','alivie')} ${cr('#ff2d2d','freie')}`],
  ['lado','Brilho vermelho ao lado do carro','Há um carro colado em você daquele lado. Não feche.'],
  ['Safety car','Safety car','Ande devagar e não ultrapasse até a bandeira verde.']]],
 ['Comandos',[
  ['Extra','Extra','Segure na reta para gastar a bateria e andar mais. Ela recarrega quando você freia.','boost'],
  ['Box','Box','Avisa a equipe que você vai parar nesta volta. Toque de novo para cancelar.','box'],
  ['Pneu','Pneu','Escolhe o pneu da próxima parada.','pneu'],
  ['Asa','Asa','Abre a asa na reta para andar mais. Só aparece quando a asa é por sua conta; senão, ela abre sozinha.','asa'],
  ['Ataque','Ataque','Só na Fórmula E: dá mais potência depois de passar pela zona marcada, por fora da curva.','ataque'],
  ['Voltar à pista','Voltar à pista','Aparece quando você sai ou fica parado. A volta deixa de valer.','volta'],
  ['Visão','Visão','Troca a câmera, o jeito de virar e quem faz o quê, com a corrida parada.','camera'],
  ['Marcha +','Marcha','Os botões de mais e menos aparecem na tela quando você desmarca o câmbio automático.','sobe'],
  ['Voltar no tempo','Voltar no tempo','Desfaz um erro voltando alguns segundos.','rebobina'],
  ['Automático','Automático','Entrega o carro para a IA. Toque em Manual para reassumir.','modo']]]];
function recorte(k){if(!k)return'';if(k==='linha'||k==='lado')return`<span class="gf"><span class="g-${k}"></span></span>`;const r=FOTO.r[k];if(!r)return`<span class="gf"><span class="gb">${k}</span></span>`;const[W,H]=FOTO.t,[x,y,w,h]=r,e=Math.min(116/w,84/h),px=n=>(n*e).toFixed(1)+'px';return`<span class="gf"><span class="gi" style="width:${px(w)};height:${px(h)};background-size:${px(W)} ${px(H)};background-position:${px(-x)} ${px(-y)}"></span></span>`}
let el=null,antes=null;
export function fechaGuiaP(){if(!el)return false;el.remove();el=null;antes?.isConnected&&antes.focus({preventScroll:true});return true}
export function abreGuiaP(A){fechaGuiaP();antes=document.activeElement;const tq=A.toque;el=document.createElement('div');el.id='gpn';
  el.innerHTML=`<div role="dialog" aria-modal="true" aria-label="O que é cada item do painel"><header><h2>O que é cada item do painel</h2><button class="bt pri">Fechar</button></header><div class="gpr"><style>#gpn .gi{background-image:url(${FOTO.img})}</style><img src="${FOTO.img}" alt="Tela de quem dirige, com o painel completo"><p class="nt">Este é o painel completo. No celular, a Tela limpa esconde uma parte: para ver tudo, desligue em Configurações, Celular.</p>${G.map(([t,L])=>`<h3>${t}</h3><ul>${L.map(([k,n,x,c])=>`<li>${recorte(k)}<div><b>${n}</b>${c&&!tq?` <kbd>${nomeTecla(A.entrada.teclas(c)[0])}</kbd>`:''}<p>${x}</p></div></li>`).join('')}</ul>`).join('')}</div></div>`;
  document.body.append(el);el.addEventListener('click',e=>{if(e.target===el||e.target.closest('header button'))fechaGuiaP()});el.querySelector('button').focus()}
