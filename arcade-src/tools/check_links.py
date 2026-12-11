#!/usr/bin/env python3
"""Check every internal href/src in site/ resolves to a file. Prints summary; details to data/linkcheck.txt."""
import os, re, sys, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "/arcade/"
bad, n, pages = [], 0, 0
for dp, _, fs in os.walk(SITE):
    for f in fs:
        if not f.endswith(".html"): continue
        pages += 1
        p = os.path.join(dp, f); t = open(p, encoding="utf-8").read()
        for u in re.findall(r'(?:href|src)="([^"]+)"', t):
            if re.match(r"^(https?:|mailto:|#|data:|javascript:)", u): continue
            n += 1
            u2 = urllib.parse.unquote(u.split("#")[0].split("?")[0])
            if u2.startswith("/"):
                if not u2.startswith(BASE): bad.append((p, u)); continue
                tgt = os.path.join(SITE, u2[len(BASE):])
            else:
                tgt = os.path.normpath(os.path.join(dp, u2))
            if os.path.isdir(tgt): tgt = os.path.join(tgt, "index.html")
            if not os.path.isfile(tgt): bad.append((os.path.relpath(p, SITE), u))
open(os.path.join(ROOT, "data", "linkcheck.txt"), "w").write("\n".join(f"{a}\t{b}" for a, b in bad))
print(f"pages={pages} internal_links={n} broken={len(bad)}")
for a, b in bad[:10]: print(" ", a, b)
sys.exit(1 if bad else 0)
