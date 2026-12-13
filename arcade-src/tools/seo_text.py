"""Search-friendly titles, descriptions and original intro text for JoltJoy pages.
Keywords chosen from Google autocomplete research (Dec 10, 2026) - see SEO-KEYWORDS.md.
Rules: honest wording, no 'No.1'/'best'/'unblocked' claims, titles <=60 chars, descriptions <=160."""

HOME_TITLE = "Free Online Games - Play %%N%% Games, No Download | JoltJoy"
HOME_DESC = ("Play %%N%% free online games with no download: puzzle, car, racing, shooting, "
             "dress up, cooking and 2 player games on phone or PC.")
HOME_H1 = "Free online games - play instantly, no download"
HOME_INTRO = (
    "JoltJoy has %%N%% free games you can play online right in your browser. Pick a puzzle game "
    "for a quiet break, a car or racing game for speed, a shooting or stickman game for action, or a "
    "dress up and cooking game for something relaxed. Every game opens on the same page: no download, "
    "no app install and no sign-up. Most games work on phones and tablets as well as on a PC, laptop or "
    "Chromebook, and some are 2 player games you can play with a friend on one screen.")

HOME_FAQ = [
    ("Are the games on JoltJoy free?",
     "Yes. Every game is free to play. Some games show a short ad from the game's distributor before or during play; that is how the developers are paid."),
    ("Do I need to download anything?",
     "No. The games are HTML5 browser games, so they run in Chrome, Safari, Edge or Firefox without a download or install."),
    ("Can I play these games on my phone?",
     "Yes, more than half of the games work on phones and tablets. Each game page says whether it works on mobile or is best on a desktop computer."),
    ("Do I need an account?",
     "No account or sign-up is needed. Your recently played games and light/dark setting are saved only in your own browser."),
    ("Are there games to play with friends?",
     "Yes. Open the Multiplayer category for 2 player games you can play on one keyboard or screen, plus some online multiplayer games."),
]

