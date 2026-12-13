"""JoltJoy - contenido en español (es). Español neutro (Latinoamérica / España).
Reglas: sin superlativos ni afirmaciones de ranking, sin nombres de competidores,
títulos <=60 caracteres (incluido ' | JoltJoy'), descripciones <=155. %%N%% = número de juegos."""

LANG = "es"

HOME_TITLE = "Juegos Gratis Online: %%N%% Juegos sin Descargar | JoltJoy"
HOME_DESC = ("Juega gratis a %%N%% juegos online sin descargar: puzzles, carros, carreras, disparos, "
             "vestir, cocina y 2 jugadores en el móvil o el PC.")
HOME_H1 = "Juegos gratis online: juega al instante, sin descargar"
HOME_HERO = ("Juegos de puzzle, carros y carreras, disparos, vestir, cocina y para 2 jugadores: unos %%N%% "
             "para jugar en el navegador del móvil o la computadora. Sin descargas y sin registro.")
HOME_INTRO_H2 = "Juega gratis a juegos online en JoltJoy"
HOME_INTRO = (
    "En JoltJoy tienes %%N%% juegos gratis para jugar online directamente en el navegador. Elige un juego de "
    "puzzle para desconectar un rato, uno de carros o de carreras si buscas velocidad, uno de disparos o de "
    "stickman para un poco de acción, o un juego de vestir o de cocina si prefieres algo tranquilo. Todos se "
    "abren en la misma página: no hay que descargar nada, ni instalar una app, ni crear una cuenta. La mayoría "
    "funciona en teléfonos y tabletas igual que en un PC, una laptop o un Chromebook, y algunos son juegos de "
    "2 jugadores para disfrutar con un amigo en la misma pantalla. Usa el buscador o las categorías para "
    "encontrar tu próxima partida.")

HOME_FAQ = [
    ("¿Los juegos de JoltJoy son gratis?",
     "Sí. Todos los juegos son gratis. Algunos muestran un anuncio corto del distribuidor del juego antes o durante la partida; así se paga a los desarrolladores."),
    ("¿Tengo que descargar algo?",
     "No. Son juegos HTML5 de navegador, así que funcionan en Chrome, Safari, Edge o Firefox sin descargar ni instalar nada."),
    ("¿Puedo jugar en el celular o el móvil?",
     "Sí, más de la mitad de los juegos funcionan en teléfonos y tabletas. Cada página de juego indica si funciona en el móvil o si conviene jugarlo en una computadora de escritorio."),
    ("¿Necesito una cuenta?",
     "No hace falta cuenta ni registro. Tus juegos recientes y el modo claro/oscuro se guardan solo en tu propio navegador."),
    ("¿Hay juegos para jugar con amigos?",
     "Sí. Abre la categoría Multijugador para encontrar juegos de 2 jugadores en un mismo teclado o pantalla, además de algunos juegos multijugador online."),
]

CAT_NAME = {
    "Puzzle": "Puzzles",
    "Casual": "Casuales",
    "Arcade": "Arcade",
    "Racing": "Carreras",
    "Adventure": "Aventura",
    "Shooting": "Disparos",
    "Action": "Acción",
    "Sports": "Deportes",
    "Girls & Dress Up": "Vestir y moda",
    "Multiplayer": "Multijugador",
    "Board & Cards": "Cartas y mesa",
    "Simulation": "Simulación",
    "Match 3": "Match 3",
    "Strategy": "Estrategia",
    "Cooking": "Cocina",
}

CAT_SLUG = {
    "Puzzle": "puzzles",
    "Casual": "casuales",
    "Arcade": "arcade",
    "Racing": "carreras",
    "Adventure": "aventura",
    "Shooting": "disparos",
    "Action": "accion",
    "Sports": "deportes",
    "Girls & Dress Up": "vestir",
    "Multiplayer": "2-jugadores",
    "Board & Cards": "cartas-y-mesa",
    "Simulation": "simulacion",
    "Match 3": "match-3",
    "Strategy": "estrategia",
    "Cooking": "cocina",
}

CAT_BLURB = {
    "Puzzle": "Juegos de lógica, ordenar, física y acertijos que te hacen pensar.",
    "Casual": "Juegos fáciles de un toque y relajantes para una pausa corta.",
    "Arcade": "Juegos arcade rápidos y de récords, con controles sencillos.",
    "Racing": "Carros, motos, camiones y pistas de acrobacias: conduce, derrapa y compite.",
    "Adventure": "Explora mundos, salta de nivel en nivel y encuentra el camino.",
    "Shooting": "Apunta y dispara: tiro al blanco, tanques, espacio y arco (sin sangre).",
    "Action": "Stickman, peleas, carreras sin fin y batallas llenas de acción.",
    "Sports": "Fútbol, baloncesto, golf, billar y muchos más deportes.",
    "Girls & Dress Up": "Juegos de vestir, cambios de look, moda y diseño.",
    "Multiplayer": "Juegos de 2 jugadores, duelos y estilo .io para jugar con amigos.",
    "Board & Cards": "Solitario, mahjong, ajedrez, ludo y otros clásicos de mesa y cartas.",
    "Simulation": "Construye, gestiona y simula: granjas, tiendas, ciudades y oficios.",
    "Match 3": "Intercambia y junta gemas, dulces y fichas en puzzles de combos.",
    "Strategy": "Planea, defiende y conquista en juegos de defensa de torres y estrategia.",
    "Cooking": "Cocina, hornea y atiende clientes en juegos de cocina y restaurante.",
}

