#!/usr/bin/env python3
"""Inject Google Analytics (gtag) + Search Console meta tag into every built HTML page.
Usage: python3 tools/add_tracking.py --ga G-XXXX --gsc TOKEN   (run after build_site.py)"""
import argparse, pathlib, re

ap = argparse.ArgumentParser()
ap.add_argument('--ga', required=True)
ap.add_argument('--gsc', default='')
a = ap.parse_args()
assert re.fullmatch(r'G-[A-Z0-9]+', a.ga), 'bad GA id'
site = pathlib.Path(__file__).resolve().parent.parent / 'site'
snip = (f'<script async src="https://www.googletagmanager.com/gtag/js?id={a.ga}"></script>'
        f'<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}'
        f'gtag("js",new Date());gtag("config","{a.ga}");</script>')
meta = f'<meta name="google-site-verification" content="{a.gsc}">' if a.gsc else ''
n = 0
for p in site.rglob('*.html'):
    s = p.read_text(encoding='utf-8')
    if 'googletagmanager.com/gtag' in s:
        continue
    extra = snip + (meta if p == site / 'index.html' else '')
    s2 = s.replace('</head>', extra + '</head>', 1)
    if s2 != s:
        p.write_text(s2, encoding='utf-8'); n += 1
print('pages tagged:', n)
