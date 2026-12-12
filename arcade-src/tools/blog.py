#!/usr/bin/env python3
"""JoltJoy blog: turns blog/posts/*.md into static pages inside site/blog/.

Scheduled publishing: every post has `publish: YYYY-MM-DDTHH:MM` (UTC) in its front matter.
A post is only built when its publish time is <= the build time, so posts queued in the repo go
live by themselves on the next daily rebuild (GitHub Actions, about 21:37 UTC).
Set the env var BLOG_NOW=2027-01-10T00:00 to preview future posts locally.

Post file format:
---
title: Page title (<= 60 chars)
slug: url-slug
description: meta description (<= 155 chars)
publish: 2026-12-12T06:17
category: Puzzle            (a site category, used for the colour band + "More games" link)
kicker: short label shown above the title
---
Markdown body: ## / ### headings, paragraphs, "- " lists, "1. " lists, **bold**, *italic*, [text](https://...)
Shortcodes:
  {{game:slug}} / {{game:slug|text}}   link to a game page (plain text if the game is gone)
  {{cat:Puzzle}} / {{cat:Puzzle|text}} link to a category page
  {{post:slug|text}}                   link to another published post (plain text otherwise)
  [[if:slug]] text [[/if]]            text shown only once post `slug` is published
  {{pick:slug}}                        game card with a Play button (omitted if the game is gone)
"""
import os, re, html, json, datetime

def esc(s): return html.escape(str(s or ""), quote=True)
def slugify(t): return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

def _now():
    v = os.environ.get("BLOG_NOW")
    if v: return datetime.datetime.fromisoformat(v).replace(tzinfo=datetime.timezone.utc)
    return datetime.datetime.now(datetime.timezone.utc)

def load_posts(root):
    d = os.path.join(root, "blog", "posts")
    posts = []
    if not os.path.isdir(d): return posts
    for f in sorted(os.listdir(d)):
        if not f.endswith(".md"): continue
        raw = open(os.path.join(d, f), encoding="utf-8").read()
        m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, re.S)
        if not m: raise SystemExit(f"blog: bad front matter in {f}")
        meta = {}
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1); meta[k.strip()] = v.strip()
        for k in ("title", "slug", "description", "publish"):
            if not meta.get(k): raise SystemExit(f"blog: {f} missing {k}")
        meta["dt"] = datetime.datetime.fromisoformat(meta["publish"]).replace(tzinfo=datetime.timezone.utc)
        meta["body"] = m.group(2)
        meta["file"] = f
        posts.append(meta)
    slugs = [p["slug"] for p in posts]
    if len(slugs) != len(set(slugs)): raise SystemExit("blog: duplicate slug")
    return posts

def published(posts):
    now = _now()
    return sorted([p for p in posts if p["dt"] <= now], key=lambda p: p["dt"], reverse=True)

def nice_date(dt): return dt.strftime("%B %-d, %Y")