# category -> (H1, <title>, meta description, intro paragraph)
CAT_SEO = {
    "Puzzle": ("Puzzle Games - Free Brain Games Online",
               "Puzzle Games Online Free - Brain & Logic Games | JoltJoy",
               "Play free puzzle games online: brain teasers, logic, sort, block, 2048, jigsaw and physics puzzles. No download, works on phone and PC.",
               "Our largest category is full of puzzle games you can play online for free. Sort colours and liquids, slide blocks, merge numbers in 2048-style games, untangle ropes, solve jigsaws or work through physics levels where one wrong move topples everything. Many of these brain games start easy and get tougher level by level, so they suit a two-minute break as well as a longer session. They run straight in your browser with no download, and most work with a simple tap on a phone, so you can keep your mind sharp on the bus, at lunch or before bed. Not sure where to start? Try the first rows of this page and use search to find a type you like."),
    "Casual": ("Casual Games - Easy Free Games to Play",
               "Casual Games Online Free - Easy Fun Games | JoltJoy",
               "Easy, relaxing casual games to play online for free: one-tap, idle, ASMR, coloring and quick fun games. No download, play on phone or PC.",
               "Casual games are made for a quick, low-pressure break. Most need only one finger or a mouse click: tap to jump, drag to colour, swipe to tidy or simply watch something satisfying come together. You will find relaxing ASMR-style cleaning and organising games, idle and clicker games that keep growing while you rest, simple runners and plenty of cheerful games that younger players also enjoy. Every game here is free to play online with no download and no sign-up, and most are built to work smoothly on phones and tablets. They are a good choice when you have five minutes and want something fun rather than difficult."),
    "Arcade": ("Arcade Games - Play Free Arcade Games Online",
               "Arcade Games Online Free - Classic & New | JoltJoy",
               "Play free arcade games online: bubble shooters, brick breakers, snake, runners and high-score games. No download, instant play in your browser.",
               "Arcade games are all about quick reactions and beating your own high score. This category gathers fast, simple-to-learn games in the classic arcade spirit: bubble shooters, brick breakers, snake games, endless runners, jumping and timing challenges, and retro-style score chasers. Each round is short, so it is easy to play just one more try. All the arcade games on this page are free to play online in your browser with no download, and many support touch controls so they also work on a phone. Pick one, learn the controls in a few seconds and see how far you can get before the game speeds up."),
    "Racing": ("Racing & Car Games - Play Free Online",
               "Car Games & Racing Games Online Free | JoltJoy",
               "Play free car games and racing games online: drift, parking, bike, truck and stunt driving games. No download, play on PC or phone.",
               "Start your engine with free car games and racing games you can play online right away. Race on city streets and tracks, drift around corners, pull off ramp stunts, ride motorbikes and dirt bikes, drive heavy trucks or test your skill in tricky car parking games. Some games are full 3D driving simulators, others are quick top-down or side-view races that are perfect for a short break. Everything runs in your browser with no download, and most of the racing games support keyboard on a PC and touch controls on a phone. Use the first rows to find popular picks or search for a vehicle you like, such as bike, truck or parking."),
    "Adventure": ("Adventure Games - Free Online Adventures",
                  "Adventure Games Online Free - Platform & Escape | JoltJoy",
                  "Play free adventure games online: platformers, escape games, exploration and jump-and-run levels. No download, works in your browser.",
                  "Adventure games let you explore, jump and puzzle your way through a story or a world. In this category you will find platform games where timing every jump matters, escape and hidden-object games where you search for clues, exploration games with secrets to uncover and level-based quests with a hero to guide to the finish. Some are short and light, others take a while to complete. All of them are free to play online with no download, so you can start an adventure in seconds on a computer, and many also play well on a phone or tablet. Your recently played games are remembered on the home page so you can come back later."),
    "Shooting": ("Shooting Games - Free Online Shooters",
                 "Shooting Games Online Free - No Download | JoltJoy",
                 "Play free shooting games online: target practice, archery, tank, space and sniper-style shooters without gore. No download, play in browser.",
                 "Test your aim with free shooting games you can play online in your browser. This category includes target and archery games, tank battles, space shooters, cannon and ball-shooting puzzles, and arcade-style shooters where you clear waves of enemies. We leave out games with blood, gore or horror, so the focus stays on skill and timing rather than shock. There is nothing to download: press Play and use your mouse, keyboard or touch screen. Many shooters are quick to learn and hard to master, which makes them a good pick when you want an action game that fits into a few minutes."),
    "Action": ("Action Games - Stickman, Fighting & More",
               "Action Games Online Free - Stickman & Fighting | JoltJoy",
               "Play free action games online: stickman games, fighting, ninja, runner and battle games. No download, instant play on PC and mobile.",
               "Action games keep you moving. Here you can play stickman games, fighting and brawler games, ninja and hero adventures, battle arenas, hook-and-swing games and fast runners that test your reflexes. Some are pure button-mashing fun, others need careful timing or a bit of strategy to beat each level. We skip titles with blood or gore. Every action game on JoltJoy is free to play online with no download, so you can jump straight in on a computer, and plenty of them also support touch controls for phones and tablets. If you enjoy a challenge, look for games with level progress and upgrades that keep you coming back."),
    "Sports": ("Sports Games - Play Free Sports Games Online",
               "Sports Games Online Free - Football, Pool & More | JoltJoy",
               "Play free sports games online: football (soccer), basketball, 8 ball pool, golf, bowling and more. No download, play on phone or PC.",
               "Score goals, sink shots and set records in free sports games you can play online. This category covers football (soccer) penalty and match games, basketball shooting, 8 ball and 9 ball pool, golf and mini golf, bowling, tennis, archery and more. Some are quick one-shot challenges that take seconds to learn, others are full matches against the computer. All of them run in your browser with no download, so there is nothing to install, and many have simple touch controls that work well on phones. Sports games are a great pick for a short competitive break; try to beat your best score each time you come back."),
    "Girls & Dress Up": ("Dress Up Games - Free Fashion & Makeover Games",
                         "Dress Up Games for Girls Online Free | JoltJoy",
                         "Play free dress up games online: fashion, makeover, makeup, princess and design games. No download, play on phone or computer.",
                         "Create outfits, try new hairstyles and design looks in free dress up games you can play online. This category brings together fashion and styling games, makeup and makeover games, princess and doll dress up, nail and spa salons, and room or cake design games. There is no wrong answer in most of them, so you can mix colours and styles until a look feels just right, and some include little stories or challenges to complete. Everything is free and runs in your browser with no download or sign-up. Many of these dress up games are designed for touch screens, so they work nicely on phones and tablets as well as on a PC."),
    "Multiplayer": ("2 Player & Multiplayer Games - Free Online",
                    "2 Player Games & Multiplayer Games Online Free | JoltJoy",
                    "Play free 2 player games and multiplayer games online with friends: versus, .io and same-screen games. No download, play in browser.",
                    "Play together with free 2 player games and multiplayer games. Many games in this category let two people share one keyboard or one screen, so you can race, fight or compete side by side with a friend or family member. Others are .io-style and online games where you play against other people or bots in an arena. Look at each game's description to see whether it is same-screen 2 player or online. Everything runs in your browser with no download and no account, which makes it easy to start a quick match. If you want a solo challenge instead, most of these games also offer a mode against the computer."),
    "Board & Cards": ("Card & Board Games - Solitaire, Mahjong, Chess",
                      "Card Games & Board Games Online Free | JoltJoy",
                      "Play free card games and board games online: solitaire, mahjong, chess, ludo, dominoes and more. No download, play on phone or PC.",
                      "Enjoy classic card games and board games online for free. This category includes many kinds of solitaire such as klondike, spider, freecell, pyramid and tripeaks, plenty of mahjong solitaire tile-matching games, chess, ludo, dominoes, checkers and other familiar table games. They are calm, easy to pick up and good for exercising your memory and planning. Every game runs in your browser with no download, so there is no card deck or board to set up, and most of them work well with a mouse or a touch screen. Some board games also let you play against a friend on the same device or against the computer."),
    "Simulation": ("Simulation Games - Free Sim Games Online",
                   "Simulation Games Online Free - Sim & Tycoon | JoltJoy",
                   "Play free simulation games online: driving sims, farm, shop, city building, idle tycoon and job simulators. No download needed.",
                   "Simulation games let you try a job, run a business or build something up step by step. In this category you can manage shops and farms, grow a tycoon empire in idle games, build towns, drive realistic vehicles in simulators or try everyday jobs from cashier to mechanic. Progress usually builds slowly, so it is satisfying to come back and see how far you have grown. All of these sim games are free to play online with no download and no sign-up, straight in your browser on a computer, and some also run on phones and tablets. Read each game's description to find the kind of simulation you enjoy most."),
    "Match 3": ("Match 3 Games - Free Online, No Download",
                "Match 3 Games Online Free - No Download | JoltJoy",
                "Play free match 3 games online without downloading: swap gems, candies, fruit and tiles in combo puzzles. Works on phone and PC.",
                "Match 3 games are simple to learn and hard to put down. Swap two neighbouring pieces to line up three or more gems, candies, fruits or tiles of the same kind, clear them from the board and set off combos and special pieces for bigger scores. Many of the games here have hundreds of levels with goals to reach in a limited number of moves, while others are relaxed endless modes. You can play all of these match 3 games online for free without downloading anything, and they work well with a mouse on a PC or a finger on a phone. Tile-matching and connect games are included here too."),
    "Strategy": ("Strategy Games - Tower Defense & More",
                 "Strategy Games Online Free - Tower Defense | JoltJoy",
                 "Play free strategy games online: tower defense, war, army and planning games. No download, play straight in your browser.",
                 "Strategy games reward planning more than fast fingers. Place towers along a path in tower defense games, build and command an army, grow territory or plan each move carefully to outwit the computer. Most levels can be won in more than one way, so it is worth experimenting with different tactics and upgrades. Every strategy game on this page is free to play online with no download, so you can start right away in your browser on a computer, and some also work with touch controls on phones and tablets. If you like thinking a few steps ahead, you may also enjoy the puzzle and board games categories."),
    "Cooking": ("Cooking Games - Free Restaurant & Kitchen Games",
                "Cooking Games Online Free - Restaurant Games | JoltJoy",
                "Play free cooking games online: run a restaurant, bake cakes, make pizza and serve customers fast. No download, works on phone and PC.",
                "Get into the kitchen with free cooking games. Run a busy restaurant or food truck, take orders and serve customers before they lose patience, bake cakes and cookies, make pizza and burgers or follow simple recipes step by step. Some cooking games are fast time-management challenges, while others are relaxed and creative. All of them are free to play online with no download, straight in your browser, and most have simple tap or drag controls that work nicely on phones as well as computers. Upgrade your kitchen as you go and see how many happy customers you can serve in a day."),
}

