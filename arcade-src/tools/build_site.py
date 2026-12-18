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
import json, os, re, html, shutil, random, argparse, datetime, base64
from collections import defaultdict, Counter
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blog
import i18n
from seo_text import HOME_TITLE, HOME_DESC, HOME_H1, HOME_INTRO, HOME_FAQ, CAT_SEO, LANDING, LANDING_MIN

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site")
BRAND = "JoltJoy"
TAGLINE = "Free online games, no download"
# All public contact links (contact, terms, DMCA, privacy, report links) use SUPPORT_EMAIL below; it is never written in plain text in the HTML.
SUPPORT_EMAIL = "anaskhan123381@gmail.com"   # "Report a problem" inbox. Set it to the new support Gmail, e.g. "name@gmail.com". Empty = no report links are shown.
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
# Pro redesign (approved by the owner Dec 18, 2026): colour dot for every category in the header bar and the
# "Popular categories" pills. Pure CSS colours, no images.
CAT_COLOR = {"Puzzle": "#7c5cff", "Casual": "#5c9dff", "Arcade": "#ffcc33", "Racing": "#ff5c5c", "Adventure": "#47d18c",
             "Shooting": "#ff9a3c", "Action": "#ff4fa3", "Sports": "#2ecc71", "Girls & Dress Up": "#e45cff",
             "Multiplayer": "#00c2d1", "Board & Cards": "#c0a060", "Simulation": "#8fd14f", "Match 3": "#ff6f91",
             "Strategy": "#d1a147", "Cooking": "#ff8c5c"}
# Banner images are hosted next to the portal (ballsortjoy.github.io/banners/). Absolute URLs, so check_links.py
# (which only checks links inside site/) never flags them and every page depth works.
BANNER_URL = "https://ballsortjoy.github.io/banners/"
# Small interface strings used only by the redesigned header/footer/banner (English + the two extra languages).
UI = {
    "en": dict(menu="Menu", new="New games", tags="All tags", games="Games", site=BRAND, help="Help", ai="AI image",
               ai_note="Banner image is AI-generated.", play="Play now", pop_cats="Popular categories",
               brand_note="Free browser games for phone and PC. No download, no sign-up.", home="Home"),
    "es": dict(menu="Menú", new="Juegos nuevos", tags="Etiquetas", games="Juegos", site=BRAND, help="Ayuda", ai="Imagen IA",
               ai_note="La imagen del banner está generada con IA.", play="Jugar ahora", pop_cats="Categorías populares",
               brand_note="Juegos gratis en el navegador, para móvil y PC. Sin descargas ni registro.", home="Inicio"),
    "pt": dict(menu="Menu", new="Jogos novos", tags="Tags", games="Jogos", site=BRAND, help="Ajuda", ai="Imagem IA",
               ai_note="A imagem do banner foi gerada por IA.", play="Jogar agora", pop_cats="Categorias populares",
               brand_note="Jogos grátis no navegador, para celular e PC. Sem baixar e sem cadastro.", home="Início"),
}
def ui(lang): return UI.get(lang, UI["en"])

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
def shell(*, rel, title, desc, canonical, body, og_image=None, jsonld=None, extra_head="", body_class="", og_type="website",
          lang="en", alt=None):
    """rel = relative prefix from this page to site root ('' or '../' or '../../').
    lang = page language code (en/es/pt); alt = {lang code: site-relative path} for pages that exist in several languages."""
    L = i18n.lang_info(lang)
    hl = "".join(f'<link rel="alternate" hreflang="{i18n.lang_info(c)["hreflang"]}" href="{esc(SITE_URL + alt[c])}">' for c in i18n.ORDER if alt and c in alt)
    if alt and "en" in alt: hl += f'<link rel="alternate" hreflang="x-default" href="{esc(SITE_URL + alt["en"])}">'
    loc = f'<meta property="og:locale" content="{L["og_locale"]}">' if L.get("og_locale") else ""
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ""
    has_banner = 'class="bn-joltjoy"' in body
    ogi = f'<meta property="og:image" content="{esc(og_image)}"><meta name="twitter:image" content="{esc(og_image)}">' if og_image else ""
    return f"""<!doctype html><html lang="{L['hreflang']}" data-theme="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}"><link rel="canonical" href="{esc(canonical)}">{hl}
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="{BRAND}">{loc}<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{esc(canonical)}">{ogi}
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#14121f">
<link rel="icon" href="{rel}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="{rel}assets/style.css">
<script>try{{var t=localStorage.getItem("jj-theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>{extra_head}{ld}
</head><body class="{body_class}" data-root="{rel}">
{header(rel, lang, alt)}
<main id="main">{body}</main>
{footer(rel, lang, title, canonical, ai=has_banner)}
<script src="{rel}assets/app.js" defer></script></body></html>"""

MENU_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>'

