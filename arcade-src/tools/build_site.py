#!/usr/bin/env python3
"""Build the static JoltJoy game portal from data/games.json into site/.

Usage: python3 tools/build_site.py [--site-url URL] [--base-path PATH]
  --site-url   absolute URL where site/ will live (canonical, sitemap, Open Graph).
               default: https://ballsortjoy.github.io/arcade/  (placeholder until hosted)
  --base-path  URL path of the site root, used only by 404.html (which can be served
               at any depth). default: /arcade/
All other links are RELATIVE, so the folder works in a sub-folder or on its own domain.
No game files are copied: players load the provider's own URL in an iframe.
"""
import json, os, re, html, shutil, random, argparse, datetime
from collections import defaultdict, Counter
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blog
from seo_text import HOME_TITLE, HOME_DESC, HOME_H1, HOME_INTRO, HOME_FAQ, CAT_SEO, LANDING, LANDING_MIN

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site")
BRAND = "JoltJoy"
TAGLINE = "Free online games, no download"
EMAIL = "alijan300463@gmail.com"
YEAR = datetime.date.today().year

CAT_ORDER = ["Puzzle", "Casual", "Arcade", "Racing", "Adventure", "Shooting", "Action", "Sports",
             "Girls & Dress Up", "Multiplayer", "Board & Cards", "Simulation", "Match 3", "Strategy", "Cooking"]
CAT_FOLD = {"Kids": "Casual"}          # only 4 kids games in the feed -> folded into Casual
CAT_BLURB = {
    "Puzzle": "Logic, sorting, physics and brain-teaser games that make you think.",
    "Casual": "Easy one-tap and relaxing games for a quick break.",
    "Arcade": "Fast, score-chasing arcade games with simple controls.",
    "Racing": "Cars, bikes, trucks and stunt tracks - drive, drift and race.",
    "Adventure": "Explore worlds, jump through levels and solve the way forward.",
    "Shooting": "Aim and fire: target, tank, space and archery shooters (no gore).",
    "Action": "Stickman, fighting, runner and battle games full of action.",
    "Sports": "Football, basketball, golf, pool and more sports games.",
    "Girls & Dress Up": "Dress-up, makeover, fashion and design games.",
    "Multiplayer": "Two-player, versus and .io-style games to play with friends.",
    "Board & Cards": "Solitaire, mahjong, chess, ludo and other board and card classics.",
    "Simulation": "Build, manage and simulate - farms, shops, cities and jobs.",
    "Match 3": "Swap and match gems, candies and tiles in combo puzzles.",
    "Strategy": "Plan, defend and conquer in tower-defence and strategy games.",
    "Cooking": "Cook, bake and serve customers in kitchen and restaurant games.",
}
# Earning order (Dec 12, 2026): only GameMonetize games earn for us (GM publisher account approved; no GD publisher
# account), so every list shows GameMonetize games first and GameDistribution games after them. Stable: the
# existing order inside each provider group is kept. No game is removed.
GM_FIRST = "gamemonetize"
def gm_first(lst): return sorted(lst, key=lambda g: g["provider"] != GM_FIRST)
PROVIDER_NAME = {"gamemonetize": "GameMonetize", "gamedistribution": "GameDistribution"}

def esc(s): return html.escape(str(s or ""), quote=True)
def slugify(t): return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
def cut(s, n):
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[:n - 1].rsplit(" ", 1)[0].rstrip(",.;:-") + "…"

# ---------------------------------------------------------------- page shell
def shell(*, rel, title, desc, canonical, body, og_image=None, jsonld=None, extra_head="", body_class="", og_type="website"):
    """rel = relative prefix from this page to site root ('' or '../' or '../../')."""
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ""
    ogi = f'<meta property="og:image" content="{esc(og_image)}"><meta name="twitter:image" content="{esc(og_image)}">' if og_image else ""
    return f"""<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}"><link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="{BRAND}"><meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{esc(canonical)}">{ogi}
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#14121f">
<link rel="icon" href="{rel}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="{rel}assets/style.css">
<script>try{{var t=localStorage.getItem("jj-theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>{extra_head}{ld}
</head><body class="{body_class}" data-root="{rel}">
{header(rel)}
<main id="main">{body}</main>
{footer(rel)}
<script src="{rel}assets/app.js" defer></script></body></html>"""

