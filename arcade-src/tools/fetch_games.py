#!/usr/bin/env python3
"""Fetch game metadata from GameMonetize + GameDistribution public feeds.

Usage: python3 tools/fetch_games.py [--target 2000] [--merge]
  --merge keeps games already in data/games.json and only adds new ones.
Polite: ~1 request/second. Writes data/games.json and data/excluded.json.
"""
import json, re, sys, time, urllib.request, html, argparse, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {"User-Agent": "Mozilla/5.0 (game-portal metadata fetcher)"}
GM = "https://gamemonetize.com/feed.php?format=0&num=100&page={p}"
GD = ("https://catalog.api.gamedistribution.com/api/v2.0/rss/All/?collection=all&categories=All"
      "&tags=All&subType=All&type=all&mobile=all&rewarded=all&amount=100&page={p}&format=json")

BAD_WORDS = ["blood", "gore", "horror", "zombie kill", "adult", "sexy", "gambling", "casino", "slot machine",
             "poker", "roulette", "18+", "nsfw", "kiss", "bikini", "nude", "dating", "scary", "creepy", "terror",
             "killer", "murder", "slasher", "bloody", "violent", "drunk", "beer", "weed", "drug"]
TRADEMARKS = ["among us", "minecraft", "squid game", "gta", "grand theft", "pubg", "mario", "sonic", "roblox",
              "fnaf", "five nights", "freddy", "spiderman", "spider-man", "spider man", "disney", "elsa",
              "barbie", "pokemon", "pokémon", "pikachu", "naruto", "dragon ball", "goku", "fortnite", "free fire",
              "batman", "superman", "marvel", "avengers", "hulk", "iron man", "ironman", "pacman", "pac-man",
              "tetris", "angry birds", "subway surf", "temple run", "skibidi", "huggy", "poppy playtime",
              "rainbow friends", "peppa", "paw patrol", "spongebob", "mickey", "minnie", "princess elsa",
              "harry potter", "star wars", "zelda", "call of duty", "counter strike", "cs:go", "fifa", "nba",
              "nfl", "lego", "hello kitty", "ladybug", "miraculous", "doraemon", "shinchan", "tom and jerry",
              "ben 10", "transformers", "kardashian", "taylor swift", "bts", "blackpink", "messi", "ronaldo",
              "geometry dash", "flappy bird", "slither", "agar.io", "wednesday addams",
              "stumble guys", "fall guys", "bluey", "cocomelon", "sprunki", "incredibox", "labubu", "garten of banban",
              "pou", "talking tom", "kirby", "pikmin", "toca", "hamster kombat", "netflix", "tiktok", "youtube"]
# Real political figures (living or historical): no games named after them, per Dec 10 decision
# after 'Funny Putin Face' slipped into the 'New this week' row.
REAL_POLITICIANS = ["putin", "trump", "donald trump", "biden", "joe biden", "obama", "barack obama",
                    "zelensky", "volodymyr zelensky", "kim jong", "xi jinping", "modi", "narendra modi",
                    "erdogan", "netanyahu", "benjamin netanyahu", "hitler", "stalin", "mussolini",
                    "lukashenko", "assad", "bolsonaro", "milei", "macron", "scholz", "merkel", "boris johnson"]

CAT_MAP = {
    "action": "Action", "shooting": "Shooting", "shooter": "Shooting", "racing": "Racing", "driving": "Racing",
    "puzzle": "Puzzle", "puzzles": "Puzzle", "match-3": "Match 3", "match3": "Match 3", "match 3": "Match 3",
    "adventure": "Adventure", "arcade": "Arcade", "hypercasual": "Casual", "casual": "Casual", "clicker": "Casual",
    "girls": "Girls & Dress Up", "dress-up": "Girls & Dress Up", "dress up": "Girls & Dress Up", "cooking": "Cooking",
    "sports": "Sports", "soccer": "Sports", "football": "Sports", "basketball": "Sports",
    "multiplayer": "Multiplayer", "2 player": "Multiplayer", ".io": "Multiplayer", "io": "Multiplayer",
    "strategy": "Strategy", "board": "Board & Cards", "cards": "Board & Cards", "card": "Board & Cards",
    "jigsaw": "Puzzle", "kids": "Kids", "educational": "Kids", "boys": "Action", "stickman": "Action",
    "3d": "Action", "simulation": "Simulation", "agility": "Arcade", "bubble shooter": "Puzzle",
    "mahjong": "Board & Cards", "quiz": "Puzzle", "fighting": "Action", "battle": "Action",
}