def header(rel, lang="en", alt=None):
    U = ui(lang)
    if lang == "en":
        T = dict(i18n.TR_EN, search_ph="Search %%N%% free games", search_aria="Search games", search_btn="Search",
                 home_aria=f"{BRAND} home", theme="Dark / light", cats_aria="Categories", blog="Blog")
        lr = rel
        chips = f'<a class="chip-blog" href="{rel}blog/">Blog</a>' + "".join(
            f'<a href="{rel}c/{slugify(c)}/"><i style="background:{CAT_COLOR[c]}"></i>{esc(c)}</a>' for c in CAT_ORDER)
        about, contact = "About", "Contact"
    else:
        T, C = i18n.T[lang], i18n.CONTENT[lang]; lr = rel + lang + "/"
        chips = f'<a class="chip-blog" href="{lr}blog/">{esc(T["blog"])}</a>' + "".join(
            f'<a href="{lr}c/{C.CAT_SLUG[c]}/"><i style="background:{CAT_COLOR[c]}"></i>{esc(C.CAT_NAME[c])}</a>' for c in CAT_ORDER)
        about, contact = T["foot_about"], T["foot_contact"]
    theme_aria = "Switch dark/light mode" if lang == "en" else T["theme"]
    links = (f'<a href="{rel}new/">{esc(U["new"])}</a><a href="{lr}blog/">{esc(T["blog"])}</a><a href="{rel}tags/">{esc(U["tags"])}</a>')
    return f"""<header class="top jj-hd"><div class="bar">
<a class="logo notranslate" translate="no" href="{lr}" aria-label="{esc(T['home_aria'])}"><span class="mark">J</span><span class="lt">Jolt<b>Joy</b></span></a>
<div class="search" role="search"><input id="q" type="search" placeholder="{esc(T['search_ph'])}" autocomplete="off" aria-label="{esc(T['search_aria'])}">
<button id="qgo" aria-label="{esc(T['search_btn'])}"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg></button>
<div id="sugg" class="sugg" hidden></div></div>
<nav class="hl" aria-label="{esc(U['menu'])}">{links}</nav>
{lang_switch(rel, lang, alt, T)}
<button id="theme" class="icon-btn" aria-label="{esc(theme_aria)}" title="{esc(T['theme'])}"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/></svg></button>
<details class="menu" id="menu"><summary class="icon-btn" aria-label="{esc(U['menu'])}" title="{esc(U['menu'])}">{MENU_SVG}</summary>
<nav class="menu-pop" aria-label="{esc(U['menu'])}">{links}<a href="{rel}about/">{esc(about)}</a><a href="{rel}contact/">{esc(contact)}</a></nav></details>
</div><nav class="chips catbar" aria-label="{esc(T['cats_aria'])}">{chips}</nav></header>"""

GLOBE = ('<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.9a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3zm.8 2h2.9c.3 1.3.8 2.5 1.4 3.6A8 8 0 0 1 5.1 16zM8 8H5.1a8 8 0 0 1 4.3-3.6C8.8 5.5 8.4 6.7 8 8zm4 12c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4z"/></svg>')

def lang_switch(rel, lang, alt, T):
    """EN / ES / PT links (to the same page in that language when it exists, else that language's home) + Translate button."""
    links = []
    for c in i18n.ORDER:
        if c != "en" and c not in i18n.CONTENT: continue
        info = i18n.lang_info(c)
        path = alt[c] if alt and c in alt else ("" if c == "en" else c + "/")
        cur = ' aria-current="true" class="on"' if c == lang else ""
        links.append(f'<a href="{rel}{path}" hreflang="{info["hreflang"]}" lang="{info["hreflang"]}" title="{esc(info["name"])}"{cur}>{info["label"]}</a>')
    data = " ".join(f'data-{k.replace("_", "-")}="{esc(T[k])}"' for k in ("tr_title", "tr_note", "tr_orig", "tr_open", "tr_wait"))
    return (f'<nav class="langs notranslate" translate="no" aria-label="{esc(T["lang_aria"])}">{"".join(links)}</nav>'
            f'<button id="tr" class="icon-btn" type="button" aria-label="{esc(T["tr_aria"])}" title="{esc(T["tr_title"])}" aria-haspopup="true" aria-expanded="false" {data}>{GLOBE}</button>')

REPORT_EN = dict(report="Report a problem", report_game="Game not working? Report it",
                 report_subj="JoltJoy problem: {t}",
                 report_body="Hi JoltJoy team,\n\nWhat went wrong:\n\n\nPlease attach a screenshot of the problem.\nPhone or computer (model):\nBrowser (Chrome, Safari...):\n\nPage: {u}\n")

def page_name(title):
    t = re.sub(r"\s*[|\-]\s*JoltJoy\s*$", "", title or "").strip()
    t = re.sub(r"\s*%%N%%\s*", " ", t).strip()   # the game-count placeholder can't be filled inside a URL-encoded link
    return t or BRAND

def email_code(addr):
    """The address is never written in plain text in the HTML: it is reversed and base64-encoded,
    and app.js rebuilds the mailto: link only when the visitor taps the link (keeps simple spam bots away)."""
    return base64.b64encode(addr[::-1].encode()).decode()

def contact_link(subject):
    """Contact/legal email link. The address is assembled by app.js on tap (data-rm), and the visible
    no-JS text is the spelled-out form 'name [at] gmail [dot] com', so the plain address is never in the HTML."""
    if not SUPPORT_EMAIL: return "our contact page"
    u, _, d = SUPPORT_EMAIL.partition("@")
    shown = esc(u) + " [at] " + " [dot] ".join(esc(x) for x in d.split("."))
    return (f'<a href="#contact" rel="nofollow" data-rm="{email_code(SUPPORT_EMAIL)}" '
            f'data-rs="{esc(subject)}" data-rb="">{shown}</a>')

def report_attrs(title, url, lang="en"):
    T = REPORT_EN if lang == "en" else i18n.T[lang]
    return (f'href="#report" rel="nofollow" data-rm="{email_code(SUPPORT_EMAIL)}" '
            f'data-rs="{esc(T["report_subj"].format(t=page_name(title)))}" '
            f'data-rb="{esc(T["report_body"].format(u=url or SITE_URL))}"')

