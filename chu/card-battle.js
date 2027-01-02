/* ════════════════════════════════════════════════════════
   数学カードバトル
   問題カードを相手に出し、相手が答える。まちがえたらダメージ。
   ライフが 0 になったら負け。相手はコンピュータ（CPU）。
   前半：カードと答え合わせ（node でもテストできる）
   後半：対戦の流れと画面（見せ方は card-battle-show.js、立体の舞台は koro/duel.js）
   ════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  var MINUS = '−';

  /* ────────── 問題カード ──────────
     [★, 単元, 問題, 答え, ヒント, 解き方]
     答えは数、または [x, y] / [a, b] の組（labels で名前を決める） */
  /* 問題カードは card-battle-decks.js（CB_DECKS）にある。デッキ：sho-low / sho-high / chu / ko / dai */
  var DECKS = root.CB_DECKS || (typeof require === 'function' ? require('./card-battle-decks.js') : {});
  var DEFAULT_DECK = 'chu';
  /* [種類, 名前, 説明, 枚数]。特殊カードは全部で 8 枚 */
  var SPECIALS = [
    ['swap', '入れかえ', '自分の番に使う。手札から好きな枚数をえらんで、山札と入れかえる。', 2],
    ['counter', '倍返し', '答える前に使う。正解したら、反撃ダメージが ★＋1 になる。', 2],
    ['shield', 'シールド', 'まちがえたときに使える。受けるダメージを 2 へらす。', 2],
    ['draw', '2 枚ドロー', '自分の番に使う。山札から 2 枚引く。', 1],
    ['heal', '回復', '自分の番に使う。ライフを 2 回復する。', 1]
  ];
  /* キャラクター 6 人（数学者）。limit は回数に限りがある能力（1 回だけ／2 回まで）
     強さは CPU どうしの大量対戦で、どのキャラも勝率がほぼ同じになるように調整した */
  var CHARS = {
    euclid: { id: 'euclid', name: 'ユークリッド', sym: '△', era: '古代ギリシャ', story: '定義と公理から、すべてを証明で積み上げた『原論』は、2000 年以上も数学の教科書になった。', skill: '証明の達人', desc: '相手がまちがえて、あなたが解き方を説明できたら、ダメージが 1 ふえる。' },
    gauss: { id: 'gauss', name: 'ガウス', sym: 'Σ', era: 'ドイツ', story: '2000 年だれもできなかった正十七角形の作図を、定規とコンパスで成しとげた。', skill: '速算', desc: '★1 の問題に正解したら、反撃ダメージが 2 ふえる。' },
    riemann: { id: 'riemann', name: 'リーマン', sym: 'ζ', era: 'ドイツ', story: 'ゼータ関数の零点の予想は、160 年以上たった今も解かれていない。', skill: '未解決の謎', desc: '★3 の問題で相手がまちがえたら、ダメージが 2 ふえる。' },
    euler: { id: 'euler', name: 'オイラー', sym: 'e', era: 'スイス', story: '目が見えなくなっても、口で語って論文を書き続け、史上最多ともいわれる数の論文を残した。', skill: '不屈', desc: '★2・★3 の問題をまちがえても、受けるダメージが 1 へる。' },
    fermat: { id: 'fermat', name: 'フェルマー', sym: 'xⁿ', era: 'フランス', story: '余白に残した一言は 358 年なぞのままで、1995 年にやっと証明された。', skill: '余白が足りない', desc: '自分がまちがえたとき、受けるダメージを 0 にできる。', limit: 1 },
    takagi: { id: 'takagi', name: '高木貞治', sym: '類', era: '日本', story: '類体論で、日本の数学を世界の最前線に押し上げた。', skill: '類体論', desc: '同じ単元の問題カードを 2 枚まとめて出せる。そのとき相手は正解しても反撃できない。', limit: 2 }
  };
  var CHAR_ORDER = ['euclid', 'gauss', 'riemann', 'euler', 'fermat', 'takagi'];
  function unitGroup(u) { return u === '反比例' ? '比例' : u; }
  function unitsOf(key) {
    var seen = {}, out = [];
    DECKS[key].problems.forEach(function (p) { var g = unitGroup(p[1]); if (!seen[g]) { seen[g] = 1; out.push(g); } });
    return out;
  }
  function makeDeck(key) {
    var d = [];
    DECKS[key || DEFAULT_DECK].problems.forEach(function (p, i) {
      d.push({ id: 'p' + i, kind: 'q', deck: key || DEFAULT_DECK, star: p[0], unit: p[1], text: p[2], ans: p[3], hint: p[4], sol: p[5], labels: p[6] || ['x', 'y'], wrongs: p[7] || null });
    });
    SPECIALS.forEach(function (s, i) {
      for (var k = 0; k < s[3]; k++) d.push({ id: 's' + i + k, kind: s[0], name: s[1], desc: s[2] });
    });
    return d;
  }
  function fmt(n) {
    if (Array.isArray(n)) return '(' + fmt(n[0]) + ', ' + fmt(n[1]) + ')';
    if (typeof n === 'string') return n;
    return (n < 0 ? MINUS : '') + Math.abs(n);
  }
  function val(a) { return typeof a === 'string' ? evalExpr(a) : a; }
  function ansStr(card) {
    if (!Array.isArray(card.ans)) return fmt(card.ans);
    return card.labels[0] + ' = ' + fmt(card.ans[0]) + '、' + card.labels[1] + ' = ' + fmt(card.ans[1]);
  }

  /* 答えの読み取り（全角・マイナス記号・分数・√ に対応。2√3 のようなかけ算の省略も読む） */
  function evalExpr(str) {
    var s = String(str == null ? '' : str).trim();
    if (!s) return NaN;
    s = s.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
      .replace(/ルート|sqrt|√/gi, 'r').replace(/pi|π/gi, 'P').replace(/e/g, 'E')
      .replace(/[−ー－‐–]/g, '-').replace(/＋/g, '+').replace(/[／÷]/g, '/').replace(/[×＊]/g, '*')
      .replace(/（/g, '(').replace(/）/g, ')').replace(/．/g, '.').replace(/\s+/g, '');
    var i = 0;
    function expr() { var v = term(); while (s[i] === '+' || s[i] === '-') { var op = s[i++]; var w = term(); v = op === '+' ? v + w : v - w; } return v; }
    function term() {
      var v = unary();
      for (;;) {
        if (s[i] === '*' || s[i] === '/') { var op = s[i++]; var w = unary(); v = op === '*' ? v * w : v / w; }
        else if (s[i] === 'r' || s[i] === '(' || s[i] === 'P' || s[i] === 'E') v = v * unary();
        else break;
      }
      return v;
    }
    function unary() { if (s[i] === '-') { i++; return -unary(); } if (s[i] === '+') { i++; return unary(); } return atom(); }
    function atom() {
      if (s[i] === 'r') { i++; var r = atom(); return r < 0 ? NaN : Math.sqrt(r); }
      if (s[i] === 'P') { i++; return Math.PI; }
      if (s[i] === 'E') { i++; return Math.E; }
      if (s[i] === '(') { i++; var w = expr(); if (s[i] !== ')') throw 0; i++; return w; }
      var m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]);
    }
    try { var v = expr(); return i === s.length ? v : NaN; } catch (e) { return NaN; }
  }
  function close(a, b) { return isFinite(a) && Math.abs(a - b) < 1e-9; }
  function squareFree(str) {
    var m, re = /(?:√|ルート|sqrt)\s*\(?\s*(\d+)/gi;
    while ((m = re.exec(String(str)))) { var n = +m[1]; for (var k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false; }
    return true;
  }
  function reduced(str) {
    var m = /^\s*[−\-]?\s*(\d+)\s*[\/／]\s*(\d+)\s*$/.exec(String(str));
    if (!m) return true;
    var a = +m[1], b = +m[2], x = a, y = b; while (y) { var t = x % y; x = y; y = t; }
    return x === 1 && b !== 1;
  }
  function check(card, inputs) {
    if (/の形に/.test(card.text) && !squareFree(inputs[0])) return false;
    var fr = function (a) { return typeof a === 'string' && /^[−\-]?\d+\/\d+$/.test(a); };
    if (!Array.isArray(card.ans) && fr(card.ans) && !reduced(inputs[0])) return false;
    if (Array.isArray(card.ans)) return close(evalExpr(inputs[0]), val(card.ans[0])) && close(evalExpr(inputs[1]), val(card.ans[1]));
    return close(evalExpr(inputs[0]), val(card.ans));
  }
  /* CPU がまちがえるときの答え（よくあるまちがい） */
  function wrongAnswer(card, rnd) {
    rnd = rnd || Math.random;
    var plus = /^sho/.test(card.deck || '');   // 小学生の問題では、マイナスの答えは出さない
    function bad(n) {
      var c = plus ? [n + 1, Math.max(0, n - 1), n + 10, n * 2 || 2] : [n + 1, n - 1, n * 2 || 2];
      if (n !== 0 && !plus) c.push(-n, -n, -n);   // 符号のまちがいがいちばん多い
      var w; do { w = c[Math.floor(rnd() * c.length)]; } while (w === n);
      return w;
    }
    if (card.wrongs) { var w = card.wrongs[Math.floor(rnd() * card.wrongs.length)]; return Array.isArray(w) ? w.slice() : w; }
    if (typeof card.ans === 'string') {
      var f = /^([−\-]?)(\d+)\/(\d+)$/.exec(card.ans);
      if (f) { var n = +f[2], dd = +f[3]; var c2 = [dd + '/' + n, (n + 1) + '/' + dd, (f[1] ? '' : plus ? (n + 2) + '/' + dd + '|' : MINUS) + n + '/' + dd].map(function (x) { return x.split('|')[0]; }); c2 = c2.filter(function (x) { return Math.abs(evalExpr(x) - evalExpr(card.ans)) > 1e-9; }); return c2[Math.floor(rnd() * c2.length)]; }
      return card.ans.charAt(0) === MINUS ? card.ans.slice(1) : MINUS + card.ans;
    }
    if (!Array.isArray(card.ans)) return bad(card.ans);
    var a = card.ans.slice(); var k = rnd() < 0.5 ? 0 : 1; a[k] = bad(a[k]); return a;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var core = { CHARS: CHARS, val: val, DECKS: DECKS, unitsOf: unitsOf, makeDeck: makeDeck, evalExpr: evalExpr, check: check, wrongAnswer: wrongAnswer, fmt: fmt, ansStr: ansStr };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  root.CBCore = core;
  if (typeof document === 'undefined') return;

  /* ════════════════════════════════════════════════════════
     対戦の流れと画面
     ════════════════════════════════════════════════════════ */
  var $ = function (id) { return document.getElementById(id); };
  var HAND = 5, W = root.CBShow;
  var CPU_SET = {
    easy: { label: 'やさしい', p: [0, 0.8, 0.6, 0.4], explain: 0.7 },
    normal: { label: 'ふつう', p: [0, 0.9, 0.75, 0.55], explain: 0.85 },
    strong: { label: 'つよい', p: [0, 0.96, 0.88, 0.75], explain: 0.95 }
  };
  var S = null, lastOpt = null, timerId = null, lastIn = null, curChar = null;
  /* レベル（デッキ）は ?deck=sho-low のように URL で決める */
  var ORDER = ['sho-low', 'sho-high', 'chu', 'ko', 'dai'];
  var curDeck = (function () {
    var m = /[?&]deck=([\w-]+)/.exec(location.search);
    return m && DECKS[m[1]] ? m[1] : DEFAULT_DECK;
  })();
  function showLevel() {
    var d = DECKS[curDeck], e = $('cb-level');
    if (e) e.textContent = d.name + '編（' + d.range + '）';
    document.title = '数学カードバトル ' + d.name + '編 - 会津若松の数学教室';
  }
  function setDeck(k) {
    curDeck = k; showLevel();
    try { var u = new URLSearchParams(location.search); u.set('deck', k); history.replaceState(null, '', location.pathname + '?' + u); } catch (e) {}
  }
  /* 音（card-battle-sound.js）。読み込めなくてもゲームは動く */
  function snd(n, d) { if (window.CBSound) window.CBSound.play(n, d); }
  function bgm(on) { if (!window.CBSound) return; if (on) window.CBSound.bgmStart(); else window.CBSound.bgmStop(); }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function br(t) { return esc(t).replace(/\n/g, '<br>'); }

  /* ── モンスター図鑑（出てきたモンスターを、この端末に覚えておく） ── */
  var ZK = (function () { try { return JSON.parse(localStorage.getItem('cb_zukan') || '{}') || {}; } catch (e) { return {}; } })();
  function meet(q) { var k = q.unit + q.star; if (ZK[k]) return; ZK[k] = 1; if (S) S.stat.found.push(q); try { localStorage.setItem('cb_zukan', JSON.stringify(ZK)); } catch (e) {} }
  function species(key) { var seen = {}, out = []; DECKS[key].problems.forEach(function (p) { var k = p[1] + p[0]; if (!seen[k]) { seen[k] = 1; out.push({ unit: p[1], star: p[0] }); } }); return out; }

  /* 演出を順番に見せて、終わったら done。途中でゲームをやめたら止まる */
  function play(list, done) {
    var g = S; g.busy = true; $('cb-app').classList.add('is-fx'); W.inset(insets(true)); hideKeys();
    list.reduce(function (p, f) { return p.then(function () { return S === g && f ? f() : null; }); }, Promise.resolve()).then(function () {
      if (S !== g) return;
      g.busy = false; W.hurry(false); $('cb-app').classList.remove('is-fx'); done();
    });
  }
  function hideKeys() { var a = document.activeElement; if (a && a.classList && a.classList.contains('cb-in')) a.blur(); }

  function newGame(opt) {
    S = {
      cpu: CPU_SET[opt.cpu], time: opt.time,
      life: { you: opt.lifeYou, cpu: opt.lifeCpu }, max: { you: opt.lifeYou, cpu: opt.lifeCpu },
      deckKey: opt.deck, deck: shuffle(makeDeck(opt.deck)), used: [],
      hand: { you: [], cpu: [] }, turn: 'you', phase: 'wait', sel: -1,
      q: null, counter: false, shield: false, swapCard: null, swapPick: [], result: null, log: [], msg: '', used1: {},
      char: { you: opt.charYou, cpu: opt.charCpu }, once: { you: 0, cpu: 0 }, combo: false, pendingQ: null, fermatNow: false,
      busy: true, stat: { ok: 0, ng: 0, big: 0, found: [] }, round: 0
    };
    var u = shuffle(unitsOf(opt.deck)), g = S;
    S.weak = [u[0], u[1]]; S.good = u[2];
    for (var i = 0; i < HAND; i++) { S.hand.you.push(draw()); S.hand.cpu.push(draw()); }
    species(opt.deck).forEach(function (q) { W.pic(W.art({ kind: 'q', unit: q.unit, star: q.star })); }); SPECIALS.forEach(function (x) { W.pic(W.spImg(x[0])); });
    addLog('バトル開始！ あなた：' + CHARS[S.char.you].name + '（' + CHARS[S.char.you].skill + '）、CPU：' + CHARS[S.char.cpu].name + '（' + CHARS[S.char.cpu].skill + '）。CPU の苦手は ' + S.weak.join('・') + '、得意は ' + S.good + '。');
    var A = $('cb-app'), fresh = !$('du-arena');
    if (fresh) mountDuel();
    A.classList.add('is-fx'); render();
    (fresh ? W.open($('du-arena'), $('du-lay')) : W.reset()).then(function () {
      if (S !== g) return;
      W.inset(insets(true), true);
      play([function () { return W.intro(g.char.you, g.char.cpu); }], startTurn);
    });
  }
  function draw() {
    if (!S.deck.length) { S.deck = shuffle(S.used); S.used = []; }
    return S.deck.pop();
  }
  function refill(who) { while (S.hand[who].length < HAND && (S.deck.length || S.used.length)) S.hand[who].push(draw()); }
  function ensureQuestion(who) {
    /* 問題カードが 1 枚もなければ、出るまで引く */
    var n = 0;
    while (!S.hand[who].some(function (c) { return c.kind === 'q'; }) && n++ < 30) S.hand[who].push(draw());
  }
  function addLog(t, who) { S.log.unshift({ t: t, who: who || '' }); if (S.log.length > 60) S.log.pop(); }
  function other(w) { return w === 'you' ? 'cpu' : 'you'; }
  function name(w) { return w === 'you' ? 'あなた' : 'CPU'; }
  function discard(who, idx) { var c = S.hand[who].splice(idx, 1)[0]; S.used.push(c); return c; }
  function hasChar(who, k) { return S.char[who] === k; }
  function canOnce(who, k) { return hasChar(who, k) && S.once[who] < (CHARS[k].limit || 1); }
  function limitLabel(c) { return c.limit ? (c.limit === 1 ? '（1 回だけ）' : '（' + c.limit + ' 回まで）') : ''; }
  function drawN() { return 2; }
  function findKind(who, kind) { for (var i = 0; i < S.hand[who].length; i++) if (S.hand[who][i].kind === kind) return i; return -1; }

  function startTurn() {
    S.sel = -1; S.q = null; S.counter = false; S.shield = false; S.result = null; S.used1 = {}; S.pendingQ = null; S.fermatNow = false; S.combo = false; S.msg = ''; S.round++; W.pace(S.round);
    if (window.CBSound) window.CBSound.setTense(S.life.you <= 3 || S.life.cpu <= 3);
    if (S.life.you <= 0 || S.life.cpu <= 0) {
      var win = S.life.cpu <= 0 && S.life.you > 0;
      S.phase = 'over'; bgm(false); snd(win ? 'win' : 'lose', 0.1); S.busy = false;
      render(); W.over(win); return;
    }
    ensureQuestion(S.turn);
    hud();
    if (S.turn === 'you') play([function () { return W.turn('you'); }], function () { S.phase = 'attack'; render(); });
    else cpuAttack();
  }

  /* ── あなたが出す ── */
  function youPlaySpecial(idx) {
    var c = S.hand.you[idx];
    if (!c || S.used1[c.kind] || S.busy) return;
    discard('you', idx); S.used1[c.kind] = true; render();
    play([function () {
      if (c.kind === 'draw') return W.spell('you', c, 2, { txt: 'カードを 2 枚引く', hit: function () { var n = drawN('you'); for (var k = 0; k < n; k++) S.hand.you.push(draw()); addLog('あなた：' + n + ' 枚ドロー', 'you'); } });
      return W.spell('you', c, 2, { txt: 'ライフを 2 回復', hit: function () { var b = S.life.you; S.life.you = Math.min(S.max.you, S.life.you + 2); addLog('あなた：回復（ライフ ' + b + ' → ' + S.life.you + '）', 'you'); hud(); } });
    }], function () { render(); });
  }
  function sameUnitPartners(who, card) {
    return S.hand[who].filter(function (c) { return c !== card && c.kind === 'q' && unitGroup(c.unit) === unitGroup(card.unit); });
  }
  function deckOf(q) { q.deck = S.deckKey; return q; }
  function youAttack(partner) {
    var card = S.hand.you[S.sel];
    if (!card || card.kind !== 'q' || S.busy) return;
    S.q = deckOf(discard('you', S.sel)); S.sel = -1;
    addLog('あなた：★' + S.q.star + '「' + S.q.text.replace(/\n/g, '／') + '」を出した', 'you');
    var acts = [];
    if (partner && canOnce('you', 'takagi')) {
      S.pendingQ = discard('you', S.hand.you.indexOf(partner)); S.once.you++; S.combo = true;
      addLog('あなた：高木の類体論！ ★' + S.pendingQ.star + '「' + S.pendingQ.text.replace(/\n/g, '／') + '」もまとめて出した（CPU は正解しても反撃できない）', 'you');
      acts.push(function () { return W.cut('you', CHARS.takagi, '2 枚をかさねて、反撃を封じる！'); });
    }
    meet(S.q); if (S.pendingQ) meet(S.pendingQ);
    var q = S.q, q2 = S.pendingQ;
    acts.push(function () { return W.summon('you', q, q2); });
    S.phase = 'cpuThink'; render();
    play(acts, cpuThinks);
  }
  function cpuThinks() { var g = S; S.busy = true; S.phase = 'cpuThink'; render(); snd('think', 0.1); W.think('cpu', true); setTimeout(function () { if (S === g) { W.think('cpu', false); cpuAnswer(); } }, W.fast() ? 650 : 1150); }
  /* CPU の正解しやすさ：強さ × 得意・苦手 */
  function cpuChance(q) {
    var p = S.cpu.p[q.star], g = unitGroup(q.unit);
    if (S.weak.indexOf(g) >= 0) p *= 0.6;
    else if (g === S.good) p = Math.min(0.99, p + 0.08);
    return p;
  }
  /* 正解したときの反撃（answerer = 答えた人）。ガウスは ★1 で ＋2。高木の 2 枚出しには反撃できない */
  function counterDmg(q, answerer) { if (S.combo) return 0; return (S.counter ? q.star + 1 : 1) + (hasChar(answerer, 'gauss') && q.star === 1 ? 2 : 0); }
  function sp(kind) { for (var i = 0; i < SPECIALS.length; i++) if (SPECIALS[i][0] === kind) return { kind: kind, name: SPECIALS[i][1], desc: SPECIALS[i][2] }; }
  function cpuAnswer() {
    var q = S.q, p = cpuChance(q), acts = [];
    /* CPU の作戦：自信があれば倍返し（シールドはまちがえたあとに使う） */
    var ci = findKind('cpu', 'counter');
    if (ci >= 0 && !S.combo && p >= 0.8 && Math.random() < 0.6) { discard('cpu', ci); S.counter = true; addLog('CPU：倍返しを宣言！', 'cpu'); acts.push(function () { return W.spell('cpu', sp('counter'), 0, { txt: '正解したら反撃 ★＋1' }); }); }
    var ok = Math.random() < p;
    var ans = ok ? q.ans : wrongAnswer(q);
    S.result = { who: 'cpu', ok: ok, given: ans };
    acts.push(function () { return W.answer('cpu', fmt(ans), ok); });
    if (ok) {
      S.hand.cpu.push(draw());
      var d = counterDmg(q, 'cpu'); S.result.dmg = d;
      addLog('CPU：' + fmt(ans) + ' と答えて正解 → あなたに反撃 ' + d + ' ダメージ。CPU はカードを 1 枚引いた', 'cpu');
      if (S.combo) acts.push(function () { return W.endure('cpu', !S.pendingQ); });
      else {
        if (hasChar('cpu', 'gauss') && q.star === 1) acts.push(function () { return W.cut('cpu', CHARS.gauss, '★1 に正解：反撃 ＋2！'); });
        acts.push(function () { return W.counter('cpu', d, { dbl: S.counter, final: d >= S.life.you, hit: function () { damage('you', d); hud(); } }); });
      }
      play(acts, function () { S.phase = 'cpuResult'; render(); });
    } else {
      addLog('CPU：' + fmt(ans) + ' と答えた（まちがい）', 'cpu');
      var si = findKind('cpu', 'shield');
      if (si >= 0 && q.star >= 2) { discard('cpu', si); S.shield = true; addLog('CPU：シールドを使った（ダメージ −2）', 'cpu'); acts.push(function () { return W.spell('cpu', sp('shield'), 0, { txt: 'ダメージ −2' }); }); }
      play(acts, function () { W.calm('cpu'); S.phase = 'explain'; render(); });
    }
  }
  /* まちがえたときのダメージ（attacker = 問題を出した人、full = 説明できた）
     ユークリッドは説明できたら ＋1、リーマンは ★3 で ＋2、シールドで −2、答えた人がオイラーなら ★2・★3 で −1 */
  function wrongDmg(q, full, attacker) {
    var base = full ? q.star : Math.floor(q.star / 2);
    if (hasChar(attacker, 'euclid') && full) base += 1;
    if (hasChar(attacker, 'riemann') && q.star === 3) base += 2;
    if (S.shield) base -= 2;
    if (hasChar(other(attacker), 'euler') && q.star >= 2) base -= 1;
    return Math.max(0, base);
  }
  /* ダメージを変える数学者の力を、カットインで見せる */
  function powers(attacker, full, d) {
    var q = S.q, v = other(attacker), a = [];
    if (hasChar(attacker, 'euclid') && full && d > 0) a.push(function () { return W.cut(attacker, CHARS.euclid, '説明できた：ダメージ ＋1！'); });
    if (hasChar(attacker, 'riemann') && q.star === 3 && d > 0) a.push(function () { return W.cut(attacker, CHARS.riemann, '★3 の謎：ダメージ ＋2！'); });
    if (hasChar(v, 'euler') && q.star >= 2 && (full ? q.star : Math.floor(q.star / 2)) > 0) a.push(function () { return W.cut(v, CHARS.euler, '受けるダメージ −1！'); });
    return a;
  }
  function strike(attacker, d, acts) {
    var v = other(attacker);
    if (d > S.stat.big && attacker === 'you') S.stat.big = d;
    if (d > 0 || S.shield) acts.push(function () { return W.attack(d, { keep: !!S.pendingQ, final: d >= S.life[v], hit: function () { damage(v, d); hud(); } }); });
    else acts.push(function () { return W.zero(v); });
  }
  function youExplain(could) {
    if (S.busy) return;
    var d = wrongDmg(S.q, could, 'you'), acts = powers('you', could, d);
    /* CPU のフェルマー：大きいダメージ、またはやられそうなときに使う */
    if (d > 0 && canOnce('cpu', 'fermat') && (d >= 3 || d >= S.life.cpu)) {
      S.once.cpu++; S.result.fermat = true; addLog('CPU：フェルマー「余白が足りない！」→ ダメージ 0', 'cpu'); d = 0;
      acts.push(function () { return W.cut('cpu', CHARS.fermat, 'ダメージを 0 にする！'); });
    }
    strike('you', d, acts);
    addLog('あなた：解き方を' + (could ? '説明できた' : '説明できなかった') + (could && hasChar('you', 'euclid') ? '（ユークリッドの力で ＋1）' : '') + ' → CPU に ' + d + ' ダメージ', 'you');
    S.result.dmg = d; S.result.explained = could;
    play(acts, function () { S.phase = 'cpuResult'; render(); });
  }
  function damage(who, n) { S.life[who] = Math.max(0, S.life[who] - n); }
  function nextProblem() { S.q = S.pendingQ; S.pendingQ = null; S.counter = false; S.shield = false; S.fermatNow = false; S.result = null; S.msg = ''; }
  function second(next) { play([function () { return W.label('2 問目！'); }, function () { return W.roar(); }], next); }
  function endYourTurn() {
    if (S.busy) return;
    if (S.pendingQ && S.life.you > 0 && S.life.cpu > 0) { nextProblem(); deckOf(S.q); second(cpuThinks); return; }
    refill('you'); S.turn = 'cpu'; startTurn();
  }

  /* ── CPU が出す ── */
  function cpuAttack() {
    var h = S.hand.cpu, acts = [function () { return W.turn('cpu'); }];
    var hl = findKind('cpu', 'heal');
    if (hl >= 0 && S.life.cpu <= S.max.cpu - 3) { discard('cpu', hl); acts.push(function () { return W.spell('cpu', sp('heal'), 2, { txt: 'ライフを 2 回復', hit: function () { var b0 = S.life.cpu; S.life.cpu = Math.min(S.max.cpu, S.life.cpu + 2); addLog('CPU：回復（ライフ ' + b0 + ' → ' + S.life.cpu + '）', 'cpu'); hud(); } }); }); }
    var sw = findKind('cpu', 'swap');
    if (sw >= 0) {
      var low = h.filter(function (c, i) { return i !== sw && (c.kind === 'q' && c.star === 1); });
      if (low.length >= 2) {
        discard('cpu', sw);
        low.forEach(function (c) { S.used.push(h.splice(h.indexOf(c), 1)[0]); });
        low.forEach(function () { h.push(draw()); });
        addLog('CPU：入れかえ（' + low.length + ' 枚）', 'cpu'); acts.push(function () { return W.spell('cpu', sp('swap'), low.length, { txt: low.length + ' 枚を入れかえ' }); });
      }
    }
    var di = findKind('cpu', 'draw');
    if (di >= 0 && h.filter(function (c) { return c.kind === 'q'; }).length <= 2) {
      discard('cpu', di); var dn = drawN('cpu'); for (var k2 = 0; k2 < dn; k2++) h.push(draw()); addLog('CPU：' + dn + ' 枚ドロー', 'cpu'); acts.push(function () { return W.spell('cpu', sp('draw'), dn, { txt: 'カードを ' + dn + ' 枚引く' }); });
    }
    ensureQuestion('cpu');
    /* あなたのライフが少ないときは強いカード、ふだんは少しランダムに */
    var qs = [];
    h.forEach(function (c, i) { if (c.kind === 'q') qs.push(i); });
    qs.sort(function (a, b) { return h[b].star - h[a].star; });
    var pick = S.life.you <= 3 || (hasChar('cpu', 'riemann') && h[qs[0]].star === 3) ? qs[0] : qs[Math.floor(Math.random() * Math.min(2, qs.length))];
    S.q = deckOf(discard('cpu', pick));
    addLog('CPU：★' + S.q.star + '「' + S.q.text.replace(/\n/g, '／') + '」を出した', 'cpu');
    if (canOnce('cpu', 'takagi')) {
      var pt = sameUnitPartners('cpu', S.q);
      if (pt.length && Math.random() < 0.6) {
        S.pendingQ = discard('cpu', h.indexOf(pt[0])); S.once.cpu++; S.combo = true;
        addLog('CPU：高木の類体論！ 同じ単元のカードを 2 枚まとめて出した（正解しても反撃できない）', 'cpu');
        acts.push(function () { return W.cut('cpu', CHARS.takagi, '2 枚をかさねて、反撃を封じる！'); });
      }
    }
    meet(S.q); if (S.pendingQ) meet(S.pendingQ);
    var q = S.q, q2 = S.pendingQ;
    acts.push(function () { return W.summon('cpu', q, q2); });
    S.phase = 'wait'; render();
    play(acts, askYou);
  }
  function askYou() { S.phase = 'answer'; render(); startTimer(); }
  function startTimer() {
    stopTimer();
    if (!S.time) return;
    S.left = S.time; var t0 = $('cb-timer'); if (t0) t0.textContent = S.left;
    timerId = setInterval(function () {
      if (!S || S.phase !== 'answer') { stopTimer(); return; }
      if (S.busy) return;
      S.left--;
      var t = $('cb-timer'); if (t) { t.textContent = S.left; t.classList.toggle('is-hot', S.left <= 10); }
      if (S.left <= 0) { stopTimer(); youAnswer(true); }
    }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function youSwapStart(idx) { S.swapCard = S.hand.you[idx]; S.swapPick = []; S.sel = -1; S.phase = 'swap'; S.msg = ''; render(); }
  function youSwapToggle(idx) {
    var c = S.hand.you[idx]; if (c === S.swapCard) return;
    var k = S.swapPick.indexOf(c); if (k >= 0) S.swapPick.splice(k, 1); else S.swapPick.push(c);
    snd('click'); render();
  }
  function youSwapDo() {
    var n = S.swapPick.length; if (!n || S.busy) return;
    var h = S.hand.you;
    S.used.push(h.splice(h.indexOf(S.swapCard), 1)[0]);
    S.swapPick.forEach(function (c) { S.used.push(h.splice(h.indexOf(c), 1)[0]); });
    S.used1.swap = true; S.swapCard = null; S.swapPick = [];
    S.phase = 'attack'; render();
    play([function () { return W.spell('you', sp('swap'), n, { txt: n + ' 枚を入れかえ', hit: function () { for (var i = 0; i < n; i++) h.push(draw()); addLog('あなた：入れかえ（' + n + ' 枚）', 'you'); } }); }], function () { ensureQuestion('you'); render(); });
  }
  function youSwapCancel() { S.swapCard = null; S.swapPick = []; S.phase = 'attack'; render(); }
  function youUseCounter() {
    var i = findKind('you', 'counter'); if (i < 0 || S.busy) return;
    var c = discard('you', i); S.counter = true; addLog('あなた：倍返しを宣言！', 'you');
    play([function () { return W.spell('you', c, 0, { txt: '正解したら反撃 ★＋1' }); }], function () { render(); });
  }
  function youAnswer(timeout) {
    if (S.busy || S.phase !== 'answer') return;
    var ins = [];
    Array.prototype.forEach.call(document.querySelectorAll('.cb-in'), function (e) { ins.push(e.value); });
    if (!timeout && ins.some(function (v) { return !String(v).trim(); })) { S.msg = '答えを入れてね。'; render(); return; }
    if (!timeout && ins.some(function (v) { return !isFinite(evalExpr(v)); })) { S.msg = '数として読めませんでした。−3 や 1/2 のように入れてね。'; render(); return; }
    stopTimer();
    S.msg = '';
    var q = S.q, ok = !timeout && check(q, ins), acts = [];
    S.result = { who: 'you', ok: ok, given: ins, timeout: !!timeout };
    acts.push(function () { return W.answer('you', timeout ? '時間切れ' : ins.length > 1 ? ins.join('，') : ins[0], ok); });
    if (ok) {
      S.stat.ok++;
      S.hand.you.push(draw());
      var d = counterDmg(q, 'you'); S.result.dmg = d;
      addLog('あなた：正解！ CPU に反撃 ' + d + ' ダメージ。カードを 1 枚引いた', 'you');
      if (S.combo) acts.push(function () { return W.endure('you', !S.pendingQ); });
      else {
        if (hasChar('you', 'gauss') && q.star === 1) acts.push(function () { return W.cut('you', CHARS.gauss, '★1 に正解：反撃 ＋2！'); });
        acts.push(function () { return W.counter('you', d, { dbl: S.counter, final: d >= S.life.cpu, hit: function () { damage('cpu', d); hud(); } }); });
      }
      play(acts, function () { S.phase = 'yourResult'; render(); });
    } else {
      S.stat.ng++;
      /* CPU が解き方を説明できたか */
      S.cpuExp = Math.random() < S.cpu.explain;
      if (findKind('you', 'shield') >= 0 || canOnce('you', 'fermat')) { play(acts, function () { W.calm('you'); S.phase = 'shieldAsk'; render(); }); return; }
      applyYourWrong(acts);
    }
  }
  function applyYourWrong(acts) {
    var q = S.q, d2 = S.fermatNow ? 0 : wrongDmg(q, S.cpuExp, 'cpu');
    acts = acts.concat(S.fermatNow ? [] : powers('cpu', S.cpuExp, d2));
    strike('cpu', d2, acts); S.result.dmg = d2; S.result.cpuExp = S.cpuExp;
    addLog('あなた：' + (S.result.timeout ? '時間切れ' : 'まちがい') + ' → ' + d2 + ' ダメージ（CPU は解き方を' + (S.cpuExp ? '説明できた' : '説明できなかった') + '）', 'you');
    play(acts, function () { W.calm('you'); S.phase = 'yourResult'; render(); });
  }
  function youShieldDecide(use) {
    if (S.busy) return;
    var acts = [];
    if (use === 'fermat' && canOnce('you', 'fermat')) {
      S.once.you++; S.fermatNow = true; addLog('あなた：フェルマー「余白が足りない！」→ ダメージ 0', 'you'); acts.push(function () { return W.cut('you', CHARS.fermat, 'ダメージを 0 にする！'); });
    } else if (use) {
      var i = findKind('you', 'shield');
      if (i >= 0) { var c = discard('you', i); S.shield = true; addLog('あなた：シールドを使った（ダメージ −2）', 'you'); acts.push(function () { return W.spell('you', c, 0, { txt: 'ダメージ −2' }); }); }
    }
    applyYourWrong(acts);
  }
  function endCpuTurn() {
    if (S.busy) return;
    if (S.pendingQ && S.life.you > 0 && S.life.cpu > 0) { nextProblem(); deckOf(S.q); second(askYou); return; }
    refill('cpu'); S.turn = 'you'; startTurn();
  }

  /* ────────── 描画 ────────── */
  function mark(c) {
    var g = unitGroup(c.unit);
    return S.weak.indexOf(g) >= 0 ? '<em class="kc-m">ねらい目</em>' : g === S.good ? '<em class="kc-m is-good">CPU 得意</em>' : '';
  }
  /* カード 1 枚。絵は前に作った「数学カードバトル」のデザイン、問題の文字は上に重ねる */
  function face(c) { return '<span class="cd"><img src="' + W.art(c) + '" alt="" width="420" height="587">' + (c.kind === 'q' ? '<span class="cd-t" style="--f:' + W.qsize(c.text) + ';--a:' + W.acc[c.star] + '">' + br(c.text) + '</span>' : '') + '</span>'; }
  function cardHTML(c, o) {
    if (c.kind === 'q') return '<span class="kc">' + face(c) + '<span class="kc-u"><b style="color:' + W.acc[c.star] + '" aria-label="★' + c.star + '">' + '★'.repeat(c.star) + '</b>' + esc(c.unit) + '</span>' + (o && o.mark ? mark(c) : '') + '</span>';
    return '<span class="kc">' + face(c) + '<span class="kc-u"><b style="color:' + W.spCol[c.kind][0] + '">魔法</b>' + esc(c.name.replace('2 枚ドロー', '2枚引く')) + '</span></span>';
  }
  /* 問題を大きく見せる：左にカード、右に問題 */
  function quest(c) {
    var L = c.text.length, n = (c.text.match(/\n/g) || []).length;
    return '<div class="qd s' + c.star + '" style="--a:' + W.acc[c.star] + '"><div class="qd-a">' + face(c) + '</div><div class="qd-b"><small><b>' + esc(c.unit) + '</b><i>' + '★'.repeat(c.star) + '</i><span>' + c.star + ' ダメージ</span></small><p class="' + (L > 34 || n > 2 ? 'is-s' : L > 16 ? 'is-m' : 'is-l') + '">' + br(c.text) + '</p></div></div>';
  }
  /* 答えの帯：印刷したカードの下の帯と同じ形 */
  function ansBand(q, t) { return '<div class="bd" style="--a:' + W.acc[q.star] + '"><i>▼ ' + t + '</i><p><b>こたえ</b><strong>' + esc(ansStr(q)) + '</strong></p><p class="w"><b>解き方</b>' + esc(q.sol) + '</p><p class="w"><b>ポイント</b>' + esc(q.hint) + '</p></div>'; }
  function soundHTML() {
    if (!window.CBSound) return '';
    var m = window.CBSound.music(), f = window.CBSound.sfx();
    return '<div class="cb-sound"><button type="button" class="cb-tg" id="cb-music" aria-pressed="' + m + '">♪ 音楽 ' + (m ? 'ON' : 'OFF') + '</button>' +
      '<button type="button" class="cb-tg" id="cb-sfx" aria-pressed="' + f + '">効果音 ' + (f ? 'ON' : 'OFF') + '</button>' +
      '<button type="button" class="cb-tg" id="cb-fast" aria-pressed="' + W.fast() + '">演出 ' + (W.fast() ? 'はやい' : 'ふつう') + '</button></div>';
  }
  function nextLabel(who) {
    if (S.life.you <= 0 || S.life.cpu <= 0) return '結果を見る';
    return S.pendingQ ? '2 問目へ（高木の類体論）' : '次へ（' + who + '）';
  }
  function chanceWord(p) {
    var t = p >= 0.85 ? 'とても高い' : p >= 0.7 ? '高い' : p >= 0.5 ? 'ふつう' : '低い';
    return t + '（約 ' + Math.round(p * 10) * 10 + '%）';
  }
  function handUsable(c) {
    if (S.phase === 'attack') return c.kind === 'q' || ((c.kind === 'draw' || c.kind === 'heal' || c.kind === 'swap') && !S.used1[c.kind]);
    if (S.phase === 'swap') return c !== S.swapCard;
    if (S.phase === 'answer') return c.kind === 'counter' && !S.counter && !S.combo;
    if (S.phase === 'shieldAsk') return c.kind === 'shield';
    return false;
  }

  function hudHTML(who) {
    var c = CHARS[S.char[who]], used = c.limit && S.once[who] >= c.limit, l = S.life[who], m = S.max[who], b = '';
    for (var i = 0; i < m; i++) b += '<i' + (i < l ? '' : ' class="x"') + '></i>';
    return '<span class="gm" style="--a:' + W.charCol[c.id] + '">' + esc(c.sym) + '</span><div><p><b>' + name(who) + '</b><span class="' + (used ? 'x' : '') + '">' + esc(c.name) + '</span></p><div class="lf' + (l <= 3 ? ' is-low' : '') + '" aria-label="ライフ ' + l + '">' + b + '</div></div><strong>' + l + '</strong>';
  }
  function hud() {
    ['you', 'cpu'].forEach(function (w) {
      var e = $('hd-' + w); if (!e) return;
      var was = e.getAttribute('data-l'), l = S.life[w]; e.innerHTML = hudHTML(w); e.setAttribute('data-l', l);
      e.classList.toggle('is-turn', S.turn === w && S.phase !== 'over');
      if (was != null && was !== '' && +was !== l) { var k = +was > l ? 'dmg' : 'heal'; e.classList.remove('dmg', 'heal'); void e.offsetWidth; e.classList.add(k); }
    });
    var t = $('hd-tr'); if (t) t.innerHTML = '<span class="w">CPU の苦手 ' + esc(S.weak.join('・')) + '</span><span>手札 ' + S.hand.cpu.length + '</span>';
  }
  function mountDuel() {
    var A = $('cb-app'); document.documentElement.classList.add('du-on');
    A.className = 'du';
    A.innerHTML = '<div class="du-arena" id="du-arena"></div><div class="hd hd-cpu" id="hd-cpu"></div><div class="hd-tr" id="hd-tr"></div>' +
      '<button type="button" class="du-mb" id="du-mb" aria-expanded="false" aria-controls="du-menu" aria-label="メニュー"><i></i><i></i><i></i></button><div class="du-menu" id="du-menu" hidden></div>' +
      '<div class="du-lay" id="du-lay" aria-live="polite"></div><p class="du-skip">画面をおすと はやおくり</p>' +
      '<div class="hd hd-you" id="hd-you"></div><div class="du-low" id="du-low"><div class="du-panel" id="du-panel" aria-live="polite"></div><div class="du-hand" id="du-hand" role="list" aria-label="あなたの手札"></div></div>';
    $('du-arena').addEventListener('pointerdown', function () { if (S && S.busy) W.hurry(true); });
    $('du-lay').addEventListener('pointerdown', function () { if (S && S.busy) W.hurry(true); });
    $('du-mb').onclick = function () { menu($('du-menu').hidden); };
    window.scrollTo(0, 0);
  }
  function menu(open) {
    var m = $('du-menu'), b = $('du-mb'); m.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (!open) return;
    m.innerHTML = soundHTML() + '<details><summary>数学者のカード</summary>' + ['you', 'cpu'].map(function (w) { var c = CHARS[S.char[w]]; return '<img class="mc" src="' + W.charArt(c.id) + '" alt="" width="560" height="782"><p><b>' + name(w) + '：' + esc(c.name) + '「' + esc(c.skill) + '」</b><br>' + esc(c.desc) + limitLabel(c) + '</p>'; }).join('') + '</details>' +
      '<details><summary>これまでの記録</summary><ol>' + S.log.map(function (l) { return '<li class="cb-' + l.who + '">' + esc(l.t) + '</li>'; }).join('') + '</ol></details>' +
      '<button type="button" class="cb-btn" id="du-quit">対戦をやめる</button><button type="button" class="cb-btn cb-main" id="du-back">対戦にもどる</button>';
    bindSound(); on('du-back', function () { menu(false); });
    on('du-quit', function () { if (this.getAttribute('data-ok')) leave(); else { this.setAttribute('data-ok', '1'); this.textContent = 'ほんとうに やめる'; } });
  }
  function leave() { stopTimer(); bgm(false); W.close(); S = null; document.documentElement.classList.remove('du-on'); render(); window.scrollTo(0, 0); }
  /* 下の窓（PC では右の窓）が、舞台をどれだけかくしているか */
  function insets(fx) {
    var wide = window.matchMedia('(min-width:900px),(min-width:620px) and (max-height:520px)').matches, p = $('du-low'), b = p ? p.getBoundingClientRect() : { height: 0, width: 0 }, h = $('du-hand');
    if (wide) return { t: 70, r: fx ? 0 : b.width + 22, b: !fx && h && h.offsetHeight ? h.offsetHeight + 18 : 16, l: 0 };
    return { t: 88, r: 0, b: fx ? 40 : b.height, l: 0 };
  }
  function pad() {
    var ex = DECKS[S.deckKey].keys.filter(function (k) { return !/\d/.test(k); });
    function b(k, c, l) { return '<button type="button" class="cb-key' + (c || '') + '" data-ins="' + k + '"' + (l ? ' aria-label="' + l + '"' : '') + '>' + (k === 'BS' ? '⌫' : k === '.' ? '．' : k) + '</button>'; }
    return '<div class="cb-pad"><div class="p5">' + '1234567890'.split('').map(function (k) { return b(k); }).join('') + '</div><div class="px">' + ex.map(function (k) { return b(k, ' is-sym'); }).join('') + b('BS', ' is-bs', '1 文字けす') + '</div></div>';
  }
  function fieldHTML() {
    var h = '', q = S.q;
    if (S.msg) h += '<div class="cb-msg" role="status">' + esc(S.msg) + '</div>';
    switch (S.phase) {
      case 'attack': {
        var c = S.hand.you[S.sel];
        if (!c) return h + '<h2>カードをえらんで、召喚しよう！</h2><p class="cb-note">CPU が問題をまちがえたら、★ の数だけダメージ。正解されると反撃されます。<b>「ねらい目」</b>は CPU が苦手なカード。</p>';
        if (c.kind === 'q') {
          var p = cpuChance(c);
          h += quest(c) + '<div class="ch"><span>CPU が正解しそう</span><i><b style="width:' + Math.round(p * 100) + '%" class="' + (p >= 0.7 ? 'hi' : p >= 0.5 ? 'md' : 'lo') + '"></b></i><em>' + chanceWord(p).replace(/（.*$/, '') + '</em></div><button type="button" class="cb-btn cb-main" id="cb-attack">召喚！（攻撃力 ' + c.star + '）</button>';
          if (canOnce('you', 'takagi')) sameUnitPartners('you', c).forEach(function (pc) { h += '<button type="button" class="cb-btn cb-takagi" data-partner="' + S.hand.you.indexOf(pc) + '">類体論：「' + esc(pc.text.replace(/\n/g, ' ')) + '」とかさねて召喚（のこり ' + (CHARS.takagi.limit - S.once.you) + ' 回）</button>'; });
          return h;
        }
        var use = c.kind === 'draw' || c.kind === 'heal' ? 'cb-usesp' : c.kind === 'swap' ? 'cb-swapstart' : '';
        return h + '<div class="qd qd-sp" style="--a:' + W.spCol[c.kind][0] + '"><div class="qd-a">' + face(c) + '</div><div class="qd-b"><small><b>魔法カード</b></small><p class="is-m">' + esc(c.name) + '</p><span>' + esc(c.desc) + '</span></div></div>' +
          (use && !S.used1[c.kind] ? '<button type="button" class="cb-btn cb-main" id="' + use + '">発動！</button>' : '<p class="cb-note"><b>' + (use ? 'この番では、もう使いました。' : 'このカードは、CPU の攻撃を受けるときに使えます。') + '</b></p>');
      }
      case 'swap': {
        var n = S.swapPick.length;
        return '<h2>入れかえるカードをえらぼう</h2><p class="cb-note">下の手札をおしてえらびます。同じ枚数を山札から引きます。</p>' +
          '<div class="cb-row"><button type="button" class="cb-btn cb-main" id="cb-swapdo"' + (n ? '' : ' disabled') + '>' + n + ' 枚 入れかえ</button><button type="button" class="cb-btn" id="cb-swapcancel">やめる</button></div>';
      }
      case 'cpuThink': return quest(q) + '<h2 class="think">CPU が考えています<i></i><i></i><i></i></h2>';
      case 'explain': {
        var r = S.result, dy = wrongDmg(q, true, 'you'), dn = wrongDmg(q, false, 'you');
        return '<h2 class="cb-good">CPU は「' + esc(fmt(r.given)) + '」とまちがえた！</h2>' + quest(q) +
          ansBand(q, 'カードの こたえ') +
          '<p class="cb-note"><b>解き方を声に出して説明すると、モンスターの力が全部出ます。</b>' + (S.shield ? 'CPU のシールドで 2 へっています。' : '') + '</p>' +
          '<div class="cb-row"><button type="button" class="cb-btn cb-main" id="cb-exp-ok">説明できた！<small>' + dy + ' ダメージ</small></button><button type="button" class="cb-btn" id="cb-exp-ng">できなかった<small>' + dn + ' ダメージ</small></button></div>';
      }
      case 'cpuResult': {
        var r2 = S.result, t;
        if (r2.ok && S.combo) t = '<h2 class="cb-good">CPU が正解。でも反撃はできない！</h2><p>高木の類体論の力。CPU はカードを 1 枚引きました。</p>';
        else if (r2.ok) t = '<h2 class="cb-bad">CPU が正解 → ' + r2.dmg + ' ダメージを受けた</h2><p>' + (S.counter ? '<b class="cb-hit">倍返しが効いた！</b>' : '') + '答えは ' + esc(ansStr(q)) + '。CPU はカードを 1 枚引きました。</p>';
        else if (r2.fermat) t = '<h2 class="cb-bad">フェルマーの力で、ダメージ 0</h2><p>CPU は 1 回だけの能力を使いました。</p>';
        else t = '<h2 class="cb-good">CPU に ' + r2.dmg + ' ダメージ！</h2><p>' + (S.shield ? 'CPU のシールドで 2 へった。' : '') + (r2.explained ? 'ちゃんと説明できたね。' : '次は説明できるように、解き方を読んでおこう。') + '</p>';
        return t + '<button type="button" class="cb-btn cb-main" id="cb-next">' + nextLabel('CPU の番') + '</button>';
      }
      case 'answer': {
        var pair = Array.isArray(q.ans), im = window.matchMedia('(pointer:coarse)').matches ? 'none' : 'text';
        function inp(l, c1) { return '<label>' + (pair ? '<span>' + l + '</span>' : '<span>答え</span>') + '<input class="cb-in' + (c1 || '') + '" inputmode="' + im + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'; }
        return h + '<div class="an-h"><span>正解なら反撃 <b>' + (S.combo ? 'なし' : counterDmg(q, 'you')) + '</b></span><span>まちがうと最大 <b>−' + wrongDmg(q, true, 'cpu') + '</b></span>' + (S.time ? '<span class="cb-timer" id="cb-timer">' + S.left + '</span>' : '') + (S.pendingQ ? '<span class="tg">あと 1 問つづく</span>' : '') + (S.counter ? '<span class="tg">倍返し中！</span>' : '') + '</div>' + quest(q) +
          '<div class="cb-row an-r">' + (pair ? inp(q.labels[0]) + inp(q.labels[1]) : inp('', ' cb-in-1')) + '</div>' + pad() +
          '<div class="cb-row an-b">' + (findKind('you', 'counter') >= 0 && !S.counter && !S.combo ? '<button type="button" class="cb-btn cb-counterbtn" id="cb-counter">魔法「倍返し」</button>' : '') + '<button type="button" class="cb-btn cb-main" id="cb-answer">これで答える！</button></div><p class="cb-note an-n">' + esc(DECKS[S.deckKey].note) + '</p>';
      }
      case 'shieldAsk': {
        var full = wrongDmg(q, S.cpuExp, 'cpu'), cut = Math.max(0, full - 2), btns = '';
        if (findKind('you', 'shield') >= 0) btns += '<button type="button" class="cb-btn cb-main" id="cb-sh-yes">魔法「シールド」<small>' + full + ' → ' + cut + '</small></button>';
        if (canOnce('you', 'fermat')) btns += '<button type="button" class="cb-btn cb-main" id="cb-sh-fermat">余白が足りない！<small>' + full + ' → 0（1 回だけ）</small></button>';
        return '<h2 class="cb-bad">' + (S.result.timeout ? '時間切れ' : 'まちがい') + '… 攻撃が来る！</h2><p>このままだと <b class="cb-hit">' + full + ' ダメージ</b>。守りますか？</p><div class="cb-row">' + btns + '<button type="button" class="cb-btn" id="cb-sh-no">使わない<small>そのまま受ける</small></button></div>';
      }
      case 'yourResult': {
        var r3 = S.result, t3;
        if (r3.ok && S.combo) t3 = '<h2 class="cb-good">正解！</h2><p>CPU の高木の類体論なので、反撃はできません。カードを 1 枚引きました。</p>';
        else if (r3.ok) t3 = '<h2 class="cb-good">正解！ CPU に ' + r3.dmg + ' ダメージ</h2><p>' + (S.counter ? '<b class="cb-hit">倍返しが効いた！</b>' : '') + esc(W.mon(q.unit, q.star).name) + 'をたおして、カードを 1 枚引きました。</p>';
        else t3 = '<h2 class="cb-bad">' + (r3.timeout ? '時間切れ' : 'おしい') + '… ' + r3.dmg + ' ダメージ</h2>' + (S.shield || S.fermatNow || !r3.cpuExp ? '<p>' + (S.shield ? 'シールドで 2 へらせた！' : '') + (S.fermatNow ? '「余白が足りない！」でダメージを 0 にした。' : '') + (!S.fermatNow && !r3.cpuExp ? 'CPU は説明できなかったので、ダメージは半分。' : '') + '</p>' : '') + quest(q) +
          ansBand(q, 'カードの こたえ（CPU の説明）');
        return t3 + '<button type="button" class="cb-btn cb-main" id="cb-next">' + nextLabel('あなたの番') + '</button>';
      }
      case 'over': {
        var win = S.life.cpu <= 0 && S.life.you > 0, f = S.stat.found;
        return '<h2 class="ov ' + (win ? 'cb-good' : 'cb-bad') + '">' + (win ? 'あなたの勝ち！' : 'CPU の勝ち…') + '</h2><p>' + (win ? 'のこりライフ ' + S.life.you + '。' : 'ころんでも、また起き上がろう。') + '正解 ' + S.stat.ok + ' 問' + (S.stat.ok + S.stat.ng ? '／' + (S.stat.ok + S.stat.ng) + ' 問' : '') + (S.stat.big ? '、いちばん大きいダメージ ' + S.stat.big : '') + '</p>' +
          (f.length ? '<p class="fd"><b>カード図鑑に ' + f.length + ' 枚 登録！</b><span>' + f.slice(0, 8).map(function (x) { var m = W.mon(x.unit, x.star); return '<img src="' + m.img + '" alt="' + esc(m.name) + '" width="320" height="320">'; }).join('') + '</span></p>' : '') +
          '<div class="cb-row"><button type="button" class="cb-btn cb-main" id="cb-again">もう一度！</button><button type="button" class="cb-btn" id="cb-reset">設定・図鑑へ</button></div>';
      }
    }
    return h;
  }
  function render() {
    var A = $('cb-app');
    if (!S) { A.className = 'cb-ph-setup'; A.innerHTML = setupHTML(); bindSetup(); return; }
    var keep = Array.prototype.map.call(document.querySelectorAll('.cb-in'), function (e) { return e.value; });
    hud();
    var showHand = S.phase === 'attack' || S.phase === 'swap';
    A.className = 'du du-' + S.phase + (A.classList.contains('is-fx') && S.busy ? ' is-fx' : '') + (showHand ? ' has-hand' : '');
    $('du-panel').innerHTML = S.phase === 'wait' ? '' : fieldHTML(); $('du-panel').scrollTop = 0;
    var H = $('du-hand'); H.style.setProperty('--n', S.hand.you.length);
    H.innerHTML = S.hand.you.map(function (c, i) {
      var picked = S.phase === 'swap' && S.swapPick.indexOf(c) >= 0, can = S.phase === 'attack' || handUsable(c);
      return '<button type="button" class="cb-slot' + (picked ? ' is-picked' : '') + (S.sel === i ? ' is-sel' : '') + (S.phase === 'attack' && !handUsable(c) ? ' is-off' : '') + '" role="listitem" data-i="' + i + '" aria-pressed="' + (S.sel === i || picked) + '"' + (can ? '' : ' disabled') + '>' + cardHTML(c, { mark: S.phase === 'attack' }) + '</button>';
    }).join('');
    bind();
    var inps = document.querySelectorAll('.cb-in');
    Array.prototype.forEach.call(inps, function (e, i) { if (keep[i] != null) e.value = keep[i]; });
    if (inps.length && S.phase === 'answer') { lastIn = inps[0]; for (var i = 0; i < inps.length; i++) if (!inps[i].value) { lastIn = inps[i]; break; } lastIn.focus({ preventScroll: true }); mk(); }
    if (!S.busy) W.inset(insets(false));
  }
  function mk() { Array.prototype.forEach.call(document.querySelectorAll('.cb-in'), function (e) { e.classList.toggle('is-on', e === lastIn); }); }

  function zukanHTML() {
    var L = species(curDeck), n = L.filter(function (q) { return ZK[q.unit + q.star]; }).length;
    return '<div class="cb-box zk"><h2>カード図鑑　' + esc(DECKS[curDeck].name) + '　<b>' + n + '／' + L.length + '</b></h2><p class="cb-note">対戦に出てきたカードが、表になります。</p><div class="zk-g">' + L.map(function (q) { var m = W.mon(q.unit, q.star), k = ZK[q.unit + q.star]; return '<figure class="' + (k ? '' : 'no') + '"><img loading="lazy" src="' + (k ? W.art({ kind: 'q', unit: q.unit, star: q.star }) : W.charArt('back')) + '" alt="' + (k ? esc(m.name) : 'まだ出会っていないカード') + '" width="420" height="587"><figcaption>' + (k ? esc(m.name) : '？？？') + '</figcaption></figure>'; }).join('') + '</div></div>';
  }
  function charInfo(k) { var c = CHARS[k]; return '<div class="mci" style="--a:' + W.charCol[k] + '"><img src="' + W.charArt(k) + '" alt="" width="560" height="782"><div><small>' + esc(c.era) + '</small><b>' + esc(c.name) + '</b><p><em>能力</em>' + esc(c.skill) + limitLabel(c) + '</p><p>' + esc(c.desc) + '</p><p class="st">' + esc(c.story) + '</p></div></div>'; }
  /* はじめの画面：数学者・モンスター・魔法のカードを、おうぎの形にならべる */
  function parade() {
    var L = species(curDeck), a = L.filter(function (q) { return q.star === 3; }), b = L.filter(function (q) { return q.star === 2; }), p = a.concat(b), u = function (q) { return W.art({ kind: 'q', unit: q.unit, star: q.star }); };
    return [W.charArt('gauss'), u(p[1] || p[0]), u(p[0]), W.spImg('counter'), W.charArt('takagi')].map(function (x, i) { return '<img src="' + x + '" alt="" width="420" height="587" style="--i:' + (i - 2) + '">'; }).join('');
  }
  function setupHTML() {
    function radio(n, v, l, c) { return '<label class="cb-radio"><input type="radio" name="cb-' + n + '" value="' + v + '"' + (c ? ' checked' : '') + '><span>' + l + '</span></label>'; }
    var pick = curChar || 'euclid';
    var chars = '<div class="cb-box cb-charbox"><h2>数学者のカードを 1 枚えらぶ（力が 1 つ使える）</h2><div class="mcs" role="radiogroup" aria-label="あなたの数学者">' +
      CHAR_ORDER.map(function (k) { var c = CHARS[k]; return '<label style="--a:' + W.charCol[k] + '"><input type="radio" name="cb-ch" value="' + k + '"' + (k === pick ? ' checked' : '') + ' aria-label="' + esc(c.name) + '"><img loading="lazy" src="' + W.charArt(k) + '" alt="" width="560" height="782"><span>' + esc(c.name) + '</span></label>'; }).join('') + '</div><div id="cb-chinfo">' + charInfo(pick) + '</div>' +
      '<label class="cb-cpuch">CPU の数学者：<select id="cb-cc"><option value="random">おまかせ</option>' + CHAR_ORDER.map(function (k) { return '<option value="' + k + '">' + esc(CHARS[k].name) + '</option>'; }).join('') + '</select></label></div>';
    var quick = '<div class="cb-box cb-quick"><div class="cb-parade" id="cb-parade" aria-hidden="true">' + parade() + '</div><h2>カードから、<br>モンスターが飛び出す！</h2><p class="cb-quick-how">問題カードでモンスターを召喚。<b>相手がまちがえたら攻撃が決まる</b>。相手のライフを 0 にしたら勝ち！</p>' +
      '<div class="cb-lvs" role="group" aria-label="レベル">' + ORDER.map(function (k) { return '<button type="button" class="cb-lv" data-qlv="' + k + '" aria-pressed="' + (k === curDeck) + '">' + esc(DECKS[k].name) + '<small>' + esc(DECKS[k].range) + '</small></button>'; }).join('') + '</div>' +
      '<button type="button" class="cb-btn cb-main cb-quick-go" id="cb-quick">▶ 対戦する！<small>' + esc(DECKS[curDeck].name + '（' + DECKS[curDeck].range + '）') + '</small></button>' +
      '<p class="cb-note">CPU は「やさしい」、ライフ 10、時間制限なしで始まります。数学者や細かい設定は、下でえらべます。</p></div>' +
      '<p class="cb-more" id="cb-more">下は、えらばなくても遊べます（数学者・図鑑・ルール・設定）</p>';
    return quick + chars + '<div id="cb-zk">' + zukanHTML() + '</div><div class="cb-setup"><div class="cb-box"><h2>ルール</h2><ol class="cb-rules">' +
      '<li>手札は 5 枚。自分の番に<b>問題カード</b>を 1 枚えらんで、モンスターを召喚する。</li>' +
      '<li>相手が答える。<b>正解</b>なら、出した人に<b>反撃 1 ダメージ</b>。答えた人はカードを 1 枚引ける。</li>' +
      '<li><b>まちがい</b>なら、出した人が解き方を説明して、★ の数だけダメージ（説明できなければ半分）。</li>' +
      '<li>CPU には<b>苦手な単元</b>と<b>得意な単元</b>がある。苦手をねらおう。</li>' +
      '<li><b>数学者</b>：6 人から 1 人えらぶ。それぞれ能力が 1 つある（回数が決まっている能力は、使いきったら終わり）。</li>' +
      '<li><b>魔法カード</b>：答える番に「倍返し（反撃が ★＋1 に）」、まちがえたときに「シールド（ダメージ −2）」、自分の番に「入れかえ（好きな枚数を山札と交換）」「2 枚ドロー」「回復（ライフ ＋2）」。</li>' +
      '<li>相手のライフを 0 にしたら勝ち！</li></ol></div>' +
      '<div class="cb-box"><h2>設定</h2>' +
      '<fieldset><legend>レベル（問題カードの束）</legend>' + ORDER.map(function (k) { return radio('dk', k, DECKS[k].name + '（' + DECKS[k].range + '）', k === curDeck); }).join('') + '</fieldset>' +
      '<fieldset><legend>CPU の強さ</legend>' + radio('cp', 'easy', 'やさしい', true) + radio('cp', 'normal', 'ふつう', false) + radio('cp', 'strong', 'つよい', false) + '</fieldset>' +
      '<fieldset><legend>あなたのライフ</legend>' + radio('ly', '10', '10', true) + radio('ly', '7', '7', false) + radio('ly', '5', '5（ハンデ）', false) + '</fieldset>' +
      '<fieldset><legend>CPU のライフ</legend>' + radio('lc', '10', '10', true) + radio('lc', '7', '7', false) + radio('lc', '5', '5', false) + '</fieldset>' +
      '<fieldset><legend>答える時間</legend>' + radio('tm', '0', '制限なし', true) + radio('tm', '60', '60 秒', false) + radio('tm', '30', '30 秒', false) + '</fieldset>' +
      '<div class="cb-row"><span class="cb-note">音：</span>' + soundHTML() + '</div>' +
      '<button type="button" class="cb-btn cb-main" id="cb-start">バトル開始</button></div></div>';
  }

  function readOpt() {
    function v(n) { var e = document.querySelector('input[name="cb-' + n + '"]:checked'); return e ? e.value : ''; }
    var you = v('ch') || 'euclid', cc = ($('cb-cc') || {}).value || 'random';
    if (cc === 'random') { var others = CHAR_ORDER.filter(function (k) { return k !== you; }); cc = others[Math.floor(Math.random() * others.length)]; }
    curChar = you;
    return { deck: v('dk') || curDeck, cpu: v('cp'), lifeYou: +v('ly'), lifeCpu: +v('lc'), time: +v('tm'), charYou: you, charCpu: cc };
  }
  function on(id, fn) { var e = $(id); if (e) e.onclick = fn; }
  function syncDeckUI() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-qlv]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-qlv') === curDeck)); });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="cb-dk"]'), function (r) { r.checked = r.value === curDeck; });
    var q = $('cb-quick'); if (q) q.innerHTML = '▶ 対戦する！<small>' + DECKS[curDeck].name + '（' + DECKS[curDeck].range + '）</small>';
  }
  function startGame() { lastOpt = readOpt(); setDeck(lastOpt.deck); if (window.CBSound) window.CBSound.unlock(); newGame(lastOpt); bgm(true); }
  function deckUI() { syncDeckUI(); var p = $('cb-parade'), z = $('cb-zk'); if (p) p.innerHTML = parade(); if (z) z.innerHTML = zukanHTML(); }
  function bindSetup() {
    Array.prototype.forEach.call(document.querySelectorAll('input[name="cb-dk"]'), function (r) { r.onchange = function () { setDeck(r.value); deckUI(); }; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-qlv]'), function (b) { b.onclick = function () { setDeck(b.getAttribute('data-qlv')); deckUI(); }; });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="cb-ch"]'), function (r) { r.onchange = function () { curChar = r.value; $('cb-chinfo').innerHTML = charInfo(r.value); snd('click'); }; });
    on('cb-start', startGame);
    on('cb-quick', startGame);
    bindSound();
  }
  /* 音と演出のボタンは、その場で文字だけ替える（選んだ設定や入力を消さないため） */
  function bindSound() {
    function re() { Array.prototype.forEach.call(document.querySelectorAll('.cb-sound'), function (e) { var d = document.createElement('div'); d.innerHTML = soundHTML(); e.replaceWith(d.firstChild); }); bindSound(); }
    on('cb-music', function () { var v = !window.CBSound.music(); window.CBSound.setMusic(v); if (v && S && S.phase !== 'over') bgm(true); re(); });
    on('cb-sfx', function () { var v = !window.CBSound.sfx(); window.CBSound.setSfx(v); if (v) snd('click'); re(); });
    on('cb-fast', function () { W.setFast(!W.fast()); re(); });
  }
  function bind() {
    Array.prototype.forEach.call(document.querySelectorAll('.cb-slot'), function (b) {
      b.onclick = function () {
        if (S.busy) return;
        var i = +b.getAttribute('data-i');
        if (S.phase === 'attack') { S.sel = S.sel === i ? -1 : i; S.msg = ''; snd('click'); render(); }
        else if (S.phase === 'swap') youSwapToggle(i);
      };
    });
    on('cb-attack', function () { youAttack(null); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-partner]'), function (b) {
      b.onclick = function () { youAttack(S.hand.you[+b.getAttribute('data-partner')]); };
    });
    on('cb-sh-fermat', function () { youShieldDecide('fermat'); });
    on('cb-usesp', function () { var i = S.sel; S.sel = -1; youPlaySpecial(i); });
    on('cb-sh-yes', function () { youShieldDecide(true); });
    on('cb-sh-no', function () { youShieldDecide(false); });
    on('cb-exp-ok', function () { youExplain(true); });
    on('cb-exp-ng', function () { youExplain(false); });
    on('cb-next', function () { if (S.phase === 'cpuResult') endYourTurn(); else endCpuTurn(); });
    on('cb-swapstart', function () { youSwapStart(S.sel); });
    on('cb-swapdo', youSwapDo);
    on('cb-swapcancel', youSwapCancel);
    Array.prototype.forEach.call(document.querySelectorAll('[data-ins]'), function (b) {
      b.onmousedown = function (ev) { ev.preventDefault(); };
      b.onclick = function () {
        var inp = lastIn && lastIn.isConnected ? lastIn : document.querySelector('.cb-in');
        if (!inp || S.busy) return;
        var t = b.getAttribute('data-ins'), a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
        if (t === 'BS') { if (a === z) a = Math.max(0, a - 1); t = ''; }
        inp.value = inp.value.slice(0, a) + t + inp.value.slice(z); snd('click');
        inp.focus({ preventScroll: true }); try { inp.setSelectionRange(a + t.length, a + t.length); } catch (e) {}
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll('.cb-in'), function (e) {
      e.addEventListener('focus', function () { lastIn = e; mk(); });
      e.onkeydown = function (ev) {
        if (ev.key !== 'Enter' || ev.isComposing) return;
        var all = document.querySelectorAll('.cb-in'), i = Array.prototype.indexOf.call(all, e);
        if (all[i + 1] && !all[i + 1].value) all[i + 1].focus(); else youAnswer(false);
      };
    });
    on('cb-counter', youUseCounter);
    on('cb-answer', function () { youAnswer(false); });
    on('cb-again', function () { newGame(lastOpt); bgm(true); });
    on('cb-reset', leave);
  }
  window.addEventListener('resize', function () { if (S && $('du-low')) W.inset(insets(S.busy)); });
  root.__cbState = function () { return S; };  // 動作確認用
  root.__cbRender = function () { render(); };
  function init() { showLevel(); render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
