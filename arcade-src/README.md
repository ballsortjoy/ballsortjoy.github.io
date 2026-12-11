# JoltJoy — static HTML5 game portal

An original static game portal with 2,000 free browser games embedded from **GameMonetize** and **GameDistribution**. No game files are copied: every game runs in an iframe pointing at the provider's own URL, left unchanged, and thumbnails load straight from the provider's image CDN (lazy-loaded).

Brand: **JoltJoy** (backups: **Gamoozy**, **Arcadoo**). These names come from web searches only (Dec 10, 2026), which found no existing games site using them. No trademark or domain check has been done yet, so check before buying a domain.

## Folder layout
```
data/games.json       2000 games (provider, title, description, instructions, url, thumb, category, tags, size, mobile flag)
data/excluded.json    68 games filtered out, with the reason for each
data/fetch.log        log of the last fetch
tools/fetch_games.py  refresh the game list from the public feeds (about 1 request per second)
tools/build_site.py   generate site/ from data/games.json
tools/static/         style.css, app.js, favicon.svg (copied into site/assets/)
tools/check_links.py  internal link checker
tools/portal_test.mjs headless-Chrome test + screenshots
site/                 the finished static website (upload this folder)
```

## Build / refresh
```
python3 tools/fetch_games.py --target 2000            # optional: fetch a fresh list (or add --merge to keep existing games)
python3 tools/build_site.py --site-url https://YOURDOMAIN/ --base-path /
python3 tools/check_links.py
```
- `--site-url` is used for canonical links, Open Graph, JSON-LD, sitemap.xml and robots.txt. It defaults to the placeholder `https://ballsortjoy.github.io/arcade/`, so **rebuild with the real URL before hosting**.
- `--base-path` is used only by 404.html (GitHub Pages serves it from any depth, so it needs absolute links) and by robots.txt.
- All other links are relative, so `site/` works in a subfolder (e.g. `/arcade/`) or at a domain root.

## Hosting (not done yet)
- **GitHub Pages:** copy the contents of `site/` into a folder (e.g. `arcade/`) of the Pages repo. `.nojekyll` is included. Size is about 20 MB across 2,032 files (about 2.8 MB gzipped).
- **Own domain (recommended if you want AdSense):** any static host (GitHub Pages with a custom domain, Cloudflare Pages, Netlify). Rebuild with `--site-url https://domain/ --base-path /`.

