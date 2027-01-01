# Noite de Craque

Jogo de futebol 3D para o navegador, feito em Three.js e entregue em um único arquivo: [`index.html`](index.html). Usa WebGPU quando o navegador oferece e WebGL 2 nos demais.

## Como jogar

Baixe o `index.html` e abra no navegador. Não precisa de instalação nem de internet: modelos, texturas, fontes e sons estão dentro do arquivo. Testado no Chromium, com WebGL 2 e com WebGPU.

| Ação | Teclado | Controle |
| --- | --- | --- |
| Mover | W A S D ou setas | Analógico esquerdo ou direcional |
| Passe, ou roubar a bola | J ou Z | A |
| Chute, ou carrinho | K ou X | B |
| Cruzar, ou chamar mais um marcador | L ou C | X |
| Enfiar a bola, ou tirar o goleiro do gol | I ou V | Y |
| Drible | Espaço ou U | LT |
| Correr | Shift | RT ou RB |
| Trocar de jogador | Q ou Tab | LB |
| Câmera | T | Select |
| Pausa | Esc ou P | Start |

Segure passe, chute, cruzamento ou enfiada para dar mais força. No celular, os botões aparecem na tela. As teclas podem ser trocadas em Configurações profissionais, aba Controles.

## O que tem

- **Partida amistosa** de 11 contra 11, com faltas, pênaltis, impedimento, substituições, replay e escolha de horário e chuva.
- **Modo carreira** com calendário semanal, treinos, evolução de atributos, transferências, copas, estádio e loja.
- **32 clubes fictícios**, com nome, cores e escudo editáveis.
- **Personalização do jogador**: cabelo, rosto, acessórios, camisa e chuteira.
- **Camadas**: uma tela que mostra cada parte da construção separada, do gramado vazio à partida completa.

Se o jogo ficar lento, escolha uma qualidade menor em Configurações profissionais, aba Gráficos. Em "Automática", ele ajusta a resolução sozinho.

## Como montar

```bash
npm install
```

```bash
npm run build
```

O comando junta `src/`, `assets/` e a Three.js no `index.html`.

| Pasta | Conteúdo |
| --- | --- |
| `src/` | Código do jogo, numerado na ordem das camadas |
| `assets/` | Personagem, animações, texturas e fontes já prontos |
| `tools/` | Montagem, fotos automáticas e simulação de partidas |
| `tools/human/` | Geração do personagem e das animações |
| `licencas/` | Licenças de terceiros |

`tools/human/` só é necessário para refazer o personagem. Ele lê os dados do MakeHuman e as capturas da CMU, que não estão no repositório por causa do tamanho.

## Créditos

- [three.js](https://threejs.org), licença MIT.
- Malha e texturas do [MakeHuman](http://www.makehumancommunity.org), CC0.
- Movimentos obtidos em [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). A base foi criada com apoio da NSF EIA-0196217.
- Fontes [Barlow](https://github.com/jpt/barlow), SIL Open Font License 1.1.

Clubes, patrocinadores, competições e atletas são fictícios.
