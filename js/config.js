/* ==========================================================================
   CONFIG.JS  —  TUDO O QUE VOCÊ PROVAVELMENTE VAI QUERER EDITAR ESTÁ AQUI
   Textos, nomes, cores dos personagens, perguntas, mensagem final.
   ========================================================================== */
window.G = window.G || {};

G.CONFIG = {
  saveKey: 'aventura-nos-v1',

  /* Nomes que aparecem nas caixas de diálogo */
  names: {
    her: 'Amor',            // <- coloque o nome (ou apelido) dela aqui
    you: 'Rafa',            // <- seu nome / apelido
    ari: 'Diva Pop',        // NPC do show (rabo de cavalo alto)
    tay: 'Cantora Loira',   // NPC do show (franja e batom vermelho)
    chloe: 'Chloe',
    charlotte: 'Charlotte',
    narrator: 'Narradora',
    phone: 'Mensagem'
  },

  /* Aparência dos personagens (cores em hex). Ajuste para ficar a cara de vocês! */
  characters: {
    her: {            // protagonista
      skin: '#f0c4a2', hair: '#2b1e2a', hairShade: '#1b1220', hairHi: '#4a3948',
      hairLen: 'long', glasses: true, glassesColor: '#a58bd4',
      top: '#7a63b8', bottom: '#3e4f80', shoe: '#f3eef6'
    },
    you: {            // você (Rafa)
      skin: '#f0c4a2', hair: '#8a5a3b', hairShade: '#6b4228', hairHi: '#aa7650',
      hairLen: 'long', glasses: false,
      top: '#f3e7d6', bottom: '#4a5775', shoe: '#6b4a3a'
    },
    ari: {            // NPC rabo de cavalo alto
      skin: '#f2c9ae', hair: '#8b5a3a', hairShade: '#6c4329', hairHi: '#a8754d',
      hairLen: 'ponytail', glasses: false,
      top: '#f4a8cb', bottom: '#f4a8cb', boots: '#eadcf2', shoe: '#eadcf2'
    },
    tay: {            // NPC franja loira
      skin: '#f6d6c0', hair: '#f1d68a', hairShade: '#d9b863', hairHi: '#fff0b8',
      hairLen: 'mid', bangs: true, lips: '#d1243a', glasses: false,
      top: '#3b2f78', bottom: '#3b2f78', sparkle: '#fbeaa0', boots: '#e7d7a4', shoe: '#e7d7a4'
    }
  },

  /* ---------- 1) QUESTIONÁRIO DE FISIOTERAPIA (a "desculpa") ---------- */
  physioQuiz: {
    questions: [
      { q: 'Qual é o maior osso do corpo humano?', a: ['Fêmur', 'Tíbia', 'Úmero', 'Rádio'], ok: 0 },
      { q: 'Qual músculo é o principal extensor do joelho?', a: ['Quadríceps femoral', 'Bíceps femoral', 'Gastrocnêmio', 'Sartório'], ok: 0 },
      { q: 'Quantos ossos tem o esqueleto de um adulto?', a: ['206', '180', '250', '300'], ok: 0 },
      { q: 'Qual plano anatômico divide o corpo em lado direito e lado esquerdo?', a: ['Sagital', 'Frontal', 'Transversal', 'Oblíquo'], ok: 0 },
      { q: 'Qual é a principal função dos tendões?', a: ['Ligar os músculos aos ossos', 'Ligar um osso a outro osso', 'Produzir células do sangue', 'Lubrificar as articulações'], ok: 0 },
      { q: 'O movimento de afastar o braço do corpo, lateralmente, chama-se:', a: ['Abdução', 'Adução', 'Rotação medial', 'Extensão'], ok: 0 },
      { q: 'Na biomecânica, qual é a unidade de força no Sistema Internacional?', a: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'], ok: 0 },
      { q: 'Qual músculo flexiona o cotovelo e também faz a supinação do antebraço?', a: ['Bíceps braquial', 'Tríceps braquial', 'Deltoide', 'Peitoral maior'], ok: 0 }
    ],
    okMsgs: ['ISSOOO! Mandou muito bem! 💗', 'Fisioterapeuta nata! ✨', 'Acertou! A Charlotte aprovaria 🐰', 'Perfeito! A Chloe latiu de orgulho 🐶', 'Que cérebro lindo! 🧠💕', 'Isso aí, futura doutora! 🩺'],
    badMsgs: ['Opa, escapou! Tenta de novo 💕', 'Quase! Respira e tenta outra vez 🌸', 'Hmm, não foi dessa vez... você consegue! ✨']
  },

  /* ---------- 5) DESAFIO DO CASAL ----------
     >>> EDITE com as piadas internas e memórias de vocês! <<<
     'ok' é o índice (começando em 0) da alternativa correta. */
  coupleQuiz: [
    { q: 'Como se chama a cachorrinha mais carente (e fofa) do mundo?', a: ['Chloe', 'Charlotte', 'Mel', 'Luna'], ok: 0 },
    { q: 'De que cor é a Charlotte, nossa coelha gordinha?', a: ['Cinza', 'Branca', 'Marrom', 'Rosa'], ok: 0 },
    { q: 'Qual é o modelo da moto mais linda do bairro?', a: ['Yamaha Fazer 150', 'Honda Biz 125', 'Honda CG 160', 'Kawasaki Ninja'], ok: 0 },
    { q: 'Em qual cidade fica a cervejaria RT166, nosso ponto de encontro?', a: ['Itapetininga', 'Sorocaba', 'São Paulo', 'Campinas'], ok: 0 },
    { q: 'Quantas cervejinhas você coletou pelo caminho?', a: ['4', '2', '6', '10'], ok: 0 },
    { q: 'Qual é a resposta certa para: "Você me ama?"', a: ['Mais que cerveja gelada, mais que moto na estrada e mais que carinho na Chloe 💗', 'Sim, mas só às terças', 'Preciso consultar a Charlotte', 'Depende do sinal do Wi-Fi'], ok: 0 }
  ],
  coupleOk: ['Acertou! Você me conhece demais 💞', 'Certinho! Meu coração fez pulinho 💓', 'Gênia! Nem precisava perguntar 😏'],
  coupleBad: ['Quase! Tenta de novo, meu amor 💕', 'Hmmm... pensa com o coração ❤️', 'Essa não! Mas eu te perdoo 😘'],

  /* ---------- Mensagem final (casamento) ---------- */
  finalMessage: 'Se eu pudesse escolher novamente todas as aventuras da minha vida, escolheria viver cada uma delas com você.',
  finalBonus: 'BÔNUS SECRETO: você achou todos os corações. Eu já sabia que você acharia cada pedacinho de mim. 💖',
  finalSignature: 'Feliz 1 ano de nós. 💗',
  /* Surpresa que aparece no final SÓ se ela pegar os 7 corações */
  gift: {
    playlistUrl: '',   // cole aqui o link da playlist do Spotify (ex: https://open.spotify.com/playlist/xxxx)
    playlistTitle: '🎧 Nossa playlist',
    playlistSub: 'Feita pra você, toque pra ouvir',
    voucherTitle: '💋 Vale-presente',
    voucherSub: 'Válido por muitos beijos, sem data de validade'
  },
  finalFrom: '— Rafa'
};

/* ==========================================================================
   DIÁLOGOS (cada linha: [quem, texto]). Quem = chave de G.CONFIG.names
   ========================================================================== */
G.TEXT = {
  intro: [
    ['narrator', 'Sábado, fim de tarde. Hoje tem encontro marcado na RT166, em Itapetininga... mas existe um probleminha.'],
    ['her', 'Cadê a chave da minha Fazer?! Eu deixei por aqui... eu acho.'],
    ['narrator', 'Dica: ande com WASD ou setas e use ESPAÇO (ou o botão ♥) para interagir com tudo. Explore!']
  ],

  bed1: [['narrator', 'Debaixo do travesseiro tem um bilhetinho dobrado: "Bom dia, linda. Hoje a aventura é nossa. — R. 💗"']]
  ,
  bed2: [['her', 'Minha cama. Tão fofinha... mas hoje não dá pra voltar a dormir!']],
  plant: [['her', 'A plantinha está viva! Um milagre, considerando que eu sou a responsável.']],
  nightstand: [['narrator', 'No criado-mudo tem um bilhetinho: "A chave não está aqui, mas a Chloe sempre sabe de tudo. Pergunte pra ela! 🐾  — R."']],
  note2: [['her', 'Ah, claro. A Chloe. Ela SEMPRE sabe de tudo.']],

  chloe1: [['chloe', 'Au au! Você vai sair sem me levar? Primeiro quero carinho!']],
  chloe1b: [['chloe', '*rola no chão, barriguinha pra cima* Aaaah, agora sim!'],
            ['chloe', 'Hmm... *fareja* ... Au! O cheiro da chave tá no casaco, lá na sala! 🐾']],
  chloeRandom: [
    [['chloe', 'Au! Mais carinho! Agora!']],
    [['chloe', '*late baixinho* Eu sou a melhor da casa. Au.']],
    [['chloe', '*abana o rabo tão forte que quase decola*']],
    [['chloe', 'Au au! Você vai demorar? Eu fico de guarda da casa. E da Charlotte. E do seu travesseiro.']]
  ],

  charlotte1: [['narrator', '*Charlotte te encara sem piscar. Ela sente cheiro de cenoura em algum lugar da cozinha...* 🥕']],
  charlotteFeed: [['narrator', '*nhac nhac nhac* Charlotte devora a cenoura inteira e te olha com cara de "tem mais?". Gordinha e feliz! 🐰💗']],
  charlotteRandom: [
    [['narrator', '*Charlotte dá uma voltinha redonda e se joga no feno.*']],
    [['narrator', '*Charlotte mexe o narizinho. Fofura nível máximo.*']],
    [['narrator', '*Charlotte te ignora com muita elegância.*']]
  ],

  fridge: [['her', 'Na gaveta de legumes... uma cenoura gigante! 🥕 (A Charlotte vai amar.)']],
  fridge2: [['her', 'Só sobrou água gelada e uma cerveja... não. Era só uma sombra. Melhor deixar quieto.']],
  coat: [['narrator', 'Você enfia a mão no bolso do casaco... tlim! 🔑'], ['her', 'A CHAVE DA FAZER! Obrigada, Chloe!']],
  coat2: [['her', 'Meu casaco favorito. Agora sem a chave dentro.']],
  sofa: [['her', 'Debaixo das almofadas: duas moedas, um biscoito de cachorro e uma meia. A chave não está aqui.']],
  tv: [['her', 'A TV está passando um documentário sobre biomecânica. Eu amo, mas hoje não dá tempo!']],
  bookshelf: [['her', '"Cinesiologia Clínica", "Anatomia de Netter"... Tentador estudar, mas hoje a aventura chama! 📚']],
  wardrobe: [['her', 'Roupas, mais roupas e uma meia solteira. O mistério da meia continua.']],
  desk: [['her', 'Notebook aberto num slide de Biomecânica. A chave não está aqui, mas o sono que ele me dá está.']],
  poster: [['her', 'O esqueleto me olha com cara de "e aí, já estudou o fêmur?". Estudei!']],
  photo: [['narrator', 'Um porta-retratos com duas pessoas sorrindo e um coraçãozinho. Nosso lugar favorito do mundo. 💗']],
  stove: [['her', 'Fogão limpinho. Hoje o jantar é na cervejaria!']],
  sink: [['her', 'Pia cheia de louça... depois eu lavo. (Mentira.)']],
  tools: [['her', 'Ferramentas da Rafa, todas organizadas por cor. Como ela consegue?']],
  helmet: [['her', 'Capacete, check! Segurança em primeiro lugar. 🪖']],
  noKeyMoto: [['her', 'Minha Fazer 150 branca, linda e... sem chave. Preciso achar a chave primeiro.']],
  motoGo: [['her', 'Capacete na cabeça, chave na ignição. Hoje a gente vai longe!'],
           ['narrator', 'Agora é só sair pela porta da garagem! (A Fazer anda mais rápido que você a pé.)']],
  garageDoorNoMoto: [['her', 'Não vou a pé até Itapetininga! Preciso da moto.']],
  keyNeeded: [['her', 'Ainda falta a chave. Vou procurar mais um pouco.']],

  roadStart: [
    ['phone', 'Rafa: Amor, passa pegando 4 cervejinhas pelo caminho? Estão espalhadas por aí (não pergunta, só vai). 🍺'],
    ['her', 'Só ela mesma pra me mandar numa missão dessas. Vamos lá!']
  ],
  barrier: (n) => [['narrator', `A cancela da cidade só abre com as 4 cervejinhas! (Regra do Rafa.) Você tem ${n}/4.`]],
  beersDone: [['her', 'Quatro cervejinhas na mochila! Agora, rumo à RT166!'], ['narrator', 'A cancela da cidade se abriu. Siga em frente! →']],
  busstop: [['narrator', 'Ponto de ônibus. Tabela de horários: "quando Deus quiser". 🚌']],
  garageExt: [['her', 'A garagem de casa. Mais um dia, mais uma fuga de moto. 😎']],
  houseExt: [['her', 'Minha casinha. A Chloe e a Charlotte estão de guarda lá dentro!']],
  pubExt: [['narrator', 'RT166! A fachada de tijolinho, as luzinhas acesas e cheiro de chopp no ar. É ali! 🍻']],
  capy: [
    [['narrator', 'A capivara te olha com muita paz interior. Ela sabe de tudo e não vai contar.']],
    [['narrator', 'Capivara zen. Nada a abala, nem uma Fazer 150 chegando perto.']],
    [['narrator', '*A capivara pisca devagar.* Parece que ela aprovou o seu look de motociclista.']],
    [['narrator', 'A capivara mastiga capim com o olhar de quem já viu de tudo.']]
  ],
  signs: [
    [['narrator', 'Placa: "Itapetininga a 12 km". E o coração a 100 por hora. 💗']],
    [['narrator', 'Placa: "Atenção: capivaras atravessando. Elas têm preferência."']],
    [['narrator', 'Placa: "Feira da roça: cenouras fresquinhas!" 🥕 (Charlotte aprova.)']],
    [['narrator', 'Placa: "Bem-vinda à cidade! Hoje tem cerveja gelada e amor demais."']]
  ],
  car: [['her', 'Um fusca quebrado, cheio de flores no capô. Alguém já foi muito feliz aqui.']],
  capyBump: 'Capivara na pista! 🦫',

  pubArrive: [
    ['you', 'Até que enfim! Achei que você tinha esquecido nosso encontro. Cadê as cervejas?'],
    ['her', 'Calma, amor! Trouxe as quatro. Foi uma verdadeira aventura!'],
    ['you', 'Você é a melhor aventureira do mundo. 🍻 Mas preciso confessar uma coisa...'],
    ['you', 'O ingresso do show do Luan Santana sumiu!'],
    ['her', 'O QUÊ?! A gente vai achar, amor. Eu juro.'],
    ['you', 'Ouvi dizer que duas artistas estão passando o som ali na cortina do SHOW. Elas viram alguma coisa. Fala com elas!']
  ],
  pubRafaWait: [
    [['you', 'A cortina do SHOW fica ali, à direita. Fala com a Diva Pop e com a Cantora Loira!']],
    [['you', 'Tô morrendo de ansiedade. Acha esse ingresso, por favor! 🎟️']]
  ],
  pubRafaTicket: [
    ['you', 'VOCÊ ACHOU?! É ele mesmo! Eu te amo, sabia?'],
    ['her', 'Eu também. Agora você me deve uma cerveja.'],
    ['you', 'Combinado. Mas antes... um último desafio: prove que você conhece a nossa história.']
  ],
  pubRafaQuizDone: [
    ['you', 'Você passou com louvor. Eu sabia.'],
    ['you', 'Agora fecha os olhos e confia em mim. Tenho uma última surpresa... 💍']
  ],
  pubRafaAfterQuiz: [[['you', 'Pronta? Vem comigo.']]],
  jukebox: [['narrator', '*A jukebox toca uma música antiga. Você dança dois segundos sem perceber.* 🎶']],
  menu: [['narrator', 'Quadro-negro: "Aventura IPA", "Pizza do Casal", "Chopp do Amor (ilimitado)". Tudo nota 10.']],
  tap: [['her', 'Torneiras de chopp artesanal. Mas eu já trouxe as minhas quatro!']],
  pubDart: [['her', 'Alvo de dardos. Não vou jogar... a última vez foi um desastre. A culpa foi do dardo.']],
  pubExitDoor: [['her', 'A moto está lá fora esperando. Agora a aventura continua aqui dentro!']],
  curtainLocked: [['her', 'Antes de entrar, melhor conversar com o Rafa.']],

  concertEnter: [['narrator', 'A cortina se abre e... luzes, fumaça e música! O show começou antes de começar.']],
  ari1: [
    ['ari', 'Hey! 🎤 Tô passando o som. Procurando um ingresso, né?'],
    ['ari', 'Dica: ele não está no palco, nem na plateia. Está onde o som é *misturado*, lá no fundão!']
  ],
  ariRepeat: [['ari', 'Lembra: onde o som é misturado, lá no fundão. Boa sorte! ✨']],
  tay1: [
    ['tay', 'Oi! 🎶 Eu tenho uma pista pra você... mas só entrego pra quem tem ritmo.'],
    ['tay', 'Aceita um desafio musical? Aperte as setas na hora certa (ou toque nos botões)!']
  ],
  tayWin: [
    ['tay', 'ARRASOU! Você tem ritmo no sangue! ✨'],
    ['tay', 'Pista: procure onde tem mais botões do que dedos nas suas mãos!']
  ],
  tayLose: [['tay', 'Quase! O ritmo tá no coração, não nos pés. Fala comigo de novo e a gente tenta outra vez! 💜']],
  tayRepeat: [['tay', 'Onde tem mais botões do que dedos... você já sabe! 💜']],
  desk0: [['her', 'Uma mesa de som com mil botões brilhando. Preciso de pistas antes de sair apertando tudo!']],
  deskFound: [['narrator', 'Entre os faders brilhando... um ingresso dourado! 🎟️'], ['her', 'ACHEI! O INGRESSO DO LUAN SANTANA! Preciso entregar pro Rafa!']],
  deskAfter: [['her', 'Mesa de som. O ingresso já está comigo. 🎟️']],
  merch: [['her', 'Barraquinha de camisetas: "Eu ❤ Fisioterapia"? Hm, essa eu levaria.']],
  speaker: [['her', 'A caixa de som vibra tanto que o meu fêmur ressoou.']],
  guitar: [['her', 'Um estojo de violão com palhetas e um bilhetinho: "Procure no lugar certo".']],
  cooler: [['her', 'Cooler cheio de gelo e água de coco. Nenhum ingresso por aqui.']],
  bag: [['her', 'Bolsa perdida com óculos escuros e glitter. Nenhum ingresso por aqui.']],
  concertExit: [['narrator', 'Voltar para a RT166?']],

  heart: ['narrator', 'Um coraçãozinho dourado! 💗 (Colecionável)'],

  bartender: [['narrator', 'O barman limpa um copo e sussurra: "O chopp do casal hoje sai por conta da casa."']],
  patronA: [
    [['narrator', '"Aquele cara... aquela moça... eles vêm sempre aqui. Fofos demais."']],
    [['narrator', '"A mesa do canto é a melhor da casa. Reservada por amor."']]
  ],
  patronB: [
    [['narrator', '"Tem show rolando lá nos fundos! Dizem que a cortina leva direto ao palco."']],
    [['narrator', '"A pizza do casal é a melhor de Itapetininga. Tá avisada."']]
  ],
  fans: [
    [['narrator', '"QUE SHOW!!!" grita a pessoa, pulando sem parar.']],
    [['narrator', '*A fã balança as luzinhas do celular. Muito bonito.*']],
    [['narrator', '"Você viu o ingresso brilhando por aí? Eu juro que vi um brilho dourado!"']],
    [['narrator', '"Eu sei todas as letras! Todas! Até as que nem existem!"']]
  ],
  weddingArrive: [
    ['narrator', 'Um jardim florido ao entardecer... e alguém esperando no altar.'],
    ['narrator', 'Caminhe até lá. (Chloe e Charlotte já estão na primeira fileira.)']
  ],
  weddingVows: [
    ['you', 'Você veio.'],
    ['her', 'Eu iria até o fim do mundo de Fazer 150.'],
    ['you', 'Esse último ano foi a melhor aventura da minha vida.'],
    ['her', 'A minha também. E olha que eu perdi a chave logo no começo.'],
    ['you', 'Quer viver todas as próximas aventuras comigo?'],
    ['her', 'Quero. Mil vezes. Todas elas.'],
    ['chloe', 'AU AU AU! (Isso foi um "aprovado".)'],
    ['narrator', '*Charlotte mexe o nariz com solenidade. Aprovado também.*']
  ]
};