def header(rel):
    chips = f'<a class="chip-blog" href="{rel}blog/">Blog</a>' + "".join(f'<a href="{rel}c/{slugify(c)}/">{esc(c)}</a>' for c in CAT_ORDER)
    return f"""<header class="top"><div class="bar">
<a class="logo" href="{rel}" aria-label="{BRAND} home"><span class="mark">J</span><span>Jolt<b>Joy</b></span></a>
<div class="search" role="search"><input id="q" type="search" placeholder="Search %%N%% games…" autocomplete="off" aria-label="Search games">
<button id="qgo" aria-label="Search"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg></button>
<div id="sugg" class="sugg" hidden></div></div>
<button id="theme" class="icon-btn" aria-label="Switch dark/light mode" title="Dark / light"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/></svg></button>
</div><nav class="chips" aria-label="Categories">{chips}</nav></header>"""

def footer(rel):
    return f"""<footer class="foot"><div class="ad-slot ad-wide" data-slot="footer-leaderboard">Ad space</div>
<nav><a href="{rel}blog/">Blog</a><a href="{rel}about/">About</a><a href="{rel}contact/">Contact</a><a href="{rel}privacy/">Privacy Policy</a><a href="{rel}terms/">Terms</a><a href="{rel}dmca/">DMCA / Content removal</a><a href="{rel}tags/">All tags</a></nav>
<p>© {YEAR} {BRAND}. Games are made by their developers and provided by third-party distributors (GameMonetize, GameDistribution). All game names and artwork belong to their owners.</p></footer>"""

def card(g, rel, lazy=True):
    ld = ' loading="lazy" decoding="async"' if lazy else ""
    return (f'<a class="card" href="{rel}g/{g["slug"]}/"><img src="{esc(g["thumb"])}" alt="{esc(g["title"])}" width="256" height="192"{ld}>'
            f'<span class="t">{esc(g["title"])}</span></a>')

def row(title, games, rel, more=None, rid=""):
    m = f'<a class="more" href="{more}">See all</a>' if more else ""
    return f'<section class="row"{rid}><div class="rh"><h2>{esc(title)}</h2>{m}</div><div class="strip">{"".join(card(g, rel) for g in games)}</div></section>'

CAT_KW = {"Puzzle": "puzzle game", "Casual": "casual game", "Arcade": "arcade game", "Racing": "racing game",
          "Adventure": "adventure game", "Shooting": "shooting game", "Action": "action game", "Sports": "sports game",
          "Girls & Dress Up": "dress up game", "Multiplayer": "multiplayer game", "Board & Cards": "board game",
          "Simulation": "simulation game", "Match 3": "match 3 game", "Strategy": "strategy game", "Cooking": "cooking game"}

def game_title(g):
    t = g["title"]
    for tail in (" - Play Free Online (No Download) | JoltJoy", " - Play Free Online | JoltJoy", " - Play Online Free", " | JoltJoy"):
        if len(t + tail) <= 60: return t + tail
    return t

def game_desc(g):
    kw = CAT_KW[g["cat"]]
    if "car" in " ".join(g["tags"]).lower() and g["cat"] == "Racing": kw = "car racing game"
    where = "on phone or PC" if g.get("mobile") else "in your browser"
    art = "an" if kw[0] in "aeiou" else "a"
    head = f"Play {g['title']} online free - {art} {kw} with no download, {where}. "
    return cut(head + g["description"], DESC_MAX)

DESC_MAX = 155   # Google shows roughly 150-160 chars; keep every meta description at or under 155 (clean word cut + "…")