# categoría -> (H1, <title>, meta descripción, párrafo de introducción)
CAT_SEO = {
    "Puzzle": ("Juegos de puzzle: juegos de lógica gratis online",
               "Juegos de Puzzle Online Gratis - Lógica y Mente | JoltJoy",
               "Juegos de puzzle gratis online: acertijos, lógica, ordenar colores, bloques, 2048, rompecabezas y física. Sin descargar, en el móvil o el PC.",
               "Nuestra categoría más grande está llena de juegos de puzzle para jugar online gratis. Ordena colores y líquidos, desliza bloques, une números en juegos tipo 2048, desenreda cuerdas, arma rompecabezas o supera niveles de física en los que un solo error lo tira todo abajo. Muchos de estos juegos de lógica empiezan fáciles y se complican nivel a nivel, así que sirven tanto para una pausa de dos minutos como para una sesión larga. Se abren directamente en el navegador, sin descargas, y casi todos se juegan con un simple toque en el teléfono: ideales para el autobús, la hora de comer o antes de dormir. ¿No sabes por dónde empezar? Prueba las primeras filas de esta página o usa el buscador."),
    "Casual": ("Juegos casuales: juegos fáciles y gratis",
               "Juegos Casuales Online Gratis - Fáciles y Rápidos | JoltJoy",
               "Juegos casuales gratis online, fáciles y relajantes: de un toque, idle, ASMR, para colorear y partidas rápidas. Sin descargar, en el móvil o el PC.",
               "Los juegos casuales están pensados para una pausa rápida y sin presión. La mayoría se juega con un solo dedo o un clic: toca para saltar, arrastra para colorear, desliza para ordenar o simplemente mira cómo algo encaja de forma satisfactoria. Aquí encontrarás juegos relajantes de limpieza y organización estilo ASMR, juegos idle y clicker que siguen creciendo mientras descansas, runners sencillos y muchos juegos alegres que también disfrutan los más pequeños. Todos son gratis para jugar online, sin descargas ni registro, y casi todos están hechos para funcionar bien en teléfonos y tabletas. Son una buena opción cuando tienes cinco minutos y quieres divertirte sin complicarte."),
    "Arcade": ("Juegos arcade: juega gratis online",
               "Juegos Arcade Online Gratis - Clásicos y Nuevos | JoltJoy",
               "Juegos arcade gratis online: bubble shooter, rompeladrillos, snake, runners y juegos de récords. Sin descargar, juega al instante en el navegador.",
               "Los juegos arcade van de reflejos rápidos y de superar tu propio récord. En esta categoría reunimos juegos veloces y fáciles de aprender con el espíritu de las maquinitas clásicas: bubble shooters, rompeladrillos, juegos de la serpiente, carreras sin fin, retos de salto y de ritmo, y cazapuntos de estilo retro. Cada partida es corta, así que siempre apetece un intento más. Todos los juegos arcade de esta página son gratis y se juegan online en el navegador sin descargar nada, y muchos tienen controles táctiles para el móvil. Elige uno, aprende los controles en unos segundos y mira hasta dónde llegas antes de que el juego se acelere."),
    "Racing": ("Juegos de carros y carreras gratis online",
               "Juegos de Carros y Carreras Online Gratis | JoltJoy",
               "Juegos de carros y de carreras gratis online: drift, estacionar, motos, camiones y acrobacias. Sin descargar, en el PC o el móvil.",
               "Arranca el motor con juegos de carros y juegos de carreras gratis para jugar online al momento (en España, juegos de coches). Compite por calles y circuitos, derrapa en las curvas, haz acrobacias en rampas, conduce motos y motocross, maneja camiones pesados o pon a prueba tu pulso en juegos de estacionar. Algunos son simuladores de conducción completos en 3D y otros son carreras rápidas vistas desde arriba o de lado, perfectas para una pausa corta. Todo funciona en el navegador sin descargas, y la mayoría admite teclado en el PC y controles táctiles en el teléfono. Usa las primeras filas para ver los más jugados o busca un vehículo concreto, como moto, camión o parking."),
    "Adventure": ("Juegos de aventura gratis online",
                  "Juegos de Aventura Online Gratis - Plataformas | JoltJoy",
                  "Juegos de aventura gratis online: plataformas, juegos de escape, exploración y niveles de saltar y correr. Sin descargar, en tu navegador.",
                  "Los juegos de aventura te invitan a explorar, saltar y resolver acertijos a lo largo de una historia o un mundo. En esta categoría hay juegos de plataformas donde cada salto cuenta, juegos de escape y de objetos ocultos en los que buscas pistas, juegos de exploración con secretos por descubrir y misiones por niveles con un héroe al que guiar hasta la meta. Algunos son cortos y ligeros; otros llevan su tiempo. Todos son gratis para jugar online sin descargas, así que puedes empezar una aventura en segundos en la computadora, y muchos también van bien en el móvil o la tableta. Tus juegos recientes aparecen en la página de inicio para que puedas volver más tarde."),
    "Shooting": ("Juegos de disparos gratis online",
                 "Juegos de Disparos Online Gratis sin Descargar | JoltJoy",
                 "Juegos de disparos gratis online: tiro al blanco, arco, tanques, naves y francotirador sin sangre. Sin descargar, juega en el navegador.",
                 "Pon a prueba tu puntería con juegos de disparos gratis para jugar online en el navegador. Esta categoría incluye tiro al blanco y tiro con arco, batallas de tanques, juegos de naves espaciales, puzzles de cañones y de lanzar bolas, y shooters de estilo arcade en los que despejas oleadas de enemigos. Dejamos fuera los juegos con sangre, violencia explícita o terror, para que todo gire en torno a la habilidad y el buen momento para disparar. No hay nada que descargar: pulsa Jugar y usa el ratón, el teclado o la pantalla táctil. Muchos son fáciles de aprender y difíciles de dominar, perfectos si quieres acción que quepa en unos pocos minutos."),
    "Action": ("Juegos de acción: stickman, peleas y más",
               "Juegos de Acción Online Gratis - Stickman y Peleas | JoltJoy",
               "Juegos de acción gratis online: stickman, peleas, ninjas, carreras sin fin y batallas. Sin descargar, juega al instante en el PC y el móvil.",
               "Los juegos de acción no te dejan quieto. Aquí puedes jugar a juegos de stickman, de peleas y de lucha, aventuras de ninjas y héroes, arenas de combate, juegos de gancho y balanceo y runners rápidos que ponen a prueba tus reflejos. Algunos son pura diversión de pulsar botones; otros piden buen timing o un poco de estrategia para superar cada nivel. Evitamos los títulos con sangre. Todos los juegos de acción de JoltJoy son gratis para jugar online sin descargas, así que puedes lanzarte directamente en la computadora, y muchos también tienen controles táctiles para teléfonos y tabletas. Si te gustan los retos, busca juegos con progreso por niveles y ampliaciones que te hagan volver."),
    "Sports": ("Juegos de deportes gratis online",
               "Juegos de Deportes Gratis - Fútbol, Billar y Más | JoltJoy",
               "Juegos de deportes gratis online: fútbol, baloncesto, billar 8 bolas, golf, bolos y más. Sin descargar, juega en el móvil o el PC.",
               "Marca goles, encesta y bate récords con juegos de deportes gratis para jugar online. Esta categoría incluye juegos de fútbol de penaltis y partidos, tiros de baloncesto, billar de 8 y 9 bolas, golf y minigolf, bolos, tenis, tiro con arco y mucho más. Algunos son retos de un solo tiro que se aprenden en segundos; otros son partidos completos contra la computadora. Todos funcionan en el navegador sin descargas, así que no hay nada que instalar, y muchos tienen controles táctiles sencillos que van muy bien en el móvil. Los juegos de deportes son ideales para una pausa competitiva y corta: intenta superar tu propia marca cada vez que vuelvas."),
    "Girls & Dress Up": ("Juegos de vestir: moda y maquillaje gratis",
                         "Juegos de Vestir Online Gratis para Chicas | JoltJoy",
                         "Juegos de vestir gratis online: moda, cambios de look, maquillaje, princesas y diseño. Sin descargar, juega en el móvil o la computadora.",
                         "Crea conjuntos, prueba peinados nuevos y diseña looks con juegos de vestir gratis para jugar online. Esta categoría reúne juegos de moda y estilismo, de maquillaje y cambio de look, de vestir princesas y muñecas, salones de uñas y spa, y juegos de diseñar habitaciones o pasteles. En la mayoría no hay respuestas equivocadas, así que puedes combinar colores y estilos hasta que el look quede justo como quieres, y algunos incluyen pequeñas historias o retos. Todo es gratis y funciona en el navegador sin descargas ni registro. Muchos de estos juegos de vestir están pensados para pantallas táctiles, así que van genial en teléfonos y tabletas, además de en el PC."),
    "Multiplayer": ("Juegos de 2 jugadores y multijugador gratis",
                    "Juegos de 2 Jugadores y Multijugador Gratis | JoltJoy",
                    "Juegos de 2 jugadores y multijugador gratis online para jugar con amigos: duelos, juegos .io y misma pantalla. Sin descargar, en el navegador.",
                    "Juega en compañía con juegos de 2 jugadores y juegos multijugador gratis. Muchos juegos de esta categoría permiten que dos personas compartan un teclado o una pantalla, así que puedes competir, pelear o correr codo a codo con un amigo o un familiar. Otros son juegos estilo .io y online en los que te enfrentas a otras personas o a bots en una arena. Mira la descripción de cada juego para saber si es de 2 jugadores en la misma pantalla o en línea. Todo funciona en el navegador sin descargas y sin cuenta, así que empezar una partida rápida es muy fácil. Si hoy prefieres jugar solo, la mayoría también tiene un modo contra la computadora."),
    "Board & Cards": ("Juegos de cartas y de mesa: solitario, mahjong, ajedrez",
                      "Juegos de Cartas y de Mesa Online Gratis | JoltJoy",
                      "Juegos de cartas y de mesa gratis online: solitario, mahjong, ajedrez, ludo, dominó y más. Sin descargar, juega en el móvil o el PC.",
                      "Disfruta gratis de los clásicos juegos de cartas y de mesa online. Esta categoría incluye muchos tipos de solitario, como Klondike, Spider, FreeCell, Pirámide y TriPeaks, montones de juegos de mahjong solitario para emparejar fichas, ajedrez, ludo (parchís), dominó, damas y otros juegos de toda la vida. Son tranquilos, fáciles de aprender y buenos para ejercitar la memoria y la planificación. Todos funcionan en el navegador sin descargas, así que no hace falta preparar baraja ni tablero, y la mayoría van bien con ratón o pantalla táctil. Algunos juegos de mesa también te dejan jugar contra un amigo en el mismo dispositivo o contra la computadora."),
    "Simulation": ("Juegos de simulación gratis online",
                   "Juegos de Simulación Online Gratis - Tycoon | JoltJoy",
                   "Juegos de simulación gratis online: simuladores de conducción, granjas, tiendas, ciudades, tycoon idle y oficios. Sin necesidad de descargar.",
                   "Los juegos de simulación te dejan probar un oficio, llevar un negocio o construir algo paso a paso. En esta categoría puedes gestionar tiendas y granjas, levantar un imperio en juegos tycoon idle, construir pueblos, conducir vehículos realistas en simuladores o probar trabajos cotidianos, de cajero a mecánico. El progreso suele ser lento, y por eso da gusto volver y ver cuánto has crecido. Todos estos juegos de simulación son gratis para jugar online, sin descargas ni registro, directamente en el navegador de la computadora, y algunos también funcionan en teléfonos y tabletas. Lee la descripción de cada juego para encontrar el tipo de simulación que más te guste."),
    "Match 3": ("Juegos match 3 gratis online, sin descargar",
                "Juegos Match 3 Gratis - Combina Joyas y Dulces | JoltJoy",
                "Juegos match 3 gratis online sin descargar: intercambia gemas, dulces, frutas y fichas en puzzles de combos. Funcionan en el móvil y el PC.",
                "Los juegos match 3 son fáciles de aprender y difíciles de soltar. Intercambia dos piezas vecinas para alinear tres o más gemas, dulces, frutas o fichas iguales, quítalas del tablero y provoca combos y piezas especiales para sumar más puntos. Muchos de los juegos de aquí tienen cientos de niveles con objetivos que cumplir en un número limitado de movimientos, y otros ofrecen modos infinitos y relajados. Puedes jugar a todos estos juegos de combinar 3 online y gratis sin descargar nada, y van bien con el ratón en el PC o con el dedo en el móvil. También incluimos aquí juegos de emparejar fichas y de conectar."),
    "Strategy": ("Juegos de estrategia: defensa de torres y más",
                 "Juegos de Estrategia Gratis - Defensa de Torres | JoltJoy",
                 "Juegos de estrategia gratis online: defensa de torres (tower defense), guerra, ejércitos y planificación. Sin descargar, juega en el navegador.",
                 "Los juegos de estrategia premian la planificación más que los dedos rápidos. Coloca torres a lo largo de un camino en juegos de tower defense, construye y dirige un ejército, amplía tu territorio o piensa bien cada jugada para ganarle a la computadora. Casi todos los niveles se pueden ganar de más de una forma, así que vale la pena experimentar con distintas tácticas y ampliaciones. Todos los juegos de estrategia de esta página son gratis para jugar online sin descargas, así que puedes empezar ya mismo en el navegador de la computadora, y algunos también funcionan con controles táctiles en teléfonos y tabletas. Si te gusta pensar varios pasos por delante, prueba también las categorías de puzzles y de juegos de mesa."),
    "Cooking": ("Juegos de cocina: restaurante y cocina gratis",
                "Juegos de Cocina Online Gratis - Restaurante | JoltJoy",
                "Juegos de cocina gratis online: lleva un restaurante, hornea pasteles, prepara pizzas y atiende rápido a los clientes. Sin descargar, en móvil y PC.",
                "Métete en la cocina con juegos de cocina gratis. Lleva un restaurante lleno de gente o un food truck, toma pedidos y sirve a los clientes antes de que pierdan la paciencia, hornea pasteles y galletas, prepara pizzas y hamburguesas o sigue recetas sencillas paso a paso. Algunos juegos de cocina son retos rápidos de gestión del tiempo, mientras que otros son tranquilos y creativos. Todos son gratis para jugar online sin descargas, directamente en el navegador, y casi todos tienen controles sencillos de tocar o arrastrar que funcionan muy bien tanto en el móvil como en la computadora. Amplía tu cocina a medida que avanzas y mira cuántos clientes contentos puedes atender en un día."),
}

