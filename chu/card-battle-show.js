/* ════════════════════════════════════════════════════════
   数学カードバトル：見せ方（召喚・攻撃・魔法・カードの絵）
   立体の舞台は koro/duel.js。使えない端末では、絵を動かす 2D の舞台に自動で替わる。
   勝ち負けの計算は card-battle.js にあり、ここでは何も決めない。
   ════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  var IMG = '/math-site/images/cards/', TOP = '/math-site/images/top/';
  function mon(unit, star) { var m = (root.CB_MON || {})[unit]; return m ? { img: IMG + 'm' + m[0] + '-' + star + '.webp', c: m[1], d: m[2], sym: m[3], name: m[4][star - 1] } : { img: '', c: '#2f86ea', d: '#cfe7ff', sym: '？', name: unit }; }
  /* 魔法カードの絵 */
  var SP = { swap: ['#0fa3c7', '#bdf3ff'], counter: ['#e2410b', '#ffd9a0'], shield: ['#2266e0', '#c4e6ff'], draw: ['#c98a00', '#fff0b0'], heal: ['#16934f', '#c6f7d8'] };
  function svg(k) {
    var b = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">', w = '#fff', n = '#16205a';
    if (k === 'swap') b += '<g fill="none" stroke="' + n + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><path d="M22 42a30 30 0 0 1 52-10M78 58a30 30 0 0 1-52 10"/><path d="M76 14v20H56M24 86V66h20"/></g><g fill="none" stroke="' + w + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 42a30 30 0 0 1 52-10M78 58a30 30 0 0 1-52 10"/><path d="M76 14v20H56M24 86V66h20"/></g>';
    if (k === 'counter') b += '<path d="M50 5c6 18 30 26 30 54a30 32 0 0 1-60 0c0-12 7-18 11-27 5 6 7 9 9 15 7-11 11-24 10-42z" fill="#ffdf3d" stroke="' + n + '" stroke-width="5" stroke-linejoin="round"/><text x="50" y="76" font-family="sans-serif" font-weight="900" font-size="36" text-anchor="middle" fill="#d8231f" stroke="#fff" stroke-width="6" paint-order="stroke">×2</text>';
    if (k === 'shield') b += '<path d="M50 6l38 14v28c0 24-16 38-38 47C28 86 12 72 12 48V20z" fill="' + w + '" stroke="' + n + '" stroke-width="5" stroke-linejoin="round"/><path d="M50 18l27 10v20c0 17-11 27-27 34-16-7-27-17-27-34V28z" fill="#36b4ee"/><path d="M50 30l15 26H35z" fill="#ffdf3d" stroke="' + n + '" stroke-width="4" stroke-linejoin="round"/>';
    if (k === 'draw') b += '<g stroke="' + n + '" stroke-width="5" stroke-linejoin="round"><rect x="16" y="24" width="40" height="58" rx="6" fill="#d8231f" transform="rotate(-14 36 53)"/><rect x="42" y="18" width="40" height="58" rx="6" fill="#fff" transform="rotate(10 62 47)"/></g><text x="63" y="60" font-family="sans-serif" font-weight="900" font-size="34" text-anchor="middle" fill="#d8231f" transform="rotate(10 62 47)">2</text>';
    if (k === 'heal') b += '<path d="M50 88C20 66 8 50 8 33 8 19 18 11 29 11c9 0 16 5 21 13 5-8 12-13 21-13 11 0 21 8 21 22 0 17-12 33-42 55z" fill="#ff5d73" stroke="' + n + '" stroke-width="5" stroke-linejoin="round"/><path d="M50 30v34M33 47h34" stroke="#fff" stroke-width="11" stroke-linecap="round"/>';
    return b + '</svg>';
  }
  var uri = {}; function spImg(k) { return uri[k] || (uri[k] = 'data:image/svg+xml,' + encodeURIComponent(svg(k))); }
  var pics = {}; function pic(u) { if (!u) return null; if (!pics[u]) { pics[u] = new Image(); pics[u].src = u; } return pics[u]; }

  /* 立体のカードにはる絵 */
  function face(c) {
    var k = document.createElement('canvas'), x = k.getContext('2d'); k.width = 256; k.height = 360;
    var q = c.kind === 'q', m = q ? mon(c.unit, c.star) : { c: SP[c.kind][0], d: SP[c.kind][1], img: spImg(c.kind), name: c.name }, F = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif';
    function rr(a, b, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); }
    x.fillStyle = '#fff'; rr(0, 0, 256, 360, 26); x.fill(); x.fillStyle = q ? '#16205a' : m.c; rr(10, 10, 236, 340, 18); x.fill();
    x.save(); rr(20, 54, 216, 210, 14); x.clip(); x.fillStyle = m.d; x.fillRect(20, 54, 216, 210);
    for (var i = 0; i < 16; i++) { if (i % 2) { x.fillStyle = m.c; x.globalAlpha = 0.35; x.beginPath(); x.moveTo(128, 160); x.arc(128, 160, 200, i * Math.PI / 8, (i + 1) * Math.PI / 8); x.fill(); } } x.globalAlpha = 1;
    var im = pic(m.img); if (im && im.complete && im.naturalWidth) x.drawImage(im, q ? 24 : 48, q ? 52 : 80, q ? 208 : 160, q ? 208 : 160); x.restore();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffdf3d'; x.font = '900 30px ' + F; x.fillText(q ? '★★★'.slice(0, c.star) : '魔法カード', 128, 33);
    function fit(t, y, s) { x.font = '900 ' + s + 'px ' + F; var w = x.measureText(t).width; if (w > 212) x.font = '900 ' + Math.floor(s * 212 / w) + 'px ' + F; x.fillText(t, 128, y); }
    x.fillStyle = '#fff'; fit(m.name, 290, 30); if (q) { x.fillStyle = '#ffdf3d'; fit(c.unit, 326, 22); } else { x.fillStyle = '#fff'; fit('スペシャル', 326, 20); }
    return k;
  }

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function snd(n, d) { if (root.CBSound) root.CBSound.play(n, d); }

  /* ── 2D の舞台（立体が使えない端末用）：同じ名前の動きをそろえる ── */
  function flat(host, o) {
    var f = el('div', 'f2'), K = { you: el('img', 'f2-k f2-you'), cpu: el('img', 'f2-k f2-cpu') }, M = el('div', 'f2-m'), sp = 1, hur = 1, on = true, cur = null, dome = '';
    K.you.src = TOP + 'koro-s-ao.webp'; K.cpu.src = TOP + 'koro-s-wn.webp'; K.you.alt = K.cpu.alt = ''; f.appendChild(el('div', 'f2-floor')); f.appendChild(K.cpu); f.appendChild(M); f.appendChild(K.you); host.appendChild(f);
    function w(ms) { return wait(on ? ms / (sp * hur) : 0); }
    function mood(k, m) { K[k].src = TOP + 'koro-s-' + (k === 'you' ? { n: 'ao', s: 'as', x: 'ax' }[m] : { n: 'wn', s: 'ws', x: 'wo' }[m]) + '.webp'; }
    function cls(e, c, ms) { e.classList.remove(c); void e.offsetWidth; e.style.setProperty('--dur', ms / (sp * hur) + 'ms'); e.classList.add(c); return w(ms).then(function () { e.classList.remove(c); }); }
    function pop(t, who, col) { var p = el('b', 'f2-pop f2-p-' + who); p.textContent = t; p.style.color = col; f.appendChild(p); setTimeout(function () { p.remove(); }, 1000 / (sp * hur)); }
    function burst(who) { var b = el('i', 'f2-burst f2-p-' + who); f.appendChild(b); setTimeout(function () { b.remove(); }, 700); }
    function card(c) { var e = el('div', 'f2-card'); e.appendChild(c); f.appendChild(e); return e; }
    function gone() { cur = null; M.innerHTML = ''; }
    var A = {
      inset: function (q) { f.style.bottom = (q.b || 0) + 'px'; f.style.right = (q.r || 0) + 'px'; f.style.top = (q.t || 0) + 'px'; }, speed: function (v) { sp = v; }, hurry: function (v) { hur = v ? 3.2 : 1; },
      intro: function () { cls(K.you, 'hop', 500); return w(300).then(function () { return cls(K.cpu, 'hop', 500); }); },
      summon: function (who, q, fc, fc2, name) { gone(); cur = { who: who }; snd('card'); cls(K[who], 'hop', 450); var c = card(fc); c.classList.add('fly-' + who); return w(700).then(function () { snd(q.star === 3 ? 'summon3' : 'summon'); c.classList.add('flat'); M.innerHTML = '<i class="f2-beam" style="background:linear-gradient(0deg,' + mon(q.unit, q.star).c + ',transparent)"></i><img src="' + mon(q.unit, q.star).img + '" alt="">'; M.className = 'f2-m f2-at-' + who + ' f2-s' + q.star; return cls(M, 'rise', 900); }).then(function () { c.remove(); snd('land'); burst('mid'); if (name) name(); return w(750); }); },
      roar: function () { snd('roar'); return cls(M, 'roar', 600); }, think: function (who, v) { K[who].classList.toggle('thinking', !!v); },
      answer: function (who, t, ok) { snd('say'); pop(t, who, '#ffdf3d'); return w(750).then(function () { snd(ok ? 'correct' : 'wrong'); mood(who, ok ? 's' : 'x'); pop(ok ? '正解！' : 'まちがい', who, ok ? '#3fd07a' : '#ff6f61'); return w(700); }).then(function () { mood(who, 'n'); }); },
      attack: function (d, op) { var v = cur && cur.who === 'cpu' ? 'you' : 'cpu'; snd('roar'); return cls(M, 'roar', 400).then(function () { snd('dash'); cls(M, 'lunge-' + v, 700); return w(330); }).then(function () { if (op.hit) op.hit(); burst(v); if (dome) { snd('guard'); K[v].classList.remove('dome'); dome = ''; } if (d > 0) { snd(d >= 3 || op.final ? 'bighit' : 'hit'); pop('−' + d, v, '#ff4a3d'); mood(v, 'x'); return cls(K[v], op.final ? 'out' : 'fall', 1000); } pop('0', v, '#8be9ff'); return w(700); }).then(function () { if (!op.final) mood(v, 'n'); if (!op.keep) { gone(); } return w(200); }); },
      counter: function (who, d, op) { var v = who === 'you' ? 'cpu' : 'you'; snd('charge'); return cls(K[who], 'hop', 400).then(function () { snd('beam'); return cls(M, 'shatter', 450); }).then(function () { snd('smash'); burst('mid'); gone(); return w(150); }).then(function () { if (op.hit) op.hit(); if (d > 0) { snd('hit'); burst(v); pop('−' + d, v, '#ff4a3d'); mood(v, 'x'); return cls(K[v], op.final ? 'out' : 'fall', 1000); } }).then(function () { if (!op.final) mood(v, 'n'); K[who].classList.remove('fire'); return w(200); }); },
      endure: function (who, last) { snd('guard'); pop('反撃なし', 'mid', '#fff'); return cls(M, 'roar', 700).then(function () { if (last) gone(); }); },
      spell: function (who, k, fc, v, op) { snd('card'); var c = card(fc); c.classList.add('cast'); c.style.setProperty('--g', SP[k][0]); return w(550).then(function () { snd('spell'); if (op.name) op.name(); return w(750); }).then(function () { c.classList.add('boom'); snd(k === 'heal' ? 'heal' : k === 'shield' ? 'shield' : k === 'counter' ? 'fire' : 'whirl'); if (op.hit) op.hit(); if (k === 'heal') pop('＋' + v, who, '#3fd07a'); if (k === 'counter') { pop('×2', who, '#ff6a1a'); K[who].classList.add('fire'); } if (k === 'shield') { dome = who; K[who].classList.add('dome'); } return w(700); }).then(function () { c.remove(); }); },
      zero: function (who) { snd('guard'); pop('0', who, '#8be9ff'); return w(700).then(gone); },
      over: function (win) { gone(); mood(win ? 'you' : 'cpu', 's'); return cls(K[win ? 'you' : 'cpu'], 'hop', 500); },
      calm: function (w2) { K[w2].classList.remove('fire'); },
      reset: function () { gone(); dome = ''; ['you', 'cpu'].forEach(function (k) { K[k].className = 'f2-k f2-' + k; mood(k, 'n'); }); return Promise.resolve(); },
      free: function () { on = false; f.remove(); }
    };
    return A;
  }

  /* ── 舞台・名前の帯・カットイン ── */
  var arena, lay, D = null, kind = '', fast = false, ins = { t: 0, r: 0, b: 0, l: 0 };
  try { fast = localStorage.getItem('cb_fast') === '1'; } catch (e) {}
  var calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function force2d() { try { return /[?&]2d=1/.test(location.search) || sessionStorage.getItem('koro_2d') === '1'; } catch (e) { return false; } }
  function ready3d() { return new Promise(function (r) { if (force2d()) return r(false); if (root.KoroDuel) return r(root.KoroDuel.ok); var t = setTimeout(function () { r(false); }, 6000); root.addEventListener('koroduel', function () { clearTimeout(t); r(root.KoroDuel.ok); }, { once: true }); }); }
  var lowq = false;
  function make(three) {
    if (D) D.free(); arena.querySelectorAll('.f2').forEach(function (e) { e.remove(); });
    try { D = three ? root.KoroDuel.duel(arena, { sound: snd, calm: calm, low: lowq, onslow: slow }) : flat(arena); kind = three ? '3d' : '2d'; } catch (e) { D = flat(arena); kind = '2d'; }
    D.speed(base()); D.inset(ins, true);
  }
  function slow() { if (/[?&]3d=1/.test(location.search)) return; if (!lowq) lowq = 'next'; else { try { sessionStorage.setItem('koro_2d', '1'); } catch (e) {} } }
  var pace = 1; function base() { return calm ? 1.6 : fast ? 1.9 : pace; }
  function band(cls, html, ms) { var b = el('div', cls, html); b.style.setProperty('--dur', ms / base() + 'ms'); lay.appendChild(b); return wait(ms / base() / (hurried ? 3 : 1)).then(function () { b.remove(); }); }
  var hurried = false;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(p, op) { var done = false, f = op && op.hit; if (op) op.hit = function () { if (!done) { done = true; f && f(); } }; return Promise.resolve().then(p).catch(function (e) { if (root.console) console.error(e); }).then(function () { if (op) op.hit(); }); }

  root.CBShow = {
    mon: mon, spImg: spImg, spCol: SP, face: face, pic: pic,
    fast: function () { return fast; }, setFast: function (v) { fast = v; try { localStorage.setItem('cb_fast', v ? '1' : '0'); } catch (e) {} if (D) D.speed(base()); },
    pace: function (round) { pace = round > 6 ? 1.35 : round > 3 ? 1.18 : 1; if (D) D.speed(base()); }, /* なれてきたら、少しずつテンポを上げる */
    mode: function () { return kind; }, get stage() { return D; },
    open: function (host, layer) { arena = host; lay = layer; return ready3d().then(function (ok) { if (lowq === 'next') lowq = true; if (arena.isConnected) make(ok); }); },
    close: function () { if (D) { D.free(); D = null; } },
    inset: function (q, now) { ins = q; if (D) D.inset(q, now); },
    hurry: function (v) { hurried = v; if (D) D.hurry(v); },
    intro: function (a, b) { snd('cut'); var p = band('du-vs', '<div class="a"><i>' + a.sym + '</i><b>あなた</b><span>' + esc(a.name) + '</span></div><em>VS</em><div class="b"><i>' + b.sym + '</i><b>CPU</b><span>' + esc(b.name) + '</span></div>', 1900); return safe(function () { return Promise.all([p, D.intro()]); }); },
    turn: function (who) { snd('turn'); return band('du-turn ' + who, '<b>' + (who === 'you' ? 'あなたの番！' : 'CPU の番！') + '</b>', 850); },
    label: function (txt) { return band('du-turn two', '<b>' + esc(txt) + '</b>', 850); },
    cut: function (who, c, txt) { snd('cut'); return band('du-cut ' + who, '<div><i>' + c.sym + '</i><p><small>' + esc(c.name) + '</small><b>' + esc(c.skill) + '</b><span>' + esc(txt) + '</span></p></div>', 1450); },
    summon: function (who, q, q2) { var m = mon(q.unit, q.star); return safe(function () { return D.summon(who, { unit: q.unit, star: q.star, fused: !!q2, deck: q.deck, seed: q.star + (q2 ? q2.star : 0) }, face(q), q2 ? face(q2) : null, function () { band('du-name s' + (q2 ? 3 : q.star) + ' ' + who, q2 ? '<small>2 枚がさね</small><b>合体モンスター</b><span>正解しても反撃できない！</span>' : '<small>' + '★★★'.slice(0, q.star) + '　' + esc(q.unit) + '</small><b>' + esc(m.name) + '</b><span>攻撃力 ' + q.star + '</span>', 1500); }); }); },
    spell: function (who, c, val, op) { op = op || {}; op.name = function () { band('du-name sp ' + who, '<small>' + (who === 'you' ? 'あなた' : 'CPU') + 'の魔法カード</small><b>' + esc(c.name) + '！</b><span>' + esc(op.txt || '') + '</span>', 1500); }; return safe(function () { return D.spell(who, c.kind, face(c), val, op); }, op); },
    attack: function (d, op) { return safe(function () { return D.attack(d, op); }, op); },
    counter: function (who, d, op) { return safe(function () { return D.counter(who, d, op); }, op).then(function () { if (D) D.calm(who); }); },
    endure: function (who, last) { return safe(function () { return D.endure(who, last); }); },
    answer: function (who, t, ok) { return safe(function () { return D.answer(who, t, ok); }); },
    roar: function () { return safe(function () { return D.roar(); }); }, zero: function (who) { return safe(function () { return D.zero(who); }); },
    think: function (who, v) { if (D) D.think(who, v); }, calm: function (w) { if (D) D.calm(w); }, over: function (win) { return safe(function () { return D.over(win); }); }, reset: function () { lay.innerHTML = ''; return safe(function () { return D.reset(); }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