## What is on the site
- Home: hero, "Continue playing" (stored only on the visitor's device), Trending row, New row, category grid, and one row per category.
- 15 category pages (`c/<slug>/`), a New games page (`new/`), a Tags page (`tags/`), and a Search page (`search/?q=`, client-side, using `data/search.json`, 335 KB, loaded only when the visitor uses search).
- 2,000 game pages (`g/<slug>/`): click-to-play player with the unmodified provider iframe, a Fullscreen button, description, how to play, tags, and 12 related games. Each has title/meta description/canonical/Open Graph/Twitter card plus VideoGame JSON-LD.
- About, Contact (alijan300463@gmail.com), Privacy, Terms, DMCA / content removal, 404, sitemap.xml (2,023 URLs), robots.txt (search page is disallowed and noindexed).
- Dark mode by default, with a light-mode toggle. Mobile-friendly.
- **Ad slots:** empty boxes marked "Ad space" (home top/middle, category top, below the player, game sidebar, footer). **There is no ad code anywhere.**
- **"Trending" is NOT real popularity.** It is a fixed, seeded pick of 24 newer mobile-friendly games (max 3 per category). Replace it with real play counts once analytics exist.

## Categories (15)
Puzzle 538 · Casual 316 (includes 4 Kids games) · Arcade 183 · Racing 174 · Adventure 163 · Shooting 158 · Action 115 · Sports 86 · Girls & Dress Up 59 · Multiplayer 52 · Board & Cards 48 · Simulation 38 · Match 3 38 · Strategy 16 · Cooking 16.

Providers: GameMonetize 1,000, GameDistribution 1,000. 1,178 games are flagged mobile-friendly.

## Exclusions (68 games filtered by fetch_games.py)
- **53 unsafe:** horror 30, blood 6, scary 3, adult 3, gore 2, killer 2, dating 2, poker 2, casino 1, drunk 1, creepy 1.
- **15 trademark knockoffs:** Skibidi 2, Minecraft 2, Toca 2, Roblox, Geometry Dash, Batman, Poppy Playtime, Tetris, Call of Duty, GTA, Labubu, Barbie.
- By provider: GameMonetize 47, GameDistribution 21.
- The word lists (BAD_WORDS, TRADEMARKS) live in `tools/fetch_games.py`. Some remaining games may still use other famous names or be mildly violent (e.g. ordinary shooters), so spot-check before going live.

## Provider terms (summary, researched Dec 10, 2026 — read the live agreements when signing up)
**GameDistribution** — Publisher Game License Agreement (last updated 19 June 2025, static.gamedistribution.com/terms/publisher.html):
- Embedding is allowed. Games are free to use on your own websites/domains/iframes (non-exclusive, non-sublicensable). No paywall or pay-to-own model, and no native app stores without written approval.
- GD shows its own in-game ads and has the exclusive right to sell those in-game ads.
- **Do not alter the games, SDK or tags** (section 2.4). This site keeps the URLs and in-game ads untouched.
- Section 2.6 requires the publisher to keep a valid Google Ad Manager account.
- Revenue share: the publisher gets **33% of net revenue** (section 3.1). A secondary source says payment comes about 60 days after the monthly report, from €100.
- Invalid traffic (pop-unders, auto-refreshing ad slots, forced navigation, bots and so on) is forbidden.
- Either side can end the agreement with 30 days' notice; games must then be removed.
- **To earn anything you need a free GD publisher account with the site registered.** Without that, games still play but the revenue goes to GD and the developer.

**GameMonetize:**
- Their general terms (gamemonetize.co/termofuse.php) say games belong to their respective owners; copyright complaints go to info@gamemonetize.co.
- Secondary sources describe a publisher programme for embedding games via feed or widget: about a 45% share to publishers, Net 30, $30 minimum via PayPal or USDT.
- The publisher agreement text itself was not found publicly, so read it when creating the free publisher account and registering the site.

**Both:** the providers host the games and serve in-game ads; the portal only embeds them. Keep their ads, and don't overlay, block or modify the game frames.

## Earning notes (honest)
- **AdSense:** it usually rejects `*.github.io` subfolder sites and "thin" portals where the pages are mostly third-party iframes plus feed descriptions. A realistic path is an own domain plus original content: unique descriptions/guides per game, articles, and a few weeks of real traffic.
- **This user's AdSense is the same publisher account as AdMob (pub-2084007493941902).** A policy strike or invalid-traffic ban on the portal could hit the apps' AdMob income too. So: apply only when the site is genuinely ready, never click your own ads, never ask others to click, no auto-refresh or pop-unders, and keep to one account.
- **Adsterra** is a separate network (no link to the Google account). It accepts most sites, but it is known for pop-unders and redirect ads. Those annoy players, can trip Chrome/Google Safe Browsing warnings, and break GameDistribution's invalid-traffic rules. If used, prefer banner/native units only.
- The providers' own revenue share (GD 33%, GM about 45%) works without AdSense, but only after signing up as a publisher. Real income depends on real traffic (SEO, social sharing); 2,000 pages alone don't bring visitors.

## Tests (Dec 10, 2026)
- Build OK: 2,025 HTML pages, 94,059 internal links, **0 broken** (`tools/check_links.py`).
- 10 random game iframe URLs (6 GameDistribution, 4 GameMonetize) all returned **HTTP 200**.
- Headless Chrome on a local static server:
  - Search suggestions work ("car" gives 7 suggestions); `search/?q=puzzle` finds 560 games and shows the first 300; a nonsense query shows "No games found".
  - The Racing category shows 174 cards.
  - On the game page, Play inserts an iframe with the exact provider URL and the game rendered. "Continue playing" was saved and shown on home.
  - Light mode works (toggle and saved preference).
  - No JS errors. No horizontal overflow at 1366×900 desktop or at 390×844 mobile.