def report_link(title, lang="en", url=None):
    if not SUPPORT_EMAIL: return ""
    T = REPORT_EN if lang == "en" else i18n.T[lang]
    return f'<a class="report" {report_attrs(title, url, lang)}>{esc(T["report"])}</a>'

def report_game_link(title, url):
    if not SUPPORT_EMAIL: return ""
    return f'<p class="report-game"><a {report_attrs(title, url)}>{esc(REPORT_EN["report_game"])}</a></p>\n'

def footer(rel, lang="en", title="", url=None, ai=False):
    """Professional 4-column footer (redesign Dec 18, 2026). The "Report a problem" link is the same JS-assembled
    report_link() as before (data-rm / data-rs / data-rb, address never in plain text)."""
    U = ui(lang)
    if lang == "en":
        lr, T = rel, dict(blog="Blog", foot_about="About", foot_contact="Contact", foot_privacy="Privacy Policy",
                          foot_terms="Terms", foot_dmca="DMCA / Content removal", foot_tags="All tags", ad="Ad space")
        note = "Games are made by their developers and provided by third-party distributors (GameMonetize, GameDistribution). All game names and artwork belong to their owners."
        cat = lambda c: (f"{rel}c/{slugify(c)}/", c)
    else:
        T, C = i18n.T[lang], i18n.CONTENT[lang]; lr = rel + lang + "/"
        note = T["foot_note"]
        cat = lambda c: (f"{lr}c/{C.CAT_SLUG[c]}/", C.CAT_NAME[c])
    games = f'<a href="{rel}new/">{esc(U["new"])}</a>' + "".join(f'<a href="{h}">{esc(n)}</a>' for h, n in (cat(c) for c in ("Puzzle", "Racing", "Girls & Dress Up", "Multiplayer"))) + f'<a href="{rel}tags/">{esc(T["foot_tags"])}</a>'
    return (f'<footer class="foot jj-ft"><div class="ad-slot ad-wide" data-slot="footer-leaderboard">{esc(T["ad"])}</div>'
            f'<div class="ft-in"><div class="ft-cols">'
            f'<div class="ft-brand"><a class="logo notranslate" translate="no" href="{lr}"><span class="mark">J</span><span>Jolt<b>Joy</b></span></a><p>{esc(U["brand_note"])}</p></div>'
            f'<nav class="ft-col" aria-label="{esc(U["games"])}"><h4>{esc(U["games"])}</h4>{games}</nav>'
            f'<nav class="ft-col" aria-label="{esc(U["site"])}"><h4>{esc(U["site"])}</h4><a href="{rel}about/">{esc(T["foot_about"])}</a><a href="{lr}blog/">{esc(T["blog"])}</a><a href="{rel}contact/">{esc(T["foot_contact"])}</a></nav>'
            f'<nav class="ft-col" aria-label="{esc(U["help"])}"><h4>{esc(U["help"])}</h4>{report_link(title, lang, url)}<a href="{rel}privacy/">{esc(T["foot_privacy"])}</a><a href="{rel}terms/">{esc(T["foot_terms"])}</a><a href="{rel}dmca/">{esc(T["foot_dmca"])}</a></nav>'
            f'</div><div class="ft-bot"><p>© {YEAR} {BRAND}. {esc(note)}</p>{f'<p>{esc(U["ai_note"])}</p>' if ai else ""}</div></div></footer>')

def footer_l(rel, lang, title="", url=None):
    return footer(rel, lang, title, url)

def card(g, rel, lazy=True, cls=""):
    ld = ' loading="lazy" decoding="async"' if lazy else ""
    return (f'<a class="card{cls}" href="{rel}g/{g["slug"]}/"><img src="{esc(g["thumb"])}" alt="{esc(g["title"])}" width="256" height="192"{ld}>'
            f'<span class="t">{esc(g["title"])}</span></a>')

def row(title, games, rel, more=None, rid=""):
    m = f'<a class="more" href="{more}">See all</a>' if more else ""
    return f'<section class="row"{rid}><div class="rh"><h2>{esc(title)}</h2>{m}</div><div class="strip">{"".join(card(g, rel) for g in games)}</div></section>'

# ---------------------------------------------------------------- redesigned home blocks (Dec 18, 2026)
BANNER_PARTS = [(58.1, 5, "#ffcc33", 8, 17.0, -15.2, 0), (89.4, 3, "#b388ff", 5, 16.0, -2.8, 0), (40.0, 3, "#7c4dff", 6, 14.6, -13.5, 0),
                (55.2, 5, "#ff7ae0", 8, 13.5, -15.8, 0), (44.5, 5, "#ffcc33", 9, 11.1, -15.1, 0), (64.5, 5, "#b388ff", 8, 13.1, -1.8, 0),
                (59.0, 4, "#7c4dff", 7, 13.7, -3.7, 1), (91.4, 4, "#ff7ae0", 7, 10.2, -10.3, 1), (86.9, 3, "#ffcc33", 5, 11.3, -15.9, 1),
                (66.4, 5, "#b388ff", 9, 13.2, -16.1, 1)]

