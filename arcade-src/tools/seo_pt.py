# -*- coding: utf-8 -*-
"""JoltJoy - textos em portugues do Brasil (pt-BR). Escrito a mao a partir de seo_text.py / build_site.py / blog.
Regras: sem superlativos nem rankings; sem nomes de concorrentes; titulos <=60, descricoes <=155."""

LANG = "pt"

HOME_TITLE = "Jogos Online Grátis - %%N%% Jogos Sem Baixar | JoltJoy"
HOME_DESC = ("Jogue %%N%% jogos online grátis sem baixar: quebra-cabeça, carro, corrida, tiro, "
             "vestir, culinária e 2 jogadores no celular ou no PC.")
HOME_H1 = "Jogos online grátis - jogue na hora, sem baixar"
HOME_HERO = ("Quebra-cabeça, carro e corrida, tiro, vestir, culinária e jogos de 2 jogadores - cerca de %%N%% "
             "para jogar no navegador do celular ou do computador. Sem baixar nada e sem cadastro.")
HOME_INTRO_H2 = "Jogue jogos grátis online no JoltJoy"
HOME_INTRO = (
    "O JoltJoy reúne %%N%% jogos grátis para jogar online direto no navegador. Escolha um quebra-cabeça "
    "para uma pausa tranquila, um jogo de carro ou de corrida para sentir velocidade, um jogo de tiro ou de "
    "stickman para ter ação, ou um jogo de vestir e de culinária para relaxar. Todo jogo abre na própria "
    "página: sem baixar, sem instalar aplicativo e sem cadastro. A maioria funciona no celular e no tablet, "
    "além do PC, do notebook ou do Chromebook, e alguns são jogos de 2 jogadores para você jogar com um "
    "amigo na mesma tela.")

HOME_FAQ = [
    ("Os jogos do JoltJoy são grátis?",
     "Sim. Todos os jogos são grátis. Alguns mostram um anúncio curto do distribuidor do jogo antes ou durante a partida; é assim que os desenvolvedores são pagos."),
    ("Preciso baixar alguma coisa?",
     "Não. São jogos de navegador em HTML5, então rodam no Chrome, Safari, Edge ou Firefox sem baixar nem instalar nada."),
    ("Dá para jogar no celular?",
     "Sim, mais da metade dos jogos funciona em celulares e tablets. A página de cada jogo informa se ele roda no celular ou se fica mais confortável no computador."),
    ("Preciso criar uma conta?",
     "Não é preciso conta nem cadastro. Os jogos que você abriu por último e a escolha de tema claro/escuro ficam salvos só no seu próprio navegador."),
    ("Tem jogos para jogar com amigos?",
     "Sim. Abra a categoria Multijogador para encontrar jogos de 2 jogadores no mesmo teclado ou na mesma tela, além de alguns jogos multijogador online."),
]

CAT_NAME = {
    "Puzzle": "Quebra-cabeça", "Casual": "Casuais", "Arcade": "Arcade", "Racing": "Corrida",
    "Adventure": "Aventura", "Shooting": "Tiro", "Action": "Ação", "Sports": "Esportes",
    "Girls & Dress Up": "Vestir e Moda", "Multiplayer": "Multijogador", "Board & Cards": "Cartas e Tabuleiro",
    "Simulation": "Simulação", "Match 3": "Combinar 3", "Strategy": "Estratégia", "Cooking": "Culinária",
}

CAT_SLUG = {
    "Puzzle": "quebra-cabeca", "Casual": "casuais", "Arcade": "arcade", "Racing": "corrida",
    "Adventure": "aventura", "Shooting": "tiro", "Action": "acao", "Sports": "esportes",
    "Girls & Dress Up": "vestir", "Multiplayer": "multijogador", "Board & Cards": "cartas-e-tabuleiro",
    "Simulation": "simulacao", "Match 3": "combinar-3", "Strategy": "estrategia", "Cooking": "culinaria",
}

CAT_BLURB = {
    "Puzzle": "Jogos de lógica, de organizar, de física e desafios que fazem você pensar.",
    "Casual": "Jogos fáceis de um toque e jogos relaxantes para uma pausa rápida.",
    "Arcade": "Jogos de arcade rápidos, de bater recorde, com controles simples.",
    "Racing": "Carros, motos, caminhões e pistas de manobras - dirija, drifte e corra.",
    "Adventure": "Explore mundos, pule fases e descubra o caminho para seguir em frente.",
    "Shooting": "Mire e atire: alvos, tanques, naves e arco e flecha (sem sangue).",
    "Action": "Stickman, luta, corrida sem fim e batalhas cheias de ação.",
    "Sports": "Futebol, basquete, golfe, sinuca e muito mais esporte.",
    "Girls & Dress Up": "Jogos de vestir, maquiagem, moda e decoração.",
    "Multiplayer": "Jogos de 2 jogadores, de duelo e estilo .io para jogar com amigos.",
    "Board & Cards": "Paciência, mahjong, xadrez, ludo e outros clássicos de cartas e tabuleiro.",
    "Simulation": "Construa, administre e simule - fazendas, lojas, cidades e profissões.",
    "Match 3": "Troque e combine joias, doces e peças em quebra-cabeças de combos.",
    "Strategy": "Planeje, defenda e conquiste em tower defense e jogos de estratégia.",
    "Cooking": "Cozinhe, asse e atenda clientes em jogos de cozinha e restaurante.",
}