def landing_games(spec, games):
    """Games for a long-tail landing page: title regex, OR (one of the tags AND description regex). GameMonetize first."""
    m = spec["match"]
    tre, dre = re.compile(m["title"], re.I), re.compile(m.get("desc") or m["title"], re.I)
    nt = re.compile(m["not_title"], re.I) if m.get("not_title") else None
    tags, notc = set(m.get("tags") or []), set(m.get("not_cat") or [])
    out = []
    for g in games:
        t = g["title"]
        if (nt and nt.search(t)) or g["cat"] in notc or g["category"] in notc: continue
        gt = set(x.lower() for x in (g.get("tags_all") or g["tags"]))
        if tre.search(t) or (tags & gt and dre.search(g["description"] or "")): out.append(g)
    return sorted(out, key=lambda g: (g["provider"] != GM_FIRST, g["rank"], g["provider"]))

def popular_row(live_landing, rel, title="Popular searches"):
    if not live_landing: return ""
    return (f'<section class="popular"><h2>{esc(title)}</h2><div class="tagcloud">' +
            "".join(f'<a href="{rel}play/{L["slug"]}/">{esc(L["h1"])}</a>' for L in live_landing) + '</div></section>')

# ---------------------------------------------------------------- build
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site-url", default="https://ballsortjoy.github.io/arcade/")
    ap.add_argument("--base-path", default="/arcade/")
    a = ap.parse_args()
    URL = a.site_url.rstrip("/") + "/"
    BASE = "/" + a.base_path.strip("/") + "/" if a.base_path.strip("/") else "/"

    games = json.load(open(os.path.join(ROOT, "data", "games.json")))
    for g in games:
        g["cat"] = CAT_FOLD.get(g["category"], g["category"])
        g["cslug"] = slugify(g["cat"])
        g["tags_all"] = [t for t in (g.get("tags") or []) if t]
        g["tags"] = [t for t in (g.get("tags") or []) if t and len(t) <= 24 and t.lower() not in ("no blood", "html5", "mobile", "desktop")][:8]
    n = len(games)
    N_TXT = f"{(n // 100) * 100:,}+" if n % 100 else f"{n:,}"
    bycat = defaultdict(list)
    for g in games: bycat[g["cat"]].append(g)
    for c in bycat: bycat[c].sort(key=lambda g: (g["provider"] != GM_FIRST, g["rank"], g["provider"]))  # GameMonetize first (earns), GD after
    assert set(bycat) <= set(CAT_ORDER), set(bycat) - set(CAT_ORDER)
    # long-tail landing pages: only those with enough real matching games
    landing = []
    for L in LANDING:
        items = landing_games(L, games)
        if len(items) >= LANDING_MIN: landing.append(dict(L, items=items))
        else: print(f"landing skipped (only {len(items)} games): {L['slug']}")

    # "New" = newest in each provider feed (feeds list newest first), interleaved
    gm = sorted([g for g in games if g["provider"] == "gamemonetize"], key=lambda g: g["rank"])
    gd = sorted([g for g in games if g["provider"] == "gamedistribution"], key=lambda g: g["rank"])
    from itertools import zip_longest
    base_new = [x for pair in zip_longest(gm, gd) for x in pair if x is not None]
    # games added by the daily auto-update come first (newest day first)
    auto = sorted([g for g in games if g.get("added_by") == "auto"], key=lambda g: (g.get("date_added", ""), g.get("added_order", 0)), reverse=True)
    aset = {id(g) for g in auto}
    newest = gm_first(auto + [g for g in base_new if id(g) not in aset])
    assert len(newest) == len(games)
    last_day = max([g.get("date_added", "") for g in auto] or [""])
    if last_day:
        d0 = (datetime.date.fromisoformat(last_day) - datetime.timedelta(days=6)).isoformat()
        week_new = gm_first([g for g in auto if g.get("date_added", "") >= d0])[:24]
    else:
        week_new = []
    # "Trending" = editor-style picks: no popularity data exists yet, so pick mobile-friendly games
    # with full descriptions, spread across categories, deterministic (seeded) so builds are stable.
    rnd = random.Random(2026)
    pool = [g for g in newest[:600] if g.get("mobile") and len(g["description"]) > 120]
    trending, seen_c = [], Counter()
    rnd.shuffle(pool)
    for g in pool:
        if seen_c[g["cat"]] < 3: trending.append(g); seen_c[g["cat"]] += 1
        if len(trending) == 24: break
    for i, g in enumerate(newest): g["new_i"] = i
    # REAL trending when available: today's GameMonetize hot / most-played order (written by auto_update.py)
    tpath = os.path.join(ROOT, "data", "trending.json")
    if os.path.exists(tpath):
        bys = {g["slug"]: g for g in games}
        real = [bys[x] for x in json.load(open(tpath)).get("slugs", []) if x in bys][:24]
        if len(real) >= 8: trending = real
    trending = gm_first(trending)
    tset = {g["slug"] for g in trending}

    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, "assets"))
    shutil.copy(os.path.join(ROOT, "tools", "static", "style.css"), os.path.join(OUT, "assets", "style.css"))
    shutil.copy(os.path.join(ROOT, "tools", "static", "app.js"), os.path.join(OUT, "assets", "app.js"))
    shutil.copy(os.path.join(ROOT, "tools", "static", "favicon.svg"), os.path.join(OUT, "assets", "favicon.svg"))

    def write(path, text):
        p = os.path.join(OUT, path); os.makedirs(os.path.dirname(p), exist_ok=True)
        if path.endswith(".html"): text = text.replace("%%N%%", N_TXT)
        open(p, "w", encoding="utf-8").write(text)

    urls = []
    # ---- search index (compact): [title, slug, category index, thumb, tags]
    idx = {"c": CAT_ORDER, "g": [[g["title"], g["slug"], CAT_ORDER.index(g["cat"]), g["thumb"], " ".join(g["tags"]).lower()] for g in newest]}
    write("data/search.json", json.dumps(idx, ensure_ascii=False, separators=(",", ":")))

    # ---- blog (scheduled posts: only those whose publish time has passed)
    blog_live, blog_log = blog.build(root=ROOT, out_write=write, shell=shell, URL=URL, games_list=games,
                                     cat_order=CAT_ORDER, brand=BRAND, urls=urls)
    for kind, what in blog_log: print(f"blog warning: {kind} {what}")

    # ---- home
    rel = ""
    body = ['<section class="hero"><h1>' + esc(HOME_H1) + '</h1><p>Puzzle, car and racing, shooting, dress up, cooking and 2 player games - about %%N%% to play in your browser on phone or computer. No download, no sign-up.</p></section>',
            '<div class="ad-slot ad-wide" data-slot="home-top">Ad space</div>',
            '<section class="row" id="recent" hidden><div class="rh"><h2>Continue playing</h2></div><div class="strip" id="recent-strip"></div></section>',
            row("Trending now", trending, rel, rid=' id="trending"'),
            (row("New this week", week_new, rel, more="new/", rid=' id="new-week"') if week_new else ""),
            row("New games", [g for g in newest if g not in week_new][:24], rel, more="new/"),
            '<section class="cats"><h2>Categories</h2><div class="catgrid">' + "".join(
                f'<a href="c/{slugify(c)}/"><b>{esc(c)}</b><span>{len(bycat[c])} games</span></a>' for c in CAT_ORDER) + '</div></section>',
            popular_row(landing, rel)]
    for i, c in enumerate(CAT_ORDER):
        body.append(row(f"{c} games", bycat[c][:16], rel, more=f"c/{slugify(c)}/"))
        if i == 4: body.append('<div class="ad-slot ad-wide" data-slot="home-mid">Ad space</div>')
    body.append(blog.home_section(blog_live, CAT_ORDER))
    faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a_)}</p>" for q, a_ in HOME_FAQ)
    body.append(f'<section class="prose seo-text"><h2>Play free games online on JoltJoy</h2><p>{esc(HOME_INTRO)}</p>'
                f'<h2>Frequently asked questions</h2>{faq_html}</section>')
    write("index.html", shell(rel=rel, title=HOME_TITLE,
                              desc=HOME_DESC,
                              canonical=URL, body="".join(body), og_image=trending[0]["thumb"],
                              jsonld=[{"@context": "https://schema.org", "@type": "WebSite", "name": BRAND, "url": URL,
                                      "potentialAction": {"@type": "SearchAction", "target": URL + "search/?q={q}", "query-input": "required name=q"}},
                                      {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                                          {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a_}} for q, a_ in HOME_FAQ]}]))
    urls.append((URL, "1.0"))

    # ---- grid pages (category, new)
    def grid_page(path, h1, blurb, items, title, desc, crumbs, intro="", pop=False):
        rel = "../" * path.count("/")
        bc = " › ".join([f'<a href="{rel}">Home</a>'] + crumbs)
        body = (f'<nav class="crumbs">{bc}</nav><section class="ghead"><h1>{esc(h1)}</h1><p>{esc(blurb)} <span class="cnt">{len(items)} games</span></p></section>'
                '<div class="ad-slot ad-wide" data-slot="grid-top">Ad space</div>'
                f'<div class="grid">{"".join(card(g, rel) for g in items)}</div>'
                + (f'<section class="prose seo-text"><h2>About these games</h2><p>{esc(intro)}</p></section>' if intro else "")
                + (popular_row(landing, rel) if pop else ""))
        jl = {"@context": "https://schema.org", "@type": "CollectionPage", "name": h1, "url": URL + path,
              "breadcrumb": {"@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": "Home", "item": URL},
                  {"@type": "ListItem", "position": 2, "name": h1, "item": URL + path}]}}
        write(path + "index.html", shell(rel=rel, title=title, desc=desc, canonical=URL + path, body=body, og_image=items[0]["thumb"], jsonld=jl))
        urls.append((URL + path, "0.8"))
    for c in CAT_ORDER:
        h1, ttl, dsc, intro = CAT_SEO[c]
        grid_page(f"c/{slugify(c)}/", h1, CAT_BLURB[c], bycat[c], ttl, dsc, [esc(c)], intro, pop=True)
    # ---- long-tail landing pages /play/<slug>/ (refreshed by every nightly build)
    live_post = {p["slug"]: p for p in blog_live}
    for L in landing:
        path, rel, items = f"play/{L['slug']}/", "../../", L["items"]
        canon = URL + path
        cats_html = " · ".join(f'<a href="{rel}c/{slugify(c)}/">{esc(c)} games</a>' for c in L["cats"] if c in CAT_ORDER)
        posts = [live_post[s_] for s_ in L["posts"] if s_ in live_post]
        posts_html = ("<h2>Guides on the blog</h2><ul>" + "".join(f'<li><a href="{rel}blog/{p["slug"]}/">{esc(p["title"])}</a></li>' for p in posts) + "</ul>") if posts else ""
        faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a_)}</p>" for q, a_ in L["faq"])
        others = [x for x in landing if x["slug"] != L["slug"]]
        body = (f'<nav class="crumbs"><a href="{rel}">Home</a> › {esc(L["h1"])}</nav>'
                f'<section class="ghead"><h1>{esc(L["h1"])}</h1><p>{esc(L["blurb"])} Free, no download. <span class="cnt">{len(items)} games</span></p></section>'
                '<div class="ad-slot ad-wide" data-slot="grid-top">Ad space</div>'
                f'<div class="grid">{"".join(card(g, rel, lazy=i >= 8) for i, g in enumerate(items))}</div>'
                f'<section class="prose seo-text"><h2>About {esc(L["label"].lower() if L["label"][0] != "." else L["label"])}</h2><p>{esc(L["intro"])}</p>'
                f'<p>More to explore: {cats_html}</p>{posts_html}'
                f'<h2>Frequently asked questions</h2>{faq_html}</section>'
                + popular_row(others, rel, "More popular searches"))
        jl = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": L["h1"], "url": canon, "description": L["desc"],
               "mainEntity": {"@type": "ItemList", "numberOfItems": len(items), "itemListElement": [
                   {"@type": "ListItem", "position": i + 1, "url": URL + f"g/{g['slug']}/", "name": g["title"]} for i, g in enumerate(items[:20])]},
               "breadcrumb": {"@type": "BreadcrumbList", "itemListElement": [
                   {"@type": "ListItem", "position": 1, "name": "Home", "item": URL},
                   {"@type": "ListItem", "position": 2, "name": L["h1"], "item": canon}]}},
              {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                  {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a_}} for q, a_ in L["faq"]]}]
        write(path + "index.html", shell(rel=rel, title=L["title"], desc=L["desc"], canonical=canon, body=body, og_image=items[0]["thumb"], jsonld=jl))
        urls.append((canon, "0.8"))
    grid_page("new/", "New Games", "The newest games added to JoltJoy.", newest[:240], f"New Games - Latest Free Online Games | {BRAND}",
              "The newest free online games on JoltJoy. Fresh puzzle, racing, arcade and action games to play instantly in your browser.", ["New"])

    # ---- tags page
    tagc = Counter(t.lower() for g in games for t in g["tags"])
    top = [t for t, n in tagc.most_common(160) if n >= 4]
    rel = "../"
    tb = '<nav class="crumbs"><a href="../">Home</a> › Tags</nav><section class="ghead"><h1>Browse games by tag</h1><p>Tap a tag to see matching games.</p></section><div class="tagcloud">' + "".join(
        f'<a href="../search/?q={esc(t)}">{esc(t)} <span>{tagc[t]}</span></a>' for t in sorted(top)) + "</div>"
    write("tags/index.html", shell(rel=rel, title=f"Game Tags | {BRAND}", desc="Browse JoltJoy's free online games by tag: 3D, cars, stickman, merge, physics, 2 player and more.",
                                   canonical=URL + "tags/", body=tb))
    urls.append((URL + "tags/", "0.5"))

    # ---- search page (results rendered client-side)
    sb = ('<nav class="crumbs"><a href="../">Home</a> › Search</nav><section class="ghead"><h1 id="sh">Search games</h1><p id="sinfo">Type a game name, a category or a tag.</p></section>'
          '<div class="grid" id="results"></div><noscript><p>Search needs JavaScript. Browse <a href="../tags/">tags</a> or categories instead.</p></noscript>')
    write("search/index.html", shell(rel="../", title=f"Search Games | {BRAND}", desc="Search %%N%% free online games on JoltJoy.",
                                     canonical=URL + "search/", body=sb, extra_head='<meta name="robots" content="noindex,follow">', body_class="page-search"))

    # ---- game pages
    for g in games:
        rel = "../../"
        same = [x for x in bycat[g["cat"]] if x["slug"] != g["slug"]]
        r = random.Random(g["slug"])
        gt = set(t.lower() for t in g["tags"])
        same.sort(key=lambda x: (x["provider"] != GM_FIRST, -len(gt & set(t.lower() for t in x["tags"])), r.random()))
        related = same[:12]
        ratio = max(0.4, min(2.2, (g["height"] or 600) / (g["width"] or 800)))
        tags = "".join(f'<a href="{rel}search/?q={esc(t.lower())}">{esc(t)}</a>' for t in g["tags"])
        instr = f'<h2>How to play</h2><p>{esc(g["instructions"])}</p>' if g.get("instructions") else ""
        dev = "Works on mobile and desktop" if g.get("mobile") else "Best on desktop (may not work on all phones)"
        canon = URL + f"g/{g['slug']}/"
        body = f"""<nav class="crumbs"><a href="{rel}">Home</a> › <a href="{rel}c/{g['cslug']}/">{esc(g['cat'])}</a> › {esc(g['title'])}</nav>
<div class="gwrap"><div class="gmain">
<div class="player" id="player" style="--r:{ratio*100:.2f}%" data-src="{esc(g['url'])}">
<div class="cover" id="cover"><img src="{esc(g['thumb'])}" alt="{esc(g['title'])}" width="512" height="384"><button class="play" id="playbtn">▶ Play {esc(g['title'])}</button></div></div>
<div class="pbar"><h1>{esc(g['title'])}</h1><button class="btn" id="fs" title="Fullscreen">⛶ Fullscreen</button></div>
<div class="ad-slot ad-wide" data-slot="game-below-player">Ad space</div>
<section class="info"><p class="meta"><a href="{rel}c/{g['cslug']}/">{esc(g['cat'])}</a> · {dev} · Provided by {PROVIDER_NAME[g['provider']]}</p>
<h2>About {esc(g['title'])}</h2><p>{esc(g['description'])}</p>{instr}<div class="tags">{tags}</div></section>
</div><aside class="gside"><div class="ad-slot ad-box" data-slot="game-sidebar">Ad space</div><h2>More {esc(g['cat'])} games</h2><div class="minigrid">{''.join(card(x, rel) for x in related)}</div></aside></div>"""
        jl = {"@context": "https://schema.org", "@type": "VideoGame", "name": g["title"], "url": canon,
              "description": cut(g["description"], 300), "image": g["thumb"], "genre": g["cat"],
              "gamePlatform": ["Web browser", "Mobile web"] if g.get("mobile") else ["Web browser"],
              "applicationCategory": "Game", "operatingSystem": "Any", "playMode": "SinglePlayer",
              "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
        if g.get("instructions"): jl["gameTip"] = cut(g["instructions"], 200)
        write(f"g/{g['slug']}/index.html", shell(rel=rel, title=game_title(g),
              desc=game_desc(g), canonical=canon, body=body,
              og_image=g["thumb"], jsonld=jl, body_class="page-game"))
        urls.append((canon, "0.6", g.get("date_added")))

    # ---- static info pages
    pages = info_pages()
    for slug, (h1, desc, content) in pages.items():
        write(f"{slug}/index.html", shell(rel="../", title=f"{h1} | {BRAND}", desc=desc, canonical=URL + slug + "/",
                                          body=f'<nav class="crumbs"><a href="../">Home</a> › {esc(h1)}</nav><article class="prose"><h1>{esc(h1)}</h1>{content}</article>'))
        urls.append((URL + slug + "/", "0.3"))

    # ---- 404 (absolute links via base path: GitHub Pages serves it at any URL depth)
    nf = shell(rel=BASE, title=f"Page not found | {BRAND}", desc="This page does not exist.", canonical=URL + "404.html",
               body=f'<article class="prose nf"><h1>Oops - game over!</h1><p>This page does not exist (or the game was removed).</p><p><a class="btn" href="{BASE}">Back to all games</a></p></article>',
               extra_head='<meta name="robots" content="noindex">')
    write("404.html", nf)

    today = datetime.date.today().isoformat()
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          "".join(f"<url><loc>{esc(x[0])}</loc><lastmod>{(x[2] if len(x) > 2 and x[2] else today)}</lastmod><priority>{x[1]}</priority></url>\n" for x in urls) + "</urlset>\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: {BASE}search/\nSitemap: {URL}sitemap.xml\n")
    write(".nojekyll", "")
    stats = {"games": len(games), "per_provider": dict(Counter(g["provider"] for g in games)),
             "per_category": {c: len(bycat[c]) for c in CAT_ORDER}, "pages_in_sitemap": len(urls), "site_url": URL,
             "blog_posts_live": len(blog_live), "landing_pages": {L["slug"]: len(L["items"]) for L in landing}}
    json.dump(stats, open(os.path.join(ROOT, "data", "build-stats.json"), "w"), indent=1)
    print(json.dumps(stats))