def banner(lang, h1, cta_href):
    """Animated hero banner (approved sample banners-sample/snippets/joltjoy-banner.html). CSS lives in style.css.
    The page H1 is the banner's headline, so every home keeps exactly one H1 with its SEO text."""
    U = ui(lang)
    parts = "".join(f'<i{" class=\"bn-x\"" if x else ""} style="left:{l}%;width:{w}px;height:{w}px;box-shadow:0 0 {gl}px {c};background:{c};animation-duration:{du}s;animation-delay:{de}s"></i>'
                    for l, w, c, gl, du, de, x in BANNER_PARTS)
    return (f'<section class="bn-joltjoy" aria-label="{BRAND}"><picture><source media="(max-width:640px)" srcset="{BANNER_URL}joltjoy-800.webp">'
            f'<img src="{BANNER_URL}joltjoy-1920.webp" alt="" width="1920" height="640" fetchpriority="high" decoding="async"></picture>'
            f'<div class="bn-veil"></div><div class="bn-sweep"></div><div class="bn-parts" aria-hidden="true">{parts}</div>'
            f'<div class="bn-txt"><p class="bn-name notranslate" translate="no">{BRAND}</p><h1 class="bn-tag">{esc(h1)}</h1>'
            f'<a class="bn-cta" href="{cta_href}">{esc(U["play"])}</a></div><span class="bn-ai">{esc(U["ai"])}</span></section>')

def tiles(title, games, rel, more=None, more_txt="See all", rid="", big=False):
    """Big tile grid ("Trending now" with one large feature tile, "New this week")."""
    m = f'<a class="more" href="{more}">{esc(more_txt)}</a>' if more else ""
    cards = "".join(card(g, rel, lazy=not (big and i == 0), cls=" big" if big and i == 0 else "") for i, g in enumerate(games))
    return f'<section class="row"{rid}><div class="rh"><h2>{esc(title)}</h2>{m}</div><div class="gg{" tr" if big else ""}">{cards}</div></section>'

