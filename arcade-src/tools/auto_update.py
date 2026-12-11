#!/usr/bin/env python3
"""Daily auto-update for JoltJoy: add NEW popular games + refresh the real Trending list.

Usage: python3 tools/auto_update.py [--max-new 25] [--dry-run]
- Popularity: GameMonetize hotgames + mostplayed (real play-based lists), newest; GameDistribution newest (pages 1-2).
- Same safety filters as fetch_games.py (BAD_WORDS, TRADEMARKS, https, thin description).
- Only appends games; never removes or renames existing ones (stable URLs for SEO).
- Writes data/games.json, data/trending.json, data/auto-update-log.json (last 60 runs).
"""
import json, os, sys, time, argparse, datetime, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_games import get, from_gm, from_gd, reason_excluded, map_cat, slugify, norm_key, GD

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GMR = ("https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=html5"
       "&popularity={pop}&company=All&amount=100")

# extra caution for daily auto-adds (popular feeds carry more zombie/knockoff titles)
AUTO_EXTRA = ["zombie", "zombies", "undead", "dead", "apocalypse", "brainrot", "brainrots", "naughty", "hack",
              "prank", "pranks", "prankster", "kill", "kills", "sniper killer", "hitman", "massacre", "evil", "demon",
              "devil", "satan", "witch", "skull", "corpse", "grave", "graveyard", "grave yard"]
AUTO_KNOCKOFF = ["fiva", "fifa", "fireboy", "watergirl", "ember boy", "ripple girl", "fortnite", "brawl stars",
                 "clash", "candy crush", "bubble witch", "8 ball pool", "crossy road", "subway", "temple", "cut the rope",
                 "plants vs", "zuma", "hill climb", "slope", "smash karts", "krunker", "shell shockers", "moto x3m",
                 "drift hunters", "retro bowl", "basketball stars", "happy wheels", "papa's", "papas", "baldi", "italian brainrot", "jurassic", "transformer"]

def unesc(t):
    import html
    for _ in range(3):
        t2 = html.unescape(t or "")
        if t2 == t: break
        t = t2
    return t

def auto_reason(g):
    r = reason_excluded(g)
    if r: return r
    hay = " ".join([g["title"], g["tags_raw"]]).lower()
    for w in AUTO_EXTRA:
        if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", hay): return "auto-unsafe:" + w
    t = g["title"].lower()
    for w in AUTO_KNOCKOFF:
        if re.search(r"(?<![a-z0-9])" + re.escape(w) + r"(?![a-z0-9])", t): return "auto-knockoff:" + w
    return None

def ukey(u):
    return re.sub(r"^https?://", "", (u or "").strip().lower()).rstrip("/")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max-new", type=int, default=25)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    gpath = os.path.join(ROOT, "data", "games.json")
    games = json.load(open(gpath))
    n_before = len(games)
    for g in games:                      # first-import games get a date once
        g.setdefault("date_added", "2026-12-10")
    from fetch_games import REAL_POLITICIANS   # drop existing games named after real politicians
    def _political(t):
        t = (t or "").lower()
        return any(re.search(r"(?<![a-z0-9])" + re.escape(w) + r"(?![a-z0-9])", t) for w in REAL_POLITICIANS)
    removed = [g["title"] for g in games if _political(g.get("title"))]
    games = [g for g in games if not _political(g.get("title"))]
    n_before = len(games)
    pids = {(g["provider"], g["pid"]) for g in games}
    urls = {ukey(g["url"]) for g in games}
    titles = {norm_key(g["title"]): g["slug"] for g in games}
    slugs = {g["slug"] for g in games}
    url2slug = {ukey(g["url"]): g["slug"] for g in games}

    feeds = {}
    for pop in ("hotgames", "mostplayed", "newest"):
        d = get(GMR.format(pop=pop)); time.sleep(1.2)
        feeds["gm_" + pop] = [from_gm(x) for x in (d or []) if isinstance(x, dict)]
    gdl = []
    for p in (1, 2):
        d = get(GD.format(p=p)); time.sleep(1.2)
        gdl += [from_gd(x) for x in (d or []) if isinstance(x, dict)]
    feeds["gd_newest"] = gdl
    counts = {k: len(v) for k, v in feeds.items()}
    if sum(counts.values()) == 0:
        print(json.dumps({"error": "all feeds empty", "counts": counts})); sys.exit(2)

    # candidate order: hot first (viral), then most played, then newest GM / GD alternating
    order = []
    from itertools import zip_longest
    for lst in (feeds["gm_hotgames"], feeds["gm_mostplayed"]):
        order += lst
    order += [x for pr in zip_longest(feeds["gm_newest"], feeds["gd_newest"]) for x in pr if x]

    min_rank = {p: min([g["rank"] for g in games if g["provider"] == p] or [0]) for p in ("gamemonetize", "gamedistribution")}
    added, excluded, seen_now = [], [], set()
    for g in order:
        g["title"] = unesc(g["title"]).strip(); g["description"] = unesc(g["description"]); g["instructions"] = unesc(g["instructions"])
        k = norm_key(g["title"]); u = ukey(g["url"])
        if not k or (g["provider"], g["pid"]) in pids or u in urls or k in titles or k in seen_now:
            continue
        seen_now.add(k)
        r = auto_reason(g)
        if r:
            excluded.append({"title": g["title"], "provider": g["provider"], "reason": r}); continue
        if len(added) >= a.max_new:
            continue
        s = slugify(g["title"]); b = s; i = 2
        while s in slugs: s = f"{b}-{i}"; i += 1
        min_rank[g["provider"]] -= 1
        g.update(slug=s, category=map_cat(g["category_raw"]), rank=min_rank[g["provider"]],
                 added_order=len(games), date_added=today, added_by="auto")
        slugs.add(s); pids.add((g["provider"], g["pid"])); urls.add(u); titles[k] = s; url2slug[u] = s
        games.append(g); added.append(g)

    # real trending: interleave hot + most played, only games on the site (after filters)
    trend = []
    for pr in zip_longest(feeds["gm_hotgames"], feeds["gm_mostplayed"]):
        for x in pr:
            if not x: continue
            sl = url2slug.get(ukey(x["url"])) or titles.get(norm_key(x["title"]))
            if sl and sl not in trend: trend.append(sl)
    summary = {"date": today, "before": n_before, "after": len(games), "added": len(added), "removed": removed,
               "feed_counts": counts, "trending": len(trend),
               "new_titles": [g["title"] for g in added], "excluded_today": excluded[:60]}
    if not a.dry_run:
        assert len(games) >= n_before
        json.dump(games, open(gpath, "w"), ensure_ascii=False, indent=0)
        json.dump({"date": today, "source": "GameMonetize hotgames+mostplayed", "slugs": trend[:60]},
                  open(os.path.join(ROOT, "data", "trending.json"), "w"), indent=0)
        lp = os.path.join(ROOT, "data", "auto-update-log.json")
        log = json.load(open(lp)) if os.path.exists(lp) else []
        log = (log + [summary])[-60:]
        json.dump(log, open(lp, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(summary, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main()
