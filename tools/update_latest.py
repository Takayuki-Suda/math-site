#!/usr/bin/env python3
"""トップページの「新しい記事」を、noteのRSSから作り直す。
使い方： python3 tools/update_latest.py   → data/latest.json を書きかえる（変わらなければ何もしない）
算数・数学の記事だけを残す（題名に KEYWORDS のどれかが入っているもの）。
"""
import json, os, re, sys, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

RSS = 'https://note.com/cute_fairy5194/rss'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'latest.json')
KEYWORDS = ['算数', '数学', '分数', '小数', 'わり算', 'かけ算', 'たし算', 'ひき算', '九九', '割合', '速さ', '面積', '図形', '確率',
            '場合の数', '方程式', '関数', '微分', '積分', '行列', 'ベクトル', '素数', '証明', 'SPI', '高卒認定', 'ピザ', 'すごろく']
EXCLUDE = ['Excel', 'ChatGPT', 'Gemini', 'VBA', 'CSV', '売り場', 'テスト設計']


def parse(xml_text):
    items = []
    for it in ET.fromstring(xml_text).iter('item'):
        title = (it.findtext('title') or '').strip()
        link = (it.findtext('link') or '').strip()
        pub = it.findtext('pubDate') or ''
        if not re.match(r'https://note\.com/cute_fairy5194/n/\w+$', link):
            continue
        if any(x in title for x in EXCLUDE) or not any(k in title for k in KEYWORDS):
            continue
        items.append({'date': parsedate_to_datetime(pub).strftime('%Y-%m-%d'), 'title': title, 'url': link})
    return items[:6]


def main():
    req = urllib.request.Request(RSS, headers={'User-Agent': 'sudamath-latest/1.0'})
    items = parse(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    if len(items) < 2:  # 取れなかったときは、今の一覧を消さない
        print('too few items; keep the current file'); return 0
    old = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
    new = json.dumps(items, ensure_ascii=False, indent=1) + '\n'
    if new != old:
        open(OUT, 'w', encoding='utf-8').write(new); print('updated', len(items))
    return 0


if __name__ == '__main__':
    sys.exit(main())