def get(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.loads(r.read().decode("utf-8", "replace"))
        except Exception as e:
            print("  retry", attempt, e, file=sys.stderr); time.sleep(3)
    return None

def clean(s):
    s = html.unescape(s or "")
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def slugify(t):
    s = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    return s[:70].strip("-") or "game"

def norm_key(t):
    return re.sub(r"[^a-z0-9]", "", t.lower())

def map_cat(raw):
    r = (raw or "").lower().strip()
    if r in CAT_MAP: return CAT_MAP[r]
    for k, v in CAT_MAP.items():
        if k in r: return v
    return "Casual"

def reason_excluded(g):
    hay = " ".join([g["title"], g["tags_raw"], g["category_raw"]]).lower()
    hay = re.sub(r"no[ -]blood|blood ?free|without blood", " ", hay)
    desc = re.sub(r"no[ -]blood|blood ?free|without blood", " ", g["description"].lower())
    for w in BAD_WORDS:
        if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", hay):
            return "unsafe:" + w
    for w in ["blood", "gore", "casino", "gambling", "nude", "sexy"]:
        if re.search(r"(?<![a-z])" + w + r"(?![a-z])", desc):
            return "unsafe-desc:" + w
    t = g["title"].lower()
    for w in TRADEMARKS:
        if re.search(r"(?<![a-z0-9])" + re.escape(w) + r"(?![a-z0-9])", t):
            return "trademark:" + w
    for w in REAL_POLITICIANS:
        if re.search(r"(?<![a-z0-9])" + re.escape(w) + r"(?![a-z0-9])", t):
            return "political:" + w
    if not g["url"].startswith("https://") or not g["thumb"].startswith("https://"):
        return "not-https"
    if len(g["description"]) < 30:
        return "thin-description"
    return None

def from_gm(x):
    tags = [t.strip() for t in (x.get("tags") or "").split(",") if t.strip()]
    return dict(provider="gamemonetize", pid=str(x.get("id")), title=clean(x.get("title")),
                description=clean(x.get("description")), instructions=clean(x.get("instructions")),
                url=x.get("url", ""), thumb=x.get("thumb", ""), category_raw=x.get("category") or "",
                tags=tags, tags_raw=", ".join(tags), width=int(x.get("width") or 800), height=int(x.get("height") or 600),
                mobile=True)

def from_gd(x):
    assets = x.get("Asset") or []
    thumb = next((a for a in assets if "512x384" in a), assets[0] if assets else "")
    tags = [t for t in (x.get("Tag") or []) if t]
    cat = (x.get("Category") or ["Casual"])[0]
    return dict(provider="gamedistribution", pid=x.get("Md5", ""), title=clean(x.get("Title")),
                description=clean(x.get("Description")), instructions=clean(x.get("Instructions")),
                url=x.get("Url", ""), thumb=thumb, category_raw=cat, tags=tags, tags_raw=", ".join(tags),
                width=int(x.get("Width") or 800), height=int(x.get("Height") or 600),
                mobile=str(x.get("Mobile")).lower() == "true")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--target", type=int, default=2000)
    ap.add_argument("--merge", action="store_true"); a = ap.parse_args()
    out = os.path.join(ROOT, "data", "games.json")
    games, seen, slugs = [], set(), set()
    if a.merge and os.path.exists(out):
        games = json.load(open(out)); seen = {norm_key(g["title"]) for g in games}; slugs = {g["slug"] for g in games}
    excluded = []; per = {"gamemonetize": 0, "gamedistribution": 0}
    half = a.target // 2
    def add(g):
        k = norm_key(g["title"])
        if not k or k in seen: return False
        r = reason_excluded(g)
        if r: excluded.append({"title": g["title"], "provider": g["provider"], "reason": r}); seen.add(k); return False
        s = slugify(g["title"]); base = s; i = 2
        while s in slugs: s = f"{base}-{i}"; i += 1
        g["slug"] = s; g["category"] = map_cat(g["category_raw"]); g["rank"] = per[g["provider"]]
        g["added_order"] = len(games)
        slugs.add(s); seen.add(k); games.append(g); per[g["provider"]] += 1; return True
    for prov, feed, conv, limit in (("gamedistribution", GD, from_gd, half), ("gamemonetize", GM, from_gm, a.target)):
        p = 1
        while per[prov] < limit and len(games) < a.target and p <= 60:
            print(f"{prov} page {p} (have {per[prov]}, total {len(games)})", file=sys.stderr)
            data = get(feed.format(p=p)); time.sleep(1.1)
            if not data: break
            for x in data:
                if per[prov] >= limit or len(games) >= a.target: break
                add(conv(x))
            p += 1
    json.dump(games, open(out, "w"), ensure_ascii=False, indent=0)
    json.dump(excluded, open(os.path.join(ROOT, "data", "excluded.json"), "w"), ensure_ascii=False, indent=1)
    print(json.dumps({"total": len(games), "per_provider": per, "excluded": len(excluded)}))

if __name__ == "__main__":
    main()