# ------------------------------------------------------------------ markdown
def render_md(text, *, rel, games, cats, live_posts, card_fn, pick_log):
    def inline(s):
        out = esc(s)
        # shortcodes (already html-escaped text, '|' and ':' are untouched by esc)
        def game(m):
            slug, label = m.group(1), m.group(2)
            g = games.get(slug)
            if not g: pick_log.append(("missing-game", slug)); return label if label else slug.replace("-", " ").title()
            return f'<a href="{rel}g/{slug}/">{label or esc(g["title"])}</a>'
        def cat(m):
            name = html.unescape(m.group(1)); label = m.group(2)
            if name not in cats: pick_log.append(("missing-cat", name)); return label or esc(name)
            return f'<a href="{rel}c/{slugify(name)}/">{label or esc(name)}</a>'
        def post(m):
            slug, label = m.group(1), m.group(2) or m.group(1)
            if slug in live_posts: return f'<a href="{rel}blog/{slug}/">{label}</a>'
            return label
        out = re.sub(r"\{\{game:([a-z0-9-]+)(?:\|([^}]+))?\}\}", game, out)
        out = re.sub(r"\{\{cat:([^|}]+)(?:\|([^}]+))?\}\}", cat, out)
        out = re.sub(r"\{\{post:([a-z0-9-]+)(?:\|([^}]+))?\}\}", post, out)
        out = re.sub(r"\[([^\]]+)\]\((https://[^)\s]+)\)", r'<a href="\2" rel="nofollow noopener" target="_blank">\1</a>', out)
        out = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", out)
        out = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", out)
        return out
    # [[if:slug]] ... [[/if]] keeps a sentence only once that post is published
    text = re.sub(r"\[\[if:([a-z0-9-]+)\]\](.*?)\[\[/if\]\]", lambda m: m.group(2) if m.group(1) in live_posts else "", text, flags=re.S)
    blocks, para, lst, ltype = [], [], [], None
    def flush():
        nonlocal para, lst, ltype
        if para: blocks.append("<p>" + inline(" ".join(para)) + "</p>"); para = []
        if lst:
            blocks.append(f"<{ltype}>" + "".join(f"<li>{inline(x)}</li>" for x in lst) + f"</{ltype}>"); lst = []; ltype = None
    toc = []
    for line in text.splitlines():
        s = line.rstrip()
        if not s.strip(): flush(); continue
        mp = re.fullmatch(r"\s*\{\{pick:([a-z0-9-]+)\}\}\s*", s)
        if mp:
            flush(); g = games.get(mp.group(1))
            if g: blocks.append(card_fn(g))
            else: pick_log.append(("missing-pick", mp.group(1)))
            continue
        mh = re.match(r"^(#{2,3})\s+(.*)$", s)
        if mh:
            flush(); lvl = len(mh.group(1)); txt = mh.group(2)
            hid = slugify(re.sub(r"\{\{.*?\}\}", "", txt))[:60] or f"s{len(toc)}"
            if lvl == 2: toc.append((hid, re.sub(r"\{\{[a-z]+:[^|}]+\|?([^}]*)\}\}", r"\1", txt)))
            blocks.append(f'<h{lvl} id="{hid}">{inline(txt)}</h{lvl}>'); continue
        ml = re.match(r"^\s*(-|\d+\.)\s+(.*)$", s)
        if ml:
            t = "ul" if ml.group(1) == "-" else "ol"
            if para: flush()
            if ltype and ltype != t: flush()
            ltype = t; lst.append(ml.group(2)); continue
        if lst: lst[-1] += " " + s.strip(); continue
        para.append(s.strip())
    flush()
    return "\n".join(blocks), toc

def words(text): return len(re.findall(r"[A-Za-z0-9']+", re.sub(r"\{\{[^}]*\}\}", " x ", text)))