# categoria -> (H1, <title>, meta description, texto de introducao)
CAT_SEO = {
    "Puzzle": ("Jogos de Quebra-cabeça - Jogos de Raciocínio Grátis",
               "Jogos de Quebra-cabeça Online Grátis | JoltJoy",
               "Jogos de quebra-cabeça online grátis: raciocínio, lógica, organizar, blocos, 2048, jigsaw e física. Sem baixar, no celular e no PC.",
               "Esta é a nossa maior categoria, cheia de jogos de quebra-cabeça para jogar online de graça. Separe cores e líquidos, deslize blocos, junte números em jogos no estilo 2048, desembarace cordas, monte jigsaws ou encare fases de física em que um movimento errado derruba tudo. Muitos desses jogos de raciocínio começam fáceis e ficam mais difíceis a cada fase, então servem tanto para uma pausa de dois minutos quanto para uma sessão longa. Eles rodam direto no navegador, sem baixar nada, e a maioria funciona com um simples toque no celular, para você exercitar a cabeça no ônibus, no almoço ou antes de dormir. Não sabe por onde começar? Experimente as primeiras fileiras desta página e use a busca para achar o tipo que mais combina com você."),
    "Casual": ("Jogos Casuais - Jogos Fáceis e Grátis para Jogar",
               "Jogos Casuais Online Grátis - Fáceis e Divertidos | JoltJoy",
               "Jogos casuais grátis, fáceis e relaxantes: um toque, idle, ASMR, de colorir e diversão rápida. Sem baixar, no celular ou no PC.",
               "Jogos casuais são feitos para uma pausa rápida e sem pressão. A maioria pede só um dedo ou um clique: toque para pular, arraste para colorir, deslize para arrumar ou apenas veja algo satisfatório se encaixando. Aqui você encontra jogos relaxantes no estilo ASMR de limpar e organizar, jogos idle e de clicar que continuam crescendo enquanto você descansa, corridas simples e muitos jogos alegres que a criançada também curte. Todos são grátis para jogar online, sem baixar e sem cadastro, e quase todos foram feitos para rodar bem em celulares e tablets. São uma boa escolha quando você tem cinco minutos livres e quer algo divertido, não algo difícil."),
    "Arcade": ("Jogos de Arcade - Jogue Arcade Grátis Online",
               "Jogos de Arcade Online Grátis - Clássicos e Novos | JoltJoy",
               "Jogos de arcade grátis: Bubble Shooter, quebra-tijolos, cobrinha, corrida sem fim e jogos de recorde. Sem baixar, jogue no navegador.",
               "Jogos de arcade têm tudo a ver com reflexo rápido e bater o próprio recorde. Esta categoria reúne jogos ágeis e fáceis de aprender, no espírito dos fliperamas clássicos: Bubble Shooter, quebra-tijolos, jogos da cobrinha, corridas sem fim, desafios de pulo e de tempo e caçadores de pontos com cara retrô. Cada rodada é curta, então é fácil cair no \"só mais uma\". Todos os jogos de arcade desta página são grátis para jogar online no navegador, sem baixar, e muitos aceitam controle por toque, então também funcionam no celular. Escolha um, aprenda os controles em poucos segundos e veja até onde você chega antes de o jogo acelerar."),
    "Racing": ("Jogos de Carro e Corrida - Grátis Online",
               "Jogos de Carro e Jogos de Corrida Online Grátis | JoltJoy",
               "Jogos de carro e de corrida grátis: drift, estacionar, moto, caminhão e manobras radicais. Sem baixar, jogue no PC ou no celular.",
               "Ligue o motor com jogos de carro e jogos de corrida grátis para jogar online na hora. Corra em ruas e pistas, faça drift nas curvas, mande manobras em rampas, pilote motos e motocross, dirija caminhões pesados ou teste sua habilidade em jogos de estacionar cheios de vagas apertadas. Alguns são simuladores de direção completos em 3D, outros são corridas rápidas vistas de cima ou de lado, perfeitas para uma pausa curta. Tudo roda no navegador, sem baixar, e a maioria aceita teclado no PC e controle por toque no celular. Use as primeiras fileiras para ver os mais jogados ou busque o veículo que você curte, como moto, caminhão ou estacionamento."),
    "Adventure": ("Jogos de Aventura - Aventuras Grátis Online",
                  "Jogos de Aventura Grátis - Plataforma e Fuga | JoltJoy",
                  "Jogos de aventura grátis: plataforma, jogos de fuga, exploração e fases de pular e correr. Sem baixar, funciona no navegador.",
                  "Jogos de aventura deixam você explorar, pular e resolver enigmas ao longo de uma história ou de um mundo inteiro. Nesta categoria há jogos de plataforma em que cada pulo precisa de tempo certo, jogos de fuga e de objetos escondidos em que você procura pistas, jogos de exploração com segredos para descobrir e missões por fases com um herói para levar até o fim. Alguns são curtos e leves, outros levam um tempo para terminar. Todos são grátis para jogar online, sem baixar, então você começa uma aventura em segundos no computador, e muitos também rodam bem no celular ou no tablet. Os jogos que você abriu por último ficam guardados na página inicial para você voltar depois."),
    "Shooting": ("Jogos de Tiro - Jogos de Tiro Grátis Online",
                 "Jogos de Tiro Online Grátis - Sem Baixar | JoltJoy",
                 "Jogos de tiro grátis: tiro ao alvo, arco e flecha, tanques, naves e sniper, sem sangue. Sem baixar, jogue direto no navegador.",
                 "Teste sua mira com jogos de tiro grátis para jogar online no navegador. Esta categoria traz jogos de tiro ao alvo e de arco e flecha, batalhas de tanques, naves espaciais, quebra-cabeças de canhão e de atirar bolinhas e jogos de tiro no estilo arcade em que você derrota ondas de inimigos. Deixamos de fora jogos com sangue, violência explícita ou terror, para que o foco fique na habilidade e no tempo certo, não no susto. Não há nada para baixar: aperte Jogar e use o mouse, o teclado ou a tela de toque. Muitos são fáceis de aprender e difíceis de dominar, o que faz deles uma boa pedida quando você quer ação que caiba em poucos minutos."),
    "Action": ("Jogos de Ação - Stickman, Luta e Mais",
               "Jogos de Ação Online Grátis - Stickman e Luta | JoltJoy",
               "Jogos de ação grátis: jogos de stickman, luta, ninja, corrida e batalha. Sem baixar, jogue na hora no PC e no celular.",
               "Jogos de ação não deixam você parado. Aqui você joga jogos de stickman, jogos de luta e de pancadaria, aventuras de ninja e de herói, arenas de batalha, jogos de gancho e balanço e corridas rápidas que testam seus reflexos. Alguns são pura diversão de apertar botões, outros pedem tempo certo ou um pouco de estratégia para passar de cada fase. Deixamos de fora títulos com sangue ou violência explícita. Todo jogo de ação do JoltJoy é grátis para jogar online, sem baixar, então você entra direto no computador, e muitos também têm controle por toque para celulares e tablets. Se você gosta de desafio, procure jogos com progresso por fases e upgrades que fazem você voltar sempre."),
    "Sports": ("Jogos de Esporte - Jogue Esportes Grátis Online",
               "Jogos de Esporte Online Grátis - Futebol e Sinuca | JoltJoy",
               "Jogos de esporte grátis: futebol, basquete, sinuca, golfe, boliche e mais. Sem baixar, jogue no celular ou no PC.",
               "Marque gols, acerte cestas e quebre recordes com jogos de esporte grátis para jogar online. Esta categoria tem jogos de futebol com pênaltis e partidas completas, arremessos de basquete, sinuca (bola 8 e bola 9), golfe e minigolfe, boliche, tênis, arco e flecha e muito mais. Alguns são desafios rápidos de uma tacada que se aprendem em segundos, outros são partidas inteiras contra o computador. Todos rodam no navegador, sem baixar, então não há nada para instalar, e muitos têm controles de toque simples que funcionam bem no celular. Jogos de esporte são ótimos para uma pausa competitiva rápida; tente superar sua pontuação cada vez que voltar."),
    "Girls & Dress Up": ("Jogos de Vestir - Moda e Maquiagem Grátis",
                         "Jogos de Vestir Online Grátis - Moda e Maquiagem | JoltJoy",
                         "Jogos de vestir grátis: moda, transformação, maquiagem, princesas e design. Sem baixar, jogue no celular ou no computador.",
                         "Monte looks, teste penteados novos e crie visuais em jogos de vestir grátis para jogar online. Esta categoria reúne jogos de moda e estilo, jogos de maquiagem e transformação, princesas e bonecas para vestir, salões de unhas e spa e jogos de decorar quartos ou bolos. Na maioria não existe resposta errada, então você pode misturar cores e estilos até o visual ficar do seu jeito, e alguns trazem pequenas histórias ou desafios para cumprir. Tudo é grátis e roda no navegador, sem baixar e sem cadastro. Muitos desses jogos de vestir foram feitos para telas de toque, então funcionam muito bem no celular e no tablet, além do PC."),
    "Multiplayer": ("Jogos de 2 Jogadores e Multijogador - Grátis",
                    "Jogos de 2 Jogadores e Multijogador Online | JoltJoy",
                    "Jogos de 2 jogadores e multijogador grátis para jogar com amigos: duelos, .io e mesma tela. Sem baixar, jogue no navegador.",
                    "Jogue junto com jogos de 2 jogadores e jogos multijogador grátis. Muitos jogos desta categoria deixam duas pessoas dividirem o mesmo teclado ou a mesma tela, para correr, lutar ou competir lado a lado com um amigo ou alguém da família. Outros são jogos estilo .io e online, em que você enfrenta outras pessoas ou bots numa arena. Veja a descrição de cada jogo para saber se ele é de 2 jogadores na mesma tela ou online. Tudo roda no navegador, sem baixar e sem conta, o que facilita começar uma partida rápida. Se hoje você quer jogar sozinho, a maioria desses jogos também tem um modo contra o computador."),
    "Board & Cards": ("Jogos de Cartas e Tabuleiro - Paciência, Mahjong, Xadrez",
                      "Jogos de Cartas e de Tabuleiro Online Grátis | JoltJoy",
                      "Jogos de cartas e de tabuleiro grátis: paciência, mahjong, xadrez, ludo, dominó e mais. Sem baixar, jogue no celular ou no PC.",
                      "Aproveite clássicos dos jogos de cartas e de tabuleiro online de graça. Esta categoria tem vários tipos de paciência, como Klondike, Spider, FreeCell, Pirâmide e TriPeaks, muitos jogos de mahjong paciência para combinar peças, xadrez, ludo, dominó, damas e outros jogos de mesa conhecidos. São tranquilos, fáceis de pegar e bons para treinar a memória e o planejamento. Todo jogo roda no navegador, sem baixar, então não tem baralho nem tabuleiro para arrumar, e a maioria funciona bem com mouse ou tela de toque. Alguns jogos de tabuleiro também deixam você jogar contra um amigo no mesmo aparelho ou contra o computador."),
    "Simulation": ("Jogos de Simulação - Simuladores Grátis Online",
                   "Jogos de Simulação Online Grátis - Tycoon | JoltJoy",
                   "Jogos de simulação grátis: simuladores de direção, fazenda, loja, construir cidades, tycoon idle e profissões. Sem precisar baixar.",
                   "Jogos de simulação deixam você experimentar uma profissão, tocar um negócio ou construir algo passo a passo. Nesta categoria você pode administrar lojas e fazendas, fazer crescer um império tycoon em jogos idle, construir cidades, dirigir veículos realistas em simuladores ou testar trabalhos do dia a dia, de caixa de mercado a mecânico. O progresso costuma vir aos poucos, então é gostoso voltar e ver o quanto você cresceu. Todos esses jogos de simulação são grátis para jogar online, sem baixar e sem cadastro, direto no navegador do computador, e alguns também rodam no celular e no tablet. Leia a descrição de cada jogo para achar o tipo de simulação que mais combina com você."),
    "Match 3": ("Jogos de Combinar 3 - Match 3 Grátis, Sem Baixar",
                "Jogos de Combinar 3 Online Grátis - Match 3 | JoltJoy",
                "Jogos de combinar 3 (match 3) grátis sem baixar: troque joias, doces, frutas e peças em quebra-cabeças de combos. No celular e no PC.",
                "Jogos de combinar 3 são simples de aprender e difíceis de largar. Troque duas peças vizinhas para alinhar três ou mais joias, doces, frutas ou peças iguais, tire-as do tabuleiro e dispare combos e peças especiais para fazer mais pontos. Muitos jogos daqui têm centenas de fases com metas a cumprir num número limitado de jogadas, enquanto outros têm modos sem fim, bem relaxantes. Você pode jogar todos esses jogos match 3 online de graça, sem baixar nada, e eles funcionam bem com o mouse no PC ou com o dedo no celular. Jogos de combinar peças (tile match) e de ligar peças também estão nesta categoria."),
    "Strategy": ("Jogos de Estratégia - Tower Defense e Mais",
                 "Jogos de Estratégia Online Grátis - Tower Defense | JoltJoy",
                 "Jogos de estratégia grátis: tower defense, guerra, exércitos e planejamento. Sem baixar, jogue direto no navegador.",
                 "Jogos de estratégia recompensam mais o planejamento do que dedos rápidos. Posicione torres ao longo do caminho nos jogos de tower defense, monte e comande um exército, conquiste território ou pense bem em cada jogada para passar a perna no computador. A maioria das fases pode ser vencida de mais de um jeito, então vale testar táticas e upgrades diferentes. Todo jogo de estratégia desta página é grátis para jogar online, sem baixar, então você começa na hora no navegador do computador, e alguns também funcionam com toque em celulares e tablets. Se você gosta de pensar alguns passos à frente, talvez curta também as categorias de quebra-cabeça e de cartas e tabuleiro."),
    "Cooking": ("Jogos de Culinária - Restaurante e Cozinha Grátis",
                "Jogos de Culinária Online Grátis - Restaurante | JoltJoy",
                "Jogos de culinária grátis: cuide de um restaurante, faça bolos e pizza e atenda os clientes rápido. Sem baixar, no celular e no PC.",
                "Entre na cozinha com jogos de culinária grátis. Cuide de um restaurante movimentado ou de um food truck, anote pedidos e sirva os clientes antes que a paciência deles acabe, asse bolos e biscoitos, prepare pizza e hambúrguer ou siga receitas simples passo a passo. Alguns jogos de cozinhar são desafios rápidos de administrar o tempo, outros são tranquilos e criativos. Todos são grátis para jogar online, sem baixar, direto no navegador, e a maioria tem controles simples de tocar ou arrastar que funcionam bem tanto no celular quanto no computador. Faça upgrades na sua cozinha aos poucos e veja quantos clientes felizes você consegue atender num dia."),
}

