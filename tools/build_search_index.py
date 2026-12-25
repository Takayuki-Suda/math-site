#!/usr/bin/env python3
"""サイト内検索の目次（search-index.json）を作り直す。ページを足したり題名を変えたりしたら実行する。
使い方： python3 tools/build_search_index.py
サイトマップにある日本語のページの、題名と説明だけを集める（本文や個人の情報は入れない）。
"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SITE = 'https://takayuki-suda.github.io/math-site/'

out = []
for u in re.findall(r'<loc>([^<]+)</loc>', open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()):
    if not u.startswith(SITE):
        continue
    p = u[len(SITE):]
    if p == '' or p.startswith('en/'):
        continue
    f = os.path.join(ROOT, p + 'index.html' if p.endswith('/') else p)
    if not os.path.exists(f):
        continue
    s = open(f, encoding='utf-8', errors='replace').read(20000)
    if not re.search(r'<html[^>]*lang="ja"', s):
        continue
    t = re.search(r'<title>([\s\S]*?)</title>', s)
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    title = html.unescape(t.group(1).strip()) if t else p
    title = re.sub(r'\s*[｜|]\s*(すだ数学.*|会津若松の.*|須田貴之.*)$', '', title).strip()
    title = re.sub(r'\s+[-─]\s+会津若松の.*$', '', title).strip()
    out.append({'u': p, 't': title, 'd': html.unescape(d.group(1)) if d else ''})

json.dump(out, open(os.path.join(ROOT, 'search-index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('pages:', len(out))