LANDING = {
  "solitaire-online-free": dict(
    slug="solitario-online-gratis", label="Solitario",
    title="Solitario Online Gratis - Klondike, Spider y Más | JoltJoy",
    desc="Juega al solitario online gratis: Klondike, Spider, FreeCell, Pirámide y TriPeaks. Sin descargar ni registrarte, en el móvil o el PC.",
    h1="Solitario online gratis", blurb="Solitarios de cartas clásicos para jugar en el navegador.",
    intro=("El solitario es el juego de cartas que mucha gente probó por primera vez en la computadora de la oficina, y sigue siendo una de las formas más tranquilas de pasar diez minutos. "
           "Esta página reúne los solitarios de JoltJoy en un solo lugar: el clásico Klondike, en el que subes los cuatro palos del as al rey; Spider, en el que ordenas largas escaleras de un mismo palo; "
           "FreeCell (Carta Blanca), con todas las cartas boca arriba y casi todos los repartos con solución; y variantes más rápidas como Pirámide, TriPeaks y Tri Towers, donde retiras cartas una más alta o una más baja. "
           "Algunas versiones añaden estaciones, historias o una granja que ir abriendo, pero las reglas de fondo son las de siempre. Todos los juegos funcionan en el navegador, así que no hay nada que descargar ni cuenta que crear. "
           "La mayoría se juega tocando o arrastrando en el móvil igual que con el ratón en el PC. Si eres nuevo, empieza por Klondike o TriPeaks; si te gusta pensar por adelantado, FreeCell premia más la planificación que la suerte."),
    faq=[("¿El solitario es gratis aquí?", "Sí. Todos los solitarios de esta página son gratis y funcionan en el navegador. Algunos muestran un anuncio corto del distribuidor del juego."),
         ("¿Qué solitario es el más fácil para empezar?", "TriPeaks y Klondike son buenas primeras opciones. En TriPeaks solo eliges una carta una más alta o una más baja, y Klondike es la versión clásica que casi todo el mundo conoce."),
         ("¿Puedo jugar al solitario en el móvil?", "Sí. La mayoría de estos juegos funcionan en teléfonos y tabletas. Cada página de juego indica si está hecho para móvil o si conviene jugarlo en una computadora.")]),
  "mahjong-online-free": dict(
    slug="mahjong-gratis", label="Mahjong",
    title="Mahjong Gratis Online - Une Fichas Iguales | JoltJoy",
    desc="Juega al mahjong gratis online: mahjong solitario clásico, mahjong connect y puzzles de emparejar fichas. Sin descargar, en el móvil o el PC.",
    h1="Mahjong gratis online", blurb="Mahjong solitario y juegos de emparejar fichas, gratis en el navegador.",
    intro=("Los juegos de mahjong de esta página son mahjong solitario y sus variantes, no el juego de mesa para cuatro personas. La idea es sencilla: encuentra dos fichas iguales que estén libres, es decir, sin ninguna ficha encima y con al menos un lado largo despejado, y retíralas. "
           "Si vacías todo el tablero, ganas. Parece fácil, pero el orden importa, porque quitar la pareja equivocada al principio puede dejar una ficha atrapada al final. "
           "Los juegos de mahjong connect cambian un poco la regla: dos fichas iguales se pueden unir si las conecta una línea con dos giros como máximo. "
           "Aquí encontrarás tableros clásicos, sets de temporada y temáticos con pájaros, selvas o palacios, y algunas versiones relajantes de emparejar de tres en tres. "
           "Son gratis, no hace falta descargar nada y funcionan en cualquier navegador moderno. Un consejo para principiantes: antes de quitar una pareja, busca las fichas de las pilas más altas o las que bloquean filas largas, y libéralas primero."),
    faq=[("¿Es el mismo mahjong que se juega entre cuatro personas?", "No. Estos son juegos de mahjong solitario y de emparejar fichas para un jugador. Retiras parejas de fichas iguales hasta dejar el tablero vacío."),
         ("¿Qué fichas puedo quitar en el mahjong solitario?", "Una ficha está libre cuando no tiene ninguna encima y su lado izquierdo o derecho está despejado. Puedes quitar dos fichas libres con el mismo dibujo."),
         ("¿Hay que descargar estos juegos de mahjong?", "No. Son juegos de navegador, así que se abren en la página con Chrome, Safari, Edge o Firefox, en el móvil o en la computadora.")]),
  "2048-game-online": dict(
    slug="juego-2048-online", label="2048",
    title="Juego 2048 Online Gratis - Une los Números | JoltJoy",
    desc="Juega al 2048 online gratis y a sus variantes: 2048 en 3D, 2048 snake y versiones con bloques. Une los números sin descargar, en el móvil o el PC.",
    h1="Juego 2048 online", blurb="Desliza, une y duplica los números: el 2048 clásico y nuevas variantes.",
    intro=("El 2048 es un puzzle de números con una sola regla: cuando dos fichas con el mismo número se tocan, se fusionan en una que vale el doble. Empiezas con 2 y 4, sigues uniendo e intentas llegar a la ficha 2048 antes de que se llene el tablero. "
           "La versión clásica se juega en una cuadrícula de cuatro por cuatro con las teclas de flecha o deslizando el dedo, y esta página también reúne las variantes más nuevas: 2048 con bloques que caen, en mundos 3D, "
           "como una serpiente que crece al comerse un número igual o como una bola que lanzas contra otra del mismo valor. Todas comparten ese momento tan satisfactorio en que una larga cadena de uniones despeja el tablero. "
           "Los juegos son gratis, se abren directamente en el navegador y muchos están hechos para el móvil. El consejo más útil para el juego clásico es dejar tu ficha más grande en una esquina y construir la fila de al lado, en lugar de moverte en todas direcciones."),
    faq=[("¿Cómo se gana en el 2048?", "Une fichas iguales hasta que una muestre 2048. Mantener la ficha más grande en una esquina y llenar la fila de al lado lo hace mucho más fácil."),
         ("¿El 2048 es gratis online?", "Sí. Todos los juegos de 2048 de esta página son gratis y funcionan en el navegador sin descargas ni cuenta."),
         ("¿Puedo seguir jugando después del 2048?", "En la mayoría de versiones, sí. Puedes seguir uniendo hasta 4096 y más, hasta que se llene el tablero.")]),
  "bubble-shooter-free-online": dict(
    slug="bubble-shooter-gratis", label="Bubble Shooter",
    title="Bubble Shooter Gratis Online - Explota Burbujas | JoltJoy",
    desc="Juega gratis online a bubble shooter: apunta, junta tres colores y explota las burbujas. Niveles clásicos y nuevos, sin descargar, en móvil o PC.",
    h1="Juegos de Bubble Shooter gratis online", blurb="Apunta, junta tres del mismo color y explota las burbujas.",
    intro=("En un bubble shooter apuntas una burbuja de color desde la parte de abajo de la pantalla y la disparas contra el grupo de arriba. Si juntas tres o más del mismo color, explotan; y si eliminas las burbujas que sostienen un grupo, todo lo que cuelga debajo cae también, que es donde están los puntos gordos. "
           "Después de unos cuantos fallos el grupo baja un poco, así que cada disparo cuenta. Esta página reúne los juegos de burbujas de JoltJoy: versiones arcade clásicas, juegos por niveles con piratas, frutas, océanos y espacio, "
           "y algunas ideas nuevas que mezclan el bubble shooter con la fusión de números. Todos son gratis, funcionan en el navegador y se juegan bien con el ratón o con el dedo. "
           "Dos costumbres ayudan mucho: haz rebotar los disparos en las paredes laterales para llegar a huecos difíciles, y apunta a las burbujas de arriba que sostienen grupos grandes en lugar de explotar grupitos de abajo."),
    faq=[("¿Cómo se juega al bubble shooter?", "Apunta y dispara una burbuja al grupo de arriba. Cuando se tocan tres o más burbujas del mismo color, explotan, y las que quedan colgando caen."),
         ("¿Puedo hacer rebotar los disparos en la pared?", "Sí. En casi todos los bubble shooters las paredes laterales hacen rebotar la burbuja, lo que te ayuda a llegar a huecos a los que no puedes apuntar directamente."),
         ("¿Estos juegos de bubble shooter son gratis?", "Sí. Son juegos de navegador gratis y sin descargas. Algunos muestran un anuncio corto del distribuidor entre niveles.")]),
  "bike-games-online": dict(
    slug="juegos-de-motos", label="Juegos de motos",
    title="Juegos de Motos Gratis - Motocross y Acrobacias | JoltJoy",
    desc="Juegos de motos gratis online: motocross, motos de cross, acrobacias y carreras entre el tráfico. Sin descargar, en el navegador del móvil o el PC.",
    h1="Juegos de motos online", blurb="Motocross, motos de cross, acrobacias y carreras de motos.",
    intro=("En los juegos de motos el equilibrio importa tanto como la velocidad. Si te inclinas demasiado hacia atrás en una rampa, das la vuelta; si caes sobre la rueda delantera, te estrellas. "
           "Esta página reúne los juegos de motos y bicicletas de JoltJoy: pistas de motocross y de cross con saltos y barro, juegos de acrobacias en los que encadenas caballitos y volteretas para sumar puntos, "
           "juegos de tráfico en los que esquivas autos por la autopista y algunos descensos en bicicleta de montaña. Unos usan física de vista lateral, como un juego de trial clásico; otros ponen la cámara detrás del piloto en 3D. "
           "Todos son gratis y se juegan directamente en el navegador, sin descargas. En la computadora sueles conducir con las teclas de flecha o con W, A, S y D; en el teléfono, busca la inclinación o los botones en pantalla. "
           "Un buen hábito en los juegos de acrobacias es soltar el acelerador justo antes de un salto y nivelar la moto en el aire, para que las dos ruedas toquen el suelo a la vez."),
    faq=[("¿Qué tipos de juegos de motos hay aquí?", "Carreras de motocross y motos de cross, juegos de acrobacias y trial, juegos de motos en el tráfico y la autopista, y descensos en bicicleta de montaña."),
         ("¿Cómo se controla la moto?", "En la computadora, casi todos usan las teclas de flecha o W, A, S, D para acelerar, frenar e inclinarte. En el teléfono usan botones en pantalla o la inclinación."),
         ("¿Tengo que descargar algo?", "No. Todos los juegos de motos se abren en el navegador, en la página del juego. No hay app que instalar ni cuenta que crear.")]),
  "truck-games-online": dict(
    slug="juegos-de-camiones", label="Juegos de camiones",
    title="Juegos de Camiones Gratis - Monster Truck y Carga | JoltJoy",
    desc="Juegos de camiones gratis online: monster trucks, reparto de carga, todoterreno y simuladores de conducir camiones. Sin descargar, en móvil o PC.",
    h1="Juegos de camiones online", blurb="Monster trucks, transporte de carga, todoterreno y conducción de camiones.",
    intro=("Los juegos de camiones cambian la velocidad pura por el peso y el control. Un camión cargado frena tarde, se ladea en las curvas cerradas y pide mano firme en las cuestas empinadas, y justo por eso una entrega limpia sabe tan bien. "
           "En esta página encontrarás los juegos de camiones de JoltJoy: monster trucks con ruedas enormes, rampas y autos aplastados; juegos de carga y reparto en los que llevas troncos, petróleo o mercancía por el mapa sin que se caiga; "
           "conducción todoterreno y por nieve en pistas heladas o embarradas; y simuladores de estacionar y conducir camiones. Son juegos de navegador gratis, así que puedes empezar sin descargas ni cuenta. "
           "La mayoría usa las teclas de flecha o W, A, S, D en la computadora, y muchos tienen pedales en pantalla para el móvil. Si se te cae la carga una y otra vez, reduce la velocidad antes de los baches y las curvas en lugar de frenar encima de ellos; se nota más que un motor más potente."),
    faq=[("¿Qué juegos de camiones puedo jugar aquí?", "Juegos de acrobacias con monster trucks, conducción de carga y reparto, camiones todoterreno y en la nieve, y simuladores de estacionar y conducir camiones."),
         ("¿Los juegos de camiones son gratis?", "Sí. Todos los juegos de camiones de esta página son gratis y funcionan en el navegador. Algunos muestran un anuncio corto del distribuidor del juego."),
         ("¿Funcionan en el teléfono?", "Muchos sí. Cada página de juego indica si funciona en el móvil o si conviene jugarlo en una computadora.")]),
  "parking-games-online-free": dict(
    slug="juegos-de-estacionar", label="Juegos de estacionar",
    title="Juegos de Estacionar Gratis - Parking de Autos 3D | JoltJoy",
    desc="Juegos de estacionar gratis online: simuladores de parking 3D, estacionar buses y camiones, y puzzles de parking jam. Sin descargar, en móvil o PC.",
    h1="Juegos de estacionar gratis online", blurb="Estaciona autos, buses y camiones, o despeja un parking atascado.",
    intro=("Los juegos de estacionar ponen a prueba lo que casi todos los juegos de conducción se saltan: el control lento y preciso en un espacio reducido (en España dirías juegos de aparcar). "
           "En los simuladores de parking en 3D guías un auto, un bus o un camión por un recorrido de conos y barreras y te detienes dentro de la plaza marcada sin tocar nada. "
           "Algunos añaden un examen de autoescuela, un trabajo de aparcacoches con reloj o calles de noche. Y luego están los puzzles de parking jam, en los que miras desde arriba un estacionamiento lleno y decides qué auto puede salir primero, en el orden correcto, hasta vaciarlo. "
           "Esta página reúne los dos tipos del catálogo de JoltJoy. Todos son gratis y se juegan en el navegador sin descargas. En los simuladores, acelera con toques cortos y mira la vista lateral antes de girar; "
           "en los puzzles, busca el auto que tiene el camino libre y trabaja hacia atrás desde la salida. A medida que crece el catálogo se añaden nuevos juegos, así que vuelve de vez en cuando."),
    faq=[("¿Qué es un juego de parking jam?", "Un puzzle visto desde arriba. Los autos se bloquean entre sí y tú eliges cuál sale primero para que todo el estacionamiento se vacíe."),
         ("¿Estos juegos de estacionar son gratis?", "Sí. Todos son juegos de navegador gratis, sin descargas ni registro."),
         ("¿Puedo jugar a estacionar autos en el celular?", "Muchos funcionan en teléfonos con volante y pedales en pantalla. La página del juego te dice si está hecho para móvil.")]),
  "merge-games-online-free": dict(
    slug="juegos-de-fusionar", label="Juegos de fusionar",
    title="Juegos de Fusionar (Merge) Gratis sin Descargar | JoltJoy",
    desc="Juegos de fusionar (merge) gratis online sin descargar: une frutas, bloques, números, animales y edificios para conseguir objetos nuevos. Móvil o PC.",
    h1="Juegos de fusionar gratis online", blurb="Junta dos iguales para crear algo nuevo.",
    intro=("Todos los juegos de fusionar (o juegos merge) parten de una misma idea: juntas dos cosas idénticas y se convierten en algo superior. Dos magdalenas forman un pastel, dos bloques pequeños dan un número más alto, dos dragones bebé se convierten en uno adulto. "
           "A partir de ahí, los juegos toman caminos muy distintos. Algunos son puzzles tranquilos en los que dejas caer frutas o bloques en una caja e intentas que no se desborde. "
           "Otros son de construir poco a poco: fusionas objetos para restaurar un jardín, un hotel o una granja. Y unos cuantos usan la fusión para potenciar autos, armas o monstruos antes de una batalla. "
           "Esta página reúne los juegos de fusionar del catálogo de JoltJoy para que encuentres el estilo que te guste. Son gratis, funcionan en el navegador sin descargas y casi todos están pensados para pantallas táctiles. "
           "Un consejo sencillo que sirve en casi todos: no lo fusiones todo de golpe; guarda algunas parejas en espera para tener espacio y opciones más adelante."),
    faq=[("¿Qué es un juego de fusionar?", "Un juego en el que combinas dos objetos idénticos para crear uno nuevo de nivel superior, y sigues combinando para conseguir más."),
         ("¿Los juegos de fusionar son gratis y sin descargar?", "Sí. Todos son juegos HTML5 gratis que se abren en el navegador del móvil o la computadora."),
         ("¿El 2048 es un juego de fusionar?", "Sí. El 2048 es uno de los juegos de fusionar números más conocidos. También tenemos una página aparte para los juegos de 2048.")]),
  "stickman-games-online": dict(
    slug="juegos-de-stickman", label="Juegos de stickman",
    title="Juegos de Stickman Online Gratis sin Descargar | JoltJoy",
    desc="Juegos de stickman gratis online: peleas, tiro con arco, parkour, ragdoll y disparos con monigotes. Sin descargar, en el navegador del móvil o el PC.",
    h1="Juegos de stickman online", blurb="Peleas, tiro con arco, parkour y ragdoll con stickman.",
    intro=("Un stickman no es más que un círculo y unas cuantas líneas, pero ese aspecto tan simple deja que los creadores se centren en el movimiento y la física, y por eso los juegos de stickman son tan variados. "
           "En esta página encontrarás juegos de peleas de stickman con combos y supermovimientos, duelos de tiro con arco en los que calculas el ángulo y la fuerza de cada flecha, plataformas de parkour llenas de pinchos y bloques móviles, "
           "juegos ragdoll en los que lo divertido es la caída, y algunos shooters y puzzles con monigotes. Algunos se pueden jugar entre dos personas en un mismo teclado. "
           "Todos son gratis y se abren directamente en el navegador, sin descargas ni cuenta. Los controles suelen ser las teclas de flecha o W, A, S, D, con una o dos teclas para las acciones, y muchos también tienen botones táctiles para el móvil. "
           "En los juegos de arco, una buena costumbre es cambiar solo una cosa entre disparo y disparo, el ángulo o la fuerza, para aprender rápido cuánto vuela cada flecha."),
    faq=[("¿Qué tipos de juegos de stickman hay?", "Peleas, tiro con arco, parkour y plataformas, juegos de física ragdoll, shooters y algunos puzzles, todos con personajes de palitos."),
         ("¿Se puede jugar a dos en los juegos de stickman?", "En algunos, sí. Busca «2 jugadores» en la descripción o en las etiquetas del juego; esos se pueden jugar en un mismo teclado."),
         ("¿Hay que descargar los juegos de stickman?", "No. Funcionan en el navegador, en la página del juego, tanto en el móvil como en la computadora.")]),
  "io-games-online-free": dict(
    slug="juegos-io", label="Juegos .io",
    title="Juegos .io Gratis - Snake, Paper y Arenas .io | JoltJoy",
    desc="Juegos .io gratis online: snake.io, juegos de territorio estilo paper.io y batallas en arenas. Crece, sobrevive y sube en la clasificación. Sin descargar.",
    h1="Juegos .io gratis online", blurb="Crece, sobrevive y sube en la clasificación con los juegos .io.",
    intro=("El nombre viene de la dirección web que usaron muchos de los primeros juegos de este tipo, y el estilo se quedó: entras en una arena siendo algo pequeño, comes, recoges o conquistas para crecer, e intentas seguir vivo mientras todos a tu alrededor hacen lo mismo. "
           "En los juegos de serpientes .io te deslizas, tragas orbes brillantes y atrapas a serpientes más largas; en los juegos de territorio al estilo paper.io recortas terreno sin dejar que nadie cruce tu estela; y en los de arena se mezclan disparos, aviones o magos. "
           "Algunos juegos .io te conectan con jugadores reales en línea, mientras que otros llenan la arena con jugadores controlados por la computadora para que puedas empezar enseguida. "
           "Todos los juegos de esta página son gratis y funcionan en el navegador sin descargas. Un hábito que ayuda en casi cualquier juego .io: quédate cerca del borde mientras eres pequeño y enfréntate a los demás solo cuando seas claramente más grande que ellos."),
    faq=[("¿Qué significa .io en el nombre de los juegos?", "Empezó como la terminación de la dirección web de los primeros juegos de arena para navegador. Hoy describe juegos rápidos de arena en los que creces recogiendo cosas y sobrevives contra los demás."),
         ("¿En los juegos .io se juega contra personas reales?", "Algunos sí y otros usan jugadores controlados por la computadora. La descripción del juego suele indicar si es multijugador online."),
         ("¿Los juegos .io son gratis?", "Sí. Todos los juegos .io de esta página son juegos de navegador gratis y sin descargas.")]),
  "drift-games-online": dict(
    slug="juegos-de-drift", label="Juegos de drift",
    title="Juegos de Drift Online Gratis - Derrapa con Autos | JoltJoy",
    desc="Juegos de drift gratis online: derrapa en las curvas, encadena derrapes para sumar puntos y compite en ciudad, circuito y karts. Sin descargar.",
    h1="Juegos de drift online", blurb="Derrapa de lado en las curvas y encadena drifts para sumar puntos.",
    intro=("Hacer drift es derrapar con el auto de lado en una curva a propósito, manteniendo el control mientras las ruedas traseras pierden agarre. En los juegos de drift, los puntos dependen de cuánto tiempo, a qué velocidad y lo cerca del borde que aguantas ese derrape. "
           "Esta página reúne los juegos de JoltJoy en los que derrapar es la habilidad principal o una parte importante de la carrera: pistas de drift y calles de ciudad con multiplicadores de puntos, carreras de karts en las que un derrape carga un turbo, "
           "y juegos de carreras de autos en los que un buen derrape en una horquilla te da la vuelta. Son gratis y se juegan en el navegador sin descargas. En la computadora, casi todos usan las teclas de flecha con Espacio o Shift para el freno de mano; en el teléfono, busca los botones en pantalla. "
           "Un consejo que funciona en la mayoría: empieza a girar pronto, toca el freno de mano para que se suelte la parte de atrás, luego contravolantea y usa el acelerador para mantener el ángulo."),
    faq=[("¿Cómo se derrapa en los juegos de autos del navegador?", "Gira hacia la curva, toca el freno de mano (a menudo Espacio) para que la parte trasera deslice, luego contravolantea y usa el acelerador para mantener el drift."),
         ("¿Estos juegos de drift son gratis?", "Sí. Son juegos de navegador gratis, sin descargas ni registro."),
         ("¿Puedo jugar a juegos de drift en el móvil?", "Muchos funcionan en teléfonos con controles táctiles. Cada página de juego indica si está hecho para móvil.")]),
  "snake-games-online": dict(
    slug="juegos-de-serpientes", label="Juegos de serpientes",
    title="Juegos de Serpientes Gratis - Snake Clásico y .io | JoltJoy",
    desc="Juegos de serpientes gratis online: snake clásico, batallas snake.io, 2048 snake y puzzles de escapar con la serpiente. Sin descargar, en móvil o PC.",
    h1="Juegos de serpientes online", blurb="Snake clásico, arenas snake.io y puzzles de serpientes.",
    intro=("El juego de la serpiente (Snake) es uno de los videojuegos más antiguos que se siguen jugando a diario: come, crece y nunca te muerdas la cola. Los juegos de esta página mantienen esa idea y la llevan en varias direcciones. "
           "Hay serpientes de estilo clásico sobre una cuadrícula, juegos snake .io en arenas donde muchas serpientes compiten por comida brillante y puedes atrapar a rivales más grandes rodeándolos, "
           "serpientes 2048 en las que cada parte de tu cuerpo lleva un número que se fusiona al crecer, y puzzles tranquilos en los que guías a una serpiente fuera de un laberinto movimiento a movimiento. "
           "Todos los juegos son gratis, funcionan en el navegador sin descargas y casi todos se juegan en el móvil deslizando o tocando. En los juegos de arena, la forma más segura de crecer es recoger comida por los bordes al principio y luego usar tu longitud para cortarles el paso a las serpientes más pequeñas. "
           "En los puzzles, planea primero los últimos movimientos, porque la cola suele bloquear la salida."),
    faq=[("¿Qué juegos de serpientes puedo jugar aquí?", "Snake clásico, juegos snake .io en arenas, serpientes de números 2048 y puzzles de escapar con la serpiente."),
         ("¿Los juegos de serpientes funcionan en el móvil?", "Casi todos, con controles de deslizar o en pantalla. La página del juego te indica si conviene jugarlo en una computadora."),
         ("¿Los juegos de serpientes son gratis?", "Sí. Son juegos de navegador gratis, sin descargas y sin cuenta.")]),
}

BLOG_INDEX = dict(
    title="Blog: Guías, Trucos y Listas de Juegos | JoltJoy",
    desc="Guías de juegos online gratis de JoltJoy: selecciones por categoría, trucos para principiantes y estrategias fáciles para puzzles, carreras y cartas.",
    h1="Blog de JoltJoy: guías, trucos y selecciones de juegos",
    intro="Guías escritas a mano sobre los juegos gratis de JoltJoy: listas por categoría, consejos para principiantes y estrategias sencillas que te ayudan a ganar más a menudo.",
)