# ---------------------------------------------------------------- long-tail landing pages (/play/<slug>/)
# Added Dec 12, 2026. One page per specific search people type (Google autocomplete, see SEO-KEYWORDS.md).
# A page is built only when the catalog has at least LANDING_MIN matching games, so it never shows a thin list.
# Matching (build_site.landing_games): title regex, OR one of the tags AND the description regex (tags alone are noisy).
# Rules kept: honest wording, no 'No.1'/'best'/'unblocked', no competitor names, titles <=60, descriptions <=155.
LANDING_MIN = 8
LANDING = [
  {"slug": "solitaire-online-free", "label": "Solitaire",
   "title": "Solitaire Online Free - Klondike, Spider, FreeCell | JoltJoy",
   "desc": "Play solitaire online free: Klondike, Spider, FreeCell, Pyramid and TriPeaks card games. No download, no sign-up, works on phone and PC.",
   "h1": "Solitaire Online Free", "blurb": "Classic card solitaire you can play in your browser.",
   "match": {"title": r"solitaire|klondike|free ?cell|tripeaks|tri towers", "tags": ["solitaire", "klondike", "tripeaks"],
             "desc": r"solitaire|klondike|tableau|foundation", "not_title": r"mahjong|jigsaw|jigsolit|word|picture|sort"},
   "cats": ["Board & Cards", "Puzzle"], "posts": ["solitaire-mahjong-online-free-guide"],
   "intro": ("Solitaire is the card game many people first played on an office computer, and it is still one of the calmest ways to spend ten minutes. "
             "This page collects the solitaire games on JoltJoy in one place: classic Klondike, where you build the four suits from Ace to King; Spider, "
             "where you sort long runs of one suit; FreeCell, where every card is face up and almost every deal can be solved; and quicker variants such as "
             "Pyramid, TriPeaks and Tri Towers, where you clear cards that are one rank higher or lower. Some versions add seasons, stories or a farm to unlock, "
             "but the rules underneath stay familiar. Every game runs in your browser, so there is nothing to download and no account to create. Most work with "
             "a tap or drag on a phone as well as with a mouse on a PC. If you are new, start with Klondike or TriPeaks; if you like thinking ahead, FreeCell "
             "rewards planning more than luck."),
   "faq": [("Is solitaire free to play here?", "Yes. All the solitaire games on this page are free and run in your browser. Some show a short ad from the game's distributor."),
           ("What is the easiest solitaire to start with?", "TriPeaks and Klondike are good first choices. TriPeaks only asks you to pick a card one higher or lower, and Klondike is the classic version most people know."),
           ("Can I play solitaire on my phone?", "Yes. Most of these games work on phones and tablets. Each game page says whether it is made for mobile or works better on a computer.")]},
  {"slug": "mahjong-online-free", "label": "Mahjong",
   "title": "Mahjong Online Free - Tile Matching Games | JoltJoy",
   "desc": "Play mahjong online free: classic mahjong solitaire, mahjong connect and tile matching puzzles. No download, play on phone or PC.",
   "h1": "Mahjong Online Free", "blurb": "Mahjong solitaire and tile-matching games, free in your browser.",
   "match": {"title": r"mahjong", "tags": ["mahjong"], "desc": r"mahjong"},
   "cats": ["Board & Cards", "Puzzle"], "posts": ["solitaire-mahjong-online-free-guide"],
   "intro": ("The mahjong games here are mahjong solitaire and its cousins, not the four-player table game. The idea is simple: find two matching tiles that are "
             "free, meaning nothing sits on top of them and at least one long side is open, and remove them. Clear the whole layout and you win. It sounds easy, "
             "but the order matters, because taking the wrong pair early can leave a tile trapped at the end. Mahjong connect games change the rule a little: two "
             "matching tiles can be joined if a line with no more than two turns links them. On this page you will find classic layouts, seasonal and themed sets "
             "with birds, jungles or palaces, and a few relaxing triple-match versions. They are free, need no download and run in any modern browser. A tip for "
             "beginners: before taking a pair, look for tiles that are stacked high or that block long rows, and free those first."),
   "faq": [("Is this the same mahjong played with four players?", "No. These are mahjong solitaire and tile-matching games for one player. You remove matching pairs of tiles until the board is clear."),
           ("Which tiles can I remove in mahjong solitaire?", "A tile is free when no tile lies on top of it and its left or right side is open. You can remove two free tiles with the same picture."),
           ("Do these mahjong games need a download?", "No. They are browser games, so they open on the page in Chrome, Safari, Edge or Firefox on phone or computer.")]},
  {"slug": "2048-game-online", "label": "2048",
   "title": "2048 Game Online - Free Number Merge Puzzles | JoltJoy",
   "desc": "Play the 2048 game online free, plus new twists: 3D 2048, 2048 snake and block versions. Merge the numbers with no download, on phone or PC.",
   "h1": "2048 Game Online", "blurb": "Slide, merge and double the numbers - classic 2048 and new twists.",
   "match": {"title": r"\b2048\b", "tags": ["2048"], "desc": r"\b2048\b"},
   "cats": ["Puzzle", "Casual"], "posts": ["2048-strategy-guide", "free-online-puzzle-games-no-download"],
   "intro": ("2048 is a number puzzle with one rule: when two tiles with the same number touch, they merge into one tile worth double. Start with 2s and 4s, keep "
             "merging and try to reach the 2048 tile before the board fills up. The classic version is played on a four by four grid with arrow keys or swipes, "
             "and this page also gathers the newer twists on the idea: 2048 played with falling blocks, in 3D worlds, as a snake that grows when it eats a matching "
             "number, or as a ball you throw at a matching ball. They all share the same satisfying moment when a long chain of merges clears the board. The games "
             "are free, open straight in your browser and many are built for phones. The most useful tip for the classic game is to keep your largest tile in one "
             "corner and build the row next to it, instead of moving in every direction."),
   "faq": [("How do you win at 2048?", "Merge equal tiles until one tile shows 2048. Keeping your biggest tile in a corner and filling the row beside it makes this much easier."),
           ("Is 2048 free to play online?", "Yes. Every 2048 game on this page is free and runs in your browser with no download or account."),
           ("Can I keep playing after 2048?", "In most versions, yes. You can carry on merging to 4096 and beyond until the board fills up.")]},
  {"slug": "bubble-shooter-free-online", "label": "Bubble Shooter",
   "title": "Bubble Shooter Free Online - Pop Bubbles | JoltJoy",
   "desc": "Play bubble shooter games free online: aim, match three colours and pop the bubbles. Classic and new levels, no download, on phone or PC.",
   "h1": "Bubble Shooter Games Free Online", "blurb": "Aim, match three colours and pop the bubbles.",
   "match": {"title": r"bubble shoot|shoot the bubbles|bubble pop|pop the bubble|bubble blast|bubble hero|bubble rush|ocean bubbles|galaxy pop",
             "tags": ["bubble", "bubble shooter", "ballblaster"],
             "desc": r"bubble shooter|shoot (the )?bubbles|aim and shoot|pop (the )?bubbles|bubbles? of the same colou?r"},
   "cats": ["Puzzle", "Match 3"], "posts": ["bubble-shooter-strategy-tips", "how-to-get-better-at-match-3-games"],
   "intro": ("In a bubble shooter you aim a coloured bubble from the bottom of the screen and fire it at the cluster above. Connect three or more of the same "
             "colour and they pop; knock out the bubbles holding a group in place and everything below them falls too, which is where the big scores come from. "
             "The cluster creeps down after a few misses, so every shot counts. This page brings together the bubble shooter games on JoltJoy: classic arcade "
             "versions, level-based games with pirates, fruit, oceans and space, and a few newer ideas that mix bubble shooting with number merging. All of them are "
             "free, run in your browser and suit a mouse or a finger. Two habits help a lot: bounce shots off the side walls to reach awkward gaps, and aim for the "
             "bubbles near the top that hold large groups, rather than popping small groups at the bottom."),
   "faq": [("How do you play bubble shooter?", "Aim and shoot a bubble at the group above. When three or more bubbles of the same colour touch, they pop, and any bubbles left hanging fall."),
           ("Can I bounce shots off the wall?", "Yes. In almost every bubble shooter the side walls bounce your bubble, which helps you reach gaps you cannot hit directly."),
           ("Are these bubble shooter games free?", "Yes. They are free browser games with no download. Some show a short ad from the game's distributor between levels.")]},
  {"slug": "bike-games-online", "label": "Bike Games",
   "title": "Bike Games Online Free - Moto & Stunt Bike Racing | JoltJoy",
   "desc": "Play bike games online free: motocross, dirt bike, stunt and traffic moto racing. No download, play in your browser on phone or PC.",
   "h1": "Bike Games Online", "blurb": "Motocross, dirt bikes, stunt riding and moto racing.",
   "match": {"title": r"\bbikes?\b|motorbike|motorcycle|\bmoto\b|motocross|bmx|dirt bike",
             "tags": ["bike", "motorbike", "motorcycle", "moto", "motocross", "dirtbike", "bicycle"],
             "desc": r"\bbikes?\b|motorbike|motorcycle|motocross|bmx|rider", "not_cat": ["Shooting"]},
   "cats": ["Racing", "Sports"], "posts": ["car-racing-games-online-free"],
   "intro": ("Bike games are about balance as much as speed. Lean too far back on a ramp and you flip; land on the front wheel and you crash. This page collects "
             "the motorbike and bicycle games on JoltJoy: motocross and dirt bike tracks with jumps and mud, stunt games where you chain wheelies and flips for "
             "points, traffic rider games where you weave through cars on a highway, and a few downhill mountain bike rides. Some use side-on physics like a "
             "classic trials game, others put the camera behind the rider in 3D. Every game is free and runs straight in your browser with no download. On a "
             "computer you usually ride with the arrow keys or W, A, S and D; on a phone, look for tilt or on-screen buttons. A useful habit in stunt games is to "
             "release the throttle just before a jump and level the bike in the air, so both wheels touch down together."),
   "faq": [("What kinds of bike games are here?", "Motocross and dirt bike racing, stunt and trials games, traffic and highway moto games, and mountain bike downhill rides."),
           ("How do I control the bike?", "On a computer most games use the arrow keys or W, A, S, D to speed up, brake and lean. On phones they use on-screen buttons or tilt."),
           ("Do I need to download anything?", "No. All the bike games open in your browser on the game page. There is no app to install and no account.")]},
  {"slug": "truck-games-online", "label": "Truck Games",
   "title": "Truck Games Online Free - Monster Truck & Cargo | JoltJoy",
   "desc": "Play truck games online free: monster trucks, cargo delivery, off-road and truck driving simulators. No download, on phone or PC.",
   "h1": "Truck Games Online", "blurb": "Monster trucks, cargo runs, off-road and truck driving.",
   "match": {"title": r"\btrucks?\b|hauler", "tags": ["truck", "trucks", "monstertruck"], "desc": r"\btrucks?\b", "not_cat": ["Puzzle", "Strategy"]},
   "cats": ["Racing", "Simulation"], "posts": ["car-racing-games-online-free"],
   "intro": ("Truck games swap pure speed for weight and control. A loaded truck brakes late, rolls on tight corners and needs a careful touch on steep hills, which "
             "is exactly what makes a clean delivery feel good. On this page you will find the truck games on JoltJoy: monster truck games with huge wheels, ramps "
             "and crushed cars; cargo and delivery games where you carry logs, oil or goods across the map without tipping them; off-road and snow driving on "
             "icy or muddy tracks; and truck parking and driving simulators. They are free browser games, so you can start playing without a download or an "
             "account. Most use the arrow keys or W, A, S, D on a computer, and many have on-screen pedals for phones. If your cargo keeps falling, slow down "
             "before bumps and corners rather than braking on them; it makes a bigger difference than a faster engine."),
   "faq": [("What truck games can I play here?", "Monster truck stunt games, cargo and delivery driving, off-road and snow trucks, and truck parking and driving simulators."),
           ("Are the truck games free?", "Yes. Every truck game on this page is free and runs in your browser. Some show a short ad from the game's distributor."),
           ("Do truck games work on phones?", "Many do. Each game page says whether it works on mobile or is better played on a computer.")]},
  {"slug": "parking-games-online-free", "label": "Parking Games",
   "title": "Parking Games Online Free - Car Parking 3D | JoltJoy",
   "desc": "Play parking games online free: 3D car parking simulators, bus and truck parking, and parking jam puzzles. No download, on phone or PC.",
   "h1": "Parking Games Online Free", "blurb": "Park cars, buses and trucks - or clear a parking jam.",
   "match": {"title": r"parking|valet", "tags": ["parking", "carparking", "busparking"], "desc": r"\bpark(ing|ed)?\b", "not_cat": ["Adventure"]},
   "cats": ["Racing", "Puzzle"], "posts": ["car-racing-games-online-free"],
   "intro": ("Parking games test the skill most driving games skip: slow, exact control in a tight space. In the 3D parking simulators you steer a car, bus or truck "
             "through a course of cones and barriers and stop inside the marked bay without touching anything. Some add a driving-school test, a valet job with a "
             "timer or night-time city streets. Then there are parking jam puzzles, where you look down on a crowded car park and decide which car can drive out "
             "first, in the right order, so the lot empties. This page gathers both kinds from the JoltJoy catalog. All of them are free and play in your browser "
             "with no download. In the simulators, use short taps of the accelerator and check the side view before turning; in the puzzles, look for the one car "
             "that has a clear path and work backwards from the exit. New parking games are added as the catalog grows, so check back."),
   "faq": [("What is a parking jam game?", "A puzzle seen from above. Cars block each other, and you choose which one drives out first so that the whole car park empties."),
           ("Are these parking games free?", "Yes. All of them are free browser games with no download and no sign-up."),
           ("Can I play car parking games on my phone?", "Many of them work on phones with on-screen steering and pedals. The game page tells you whether a game is made for mobile.")]},
  {"slug": "merge-games-online-free", "label": "Merge Games",
   "title": "Merge Games Online Free - No Download | JoltJoy",
   "desc": "Play merge games online free with no download: merge fruit, blocks, numbers, animals and buildings to unlock new items. On phone or PC.",
   "h1": "Merge Games Online Free", "blurb": "Combine two of the same to make something new.",
   "match": {"title": r"\bmerge\b", "tags": ["merge"], "desc": r"\bmerge", "not_title": r"\byt merge\b"},
   "cats": ["Casual", "Puzzle"], "posts": ["free-online-puzzle-games-no-download", "2048-strategy-guide"],
   "intro": ("Merge games all start from one idea: put two identical things together and they turn into something better. Two cupcakes become a cake, two small "
             "blocks become a bigger number, two baby dragons become a grown one. From there the games go in very different directions. Some are calm puzzles "
             "where you drop fruit or blocks into a box and try not to overflow it. Others are slow builders where you merge items to restore a garden, a hotel or "
             "a farm, and a few use merging to power up cars, weapons or monsters for a battle. This page lists the merge games in the JoltJoy catalog so you can "
             "find the style you like. They are free, run in your browser without a download and most are made for touch screens. A simple tip that works in "
             "nearly all of them: do not merge everything at once; keep a few pairs waiting so you have space and choices later."),
   "faq": [("What is a merge game?", "A game where you combine two identical items to create a new, higher-level item, then keep combining to unlock more."),
           ("Are the merge games free and without download?", "Yes. All of them are free HTML5 games that open in your browser on phone or computer."),
           ("Is 2048 a merge game?", "Yes. 2048 is one of the best-known number merge games. We also have a separate page for 2048 games.")]},
  {"slug": "stickman-games-online", "label": "Stickman Games",
   "title": "Stickman Games Online - Play Free, No Download | JoltJoy",
   "desc": "Play stickman games online free: stickman fighting, archery, parkour, ragdoll and shooter games. No download, in your browser on phone or PC.",
   "h1": "Stickman Games Online", "blurb": "Fighting, archery, parkour and ragdoll stickman games.",
   "match": {"title": r"stick ?man|^stick\b", "tags": ["stickman"], "desc": r"stick ?man|stick figure", "not_title": r"matchstick|fragbyte"},
   "cats": ["Action", "Shooting"], "posts": ["stickman-games-online-free", "two-player-games-one-screen"],
   "intro": ("A stick figure is just a circle and a few lines, but that simple look lets game makers focus on movement and physics, and that is why stickman games "
             "are so varied. On this page you will find stickman fighting games with combos and super moves, archery duels where you judge the angle and power of "
             "every arrow, parkour platformers full of spikes and moving blocks, ragdoll games where the fun is in the tumble, and a few stickman shooters and "
             "puzzles. Some can be played by two people on one keyboard. Every game is free and opens directly in your browser, with no download or account. "
             "Controls are usually the arrow keys or W, A, S, D with a key or two for actions, and many games also have touch buttons for phones. In archery "
             "games, a good habit is to change only one thing between shots, either the angle or the power, so you learn quickly how far each arrow flies."),
   "faq": [("What types of stickman games are there?", "Fighting, archery, parkour and platform games, ragdoll physics games, shooters and a few puzzles, all with stick figure characters."),
           ("Can two players play stickman games here?", "Some of them, yes. Look for 2 player in the game's description or tags; those can be played on one keyboard."),
           ("Do I need to download stickman games?", "No. They run in your browser on the game page, on phone or computer.")]},
  {"slug": "io-games-online-free", "label": ".io Games",
   "title": "IO Games Online Free - Snake, Paper & Arena .io | JoltJoy",
   "desc": "Play .io games online free: snake.io, paper.io style territory games and arena battles. Grow, survive and climb the leaderboard. No download.",
   "h1": "IO Games Online Free", "blurb": "Grow, survive and climb the leaderboard in .io games.",
   "match": {"title": r"\.io\b|\bio\b", "tags": [], "desc": r"$^"},
   "cats": ["Multiplayer", "Arcade"], "posts": ["two-player-games-one-screen"],
   "intro": ("The name comes from the web address many of these games first used, and the style stuck: you drop into an arena as something small, eat, collect or "
             "capture to grow bigger, and try to stay alive while everyone around you does the same. Snake .io games let you slither, swallow glowing orbs and trap "
             "longer snakes; territory games in the paper.io style have you cut out land without letting anyone cross your trail; and arena games mix in shooting, "
             "planes or wizards. Some .io games connect you with real players online, while others fill the arena with computer players so you can start at once. "
             "All of the games on this page are free and run in your browser with no download. A habit that helps in almost every .io game: stay near the edge "
             "while you are small, and only take on others once you are clearly bigger than them."),
   "faq": [("What does .io mean in game names?", "It started as the web address ending used by early browser arena games. Today it describes quick arena games where you grow by collecting and survive against others."),
           ("Do .io games play against real people?", "Some do and some use computer players. The game's description usually says whether it is online multiplayer."),
           ("Are .io games free?", "Yes. All the .io games on this page are free browser games with no download.")]},
  {"slug": "drift-games-online", "label": "Drift Games",
   "title": "Drift Games Online Free - Car Drifting in Browser | JoltJoy",
   "desc": "Play drift games online free: slide cars around corners, chain drifts for points and race on city, track and kart circuits. No download.",
   "h1": "Drift Games Online", "blurb": "Slide sideways round corners and chain drifts for points.",
   "match": {"title": r"\bdrift", "tags": ["drift"], "desc": r"\bdrift"},
   "cats": ["Racing", "Sports"], "posts": ["car-racing-games-online-free"],
   "intro": ("Drifting means sliding a car sideways through a corner on purpose, keeping it under control while the back wheels lose grip. In drift games the "
             "points come from how long, how fast and how close to the edge you can hold that slide. This page gathers the games on JoltJoy where drifting is the "
             "main skill or a big part of the race: drift tracks and city streets with score multipliers, kart racers where a drift charges a speed boost, and car "
             "racing games where a well-timed slide through a hairpin wins the lap. They are free and play in your browser without a download. On a computer, most "
             "games use the arrow keys with Space or Shift for the handbrake; on phones, look for on-screen buttons. A tip that works in most of them: start the "
             "turn early, tap the handbrake to kick the back out, then steer the other way and use the throttle to hold the angle."),
   "faq": [("How do you drift in browser car games?", "Turn into the corner, tap the handbrake (often Space) to make the back slide, then counter-steer and use the throttle to hold the drift."),
           ("Are these drift games free?", "Yes. They are free browser games with no download or sign-up."),
           ("Can I play drift games on my phone?", "Many of them work on phones with touch controls. Each game page says whether it is made for mobile.")]},
  {"slug": "snake-games-online", "label": "Snake Games",
   "title": "Snake Games Online Free - Classic & .io Snake | JoltJoy",
   "desc": "Play snake games online free: classic snake, snake.io arena battles, 2048 snake and snake escape puzzles. No download, on phone or PC.",
   "h1": "Snake Games Online", "blurb": "Classic snake, arena snake.io and snake puzzles.",
   "match": {"title": r"\bsnake", "tags": ["snake"], "desc": r"\bsnake", "not_title": r"ladder"},
   "cats": ["Arcade", "Multiplayer"], "posts": ["quick-games-five-minute-break"],
   "intro": ("Snake is one of the oldest video games still played every day: eat, grow longer and never bite your own tail. The games on this page keep that idea "
             "and stretch it in several directions. There are classic-style snakes on a grid, arena snake .io games where many snakes compete for glowing food and "
             "you can trap bigger rivals by circling them, 2048 snakes where each piece of your body carries a number that merges as you grow, and calm snake "
             "puzzles where you guide a snake out of a maze one move at a time. Every game is free, runs in your browser with no download and most work on phones "
             "with swipe or touch steering. In the arena games, the safest way to grow is to collect food on the edges early, then use your length to cut in front "
             "of smaller snakes later. In the puzzles, plan the last moves first, because the tail often blocks the exit."),
   "faq": [("What snake games can I play here?", "Classic snake, snake .io arena games, 2048 number snakes and snake escape puzzles."),
           ("Do snake games work on phones?", "Most of them do, with swipe or on-screen controls. The game page tells you if a game is better on a computer."),
           ("Are the snake games free?", "Yes. They are free browser games with no download and no account.")]},
]