def cat_pills(title, items):
    """items: [(href, name, count text, colour)]"""
    return (f'<section class="cats"><h2>{esc(title)}</h2><div class="pills">' + "".join(
        f'<a class="pill" href="{h}"><i style="background:linear-gradient(135deg,{col},#ffffff22)"></i><span><b>{esc(n)}</b><small>{esc(ct)}</small></span></a>'
        for h, n, ct, col in items) + '</div></section>')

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
    ap.add_argument("--langs", default=os.environ.get("JJ_LANGS", "es,pt"),
                    help="extra languages to build next to English (comma list, '' = English only). Default: es,pt")
    a = ap.parse_args()
    URL = a.site_url.rstrip("/") + "/"
    global SITE_URL; SITE_URL = URL
    i18n.load(a.langs.split(","))
    for w in i18n.WARNINGS: print("i18n warning:", w)
    LC = i18n.CONTENT                     # {code: content module}
    ALTS = {}                             # absolute url -> {hreflang: absolute url} for the sitemap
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
    # translated posts (blog/posts/<code>/*.md with translation_of: <english slug>), live when their publish time passed
    blog_tr = {c: {p["translation_of"]: p for p in blog.published(blog.load_posts(ROOT, sub=c)) if p.get("translation_of")} for c in LC}
    en_live_slugs = {p["slug"] for p in blog.published(blog.load_posts(ROOT))}
    for c in blog_tr: blog_tr[c] = {k: v for k, v in blog_tr[c].items() if k in en_live_slugs}
    blog.TR_SLUGS.clear()
    for c in blog_tr:
        for k, v in blog_tr[c].items(): blog.TR_SLUGS.setdefault(k, {})[c] = v["slug"]
    def post_alt(p):
        tr = {c: f"{c}/blog/{blog_tr[c][p['slug']]['slug']}/" for c in LC if p["slug"] in blog_tr[c]}
        return dict({"en": f"blog/{p['slug']}/"}, **tr) if tr else None
    blog_live, blog_log = blog.build(root=ROOT, out_write=write, shell=shell, URL=URL, games_list=games,
                                     cat_order=CAT_ORDER, brand=BRAND, urls=urls,
                                     alt_for=post_alt if LC else None,
                                     index_alt=dict({"en": "blog/"}, **{c: f"{c}/blog/" for c in LC}) if LC else None)
    for kind, what in blog_log: print(f"blog warning: {kind} {what}")

    # ---- home
    rel = ""
    body = [banner("en", HOME_H1, "#trending"),
            '<p class="lead">Puzzle, car and racing, shooting, dress up, cooking and 2 player games - about %%N%% to play in your browser on phone or computer. No download, no sign-up.</p>',
            '<div class="ad-slot ad-wide" data-slot="home-top">Ad space</div>',
            '<section class="row" id="recent" hidden><div class="rh"><h2>Continue playing</h2></div><div class="strip" id="recent-strip"></div></section>',
            tiles("Trending now", trending[:15], rel, rid=' id="trending"', big=True),
            (tiles("New this week", week_new[:12], rel, more="new/", rid=' id="new-week"') if week_new else ""),
            row("New games", [g for g in newest if g not in week_new[:12]][:24], rel, more="new/"),
            cat_pills(ui("en")["pop_cats"], [(f"c/{slugify(c)}/", c, f"{len(bycat[c])} games", CAT_COLOR[c]) for c in CAT_ORDER]),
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
                                          {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a_}} for q, a_ in HOME_FAQ]}],
                              **alt_kw(dict({"en": ""}, **{c: c + "/" for c in LC}) if LC else None)))
    urls.append((URL, "1.0"))

    # ---- grid pages (category, new)
    def grid_page(path, h1, blurb, items, title, desc, crumbs, intro="", pop=False, alt=None):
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
        write(path + "index.html", shell(rel=rel, title=title, desc=desc, canonical=URL + path, body=body, og_image=items[0]["thumb"], jsonld=jl, **alt_kw(alt)))
        urls.append((URL + path, "0.8"))
    for c in CAT_ORDER:
        h1, ttl, dsc, intro = CAT_SEO[c]
        calt = dict({"en": f"c/{slugify(c)}/"}, **{k: f"{k}/c/{m.CAT_SLUG[c]}/" for k, m in LC.items()}) if LC else None
        grid_page(f"c/{slugify(c)}/", h1, CAT_BLURB[c], bycat[c], ttl, dsc, [esc(c)], intro, pop=True, alt=calt)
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
        lalt = {k: f"{k}/play/{m.LANDING[L['slug']]['slug']}/" for k, m in LC.items() if L["slug"] in m.LANDING}
        lalt = dict({"en": path}, **lalt) if lalt else None
        write(path + "index.html", shell(rel=rel, title=L["title"], desc=L["desc"], canonical=canon, body=body, og_image=items[0]["thumb"], jsonld=jl, **alt_kw(lalt)))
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
        multi = g["cat"] == "Multiplayer" or any(k in " ".join(g["tags"]).lower() for k in ("2 player", "two player", "multiplayer"))
        details = ('<h2>Game details</h2><ul class="gdetails">'
                   f'<li><b>Category:</b> <a href="{rel}c/{g["cslug"]}/">{esc(g["cat"])}</a></li>'
                   f'<li><b>Players:</b> {"1 or 2+ (multiplayer)" if multi else "1 player"}</li>'
                   f'<li><b>Plays on:</b> {"Phone, tablet and computer" if g.get("mobile") else "Computer (keyboard/mouse recommended)"}</li>'
                   '<li><b>Price:</b> Free, no download, no sign-up</li>'
                   + (f'<li><b>Added to {BRAND}:</b> {esc(g["date_added"])}</li>' if g.get("date_added") else "")
                   + '</ul>')
        body = f"""<nav class="crumbs"><a href="{rel}">Home</a> › <a href="{rel}c/{g['cslug']}/">{esc(g['cat'])}</a> › {esc(g['title'])}</nav>
<div class="gwrap"><div class="gmain">
<div class="player" id="player" style="--r:{ratio*100:.2f}%" data-src="{esc(g['url'])}">
<div class="cover" id="cover"><img src="{esc(g['thumb'])}" alt="{esc(g['title'])}" width="512" height="384"><button class="play" id="playbtn">▶ Play {esc(g['title'])}</button></div></div>
<div class="pbar"><h1>{esc(g['title'])}</h1><button class="btn" id="fs" title="Fullscreen">⛶ Fullscreen</button></div>
{report_game_link(g['title'], canon)}<div class="ad-slot ad-wide" data-slot="game-below-player">Ad space</div>
<section class="info"><p class="meta"><a href="{rel}c/{g['cslug']}/">{esc(g['cat'])}</a> · {dev} · Provided by {PROVIDER_NAME[g['provider']]}</p>
<h2>About {esc(g['title'])}</h2><p>{esc(g['description'])}</p>{instr}{details}<div class="tags">{tags}</div></section>
</div><aside class="gside"><div class="ad-slot ad-box" data-slot="game-sidebar">Ad space</div><h2>More {esc(g['cat'])} games</h2><div class="minigrid">{''.join(card(x, rel) for x in related)}</div></aside></div>"""
        jl = {"@context": "https://schema.org", "@type": "VideoGame", "name": g["title"], "url": canon,
              "description": cut(g["description"], 300), "image": g["thumb"], "genre": g["cat"],
              "gamePlatform": ["Web browser", "Mobile web"] if g.get("mobile") else ["Web browser"],
              "applicationCategory": "Game", "operatingSystem": "Any", "playMode": "MultiPlayer" if multi else "SinglePlayer",
              "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
        if g.get("instructions"): jl["gameTip"] = cut(g["instructions"], 200)
        jl = [jl, {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": URL},
            {"@type": "ListItem", "position": 2, "name": g["cat"], "item": URL + f"c/{g['cslug']}/"},
            {"@type": "ListItem", "position": 3, "name": g["title"], "item": canon}]}]
        write(f"g/{g['slug']}/index.html", shell(rel=rel, title=game_title(g),
              desc=game_desc(g), canonical=canon, body=body,
              og_image=g["thumb"], jsonld=jl, body_class="page-game"))
        urls.append((canon, "0.6", g.get("date_added")))

    # ---- static info pages
    pages = info_pages()
    for slug, (h1, desc, content) in pages.items():
        write(f"{slug}/index.html", shell(rel="../", title=(f"{h1} - Free Online Games, No Download" if BRAND in h1 else f"{h1} | {BRAND}"), desc=desc, canonical=URL + slug + "/",
                                          body=f'<nav class="crumbs"><a href="../">Home</a> › {esc(h1)}</nav><article class="prose"><h1>{esc(h1)}</h1>{content}</article>'))
        urls.append((URL + slug + "/", "0.3"))

    # ---- 404 (absolute links via base path: GitHub Pages serves it at any URL depth)
    nf = shell(rel=BASE, title=f"Page not found | {BRAND}", desc="This page does not exist.", canonical=URL + "404.html",
               body=f'<article class="prose nf"><h1>Oops - game over!</h1><p>This page does not exist (or the game was removed).</p><p><a class="btn" href="{BASE}">Back to all games</a></p></article>',
               extra_head='<meta name="robots" content="noindex">')
    write("404.html", nf)

    # ---- extra languages (es, pt): home, categories, landing pages, blog. Game pages stay English only.
    for code in LC:
        build_language(code, LC[code], dict(write=write, urls=urls, games=games, bycat=bycat, landing=landing, trending=trending,
                                            week_new=week_new, newest=newest, N_TXT=N_TXT, blog_tr=blog_tr.get(code, {}),
                                            en_live=blog_live, URL=URL))
    for path_alt in ALT_PAGES:
        absmap = {i18n.lang_info(c)["hreflang"]: URL + p_ for c, p_ in path_alt.items()}
        absmap["x-default"] = URL + path_alt["en"]
        for p_ in path_alt.values(): ALTS[URL + p_] = absmap

    today = datetime.date.today().isoformat()
    def alt_xml(loc):
        return "".join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{esc(u)}"/>' for h, u in ALTS.get(loc, {}).items())
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
          + (' xmlns:xhtml="http://www.w3.org/1999/xhtml"' if ALTS else "") + '>\n' +
          "".join(f"<url><loc>{esc(x[0])}</loc><lastmod>{(x[2] if len(x) > 2 and x[2] else today)}</lastmod><priority>{x[1]}</priority>{alt_xml(x[0])}</url>\n" for x in urls) + "</urlset>\n")
    write("sitemap_index.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
          f'<sitemap><loc>{URL}sitemap.xml</loc><lastmod>{datetime.date.today().isoformat()}</lastmod></sitemap></sitemapindex>\n')
    write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: {BASE}search/\nSitemap: {URL}sitemap.xml\n")
    write(".nojekyll", "")
    stats = {"games": len(games), "per_provider": dict(Counter(g["provider"] for g in games)),
             "per_category": {c: len(bycat[c]) for c in CAT_ORDER}, "pages_in_sitemap": len(urls), "site_url": URL,
             "blog_posts_live": len(blog_live), "landing_pages": {L["slug"]: len(L["items"]) for L in landing},
             "languages": {c: LANG_STATS.get(c, {}) for c in LC}}
    json.dump(stats, open(os.path.join(ROOT, "data", "build-stats.json"), "w"), indent=1)
    print(json.dumps(stats))