# ---------------------------------------------------------------- paginas de cauda longa (/play/<slug>/), chave = slug em ingles
LANDING = {
  "solitaire-online-free": dict(
    slug="paciencia-online-gratis", label="Paciência",
    title="Paciência Online Grátis - Spider, FreeCell e Mais | JoltJoy",
    desc="Jogue paciência online grátis: Klondike, Spider, FreeCell, Pirâmide e TriPeaks. Sem baixar, sem cadastro, no celular e no PC.",
    h1="Paciência Online Grátis", blurb="A clássica paciência de cartas para jogar no navegador.",
    intro=("A paciência é o jogo de cartas que muita gente conheceu no computador do trabalho, e continua sendo um dos jeitos mais tranquilos de passar dez minutos. "
           "Esta página junta num só lugar os jogos de paciência do JoltJoy: o Klondike clássico, em que você monta os quatro naipes do Ás ao Rei; o Spider, em que "
           "você organiza longas sequências de um mesmo naipe; o FreeCell, em que todas as cartas ficam viradas para cima e quase toda distribuição tem solução; e "
           "variantes mais rápidas como Pirâmide, TriPeaks e Tri Towers, em que você tira cartas um ponto acima ou abaixo. Algumas versões trazem estações do ano, "
           "histórias ou uma fazenda para liberar, mas as regras de fundo continuam as mesmas. Todo jogo roda no navegador, então não há nada para baixar nem conta "
           "para criar. A maioria funciona com toque ou arrastando no celular e com o mouse no PC. Se você está começando, vá de Klondike ou TriPeaks; se gosta de "
           "pensar à frente, o FreeCell recompensa mais o planejamento do que a sorte."),
    faq=[("A paciência é grátis aqui?", "Sim. Todos os jogos de paciência desta página são grátis e rodam no navegador. Alguns mostram um anúncio curto do distribuidor do jogo."),
         ("Qual paciência é mais fácil para começar?", "TriPeaks e Klondike são ótimas primeiras escolhas. No TriPeaks você só escolhe uma carta um ponto acima ou abaixo, e o Klondike é a versão clássica que quase todo mundo conhece."),
         ("Dá para jogar paciência no celular?", "Sim. A maioria desses jogos funciona em celulares e tablets. A página de cada jogo diz se ele foi feito para celular ou se fica mais confortável no computador.")]),

  "mahjong-online-free": dict(
    slug="mahjong-online-gratis", label="Mahjong",
    title="Mahjong Online Grátis - Jogos de Combinar Peças | JoltJoy",
    desc="Jogue mahjong online grátis: mahjong paciência clássico, mahjong connect e quebra-cabeças de combinar peças. Sem baixar, no celular ou no PC.",
    h1="Mahjong Online Grátis", blurb="Mahjong paciência e jogos de combinar peças, grátis no navegador.",
    intro=("Os jogos de mahjong daqui são o mahjong paciência e seus parentes, não o jogo de mesa para quatro pessoas. A ideia é simples: encontre duas peças iguais "
           "que estejam livres, ou seja, sem nenhuma peça por cima e com pelo menos um dos lados compridos aberto, e tire as duas. Limpe o tabuleiro inteiro e você "
           "vence. Parece fácil, mas a ordem faz diferença, porque tirar o par errado logo no começo pode deixar uma peça presa no final. Os jogos de mahjong connect "
           "mudam um pouco a regra: duas peças iguais podem ser ligadas se uma linha com no máximo duas curvas unir as duas. Nesta página você encontra montagens "
           "clássicas, conjuntos temáticos e de datas especiais com pássaros, selvas ou palácios, e algumas versões relaxantes de combinar três. São grátis, não "
           "precisam de download e rodam em qualquer navegador moderno. Uma dica para quem está começando: antes de tirar um par, procure as peças empilhadas mais "
           "alto ou que bloqueiam fileiras longas e libere essas primeiro."),
    faq=[("É o mesmo mahjong jogado por quatro pessoas?", "Não. Estes são jogos de mahjong paciência e de combinar peças para um jogador. Você tira pares de peças iguais até limpar o tabuleiro."),
         ("Quais peças posso tirar no mahjong paciência?", "Uma peça está livre quando não há nenhuma peça em cima dela e o lado esquerdo ou direito está aberto. Você pode tirar duas peças livres com o mesmo desenho."),
         ("Esses jogos de mahjong precisam de download?", "Não. São jogos de navegador, então abrem na própria página no Chrome, Safari, Edge ou Firefox, no celular ou no computador.")]),

  "2048-game-online": dict(
    slug="jogo-2048-online", label="2048",
    title="Jogo 2048 Online - Quebra-cabeças de Números | JoltJoy",
    desc="Jogue o 2048 online grátis e novas versões: 2048 em 3D, 2048 cobrinha e com blocos. Junte os números sem baixar, no celular ou no PC.",
    h1="Jogo 2048 Online", blurb="Deslize, junte e dobre os números - o 2048 clássico e novas versões.",
    intro=("O 2048 é um quebra-cabeça de números com uma única regra: quando duas peças com o mesmo número se encostam, elas viram uma só, valendo o dobro. Você "
           "começa com 2 e 4, vai juntando e tenta chegar à peça 2048 antes de o tabuleiro encher. A versão clássica é jogada numa grade de quatro por quatro com as "
           "setas do teclado ou deslizando o dedo, e esta página também reúne as variações mais novas da ideia: 2048 com blocos que caem, em mundos 3D, como uma "
           "cobrinha que cresce quando come um número igual ou como uma bola que você joga numa bola igual. Todas têm aquele momento gostoso em que uma longa "
           "sequência de junções limpa o tabuleiro. Os jogos são grátis, abrem direto no navegador e muitos foram feitos para celular. A dica mais útil para o jogo "
           "clássico é manter a sua maior peça num canto e montar a fileira ao lado dela, em vez de mexer para todas as direções."),
    faq=[("Como ganhar no 2048?", "Junte peças iguais até uma delas mostrar 2048. Manter a maior peça num canto e preencher a fileira ao lado facilita muito."),
         ("O 2048 é grátis para jogar online?", "Sim. Todo jogo 2048 desta página é grátis e roda no navegador, sem baixar e sem conta."),
         ("Dá para continuar depois do 2048?", "Na maioria das versões, sim. Você pode seguir juntando até 4096 e além, até o tabuleiro encher.")]),

  "bubble-shooter-free-online": dict(
    slug="bubble-shooter-gratis", label="Bubble Shooter",
    title="Bubble Shooter Grátis Online - Estoure Bolhas | JoltJoy",
    desc="Jogue Bubble Shooter grátis online: mire, junte três cores iguais e estoure as bolhas. Fases clássicas e novas, sem baixar, no celular ou PC.",
    h1="Jogos de Bubble Shooter Grátis Online", blurb="Mire, junte três cores e estoure as bolhas.",
    intro=("No Bubble Shooter você mira uma bolha colorida da parte de baixo da tela e atira no grupo lá em cima. Junte três ou mais da mesma cor e elas estouram; "
           "derrube as bolhas que seguram um grupo e tudo o que estava pendurado embaixo cai junto, e é daí que vêm as pontuações altas. O grupo desce um pouco "
           "depois de alguns erros, então cada tiro conta. Esta página reúne os jogos de Bubble Shooter do JoltJoy: versões clássicas de arcade, jogos por fases com "
           "piratas, frutas, oceanos e espaço, e algumas ideias mais novas que misturam o jogo de bolinhas com juntar números. Todos são grátis, rodam no navegador "
           "e funcionam com o mouse ou com o dedo. Dois hábitos ajudam muito: rebata os tiros nas paredes laterais para alcançar brechas difíceis e mire nas bolhas "
           "perto do topo que seguram grupos grandes, em vez de estourar grupinhos lá embaixo."),
    faq=[("Como se joga Bubble Shooter?", "Mire e atire uma bolha no grupo de cima. Quando três ou mais bolhas da mesma cor se encostam, elas estouram, e as que ficam soltas caem."),
         ("Posso rebater o tiro na parede?", "Sim. Em quase todo Bubble Shooter as paredes laterais rebatem a bolha, o que ajuda a alcançar brechas que você não acerta direto."),
         ("Esses jogos de Bubble Shooter são grátis?", "Sim. São jogos de navegador grátis, sem baixar. Alguns mostram um anúncio curto do distribuidor do jogo entre as fases.")]),

  "bike-games-online": dict(
    slug="jogos-de-moto", label="Jogos de Moto",
    title="Jogos de Moto Online Grátis - Motocross e Manobras | JoltJoy",
    desc="Jogos de moto online grátis: motocross, trilha, manobras radicais e corrida no trânsito. Sem baixar, jogue no navegador do celular ou do PC.",
    h1="Jogos de Moto Online", blurb="Motocross, motos de trilha, manobras e corridas de moto.",
    intro=("Nos jogos de moto, equilíbrio importa tanto quanto velocidade. Incline demais para trás numa rampa e você capota; caia com a roda da frente e é tombo na "
           "certa. Esta página reúne os jogos de moto e de bicicleta do JoltJoy: pistas de motocross e de trilha com saltos e lama, jogos de manobras em que você "
           "emenda empinadas e mortais para ganhar pontos, jogos de moto no trânsito em que você costura entre os carros na estrada e algumas descidas de mountain "
           "bike. Alguns usam física de lado, como um jogo de trial clássico, outros põem a câmera atrás do piloto em 3D. Todo jogo é grátis e roda direto no "
           "navegador, sem baixar. No computador você costuma pilotar com as setas do teclado ou W, A, S e D; no celular, procure controle por inclinação ou botões "
           "na tela. Um bom hábito nos jogos de manobra é soltar o acelerador logo antes do salto e nivelar a moto no ar, para as duas rodas tocarem o chão juntas."),
    faq=[("Que tipos de jogos de moto tem aqui?", "Motocross e corrida de trilha, jogos de manobras e de trial, jogos de moto no trânsito e na estrada e descidas de mountain bike."),
         ("Como controlo a moto?", "No computador, a maioria dos jogos usa as setas ou W, A, S, D para acelerar, frear e inclinar. No celular, usam botões na tela ou inclinação."),
         ("Preciso baixar alguma coisa?", "Não. Todos os jogos de moto abrem no navegador, na página do jogo. Não há aplicativo para instalar nem conta.")]),

  "truck-games-online": dict(
    slug="jogos-de-caminhao", label="Jogos de Caminhão",
    title="Jogos de Caminhão Online Grátis - Monster Truck | JoltJoy",
    desc="Jogos de caminhão online grátis: monster trucks, entrega de carga, off-road e simuladores de caminhão. Sem baixar, no celular ou no PC.",
    h1="Jogos de Caminhão Online", blurb="Monster trucks, fretes, off-road e direção de caminhão.",
    intro=("Os jogos de caminhão trocam a velocidade pura por peso e controle. Um caminhão carregado demora para frear, balança nas curvas fechadas e pede cuidado "
           "nas subidas íngremes, e é justamente isso que faz uma entrega bem-feita dar gosto. Nesta página estão os jogos de caminhão do JoltJoy: jogos de monster "
           "truck com rodas enormes, rampas e carros amassados; jogos de carga e entrega em que você leva toras, petróleo ou mercadorias pelo mapa sem deixar nada "
           "cair; direção off-road e na neve, em pistas de gelo ou de lama; e simuladores de estacionar e dirigir caminhão. São jogos de navegador grátis, então você "
           "começa a jogar sem baixar nada e sem conta. A maioria usa as setas ou W, A, S, D no computador, e muitos têm pedais na tela para o celular. Se a sua "
           "carga vive caindo, diminua a velocidade antes dos buracos e das curvas em vez de frear em cima deles; isso faz mais diferença do que um motor mais forte."),
    faq=[("Que jogos de caminhão posso jogar aqui?", "Jogos de manobras com monster truck, direção com carga e entregas, caminhões off-road e na neve e simuladores de estacionar e dirigir caminhão."),
         ("Os jogos de caminhão são grátis?", "Sim. Todo jogo de caminhão desta página é grátis e roda no navegador. Alguns mostram um anúncio curto do distribuidor do jogo."),
         ("Os jogos de caminhão funcionam no celular?", "Muitos funcionam. A página de cada jogo diz se ele roda no celular ou se fica mais confortável no computador.")]),

  "parking-games-online-free": dict(
    slug="jogos-de-estacionar", label="Jogos de Estacionar",
    title="Jogos de Estacionar Online Grátis - Carro 3D | JoltJoy",
    desc="Jogos de estacionar online grátis: simuladores de estacionar carro em 3D, ônibus e caminhão, e quebra-cabeças de estacionamento. Sem baixar.",
    h1="Jogos de Estacionar Online Grátis", blurb="Estacione carros, ônibus e caminhões - ou desafogue um estacionamento lotado.",
    intro=("Os jogos de estacionar testam a habilidade que a maioria dos jogos de direção deixa de lado: controle lento e preciso num espaço apertado. Nos simuladores "
           "de estacionamento em 3D você guia um carro, um ônibus ou um caminhão por um percurso de cones e barreiras e para dentro da vaga marcada sem encostar em "
           "nada. Alguns acrescentam uma prova de autoescola, um serviço de manobrista com cronômetro ou ruas da cidade à noite. E há os quebra-cabeças de "
           "estacionamento lotado, em que você olha de cima para um pátio cheio e decide qual carro pode sair primeiro, na ordem certa, até esvaziar tudo. Esta "
           "página reúne os dois tipos do catálogo do JoltJoy. Todos são grátis e rodam no navegador, sem baixar. Nos simuladores, dê toques curtos no acelerador e "
           "olhe a visão lateral antes de virar; nos quebra-cabeças, procure o único carro com caminho livre e vá pensando de trás para a frente a partir da saída. "
           "Novos jogos de estacionar entram conforme o catálogo cresce, então volte de vez em quando."),
    faq=[("O que é um jogo de estacionamento lotado?", "Um quebra-cabeça visto de cima. Os carros se bloqueiam, e você escolhe qual sai primeiro para que o estacionamento inteiro esvazie."),
         ("Esses jogos de estacionar são grátis?", "Sim. Todos são jogos de navegador grátis, sem baixar e sem cadastro."),
         ("Posso jogar jogos de estacionar carro no celular?", "Muitos funcionam no celular, com volante e pedais na tela. A página do jogo informa se ele foi feito para celular.")]),

  "merge-games-online-free": dict(
    slug="jogos-de-juntar", label="Jogos de Juntar",
    title="Jogos de Juntar (Merge) Online Grátis, Sem Baixar | JoltJoy",
    desc="Jogos de juntar (merge) online grátis, sem baixar: junte frutas, blocos, números, animais e construções para liberar itens novos. No celular ou PC.",
    h1="Jogos de Juntar Online Grátis", blurb="Junte dois iguais para criar algo novo.",
    intro=("Todo jogo de juntar, ou jogo de merge, parte da mesma ideia: coloque duas coisas iguais juntas e elas viram algo maior. Dois cupcakes viram um bolo, dois "
           "bloquinhos viram um número maior, dois dragões bebês viram um dragão adulto. A partir daí os jogos seguem caminhos bem diferentes. Alguns são "
           "quebra-cabeças tranquilos em que você solta frutas ou blocos numa caixa e tenta não deixar transbordar. Outros são construções sem pressa em que você "
           "junta itens para reformar um jardim, um hotel ou uma fazenda, e alguns usam a junção para fortalecer carros, armas ou monstros para uma batalha. Esta "
           "página lista os jogos de merge do catálogo do JoltJoy para você achar o estilo de que gosta. São grátis, rodam no navegador sem baixar e a maioria foi "
           "feita para tela de toque. Uma dica simples que funciona em quase todos: não junte tudo de uma vez; deixe alguns pares esperando para ter espaço e opções "
           "mais tarde."),
    faq=[("O que é um jogo de juntar (merge)?", "Um jogo em que você combina dois itens iguais para criar um item novo, de nível mais alto, e continua combinando para liberar mais."),
         ("Os jogos de juntar são grátis e sem baixar?", "Sim. Todos são jogos HTML5 grátis que abrem no navegador do celular ou do computador."),
         ("O 2048 é um jogo de juntar?", "Sim. O 2048 é um dos jogos de juntar números mais conhecidos. Também temos uma página separada só para jogos 2048.")]),

  "stickman-games-online": dict(
    slug="jogos-de-stickman", label="Jogos de Stickman",
    title="Jogos de Stickman Online Grátis, Sem Baixar | JoltJoy",
    desc="Jogos de stickman online grátis: luta, arco e flecha, parkour, ragdoll e tiro com bonecos de palito. Sem baixar, no navegador do celular ou PC.",
    h1="Jogos de Stickman Online", blurb="Luta, arco e flecha, parkour e ragdoll com stickman.",
    intro=("Um boneco de palito é só um círculo e alguns traços, mas esse visual simples deixa quem cria o jogo focar em movimento e física, e é por isso que os jogos "
           "de stickman são tão variados. Nesta página você encontra jogos de luta de stickman com combos e golpes especiais, duelos de arco e flecha em que você "
           "calcula o ângulo e a força de cada flecha, jogos de plataforma e parkour cheios de espinhos e blocos que se mexem, jogos de ragdoll em que a graça está "
           "no tombo, e alguns jogos de tiro e quebra-cabeças com stickman. Alguns dá para jogar em duas pessoas no mesmo teclado. Todo jogo é grátis e abre direto "
           "no navegador, sem baixar e sem conta. Os controles costumam ser as setas ou W, A, S, D, com uma ou duas teclas para as ações, e muitos jogos também têm "
           "botões de toque para celular. Nos jogos de arco e flecha, um bom hábito é mudar só uma coisa entre um tiro e outro, o ângulo ou a força, para aprender "
           "rápido até onde cada flecha vai."),
    faq=[("Que tipos de jogos de stickman existem?", "Luta, arco e flecha, parkour e plataforma, jogos de física ragdoll, tiro e alguns quebra-cabeças, todos com personagens de palito."),
         ("Dá para jogar stickman em 2 jogadores aqui?", "Alguns, sim. Procure \"2 player\" na descrição ou nas tags do jogo; esses dá para jogar no mesmo teclado."),
         ("Preciso baixar os jogos de stickman?", "Não. Eles rodam no navegador, na página do jogo, no celular ou no computador.")]),

  "io-games-online-free": dict(
    slug="jogos-io", label="Jogos .io",
    title="Jogos IO Online Grátis - Snake, Paper e Arena | JoltJoy",
    desc="Jogos .io online grátis: snake.io, jogos de território no estilo paper.io e batalhas em arena. Cresça, sobreviva e suba no ranking. Sem baixar.",
    h1="Jogos IO Online Grátis", blurb="Cresça, sobreviva e suba no ranking nos jogos .io.",
    intro=("O nome vem do endereço na web que muitos desses jogos usaram no início, e o estilo pegou: você entra numa arena como algo pequeno, come, coleta ou "
           "conquista para crescer e tenta continuar vivo enquanto todo mundo em volta faz a mesma coisa. Nos jogos de cobrinha .io você desliza, engole bolinhas "
           "brilhantes e cerca cobras maiores; nos jogos de território no estilo paper.io você recorta terreno sem deixar ninguém cruzar o seu rastro; e os jogos de "
           "arena misturam tiro, aviões ou magos. Alguns jogos .io conectam você com jogadores de verdade online, enquanto outros enchem a arena de jogadores "
           "controlados pelo computador para você começar na hora. Todos os jogos desta página são grátis e rodam no navegador, sem baixar. Um hábito que ajuda em "
           "quase todo jogo .io: fique perto das bordas enquanto ainda é pequeno e só enfrente os outros quando estiver claramente maior do que eles."),
    faq=[("O que significa .io no nome dos jogos?", "Começou como a terminação do endereço na web usada pelos primeiros jogos de arena no navegador. Hoje descreve jogos rápidos de arena em que você cresce coletando e sobrevive contra os outros."),
         ("Nos jogos .io eu jogo contra pessoas de verdade?", "Alguns sim, outros usam jogadores do computador. A descrição do jogo costuma dizer se ele é multijogador online."),
         ("Os jogos .io são grátis?", "Sim. Todos os jogos .io desta página são jogos de navegador grátis, sem baixar.")]),

  "drift-games-online": dict(
    slug="jogos-de-drift", label="Jogos de Drift",
    title="Jogos de Drift Online Grátis - Drift de Carro | JoltJoy",
    desc="Jogos de drift online grátis: derrape o carro nas curvas, emende drifts para ganhar pontos e corra em cidade, pista e kart. Sem baixar.",
    h1="Jogos de Drift Online", blurb="Derrape de lado nas curvas e emende drifts para fazer pontos.",
    intro=("Fazer drift é deslizar o carro de lado numa curva de propósito, mantendo o controle enquanto as rodas de trás perdem aderência. Nos jogos de drift, os "
           "pontos vêm de quanto tempo, com que velocidade e o quanto perto da borda você segura essa derrapagem. Esta página reúne os jogos do JoltJoy em que o "
           "drift é a habilidade principal ou uma parte importante da corrida: pistas de drift e ruas da cidade com multiplicador de pontos, corridas de kart em que "
           "o drift carrega um turbo e jogos de corrida de carro em que uma derrapada no tempo certo num grampo garante a volta. São grátis e rodam no navegador, sem "
           "baixar. No computador, a maioria usa as setas do teclado com Espaço ou Shift para o freio de mão; no celular, procure os botões na tela. Uma dica que "
           "funciona em quase todos: comece a curva cedo, dê um toque no freio de mão para soltar a traseira, depois esterce para o outro lado e use o acelerador "
           "para manter o ângulo."),
    faq=[("Como fazer drift nos jogos de carro do navegador?", "Entre na curva, dê um toque no freio de mão (geralmente Espaço) para a traseira escorregar, depois contraesterce e use o acelerador para segurar o drift."),
         ("Esses jogos de drift são grátis?", "Sim. São jogos de navegador grátis, sem baixar e sem cadastro."),
         ("Posso jogar jogos de drift no celular?", "Muitos funcionam no celular com controles de toque. A página de cada jogo diz se ele foi feito para celular.")]),

  "snake-games-online": dict(
    slug="jogos-da-cobrinha", label="Jogos da Cobrinha",
    title="Jogos da Cobrinha Online Grátis - Clássico e .io | JoltJoy",
    desc="Jogos da cobrinha online grátis: cobrinha clássica, batalhas snake.io, 2048 cobrinha e quebra-cabeças de fuga. Sem baixar, no celular ou PC.",
    h1="Jogos da Cobrinha Online", blurb="Cobrinha clássica, snake.io de arena e quebra-cabeças de cobrinha.",
    intro=("O jogo da cobrinha é um dos videogames mais antigos que ainda se joga todo dia: coma, fique mais comprida e nunca morda o próprio rabo. Os jogos desta "
           "página mantêm essa ideia e esticam ela em várias direções. Há cobrinhas no estilo clássico numa grade, jogos de cobrinha .io em arena, em que muitas "
           "cobras disputam comida brilhante e você pode cercar rivais maiores dando a volta neles, cobrinhas 2048, em que cada parte do corpo leva um número que se "
           "junta conforme você cresce, e quebra-cabeças tranquilos em que você guia uma cobra para fora de um labirinto, um movimento de cada vez. Todo jogo é "
           "grátis, roda no navegador sem baixar e a maioria funciona no celular deslizando o dedo ou com controles na tela. Nos jogos de arena, o jeito mais seguro "
           "de crescer é pegar comida nas bordas no começo e depois usar o seu tamanho para cortar a frente das cobras menores. Nos quebra-cabeças, planeje primeiro "
           "os últimos movimentos, porque o rabo costuma bloquear a saída."),
    faq=[("Que jogos da cobrinha posso jogar aqui?", "Cobrinha clássica, jogos de cobrinha .io em arena, cobrinhas de números 2048 e quebra-cabeças de fuga com cobrinha."),
         ("Os jogos da cobrinha funcionam no celular?", "A maioria funciona, deslizando o dedo ou com controles na tela. A página do jogo avisa se ele fica mais confortável no computador."),
         ("Os jogos da cobrinha são grátis?", "Sim. São jogos de navegador grátis, sem baixar e sem conta.")]),
}

BLOG_INDEX = dict(
    title="Blog - Guias, Dicas e Listas de Jogos | JoltJoy",
    desc="Guias de jogos grátis do JoltJoy: seleções por categoria, dicas para iniciantes e estratégias simples de quebra-cabeça, corrida, combinar 3 e cartas.",
    h1="Blog do JoltJoy: Guias, Dicas e Seleções de Jogos",
    intro="Guias escritos à mão sobre os jogos grátis do JoltJoy: listas por categoria, dicas para iniciantes e estratégias simples que ajudam você a vencer com mais frequência.",
)
