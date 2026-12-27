/* ════════════════════════════════════════════════════════
   教材ページの最後に「この内容を本で読む」（Kindle）を1冊だけ出す
   ・sho / chu / ko / dai / in のページは nav.js から、learn / practice のページは直接読み込む
   ・もともと本へのリンクがあるページ、ゲーム、マップ、英語版には出さない
   ★ 本を足す・変えるときは、下の B（本）と rules（どのページにどの本）だけを直す
   ════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  var B = {
    daigaku1: ['B0HTSRQWSQ','大学数学 線形代数と微分積分','行列・固有値・微分・積分からε-δまで。50のテーマを、図と小さな数で確かめます。'],
    daigaku2: ['B0HTWSRG33','大学数学 多変数の微分積分とベクトル解析','偏微分・重積分からストークスの定理まで。47の節を、図と小さな数で確かめます。'],
    daigaku3: ['B0HXXPYVVC','大学数学 ベクトル空間とジョルダン標準形','基底・線形写像からジョルダン標準形、特異値分解まで。48の節を、図と小さな数で確かめます。'],
    fermat:   ['B0HV2D8F64','フェルマーの最終定理と楕円曲線','高校数学と、1本の曲線の上の「点のたし算」で、350年の問題の入口まで歩きます。'],
    fushigi:  ['B0HSPC45TL','数のふしぎ','素数、暗号、無限、虚数。数学のおもしろい話を、読みものとして楽しめます。'],
    kosotsu:  ['B0H27GMG2P','高卒認定の数学','中学の計算からやり直して、2次関数・三角比・データの分析まで。数学Ⅰを1冊で。'],
    matha:    ['B0HTVNDZT2','数学A','場合の数・確率・図形の性質を、図と表で考えます。'],
    spi:      ['B0H8KBF8DZ','SPI非言語','速さ・文章題・推論・場合の数・確率を、図と表で考えます。'],
    sansu123: ['B0HWZNVSF2','小学校の算数 1・2・3年生','くり上がり、九九、わり算、時計。子どもの「なぜ？」に図で答えるための本です。']
  };
  /* 上から順に見て、最初に当てはまったものを出す（4・5番目を書くと、箱の下に「続きの本」を1行足す） */
  var rules = [
    [/^(dai\/(seisuron|gun)|in\/)/, 'fermat', 'この先の話を、読みものとして歩いてみる。'],
    [/^dai\/tahensuu/, 'daigaku2', '勾配・発散・回転を、図で見てから式へ。'],
    [/^dai\/senkei/, 'daigaku1', '大学の数学を、図と小さな数でやり直す。', 'daigaku3', 'ベクトル空間・線形写像を、もっとくわしく：'],
    [/^(dai\/|ko\/daigaku|practice\/proof)/, 'daigaku1', '大学の数学を、図と小さな数でやり直す。'],
    [/^learn\/(cancellation|odd-proof)/, 'fushigi', '整数のふしぎを、もっと読んでみる。'],
    [/^ko\/(bibun|sekibun|kyokugen)/, 'daigaku1', '微分・積分の、その先へ。'],
    [/^(ko\/sankakuhi|chu\/(niji|houteishiki|moji|ikiji)|learn\/complete-square|practice\/math-i\/)/, 'kosotsu', '中学から数学Ⅰまでを、1冊でやり直す。'],
    [/^chu\/sanpei/, 'fermat', '三平方の定理の先に、350年の問題がある。'],
    [/^learn\/(ranking|meeting-speed|mean-median)/, 'spi', 'SPIのほかの単元も、図と表で。'],
    [/^(sho\/(tashizan|hikizan|kuku|kazu|puzzle)|learn\/(minutes|division|make-ten|parent-talk))/, 'sansu123', '子どもの「なぜ？」に、図で答えたい方へ。']
  ];
  var path = location.pathname.replace(/^\/math-site\//, '').replace(/index\.html$/, '');
  if (document.documentElement.lang && document.documentElement.lang !== 'ja') return;
  if (/(card-battle|graph-treasure|map)/.test(path) || /^(sho|chu|ko|dai|in)\/$/.test(path)) return;

  function run(){
    if (document.getElementById('next-book') || document.querySelector('a[href*="amazon.co.jp/dp/"]')) return;
    var r = null;
    for (var i = 0; i < rules.length; i++) { if (rules[i][0].test(path)) { r = rules[i]; break; } }
    if (!r) return;
    var b = B[r[1]], url = 'https://www.amazon.co.jp/dp/' + b[0];
    var st = document.createElement('style');
    st.textContent =
      '#next-book{box-sizing:border-box;max-width:720px;width:calc(100% - 32px);margin:36px auto;padding:18px;display:flex;gap:16px;align-items:center;background:#fffdf6;border:1px solid #d9c58a;border-radius:14px;color:#23303f;text-align:left;font:15px/1.75 "Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif}' +
      '#next-book img{width:84px;height:auto;flex:none;border-radius:4px;box-shadow:0 3px 10px rgba(0,0,0,.25)}' +
      '#next-book p{margin:0;color:#23303f}' +
      '#next-book .nb-lead{font-weight:700;font-size:16px;margin-bottom:4px}' +
      '#next-book a.nb-btn{display:inline-block;margin-top:8px;padding:9px 16px;border-radius:999px;background:#1f3a63;color:#fff;font-weight:700;font-size:14px;text-decoration:none}' +
      '#next-book .nb-more{margin-top:10px;font-size:14px}#next-book .nb-more a{color:#1f3a63;font-weight:700}' +
      '#next-book a.nb-btn:hover,#next-book a.nb-btn:focus-visible{background:#2d5490}';
    document.head.appendChild(st);
    var box = document.createElement('aside');
    box.id = 'next-book';
    box.setAttribute('aria-label', '本のご案内');
    box.innerHTML = '<a href="' + url + '" target="_blank" rel="noopener" data-nb="cover" aria-label="『' + b[1] + '』をAmazonで見る"><img src="/math-site/images/books/' + r[1] + '.jpg" width="84" height="134" alt="" loading="lazy"></a>' +
      '<div><p class="nb-lead">' + r[2] + '</p><p>Kindle本『' + b[1] + '』（須田貴之）<br>' + b[2] + '</p>' +
      '<a class="nb-btn" href="' + url + '" target="_blank" rel="noopener" data-nb="button">Amazonで試し読みする ↗</a>' +
      (r[3] ? '<p class="nb-more">' + r[4] + '<a href="https://www.amazon.co.jp/dp/' + B[r[3]][0] + '" target="_blank" rel="noopener" data-nb="more" data-book="' + r[3] + '">『' + B[r[3]][1] + '』 ↗</a></p>' : '') + '</div>';
    var foot = document.getElementById('sa-cta') || document.querySelector('body > footer, .footer, footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot); else document.body.appendChild(box);
    box.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[data-nb]');
      if (a && typeof window.gtag === 'function') window.gtag('event', 'book_click', { page_path: location.pathname, book: a.getAttribute('data-book') || r[1], link_kind: a.getAttribute('data-nb') });
    });
  }
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