# ---------------------------------------------------------------- extra languages
SITE_URL = "https://ballsortjoy.github.io/arcade/"
ALT_PAGES = []        # list of {code: site-relative path} for every page that exists in several languages
LANG_STATS = {}

def alt_kw(alt):
    """shell() keyword for a translated page group; also remembers it for the sitemap. No-op when alt is None."""
    if not alt: return {}
    if alt not in ALT_PAGES: ALT_PAGES.append(alt)
    return {"alt": alt}

def build_language(code, C, ctx):
    """Build /<code>/: home, 15 category pages, long-tail landing pages, blog index + translated posts.
    Game cards link to the English game pages (game pages are not translated)."""
    T = i18n.T[code]; info = i18n.LANGS[code]
    write0, urls, URL = ctx["write"], ctx["urls"], ctx["URL"]
    N_L = ctx["N_TXT"].replace(",", info["thousands"])
    def write(path, text): write0(code + "/" + path, text.replace("%%N%%", N_L))
    def loc(s): return s.replace("%%N%%", N_L)
    bycat, landing = ctx["bycat"], ctx["landing"]
    P = code + "/"
    cname = lambda c: C.CAT_NAME[CAT_FOLD.get(c, c)] if CAT_FOLD.get(c, c) in C.CAT_NAME else c
    home_alt = dict({"en": ""}, **{k: k + "/" for k in i18n.CONTENT})
    def cat_alt(c): return dict({"en": f"c/{slugify(c)}/"}, **{k: f"{k}/c/{m.CAT_SLUG[c]}/" for k, m in i18n.CONTENT.items()})
    def land_alt(s_): return dict({"en": f"play/{s_}/"}, **{k: f"{k}/play/{m.LANDING[s_]['slug']}/" for k, m in i18n.CONTENT.items() if s_ in m.LANDING})
    def lshell(**kw):
        h = shell(lang=code, **kw)
        return h.replace(">Ad space<", f">{esc(T['ad'])}<")
    def lrow(title, games, rr, more=None, rid=""):
        m = f'<a class="more" href="{more}">{esc(T["see_all"])}</a>' if more else ""
        return f'<section class="row"{rid}><div class="rh"><h2>{esc(title)}</h2>{m}</div><div class="strip">{"".join(card(g, rr) for g in games)}</div></section>'
    live_land = [L for L in landing if L["slug"] in C.LANDING]
    def lpopular(items, lr, title):
        if not items: return ""
        return (f'<section class="popular"><h2>{esc(title)}</h2><div class="tagcloud">' +
                "".join(f'<a href="{lr}play/{C.LANDING[L["slug"]]["slug"]}/">{esc(C.LANDING[L["slug"]]["h1"])}</a>' for L in items) + '</div></section>')
    def crumbs_ld(items):
        return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}
    n_pages = 0

    # ---- blog (translated posts) first: home shows the newest
    tr = ctx["blog_tr"]                                 # english slug -> translated post meta (live)
    live_tr = sorted(tr.values(), key=lambda p: p["dt"], reverse=True)
    blog_meta = blog.build_lang(code=code, T=T, C=C, posts=live_tr, out_write=write, shell=lshell, URL=URL,
                                games_list=ctx["games"], cat_order=CAT_ORDER, brand=BRAND, urls=urls, cname=cname,
                                en_live={p["slug"] for p in ctx["en_live"]}, alt_kw=alt_kw, hreflang=info["hreflang"])
    n_pages += len(live_tr) + 1

    # ---- home
    rr, lr = "../", ""
    week_new = ctx["week_new"]
    body = [banner(code, C.HOME_H1, "#trending"),
            f'<p class="lead">{esc(C.HOME_HERO)}</p>',
            f'<div class="ad-slot ad-wide" data-slot="home-top">Ad space</div>',
            f'<section class="row" id="recent" hidden><div class="rh"><h2>{esc(T["continue_playing"])}</h2></div><div class="strip" id="recent-strip"></div></section>',
            tiles(T["trending"], ctx["trending"][:15], rr, rid=' id="trending"', big=True),
            (tiles(T["new_week"], week_new[:12], rr, more=rr + "new/", more_txt=T["see_all"], rid=' id="new-week"') if week_new else ""),
            lrow(T["new_games"], [g for g in ctx["newest"] if g not in week_new[:12]][:24], rr, more=rr + "new/"),
            cat_pills(ui(code)["pop_cats"], [(f"c/{C.CAT_SLUG[c]}/", C.CAT_NAME[c], T["n_games"].format(n=len(bycat[c])), CAT_COLOR[c]) for c in CAT_ORDER]),
            lpopular(live_land, lr, T["popular"])]
    for i, c in enumerate(CAT_ORDER):
        body.append(lrow(C.CAT_NAME[c], bycat[c][:16], rr, more=f"c/{C.CAT_SLUG[c]}/"))
        if i == 4: body.append('<div class="ad-slot ad-wide" data-slot="home-mid">Ad space</div>')
    body.append(blog.home_section_lang(blog_meta, T, CAT_ORDER))
    faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a_)}</p>" for q, a_ in C.HOME_FAQ)
    body.append(f'<section class="prose seo-text"><h2>{esc(C.HOME_INTRO_H2)}</h2><p>{esc(C.HOME_INTRO)}</p>'
                f'<h2>{esc(T["faq"])}</h2>{faq_html}</section>')
    canon = URL + P
    write("index.html", lshell(rel=rr, title=C.HOME_TITLE, desc=C.HOME_DESC, canonical=canon, body="".join(body),
                               og_image=ctx["trending"][0]["thumb"],
                               jsonld=[{"@context": "https://schema.org", "@type": "WebSite", "name": BRAND, "url": canon, "inLanguage": info["hreflang"]},
                                       {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": info["hreflang"], "mainEntity": [
                                           {"@type": "Question", "name": loc(q), "acceptedAnswer": {"@type": "Answer", "text": loc(a_)}} for q, a_ in C.HOME_FAQ]}],
                               **alt_kw(home_alt)))
    urls.append((canon, "0.9")); n_pages += 1

    # ---- categories
    for c in CAT_ORDER:
        h1, ttl, dsc, intro = C.CAT_SEO[c]
        path = f"c/{C.CAT_SLUG[c]}/"; rr, lr = "../../../", "../../"; items = bycat[c]
        canon = URL + P + path
        body = (f'<nav class="crumbs"><a href="{lr}">{esc(T["home"])}</a> › {esc(C.CAT_NAME[c])}</nav>'
                f'<section class="ghead"><h1>{esc(h1)}</h1><p>{esc(C.CAT_BLURB[c])} <span class="cnt">{esc(T["n_games"].format(n=len(items)))}</span></p></section>'
                '<div class="ad-slot ad-wide" data-slot="grid-top">Ad space</div>'
                f'<div class="grid">{"".join(card(g, rr) for g in items)}</div>'
                f'<section class="prose seo-text"><h2>{esc(T["about_these"])}</h2><p>{esc(intro)}</p></section>'
                + lpopular(live_land, lr, T["popular"]))
        jl = {"@context": "https://schema.org", "@type": "CollectionPage", "name": loc(h1), "url": canon, "inLanguage": info["hreflang"],
              "breadcrumb": crumbs_ld([(T["home"], URL + P), (loc(h1), canon)])}
        write(path + "index.html", lshell(rel=rr, title=ttl, desc=dsc, canonical=canon, body=body, og_image=items[0]["thumb"], jsonld=jl, **alt_kw(cat_alt(c))))
        urls.append((canon, "0.8")); n_pages += 1

    # ---- long-tail landing pages
    live_post = {p["translation_of"]: p for p in live_tr}
    en_live_post = {p["slug"]: p for p in ctx["en_live"]}
    for L in live_land:
        X = C.LANDING[L["slug"]]
        path, rr, lr, items = f"play/{X['slug']}/", "../../../", "../../", L["items"]
        canon = URL + P + path
        cats_html = " · ".join(f'<a href="{lr}c/{C.CAT_SLUG[c]}/">{esc(C.CAT_NAME[c])}</a>' for c in L["cats"] if c in CAT_ORDER)
        posts_html = ""
        plinks = []
        for s_ in L["posts"]:
            if s_ in live_post: plinks.append(f'<li><a href="{lr}blog/{live_post[s_]["slug"]}/">{esc(live_post[s_]["title"])}</a></li>')
        if plinks: posts_html = f'<h2>{esc(T["guides"])}</h2><ul>' + "".join(plinks) + "</ul>"
        faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a_)}</p>" for q, a_ in X["faq"])
        others = [x for x in live_land if x["slug"] != L["slug"]]
        body = (f'<nav class="crumbs"><a href="{lr}">{esc(T["home"])}</a> › {esc(X["h1"])}</nav>'
                f'<section class="ghead"><h1>{esc(X["h1"])}</h1><p>{esc(X["blurb"])} {esc(T["free_nodl"])} <span class="cnt">{esc(T["n_games"].format(n=len(items)))}</span></p></section>'
                '<div class="ad-slot ad-wide" data-slot="grid-top">Ad space</div>'
                f'<div class="grid">{"".join(card(g, rr, lazy=i >= 8) for i, g in enumerate(items))}</div>'
                f'<section class="prose seo-text"><h2>{esc(T["on_site"].format(label=X["label"]))}</h2><p>{esc(X["intro"])}</p>'
                f'<p>{esc(T["more_explore"])} {cats_html}</p>{posts_html}'
                f'<h2>{esc(T["faq"])}</h2>{faq_html}</section>'
                + lpopular(others, lr, T["more_popular"]))
        jl = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": X["h1"], "url": canon, "description": X["desc"], "inLanguage": info["hreflang"],
               "mainEntity": {"@type": "ItemList", "numberOfItems": len(items), "itemListElement": [
                   {"@type": "ListItem", "position": i + 1, "url": URL + f"g/{g['slug']}/", "name": g["title"]} for i, g in enumerate(items[:20])]},
               "breadcrumb": crumbs_ld([(T["home"], URL + P), (X["h1"], canon)])},
              {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": info["hreflang"], "mainEntity": [
                  {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a_}} for q, a_ in X["faq"]]}]
        write(path + "index.html", lshell(rel=rr, title=X["title"], desc=X["desc"], canonical=canon, body=body, og_image=items[0]["thumb"], jsonld=jl, **alt_kw(land_alt(L["slug"]))))
        urls.append((canon, "0.8")); n_pages += 1
    LANG_STATS[code] = {"pages": n_pages, "landing": len(live_land), "blog_posts": len(live_tr)}

