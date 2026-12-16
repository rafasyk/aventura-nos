# Uma aventura chamada nós 💗

Jogo 2D de pixel art, feito em HTML/CSS/JS puro, sem backend e sem arquivos de imagem.

## Como jogar
- Abra `index.html` no navegador (duplo clique funciona).
- Teclado: **WASD** ou **setas** para andar; **Espaço/Enter/E** para interagir e avançar diálogos.
- Celular: direcional na tela (arraste) e botão ♥ para interagir.
- O progresso é salvo automaticamente no navegador (LocalStorage). Menu ☰ permite recomeçar.

## Como colocar online (para mandar um link)
- **Netlify Drop**: arraste a pasta inteira em https://app.netlify.com/drop
- **GitHub Pages**: suba a pasta num repositório e ative Pages em Settings.
- Dica: abra o link uma vez no celular dela antes, para conferir.

## O que personalizar (tudo em `js/config.js`)
- `names`: apelidos (dela, seu, e das duas NPCs).
- `physioQuiz`: perguntas do quiz falso de fisioterapia do início.
- `coupleQuiz`: **perguntas do desafio do casal. Troque por piadas internas de vocês!**
- Cores de cabelo, pele, roupa e óculos dos personagens.
- `finalMessage` e `finalSignature`: mensagem final.
- `G.TEXT`: demais diálogos.

## Estrutura
- `js/engine.js` motor (colisão, diálogo, câmera, partículas, save)
- `js/sprites.js`, `sprites_extra.js` pixel art desenhada por código
- `js/scene_*.js` uma fase por arquivo (casa, estrada, bar, show, casamento)
- `js/quiz.js` quizzes e jogo de ritmo
- `js/audio.js` músicas e efeitos (WebAudio)
- `css/style.css` interface

Para pular de fase durante testes, no console do navegador: `G.debug.jump('pub')` (cenas: house, road, pub, concert, wedding). Pode apagar essa linha em `main.js`.

## Surpresa final
Quem pegar os 7 corações vê, no final, a playlist e o vale-beijos. Cole o link da playlist em `gift.playlistUrl` (js/config.js) e edite os textos ali mesmo.