def info_pages():
    p = lambda *xs: "".join(f"<p>{x}</p>" for x in xs)
    return {
        "about": ("About JoltJoy", "About JoltJoy, a free online games website.", p(
            "JoltJoy is a free website where you can play %%N%% HTML5 games right in your browser, on a phone, tablet or computer. There is nothing to download and no account to create.",
            "We do not make these games. Each game is made by an independent developer and supplied through a game-distribution network (GameMonetize or GameDistribution). The game runs from the distributor's own servers inside a frame on our page, and may show its own short ads - that is how the developers get paid and how the games stay free.",
            "We sort the games into categories, write clear page titles, add search and tags, and remove games that are not suitable (for example horror, gore, gambling or unlicensed copies of famous brands).",
            f'Something wrong with a game, or a suggestion? Write to us on the <a href="../contact/">contact page</a>.')),
        "contact": ("Contact", "Contact the JoltJoy team.", p(
            f'Email: <a href="mailto:{EMAIL}">{EMAIL}</a>',
            "Please tell us the game name or page link if you are reporting a problem. We usually reply within a few days.",
            'Copyright owners: please see our <a href="../dmca/">DMCA / content removal</a> page for the fastest way to have a game removed.')),
        "privacy": ("Privacy Policy", "How JoltJoy uses cookies and data, including third-party game providers and ad networks.", privacy_html()),
        "terms": ("Terms of Use", "Terms for using the JoltJoy games website.", p(
            "By using JoltJoy you agree to these terms. If you do not agree, please do not use the site.",
            "<b>Games and content.</b> The games are owned by their developers and provided by third-party distributors. We do not guarantee that any game is available, error-free or suitable for every user. Game names, artwork and trademarks belong to their owners.",
            "<b>Allowed use.</b> Use the site for personal entertainment. Do not try to break, overload or copy the site, scrape it in bulk, or interfere with ads (including clicking ads you are not interested in or using bots).",
            "<b>Children.</b> The site is meant for a general audience. Parents and guardians should supervise younger children. Some games show third-party ads.",
            "<b>Third-party services.</b> Games, ads and links are run by other companies under their own terms and privacy policies. We are not responsible for them.",
            "<b>No warranty.</b> The site is provided “as is”. To the extent the law allows, we are not liable for any loss arising from use of the site or the games.",
            "<b>Changes.</b> We may update these terms; the new version applies once posted here.",
            f'Questions: <a href="mailto:{EMAIL}">{EMAIL}</a>.')),
        "dmca": ("DMCA / Content Removal", "How copyright owners can ask JoltJoy to remove a game.", p(
            "We respect copyright. Games on JoltJoy are embedded from licensed distribution networks, but if you believe a game infringes your rights, we will remove it quickly.",
            f'Send an email to <a href="mailto:{EMAIL}">{EMAIL}</a> with: (1) the page link(s) on JoltJoy, (2) what work you own and proof of ownership, (3) your name and contact details, and (4) a statement that you believe in good faith the use is not authorised and that your notice is accurate.',
            "We normally remove the reported game within 3 working days and will also notify the distributor. If a game was removed by mistake, the developer can reply with a counter-notice.")),
    }

