# Mundo das Fórmulas

Jogo 3D de corrida para navegador de computador e de celular, em um único arquivo: `index.html`.

No computador, baixe o `index.html` e abra no Chrome ou no Edge. No celular, abra pelo link do GitHub Pages (Settings, Pages, branch `main`, pasta raiz). O app Arquivos do iPhone não executa o jogo.

## No celular

Arraste o polegar na metade esquerda para virar; os pedais ficam à direita. No Manual, o botão Controles abre os ajustes: arrastar o dedo, girar o aparelho ou setas, sensibilidade, lugar e tamanho de cada botão. O × dos painéis esconde e um botão pequeno traz de volta. Para tela cheia no iPhone: Compartilhar, Adicionar à Tela de Início.

## Controles

| Tecla | Ação |
|---|---|
| W / S ou setas | Acelerar e frear |
| A / D ou setas | Virar |
| M | Trocar entre Automático, Estrategista e Manual |
| Espaço | Energia extra |
| T | Voltar no tempo (só no Manual; número de usos em Configurações) |
| Tab | Trocar a página do painel do carro |
| Shift | Abrir a asa, quando ela está no manual |
| H | Trocar os painéis da tela |
| B / N | Pedir box / escolher pneu |
| C / P / R | Câmera / pausa / voltar à pista |

As teclas podem ser trocadas em Configurações, Controles. O progresso fica salvo no navegador; para copiar, use Editor, Dados, Exportar tudo.

## Modos

Carreira de chefe de equipe, Jogador (da F4 à F1), Minha Equipe (dono e piloto), Campeonato, Corrida Rápida, Contra o Relógio com fantasma, Desafios, Momentos históricos (11 corridas reais, de 1967 a 2024), Dois Jogadores e Assistir Corrida.

Dois Jogadores divide a tela no mesmo computador. Cada pessoa usa W A S D, as setas ou um controle. Não aparece no celular.

## Modo Jogador

- Crie seu piloto com uma foto sua (fica só no aparelho), cores e pintura do capacete, e comece na Fórmula 4, 3, 2, E ou direto na Fórmula 1.
- Assine patrocínios e contrate treinador, assessoria, empresário e preparador físico.
- O carro melhora conforme seu desempenho nas corridas e as voltas nos treinos livres.
- O rival tem duelo em números, provocações e apostas antes das corridas.
- O histórico guarda largada, chegada e melhor volta de cada corrida.

## Antes e depois da corrida

Antes da largada, a câmera voa pelo circuito mostrando extensão, curvas, o que a pista tem de especial e o nome das curvas famosas. Em seguida aparecem as posições de largada de todos os pilotos. Um toque (ou Espaço) avança, e o botão Ir para a largada pula tudo. No fim, os três primeiros comemoram no pódio com troféus, espumante, equipes e torcida.

Cada pista tem o cenário do lugar: porto, túnel e cassino em Mônaco, muralha em Baku, esfera acesa em Las Vegas, dunas e mar em Zandvoort, floresta em Spa. São versões simplificadas, desenhadas por código em `src/cena/lugar.js`, com os dados de cada pista em `src/dados/lugares.js`.

## Nos boxes e no rádio

Durante a troca de pneus, toque rápido no botão grande (ou aperte Espaço) para os mecânicos acelerarem. O botão Rádio (tecla L) abre as perguntas ao engenheiro. As duas coisas podem ser desligadas em Configurações.

## Vida da temporada

As equipes assinam contratos para o ano seguinte, trocam pilotos no meio do ano e chamam reservas. Batidas fortes podem deixar um piloto fora por algumas etapas. A cada acidente que tira um carro da prova há 1 chance em 1000 de ser o fim da carreira (dá para desligar em Configurações). Pilotos reais e menores de idade nunca morrem no jogo.

## Mexer no código

```
npm install
npm run build
npm test
```

`src/dados` guarda equipes, pilotos, pistas e história; `src/sim` é a física e a corrida; `src/cena` é o 3D; `src/jogo` são os modos; `src/ui` são as telas.

## Créditos

- Traçados: bacinger/f1-circuits, © Tomislav Bacinger, licença MIT.
- Three.js, licença MIT. Fonte Saira Condensed, licença SIL OFL 1.1.
- Logos da F1, F2 e Fórmula E: Wikimedia Commons (PD-textlogo). São marcas registradas dos donos.
- Logos das escuderias: Simple Icons (CC0) e, para Williams, Alpine e Haas, Wikimedia Commons (PD-textlogo). As marcas pertencem às empresas.
- Fotos dos pilotos da F1: Wikimedia Commons, recortadas e reduzidas. Autor, licença e endereço de cada uma estão em `src/dados/rostos.js` e na tela Créditos do jogo.

Jogo de fã, sem ligação com a Fórmula 1, a FIA, a Fórmula E, equipes ou pilotos.

## Site com login

`servidor/` guarda contas e progresso no Cloudflare Workers (Durable Objects com SQLite), separado do jogo. O jogo é o mesmo `index.html`: quando ele abre em um endereço que tem o servidor, o e-mail e a senha são pedidos antes de tudo; no GitHub Pages ou como arquivo, o progresso fica só no aparelho.

- `npm run site`: abre o site no computador, em http://localhost:8140
- `node test/servidor.mjs`: testa contas e progresso com o site aberto
- `npm run publica`: publica (o Cloudflare faz isso sozinho a cada envio para a `main`, depois de ligado ao repositório)

O servidor guarda o e-mail, a senha embaralhada com scrypt e o progresso, com uma versão anterior de reserva. Quem esquece a senha usa o código de recuperação dado ao criar a conta; o site não envia e-mails.

## Sons

As gravações de motor, pneu e torcida estão em `src/dados/sons.js`, com autor, licença e o que foi mudado. As de motor são CC BY-SA 3.0 e a dos pneus é CC BY 3.0.
