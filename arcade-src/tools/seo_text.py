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