def info_pages():
    p = lambda *xs: "".join(f"<p>{x}</p>" for x in xs)
    return {
        "about": ("About JoltJoy", "About JoltJoy: who runs this free online games site, how we pick and safety-check every game, and how to reach us with a problem or idea.", p(
            "JoltJoy is a free website where you can play %%N%% HTML5 games right in your browser, on a phone, tablet or computer. There is nothing to download and no account to create.",
            "We do not make these games. Each game is made by an independent developer and supplied through a game-distribution network (GameMonetize or GameDistribution). The game runs from the distributor's own servers inside a frame on our page, and may show its own short ads - that is how the developers get paid and how the games stay free.",
            "We sort the games into categories, write clear page titles, add search and tags, and remove games that are not suitable (for example horror, gore, gambling or unlicensed copies of famous brands).",
            "<b>How games are chosen.</b> New games are added a few at a time from the distributors' public catalogues. Each one passes an automatic filter for unsafe words and copied brand names, and anything reported to us is checked by hand and removed if it breaks, misleads or is unsuitable.",
            '<b>Guides.</b> Our <a href="../blog/">blog</a> has hand-written guides and game lists (for example tips for match 3, 2048 or solitaire) written by the JoltJoy team.',
            f'Something wrong with a game, or a suggestion? Write to us on the <a href="../contact/">contact page</a>.')),
        "contact": ("Contact", "Contact the JoltJoy team: report a game that will not load, a broken page or a copyright issue. Send a screenshot and we will fix it fast.", p(
            f'Email: {contact_link("JoltJoy contact")}',
            *([f'<b>Report a problem</b> (a game not loading, a broken page, anything wrong): <a {report_attrs("Contact", SITE_URL + "contact/")}>email our support team</a>. Please attach a screenshot and tell us your phone or computer and browser, plus the game name or page link. We will fix it as soon as we can.'] if SUPPORT_EMAIL else []),
            "We usually reply within a few days." if SUPPORT_EMAIL else "Please tell us the game name or page link if you are reporting a problem. We usually reply within a few days.",
            'Copyright owners: please see our <a href="../dmca/">DMCA / content removal</a> page for the fastest way to have a game removed.')),
        "privacy": ("Privacy Policy", "How JoltJoy uses cookies and data, including third-party game providers and ad networks.", privacy_html()),
        "terms": ("Terms of Use", "Terms of use for JoltJoy, the free online games website: games and content, allowed use, children, third-party services and changes.", p(
            "By using JoltJoy you agree to these terms. If you do not agree, please do not use the site.",
            "<b>Games and content.</b> The games are owned by their developers and provided by third-party distributors. We do not guarantee that any game is available, error-free or suitable for every user. Game names, artwork and trademarks belong to their owners.",
            "<b>Allowed use.</b> Use the site for personal entertainment. Do not try to break, overload or copy the site, scrape it in bulk, or interfere with ads (including clicking ads you are not interested in or using bots).",
            "<b>Children.</b> The site is meant for a general audience. Parents and guardians should supervise younger children. Some games show third-party ads.",
            "<b>Third-party services.</b> Games, ads and links are run by other companies under their own terms and privacy policies. We are not responsible for them.",
            "<b>No warranty.</b> The site is provided “as is”. To the extent the law allows, we are not liable for any loss arising from use of the site or the games.",
            "<b>Changes.</b> We may update these terms; the new version applies once posted here.",
            f'Questions: {contact_link("JoltJoy terms question")}.')),
        "dmca": ("DMCA / Content Removal", "How copyright owners can ask JoltJoy to remove a game.", p(
            "We respect copyright. Games on JoltJoy are embedded from licensed distribution networks, but if you believe a game infringes your rights, we will remove it quickly.",
            f'Send an email to {contact_link("JoltJoy DMCA / content removal notice")} with: (1) the page link(s) on JoltJoy, (2) what work you own and proof of ownership, (3) your name and contact details, and (4) a statement that you believe in good faith the use is not authorised and that your notice is accurate.',
            "We normally remove the reported game within 3 working days and will also notify the distributor. If a game was removed by mistake, the developer can reply with a counter-notice.")),
    }

def privacy_html():
    s = [
        ("Who we are", f"JoltJoy (“we”) runs this free games website. Contact: {contact_link('JoltJoy privacy question')}."),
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
