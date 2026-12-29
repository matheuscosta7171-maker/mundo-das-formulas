# Mundo das Fórmulas

Jogo 3D de corrida para navegador de computador, em um único arquivo: `index.html`.
Para jogar, baixe o `index.html` e abra no Chrome ou no Edge.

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

Carreira de chefe de equipe, Jogador (da F4 à F1), Minha Equipe (dono e piloto), Campeonato, Corrida Rápida, Contra o Relógio com fantasma, Desafios e Assistir Corrida.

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
- Fotos dos pilotos da F1: Wikimedia Commons, recortadas e reduzidas. Autor, licença e endereço de cada uma estão em `src/dados/rostos.js` e na tela Créditos do jogo.

Jogo de fã, sem ligação com a Fórmula 1, a FIA, a Fórmula E, equipes ou pilotos.