# ------------------------------------------------------------------ pages
def build(*, root, out_write, shell, URL, games_list, cat_order, brand, urls):
    """Builds blog pages. Returns list of published posts (newest first)."""
    games = {g["slug"]: g for g in games_list}
    posts = load_posts(root)
    live = published(posts)
    live_slugs = {p["slug"] for p in live}
    log = []

    def pick_card(g, rel):
        dev = "Phone + PC" if g.get("mobile") else "Best on PC"
        return (f'<div class="pick"><a class="pick-img" href="{rel}g/{g["slug"]}/"><img src="{esc(g["thumb"])}" alt="{esc(g["title"])}" width="256" height="192" loading="lazy" decoding="async"></a>'
                f'<div class="pick-txt"><b>{esc(g["title"])}</b><span>{esc(g["category"])} · {dev}</span>'
                f'<a class="btn pick-play" href="{rel}g/{g["slug"]}/">Play free</a></div></div>')

    def band(p): return band_for(p, cat_order)

    # ---- post pages
    for idx, p in enumerate(live):
        rel = "../../"
        body_html, toc = render_md(p["body"], rel=rel, games=games, cats=set(cat_order), live_posts=live_slugs,
                                   card_fn=lambda g: pick_card(g, rel), pick_log=log)
        wc = words(p["body"]); mins = max(3, round(wc / 220))
        canon = URL + f"blog/{p['slug']}/"
        cat = p.get("category", "")
        cat_link = f'<a href="{rel}c/{slugify(cat)}/">{esc(cat)} games</a>' if cat in cat_order else ""
        toc_html = ""
        if len(toc) >= 3:
            toc_html = '<nav class="toc" aria-label="On this page"><b>On this page</b><ol>' + "".join(
                f'<li><a href="#{h}">{esc(t)}</a></li>' for h, t in toc) + "</ol></nav>"
        others = [q for q in live if q["slug"] != p["slug"]][:3]
        more = ""
        if others:
            more = '<section class="more-posts"><h2>More from the blog</h2><div class="post-grid">' + "".join(
                post_card(q, rel, band(q)) for q in others) + "</div></section>"
        crumbs = f'<nav class="crumbs"><a href="{rel}">Home</a> › <a href="{rel}blog/">Blog</a> › {esc(p["title"])}</nav>'
        article = (f'{crumbs}<article class="post">'
                   f'<header class="post-hero {band(p)}"><span class="kicker">{esc(p.get("kicker") or cat or "Guide")}</span>'
                   f'<h1>{esc(p["title"])}</h1><p class="post-meta">By the {brand} team · <time datetime="{p["dt"].date().isoformat()}">{nice_date(p["dt"])}</time> · {mins} min read</p></header>'
                   f'<div class="post-body prose">{toc_html}{body_html}'
                   f'<p class="post-end">{cat_link + " · " if cat_link else ""}<a href="{rel}blog/">All blog posts</a> · <a href="{rel}">All games</a></p></div>'
                   f'</article>{more}')
        jl = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["description"],
               "datePublished": p["dt"].isoformat().replace("+00:00", "Z"), "dateModified": p["dt"].isoformat().replace("+00:00", "Z"),
               "author": {"@type": "Organization", "name": f"{brand} team", "url": URL},
               "publisher": {"@type": "Organization", "name": brand, "url": URL},
               "mainEntityOfPage": {"@type": "WebPage", "@id": canon}, "url": canon, "wordCount": wc,
               "inLanguage": "en"},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": "Home", "item": URL},
                  {"@type": "ListItem", "position": 2, "name": "Blog", "item": URL + "blog/"},
                  {"@type": "ListItem", "position": 3, "name": p["title"], "item": canon}]}]
        first_pick = next((games[s] for s in re.findall(r"\{\{pick:([a-z0-9-]+)\}\}", p["body"]) if s in games), None)
        out_write(f"blog/{p['slug']}/index.html", shell(rel=rel, title=p["title"] if "JoltJoy" in p["title"] else f'{p["title"]} | {brand}' if len(p["title"]) <= 50 else p["title"],
                                                         desc=p["description"], canonical=canon, body=article,
                                                         og_image=first_pick["thumb"] if first_pick else None, jsonld=jl,
                                                         og_type="article", body_class="page-post"))
        urls.append((canon, "0.7", p["dt"].date().isoformat()))

    # ---- blog index
    rel = "../"
    if live:
        cards = "".join(post_card(p, rel, band(p)) for p in live)
        lst = f'<div class="post-grid">{cards}</div>'
    else:
        lst = '<p>New guides are on the way. Meanwhile, <a href="../">pick a game</a>.</p>'
    body = ('<nav class="crumbs"><a href="../">Home</a> › Blog</nav>'
            '<section class="ghead"><h1>JoltJoy Blog: Game Guides, Tips and Picks</h1>'
            '<p>Hand-written guides to the free games on JoltJoy: lists by category, beginner tips and simple strategies that help you win more often.</p></section>'
            + lst)
    jl = {"@context": "https://schema.org", "@type": "Blog", "name": f"{brand} Blog", "url": URL + "blog/",
          "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": URL + f"blog/{p['slug']}/",
                        "datePublished": p["dt"].isoformat().replace("+00:00", "Z")} for p in live[:20]]}
    out_write("blog/index.html", shell(rel=rel, title=f"Blog - Game Guides, Tips and Lists | {brand}",
                                       desc="Free online game guides from JoltJoy: top picks by category, beginner tips and easy strategies for puzzle, racing, match 3 and card games.",
                                       canonical=URL + "blog/", body=body, jsonld=jl))
    urls.append((URL + "blog/", "0.7", live[0]["dt"].date().isoformat() if live else None))
    return live, log

def post_card(p, rel, band_cls):
    return (f'<a class="post-card" href="{rel}blog/{p["slug"]}/"><span class="pc-band {band_cls}"><span>{esc(p.get("kicker") or p.get("category") or "Guide")}</span></span>'
            f'<span class="pc-txt"><b>{esc(p["title"])}</b><span class="pc-desc">{esc(p["description"])}</span>'
            f'<time datetime="{p["dt"].date().isoformat()}">{nice_date(p["dt"])}</time></span></a>')

def band_for(p, cat_order):
    c = p.get("category", "")
    return f"band-{(cat_order.index(c) if c in cat_order else 0) % 6}"

def home_section(live, cat_order, rel=""):
    if not live: return ""
    return ('<section class="row blog-row"><div class="rh"><h2>From the blog</h2><a class="more" href="blog/">All posts</a></div>'
            '<div class="post-grid">' + "".join(post_card(p, rel, band_for(p, cat_order)) for p in live[:3]) + "</div></section>")