def privacy_html():
    s = [
        ("Who we are", f"JoltJoy (“we”) runs this free games website. Contact: <a href=\"mailto:{EMAIL}\">{EMAIL}</a>."),
        ("What we collect", "We do not ask you to create an account and we do not collect your name, email or phone number unless you email us. Our site saves a few small settings in your own browser (local storage): light/dark mode and your recently played games. These never leave your device."),
        ("Third-party game providers", "Each game is loaded from its distributor (GameMonetize or GameDistribution) inside a frame. When you press Play, your browser connects directly to that provider, which may use cookies or similar technology, collect device and usage data, and show ads before or during the game, under its own privacy policy. Please read the GameMonetize and GameDistribution privacy policies for details."),
        ("Advertising", "We may show ads on our own pages through third-party ad networks (for example Google AdSense or similar). These networks may use cookies to show ads based on your visits to this and other websites. Google's use of advertising cookies lets it and its partners serve ads based on your visits. You can opt out of personalised advertising at Google Ads Settings (adssettings.google.com) or at www.aboutads.info. In the EEA/UK a consent message will ask for your choice before personalised ads are used."),
        ("Analytics", "We use Google Analytics to count visits and see which pages and games are popular. Google Analytics uses cookies and collects data such as pages viewed, approximate location, device and browser type; it does not tell us who you are. Learn how Google uses this data at policies.google.com/technologies/partner-sites, and opt out with the Google Analytics Opt-out Browser Add-on (tools.google.com/dlpage/gaoptout). We also use Google Search Console to see how people find the site in Google search."),
        ("Children", "The site is for a general audience and does not knowingly collect personal information from children under 13. If you believe a child has sent us personal information, contact us and we will delete it."),
        ("Your choices", "You can block or delete cookies in your browser settings, and clear local storage to remove your recently played list. Blocking cookies may stop some games from saving progress."),
        ("Changes", "We may update this policy. The date below shows the latest version."),
    ]
    return "".join(f"<h2>{h}</h2><p>{t}</p>" for h, t in s) + f"<p><i>Last updated: {datetime.date.today():%B %d, %Y}.</i></p>"

if __name__ == "__main__":
    main()
